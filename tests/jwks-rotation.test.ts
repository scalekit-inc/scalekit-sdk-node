import {
  describe,
  it,
  expect,
  beforeAll,
  beforeEach,
  afterEach,
  afterAll,
  jest as jestGlobal,
} from '@jest/globals';
import http from 'http';
import { AddressInfo } from 'net';
import * as jose from 'jose';
import { AxiosError } from 'axios';
import ScalekitClient from '../src/scalekit';
import CoreClient, { JWK } from '../src/core';
import {
  ScalekitException,
  ScalekitValidateTokenFailureException,
} from '../src/errors/base-exception';

// Signing-key (JWKS) cache of ScalekitClient: TTL, refetch on an unknown key
// ID with a cooldown, single-flight fetches, revocation, skipped entries and
// serving the cached set when a scheduled refresh fails. Runs against a local
// HTTP server; needs no credentials.

type KeyPair = { kid: string; privateKey: CryptoKey; jwk: JWK };

const TTL_MS = 10 * 60_000;
const COOLDOWN_MS = 30_000;

async function makeKey(kid: string): Promise<KeyPair> {
  const { publicKey, privateKey } = await jose.generateKeyPair('RS256', {
    extractable: true,
  });
  const jwk = (await jose.exportJWK(publicKey)) as JWK;
  return {
    kid,
    privateKey,
    jwk: { ...jwk, kid, alg: 'RS256', use: 'sig' },
  };
}

// Pass null as kid to sign a token whose header has no kid.
function sign(key: KeyPair, kid: string | null = key.kid) {
  const alg = 'RS256';
  return new jose.SignJWT({ sub: 'user_1' })
    .setProtectedHeader(kid === null ? { alg } : { alg, kid })
    .setIssuedAt()
    .setExpirationTime('1h')
    .sign(key.privateKey);
}

