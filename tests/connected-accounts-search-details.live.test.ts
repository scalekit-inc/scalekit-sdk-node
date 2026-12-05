/**
 * Live tests for `searchConnectedAccounts` and the credential-free connected
 * account read, against a real environment.
 *
 * Needs SCALEKIT_ENVIRONMENT_URL, SCALEKIT_CLIENT_ID and SCALEKIT_CLIENT_SECRET,
 * and a connection named "GMAIL-test" (the same one `actions.test.ts` uses);
 * skipped without credentials. Every account it creates is deleted in `finally`.
 */
import { describe, expect, it } from '@jest/globals';
import { create } from '@bufbuild/protobuf';
import ScalekitClient from '../src/scalekit';
import {
  ScalekitBadRequestException,
  ScalekitNotFoundException,
} from '../src/errors';
import {
  AuthorizationDetailsSchema,
  OauthTokenSchema,
} from '../src/pkg/grpc/scalekit/v1/connected_accounts/connected_accounts_pb';

const enabled = Boolean(
  process.env.SCALEKIT_ENVIRONMENT_URL &&
  process.env.SCALEKIT_CLIENT_ID &&
  process.env.SCALEKIT_CLIENT_SECRET
);

// Its own client, so this file doesn't depend on the shared test setup. The
// constructor makes no requests, so placeholders are harmless when skipped.
const client = new ScalekitClient(
  process.env.SCALEKIT_ENVIRONMENT_URL || 'https://unset.invalid',
  process.env.SCALEKIT_CLIENT_ID || 'unset',
  process.env.SCALEKIT_CLIENT_SECRET || 'unset'
);

const CONNECTION_NAME = 'GMAIL-test';

const uniqueIdentifier = () =>
  `sdk-search-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

/** Creates a connected account, runs `body`, and always deletes the account. */
async function withAccount(
  body: (account: { id: string; identifier: string }) => Promise<void>
) {
  const identifier = uniqueIdentifier();
  const { connectedAccount } = await client.actions.createConnectedAccount({
    connectionName: CONNECTION_NAME,
    identifier,
    authorizationDetails: create(AuthorizationDetailsSchema, {
      details: {
        case: 'oauthToken',
        value: create(OauthTokenSchema, { accessToken: 'test_access_token' }),
      },
    }),
  });
  try {
    expect(connectedAccount?.id).toBeTruthy();
    await body({ id: connectedAccount!.id, identifier });
  } finally {
    await client.actions
      .deleteConnectedAccount({ connectionName: CONNECTION_NAME, identifier })
      .catch(() => undefined);
  }
}

(enabled ? describe : describe.skip)(
  'connected account search and details (live)',
  () => {
    it('finds a new account by identifier substring through both layers', async () => {
      await withAccount(async ({ id, identifier }) => {
        const viaService =
          await client.connectedAccounts.searchConnectedAccounts({
            query: identifier,
          });
        const viaActions = await client.actions.searchConnectedAccounts({
          query: identifier.toUpperCase(),
          pageSize: 5,
        });

        for (const response of [viaService, viaActions]) {
          const ids = response.connectedAccounts.map((a) => a.id);
          expect(ids).toContain(id);
          expect(response.totalSize).toBeGreaterThanOrEqual(1);
          // List items have no credential field at all.
          expect('authorizationDetails' in response.connectedAccounts[0]).toBe(
            false
          );
        }
      });
    });

    it('matches a whole ca_ ID exactly', async () => {
      await withAccount(async ({ id }) => {
        const response = await client.actions.searchConnectedAccounts({
          query: id,
        });

        expect(response.connectedAccounts.map((a) => a.id)).toEqual([id]);
      });
    });

    it('returns an empty page when nothing matches', async () => {
      const response = await client.actions.searchConnectedAccounts({
        query: `${uniqueIdentifier()}-no-such-account`,
      });

      expect(response.connectedAccounts).toEqual([]);
      expect(response.totalSize).toBe(0);
    });

    it('rejects a 2-character query with ScalekitBadRequestException', async () => {
      await expect(
        client.connectedAccounts.searchConnectedAccounts({ query: 'ab' })
      ).rejects.toBeInstanceOf(ScalekitBadRequestException);
    });

    it('returns the account without credentials, by name + identifier and by ID', async () => {
      await withAccount(async ({ id, identifier }) => {
        const byName = await client.actions.getConnectedAccountDetails({
          connectionName: CONNECTION_NAME,
          identifier,
        });
        const byId =
          await client.connectedAccounts.getConnectedAccountDetailsByIdentifier(
            { connectedAccountId: id }
          );

        for (const { connectedAccount } of [byName, byId]) {
          expect(connectedAccount?.id).toBe(id);
          expect(connectedAccount?.identifier).toBe(identifier);
          expect(connectedAccount?.authorizationDetails).toBeUndefined();
        }
      });
    });

    it('raises ScalekitNotFoundException for an unknown account', async () => {
      await expect(
        client.actions.getConnectedAccountDetails({
          connectionName: CONNECTION_NAME,
          identifier: `${uniqueIdentifier()}-missing`,
        })
      ).rejects.toBeInstanceOf(ScalekitNotFoundException);
    });
  }
);
