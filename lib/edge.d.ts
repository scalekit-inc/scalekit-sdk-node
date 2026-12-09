import { AuthenticationOptions, AuthenticationResponse, AuthorizationUrlOptions, LogoutUrlOptions, RefreshTokenResponse, TokenValidationOptions } from './types/scalekit';
import { IdpInitiatedLoginClaims } from './types/auth';
import { ScalekitAuthClient } from './middleware/protocol';
/**
 * Raised on any non-2xx response from Scalekit's REST endpoints. Simple,
 * REST-native shape (statusCode/message/errorCode) rather than the gRPC-
 * oriented src/errors/ hierarchy, which models Connect-RPC status codes that
 * don't map cleanly onto OAuth token-endpoint error responses
 * (invalid_grant, invalid_client, ...).
 */
export declare class ScalekitEdgeError extends Error {
    readonly statusCode: number;
    readonly errorCode?: string | undefined;
    constructor(statusCode: number, message: string, errorCode?: string | undefined);
}
/**
 * Fetch + jose based auth client covering only the methods
 * ScalekitAuth/ScalekitAuthNext need -- an opt-in alternative to
 * ScalekitClient for Next.js Edge Runtime, where ScalekitClient's gRPC
 * transport and os/process-based User-Agent construction do not work. Not a
 * replacement: no organization/connection/directory/etc. methods, and
 * ScalekitClient remains the default for everything else.
 */
export declare class ScalekitEdgeClient implements ScalekitAuthClient {
    private readonly clientId;
    private readonly clientSecret;
    private readonly baseUrl;
    private jwks?;
    constructor(envUrl: string, clientId: string, clientSecret: string);
    private getJwks;
    private buildUrl;
    getAuthorizationUrl(redirectUri: string, options?: AuthorizationUrlOptions): string;
    getLogoutUrl(options?: LogoutUrlOptions): string;
    private postToken;
    authenticateWithCode(code: string, redirectUri: string, options?: AuthenticationOptions): Promise<AuthenticationResponse>;
    refreshAccessToken(refreshToken: string): Promise<RefreshTokenResponse>;
    /**
     * Validates an RS256 token against the environment's signing keys and
     * returns its claims.
     *
     * Keys are cached for 10 minutes; a token signed with a key that is not in
     * the cached set makes the client refetch the keys, at most once every 30
     * seconds, before the token is rejected. Unlike `ScalekitClient`, if a
     * refresh of expired cached keys fails, this call rejects with the fetch
     * error (for example `ERR_JWKS_TIMEOUT`) instead of using the old keys.
     *
     * @param {string} token The token to validate.
     * @param {TokenValidationOptions} options Optional issuer, audience and scope checks.
     * @returns {Promise<T>} The token's claims.
     * @throws {ScalekitEdgeError} With status 401 if the token is invalid, expired,
     * lacks a required scope or is signed with a key the environment does not list.
     * @example
     * const claims = await edgeClient.validateToken<JWTPayload>(accessToken);
     */
    validateToken<T>(token: string, options?: TokenValidationOptions): Promise<T>;
    getIdpInitiatedLoginClaims(idpInitiatedLoginToken: string, options?: TokenValidationOptions): Promise<IdpInitiatedLoginClaims>;
}