describe('ScalekitClient signing-key cache', () => {
  let server: http.Server;
  let baseUrl: string;
  let requests = 0;
  // What the server answers next: a JWKS body, or an HTTP status to fail with.
  let respond: () => { status: number; body: unknown };
  // Holds responses until released, to observe concurrent callers.
  let gate: Promise<void> | null = null;

  let k1: KeyPair;
  let k2: KeyPair;
  let now: number;

  const serve = (...keys: unknown[]) => {
    respond = () => ({ status: 200, body: { keys } });
  };
  const fail = (status = 500) => {
    respond = () => ({ status, body: { error: 'unavailable' } });
  };
  const advance = (ms: number) => {
    now += ms;
  };
  const coreOf = (client: ScalekitClient) =>
    (client as unknown as { coreClient: CoreClient }).coreClient;

  beforeAll(async () => {
    k1 = await makeKey('key-1');
    k2 = await makeKey('key-2');
    server = http.createServer(async (req, res) => {
      if (req.url !== '/keys') {
        res.writeHead(404).end();
        return;
      }
      requests++;
      if (gate) await gate;
      const { status, body } = respond();
      res.writeHead(status, { 'content-type': 'application/json' });
      res.end(JSON.stringify(body));
    });
    await new Promise<void>((resolve) =>
      server.listen(0, '127.0.0.1', resolve)
    );
    baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  beforeEach(() => {
    requests = 0;
    gate = null;
    now = 1_000_000;
    jestGlobal.spyOn(performance, 'now').mockImplementation(() => now);
    serve(k1.jwk);
  });

  afterEach(() => {
    jestGlobal.restoreAllMocks();
  });

  const newClient = () => new ScalekitClient(baseUrl, 'client_id', 'secret');

  it('fetches once and reuses the keys within the TTL', async () => {
    const client = newClient();
    const token = await sign(k1);
    await expect(client.validateToken(token)).resolves.toMatchObject({
      sub: 'user_1',
    });
    advance(TTL_MS - 1);
    await expect(client.validateToken(token)).resolves.toBeDefined();
    expect(requests).toBe(1);
  });

  it('refetches the keys after the TTL', async () => {
    const client = newClient();
    const token = await sign(k1);
    await client.validateToken(token);
    advance(TTL_MS);
    await client.validateToken(token);
    expect(requests).toBe(2);
  });

  it('validates a token signed with a newly published key after one refetch', async () => {
    const client = newClient();
    await client.validateToken(await sign(k1));
    serve(k1.jwk, k2.jwk); // rotation: new key published
    advance(COOLDOWN_MS);
    await expect(client.validateToken(await sign(k2))).resolves.toMatchObject({
      sub: 'user_1',
    });
    expect(requests).toBe(2);
    expect(coreOf(client).keys.map((k) => k.kid)).toEqual(['key-1', 'key-2']);
  });

  it('rejects a key ID still unknown after the refetch with the existing error', async () => {
    const client = newClient();
    await client.validateToken(await sign(k1));
    advance(COOLDOWN_MS);
    const token = await sign(k2);
    const error = await client.validateToken(token).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ScalekitValidateTokenFailureException);
    expect((error as Error).message).toMatch(/no applicable key found/i);
    expect(requests).toBe(2);
    await expect(client.validateAccessToken(token)).resolves.toBe(false);
  });

  it('refetches for unknown key IDs at most once per cooldown', async () => {
    const client = newClient();
    await client.validateToken(await sign(k1));
    advance(COOLDOWN_MS);
    const unknown = await sign(k2);
    await expect(client.validateToken(unknown)).rejects.toThrow(
      ScalekitValidateTokenFailureException
    );
    expect(requests).toBe(2);

    // Within the cooldown: rejected without a request, even once published.
    serve(k1.jwk, k2.jwk);
    advance(COOLDOWN_MS - 1);
    await expect(client.validateToken(unknown)).rejects.toThrow(
      ScalekitValidateTokenFailureException
    );
    expect(requests).toBe(2);

    advance(1);
    await expect(client.validateToken(unknown)).resolves.toBeDefined();
    expect(requests).toBe(3);
  });

  it('collapses concurrent refetches for an unknown key into one request', async () => {
    const client = newClient();
    await client.validateToken(await sign(k1));
    serve(k1.jwk, k2.jwk);
    advance(COOLDOWN_MS);
    let release!: () => void;
    gate = new Promise<void>((resolve) => (release = resolve));
    const token = await sign(k2);
    const calls = Array.from({ length: 20 }, () => client.validateToken(token));
    await new Promise((resolve) => setTimeout(resolve, 50));
    release();
    const results = await Promise.all(calls);
    expect(results).toHaveLength(20);
    expect(requests).toBe(2);
  });

  it('collapses concurrent first fetches into one request', async () => {
    const client = newClient();
    let release!: () => void;
    gate = new Promise<void>((resolve) => (release = resolve));
    const token = await sign(k1);
    const calls = Array.from({ length: 10 }, () => client.validateToken(token));
    await new Promise((resolve) => setTimeout(resolve, 50));
    release();
    await Promise.all(calls);
    expect(requests).toBe(1);
  });

  it('lets other callers use expired keys while one caller refreshes them', async () => {
    const client = newClient();
    const token = await sign(k1);
    await client.validateToken(token);
    advance(TTL_MS);

    let release!: () => void;
    gate = new Promise<void>((resolve) => (release = resolve));
    let starterDone = false;
    const starter = client.validateToken(token).then((claims) => {
      starterDone = true;
      return claims;
    });
    try {
      const deadline = Date.now() + 5_000;
      while (requests < 2) {
        if (Date.now() > deadline) {
          throw new Error(
            `expected a refresh request, saw ${requests} requests`
          );
        }
        await new Promise((resolve) => setTimeout(resolve, 5));
      }

      // The keys endpoint has not answered: these must not wait for it.
      const others = Promise.all(
        Array.from({ length: 10 }, () => client.validateToken(token))
      );
      const outcome = await Promise.race([
        others.then(() => 'resolved'),
        new Promise((resolve) => setTimeout(() => resolve('waited'), 1_000)),
      ]);
      expect(outcome).toBe('resolved');
      expect(starterDone).toBe(false);
      expect(requests).toBe(2);
    } finally {
      release();
    }
    await expect(starter).resolves.toBeDefined();
    expect(requests).toBe(2);
  });

  it('stops trusting a key once a refresh no longer lists it', async () => {
    const client = newClient();
    serve(k1.jwk, k2.jwk);
    const oldToken = await sign(k1);
    await client.validateToken(oldToken);
    serve(k2.jwk); // key-1 removed
    advance(TTL_MS);
    await expect(client.validateToken(oldToken)).rejects.toThrow(
      ScalekitValidateTokenFailureException
    );
    expect(coreOf(client).keys.map((k) => k.kid)).toEqual(['key-2']);
    await expect(client.validateToken(await sign(k2))).resolves.toBeDefined();
  });

  it('drops a removed key immediately on a forced refetch', async () => {
    const client = newClient();
    serve(k1.jwk);
    await client.validateToken(await sign(k1));
    serve(k2.jwk); // emergency: key-1 removed, key-2 active
    advance(COOLDOWN_MS);
    await client.validateToken(await sign(k2));
    await expect(client.validateToken(await sign(k1))).rejects.toThrow(
      ScalekitValidateTokenFailureException
    );
  });

  it('skips entries it cannot use instead of failing the whole set', async () => {
    const { publicKey: ecPublic } = await jose.generateKeyPair('ES256', {
      extractable: true,
    });
    const ec = { ...(await jose.exportJWK(ecPublic)), kid: 'ec' };
    const { privateKey: rsaPrivate } = await jose.generateKeyPair('RS256', {
      extractable: true,
    });
    const privateJwk = { ...(await jose.exportJWK(rsaPrivate)), kid: 'priv' };
    serve(
      ec,
      { kty: 'oct', k: 'c2VjcmV0', kid: 'oct' },
      { kty: 'RSA', e: 'AQAB', kid: 'no-n' },
      privateJwk,
      { ...k2.jwk, kid: 'rs512', alg: 'RS512' },
      { ...k2.jwk, kid: 'enc', use: 'enc' },
      { kty: 'UNKNOWN', kid: 'weird' },
      { ...k2.jwk, kid: undefined },
      { ...k2.jwk, kid: '' },
      'not-a-key',
      null,
      k1.jwk
    );
    const client = newClient();
    await expect(client.validateToken(await sign(k1))).resolves.toBeDefined();
    expect(coreOf(client).keys.map((k) => k.kid)).toEqual(['key-1']);
  });

  it('with nothing cached, does not cache a set with no usable keys', async () => {
    serve({ kty: 'oct', k: 'c2VjcmV0', kid: 'oct' });
    const client = newClient();
    const token = await sign(k1);
    await expect(client.validateToken(token)).rejects.toThrow(
      ScalekitValidateTokenFailureException
    );
    // First fetch, and no forced refetch within the cooldown.
    expect(requests).toBe(1);
    expect(coreOf(client).keys).toEqual([]);

    // Nothing was cached, so the next call fetches again, as before.
    serve();
    await expect(client.validateToken(token)).rejects.toThrow(
      ScalekitValidateTokenFailureException
    );
    expect(requests).toBe(2);
    serve(k1.jwk);
    await expect(client.validateToken(token)).resolves.toBeDefined();
    expect(requests).toBe(3);
  });

  it('keeps the cached keys when a scheduled refresh returns no usable key', async () => {
    const client = newClient();
    const token = await sign(k1);
    await client.validateToken(token);
    serve(); // empty set
    advance(TTL_MS);
    await expect(client.validateToken(token)).resolves.toBeDefined();
    expect(requests).toBe(2);
    expect(coreOf(client).keys.map((k) => k.kid)).toEqual(['key-1']);

    // Treated as a failed refresh: the cooldown applies before the retry.
    serve({ kty: 'oct', k: 'c2VjcmV0', kid: 'oct' });
    advance(COOLDOWN_MS - 1);
    await expect(client.validateToken(token)).resolves.toBeDefined();
    expect(requests).toBe(2);
    advance(1);
    await expect(client.validateToken(token)).resolves.toBeDefined();
    expect(requests).toBe(3);
    expect(coreOf(client).keys.map((k) => k.kid)).toEqual(['key-1']);
  });

  it('keeps the cached keys when a forced refetch returns no usable key', async () => {
    const client = newClient();
    await client.validateToken(await sign(k1));
    serve();
    advance(COOLDOWN_MS);
    const error = await client
      .validateToken(await sign(k2))
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ScalekitValidateTokenFailureException);
    expect((error as { cause?: unknown }).cause).toBeInstanceOf(
      ScalekitException
    );
    expect(requests).toBe(2);
    await expect(client.validateToken(await sign(k1))).resolves.toBeDefined();
    expect(coreOf(client).keys.map((k) => k.kid)).toEqual(['key-1']);
  });

  it.each([
    ['an object without keys', { nope: true }],
    ['null', null],
  ])(
    'fails a first fetch whose body is %s with ScalekitException and caches nothing',
    async (_label, body) => {
      respond = () => ({ status: 200, body });
      const client = newClient();
      const token = await sign(k1);
      const error = await client.validateToken(token).catch((e: unknown) => e);
      expect(error).toBeInstanceOf(ScalekitException);
      expect(error).not.toBeInstanceOf(ScalekitValidateTokenFailureException);
      expect((error as Error).message).toMatch(/malformed/);
      expect(coreOf(client).keys).toEqual([]);
      expect(requests).toBe(1);

      // Nothing cached: the next call fetches again.
      serve(k1.jwk);
      await expect(client.validateToken(token)).resolves.toBeDefined();
      expect(requests).toBe(2);
    }
  );

  it('looks again when the keys changed during a verify, even in the cooldown', async () => {
    const client = newClient();
    await client.validateToken(await sign(k1));
    const core = coreOf(client);
    // Another caller's fetch replaced the keys; this caller is in the cooldown.
    const refetch = jestGlobal
      .spyOn(core, 'refetchJwksForUnknownKey')
      .mockImplementation(async () => {
        core.keys = [k1.jwk, k2.jwk];
        return false;
      });
    await expect(client.validateToken(await sign(k2))).resolves.toBeDefined();
    expect(refetch).toHaveBeenCalledTimes(1);

    // Unchanged keys in the cooldown: no second look.
    refetch.mockResolvedValue(false);
    await expect(
      client.validateToken(await sign(await makeKey('key-3')))
    ).rejects.toThrow(ScalekitValidateTokenFailureException);
    expect(requests).toBe(1);
  });

  it('keeps using the cached keys when a scheduled refresh fails', async () => {
    const client = newClient();
    const token = await sign(k1);
    await client.validateToken(token);
    fail(503);
    advance(TTL_MS);
    await expect(client.validateToken(token)).resolves.toBeDefined();
    expect(requests).toBe(2);

    // Still stale: retried at most once per cooldown.
    advance(COOLDOWN_MS - 1);
    await expect(client.validateToken(token)).resolves.toBeDefined();
    expect(requests).toBe(2);

    // Endpoint recovers with key-1 revoked: the next retry replaces the set.
    serve(k2.jwk);
    advance(1);
    await expect(client.validateToken(token)).rejects.toThrow(
      ScalekitValidateTokenFailureException
    );
    expect(requests).toBe(3);
    expect(coreOf(client).keys.map((k) => k.kid)).toEqual(['key-2']);
  });

  it('keeps the cached keys when a refresh returns a malformed body', async () => {
    const client = newClient();
    const token = await sign(k1);
    await client.validateToken(token);
    respond = () => ({ status: 200, body: { nope: true } });
    advance(TTL_MS);
    await expect(client.validateToken(token)).resolves.toBeDefined();
    expect(coreOf(client).keys.map((k) => k.kid)).toEqual(['key-1']);
  });

  it('fails the first fetch with the same error as before', async () => {
    fail(500);
    const client = newClient();
    const error = await client
      .validateToken(await sign(k1))
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(AxiosError);
    expect((error as AxiosError).response?.status).toBe(500);

    // A failure is not cached: the next call fetches again.
    serve(k1.jwk);
    await expect(client.validateToken(await sign(k1))).resolves.toBeDefined();
    expect(requests).toBe(2);
  });

  it('rejects an unknown key as invalid when the forced refetch fails, keeping the cause', async () => {
    const client = newClient();
    await client.validateToken(await sign(k1));
    fail(502);
    advance(COOLDOWN_MS);
    const error = await client
      .validateToken(await sign(k2))
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ScalekitValidateTokenFailureException);
    const cause = (error as { cause?: unknown }).cause;
    expect(cause).toBeInstanceOf(AxiosError);
    expect((cause as AxiosError).response?.status).toBe(502);
    // The cached key still validates.
    await expect(client.validateToken(await sign(k1))).resolves.toBeDefined();
  });

  it('validates a token without a key ID against a single-key set', async () => {
    serve(k1.jwk);
    const client = newClient();
    const token = await sign(k1, null);
    expect(jose.decodeProtectedHeader(token).kid).toBeUndefined();
    await expect(client.validateToken(token)).resolves.toBeDefined();
  });

  it('rejects a token without a key ID when several keys could match', async () => {
    serve(k2.jwk, k1.jwk);
    const client = newClient();
    const token = await sign(k1, null);
    expect(jose.decodeProtectedHeader(token).kid).toBeUndefined();
    await expect(client.validateToken(token)).rejects.toBeInstanceOf(
      ScalekitValidateTokenFailureException
    );
  });

  it('rejects algorithms other than RS256, even for an RSA key without alg', async () => {
    const { alg: _alg, ...noAlg } = k1.jwk;
    serve(noAlg);
    const client = newClient();
    // Same RSA key, signing with RS384.
    const rs384 = await jose.importJWK(
      await jose.exportJWK(k1.privateKey),
      'RS384'
    );
    const token = await new jose.SignJWT({ sub: 'user_1' })
      .setProtectedHeader({ alg: 'RS384', kid: k1.kid })
      .setExpirationTime('1h')
      .sign(rs384);
    const error = await client.validateToken(token).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ScalekitValidateTokenFailureException);
    expect((error as Error).message).toMatch(/alg/i);
    await expect(client.validateToken(await sign(k1))).resolves.toBeDefined();
  });

  it('uses keys assigned directly without fetching', async () => {
    const client = newClient();
    coreOf(client).keys = [k1.jwk];
    await expect(client.validateToken(await sign(k1))).resolves.toBeDefined();
    expect(requests).toBe(0);
  });

  it('getJwks() loads keys and is a no-op while they are fresh', async () => {
    const core = new CoreClient(baseUrl, 'client_id', 'secret');
    await core.getJwks();
    const first = core.keys;
    expect(first.map((k) => k.kid)).toEqual(['key-1']);
    await core.getJwks();
    expect(core.keys).toBe(first);
    expect(requests).toBe(1);

    serve(k2.jwk);
    advance(TTL_MS);
    await core.getJwks();
    expect(core.keys).not.toBe(first);
    expect(core.keys.map((k) => k.kid)).toEqual(['key-2']);
  });
});
