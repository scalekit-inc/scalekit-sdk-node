import { type CallOptions } from '@connectrpc/connect';
import { Axios, AxiosResponse } from 'axios';
declare module 'axios' {
    interface InternalAxiosRequestConfig {
        skipAuth?: boolean;
    }
    interface AxiosRequestConfig {
        skipAuth?: boolean;
    }
}
import { TokenResponse } from './types/auth';
export declare const headers: {
    'user-agent': string;
    'x-sdk-version': string;
    'x-api-version': string;
    authorization: string;
};
export declare const DEFAULT_TIMEOUT_MS = 20000;
export declare const DEFAULT_PING_INTERVAL_MS = 60000;
export declare const DEFAULT_PING_TIMEOUT_MS = 5000;
export declare const MIN_PING_INTERVAL_MS = 60000;
export declare function assertValidTimeout(name: string, value: number): void;
export declare function assertValidPingInterval(value: number): void;
/**
 * A JSON Web Key from the environment's JWKS endpoint (RFC 7517). Declared
 * here rather than imported from `jose` so the published declarations never
 * import `jose`, an ES module that CommonJS declaration files cannot load.
 */
export interface JWK {
    kty?: string;
    alg?: string;
    key_ops?: string[];
    ext?: boolean;
    use?: string;
    x5c?: string[];
    x5t?: string;
    'x5t#S256'?: string;
    x5u?: string;
    kid?: string;
    crv?: string;
    d?: string;
    dp?: string;
    dq?: string;
    e?: string;
    k?: string;
    n?: string;
    p?: string;
    q?: string;
    qi?: string;
    x?: string;
    y?: string;
    pub?: string;
    priv?: string;
}
export default class CoreClient {
    readonly envUrl: string;
    readonly clientId: string;
    readonly clientSecret: string;
    readonly toolTimeoutMs: number;
    readonly timeoutMs: number;
    readonly pingIntervalMs: number;
    readonly pingTimeoutMs: number;
    /**
     * The environment's signing keys, as last loaded by {@link CoreClient.getJwks}.
     * Each refresh replaces the array; it is never changed in place.
     */
    keys: JWK[];
    private jwksSnapshot;
    private jwksLoadedAt;
    private jwksAttemptAt;
    private pendingJwks;
    accessToken: string | null;
    private pendingAuthentication;
    axios: Axios;
    sdkVersion: string;
    apiVersion: string;
    userAgent: string;
    constructor(envUrl: string, clientId: string, clientSecret: string, toolTimeoutMs?: number, timeoutMs?: number, pingIntervalMs?: number, pingTimeoutMs?: number);
    /**
     * Fetch a client-credentials token if this client doesn't have one yet.
     *
     * gRPC calls get a token lazily: `connectExec` authenticates when a call
     * returns 401 and retries it. HTTP calls that must not be retried on 401,
     * such as the actions proxy (a 401 there can come from the third-party API,
     * and retrying would replay the request), call this first instead.
     * Concurrent callers share one token request.
     */
    ensureAccessToken(): Promise<void>;
    private authenticateClient;
    /**
     * Authenticate with the code
     * @param {string} data Data to authenticate
     * @returns {Promise<AxiosResponse<TokenResponse>>} Returns access token and id token
     */
    authenticate(data: string): Promise<AxiosResponse<TokenResponse, any>>;
    /**
     * Replace an access token the server rejected.
     *
     * Pass the token the rejected request was sent with. If another caller has
     * already replaced it, this returns without a token request; otherwise
     * concurrent callers share one token request (the same one
     * `ensureAccessToken` uses). Callers resend only when `accessToken` has
     * changed afterwards.
     *
     * @internal
     */
    refreshAccessToken(rejectedToken: string | null): Promise<void>;
    /**
     * Loads the environment's signing keys (JWKS) into {@link CoreClient.keys}.
     *
     * Keys are cached for 10 minutes. A call within that time returns without a
     * network request; the first call after it refetches the set, and the
     * fetched set replaces `keys`, so a key the environment no longer lists
     * stops being trusted. Entries the SDK cannot use to verify an RS256
     * signature (another key type, a private key, missing fields such as `kid`)
     * are left out.
     * Concurrent calls share one request.
     *
     * If a refresh fails, or returns no usable key, while keys from an earlier
     * fetch are cached, those keys stay in use and the call resolves; the
     * refresh is tried again at most once every 30 seconds. A set with no usable
     * key is never cached, so with nothing cached each call fetches again.
     * While a refresh of expired keys is in flight, other calls resolve at once
     * and keep using the expired keys; only the call that started it waits.
     * Assigning a non-empty array to `keys` counts as a fresh fetch.
     *
     * @returns {Promise<void>} Resolves once the fetch, if one was due, is done.
     * @throws {AxiosError} If no keys are cached yet and the request fails.
     * @throws {ScalekitException} If no keys are cached yet and the response is
     * not a JWKS document.
     * @example
     * await coreClient.getJwks();
     * console.log(coreClient.keys.map((key) => key.kid));
     */
    getJwks(): Promise<void>;
    /**
     * Refetches the signing keys because a token named a key that is not in the
     * cached set. Joins a fetch already in flight. Returns `false`, without a
     * request, if a fetch started less than 30 seconds ago, so tokens with
     * random key IDs cannot flood the keys endpoint.
     *
     * @returns {Promise<boolean>} `true` if `keys` was (re)loaded and the lookup
     * is worth repeating.
     * @throws {AxiosError | ScalekitException} If the refetch fails.
     * @internal
     */
    refetchJwksForUnknownKey(): Promise<boolean>;
    private adoptAssignedKeys;
    private loadJwks;
    private fetchJwks;
    private sleep;
    /**
     * Execute a function with error handling and retry logic.
     *
     * @param fn Function to execute
     * @param data Data to pass to the function
     * @param options Optional per-call gRPC options (e.g. `timeoutMs`), forwarded to `fn` as-is.
     *                Omit to use the transport's default deadline.
     * @returns {Promise<TResponse>} Returns the response
     */
    connectExec<TRequest, TResponse>(fn: (request: TRequest, options?: CallOptions) => Promise<TResponse>, data: TRequest, options?: CallOptions): Promise<TResponse>;
    private _connectExec;
}
