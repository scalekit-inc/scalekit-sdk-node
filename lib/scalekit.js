"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const jose_1 = require("./vendor/jose");
const qs_1 = __importDefault(require("qs"));
const connect_1 = __importDefault(require("./connect"));
const connection_1 = __importDefault(require("./connection"));
const user_1 = require("./constants/user");
const core_1 = __importDefault(require("./core"));
const issuer_1 = require("./issuer");
const directory_1 = __importDefault(require("./directory"));
const domain_1 = __importDefault(require("./domain"));
const auth_1 = __importDefault(require("./auth"));
const organization_1 = __importDefault(require("./organization"));
const passwordless_1 = __importDefault(require("./passwordless"));
const user_2 = __importDefault(require("./user"));
const session_1 = __importDefault(require("./session"));
const role_1 = __importDefault(require("./role"));
const permission_1 = __importDefault(require("./permission"));
const webauthn_1 = __importDefault(require("./webauthn"));
const token_1 = __importDefault(require("./token"));
const m2mclient_1 = __importDefault(require("./m2mclient"));
const resource_1 = __importDefault(require("./resource"));
const mcp_1 = __importDefault(require("./mcp"));
const providers_1 = __importDefault(require("./providers"));
const tools_1 = __importDefault(require("./tools"));
const connected_accounts_1 = __importDefault(require("./connected-accounts"));
const actions_1 = __importDefault(require("./actions"));
const events_1 = __importDefault(require("./events"));
const scalekit_1 = require("./types/scalekit");
const base_exception_1 = require("./errors/base-exception");
const axios_1 = require("axios");
const webhook_signature_1 = require("./webhook-signature");
const authorizeEndpoint = 'oauth/authorize';
const logoutEndpoint = 'oidc/logout';
/**
 * Main Scalekit SDK client for interacting with all Scalekit API endpoints.
 *
 * TIP: You can use it as a singleton object - that is you can initialize it just once and use the same client variable wherever required.
 *
 * This is the primary entry point for interacting with Scalekit's authentication services,
 * including SSO, SCIM, user management, roles, permissions, and passwordless authentication.
 *
 * You can find the Environment URL, Client ID and Client Secret in Scalekit Dashboard -> Developers (Settings) -> API Credentials
 *
 * @param {string} envUrl - The Scalekit environment URL (e.g., "https://yourorg.scalekit.com" or your configured custom domain like "https://auth.yourapp.ai")
 * @param {string} clientId - Your Scalekit client ID from the Scalekit Dashboard
 * @param {string} clientSecret - Your Scalekit client secret from the Scalekit Dashboard
 * @param {ScalekitOptions} [options] - Optional SDK configuration
 * @param {number} [options.timeoutMs=20000] - Timeout in ms for control-plane calls: gRPC RPCs (organizations, users, connections, etc) and the SDK's own HTTP calls (token endpoint, JWKS). Set below your infrastructure backend timeout (e.g. GCP LB = 30 s) so the SDK surfaces a clean error. Defaults to 20000.
 * @param {number} [options.toolTimeoutMs=60000] - Timeout in ms for tool-execution calls (`tools.*`, `actions.executeTool`, `actions.request`), which proxy to third-party provider APIs and can legitimately run longer. Connected-account methods under `actions.*` are control-plane operations and use `timeoutMs`. Defaults to 60000.
 *
 * @example
 * // Initialize the Scalekit client
 * import { ScalekitClient } from '@scalekit-sdk/node';
 *
 * const scalekitClient = new ScalekitClient(
 *   process.env.SCALEKIT_ENV_URL,
 *   process.env.SCALEKIT_CLIENT_ID,
 *   process.env.SCALEKIT_CLIENT_SECRET
 * );
 *
 * // Access various client modules
 * const organizations = await scalekitClient.organization.listOrganization();
 * const users = await scalekitClient.user.listUsers();
 *
 * @see {@link https://docs.scalekit.com/apis/ | Scalekit API Documentation}
 */
class ScalekitClient {
    constructor(envUrl, clientId, clientSecret, options) {
        this.coreClient = new core_1.default(envUrl, clientId, clientSecret, options === null || options === void 0 ? void 0 : options.toolTimeoutMs, options === null || options === void 0 ? void 0 : options.timeoutMs, options === null || options === void 0 ? void 0 : options.pingIntervalMs, options === null || options === void 0 ? void 0 : options.pingTimeoutMs);
        this.grpcConnect = new connect_1.default(this.coreClient);
        this.organization = new organization_1.default(this.grpcConnect, this.coreClient);
        this.connection = new connection_1.default(this.grpcConnect, this.coreClient);
        this.domain = new domain_1.default(this.grpcConnect, this.coreClient);
        this.directory = new directory_1.default(this.grpcConnect, this.coreClient);
        this.passwordless = new passwordless_1.default(this.grpcConnect, this.coreClient);
        this.user = new user_2.default(this.grpcConnect, this.coreClient);
        this.session = new session_1.default(this.grpcConnect, this.coreClient);
        this.role = new role_1.default(this.grpcConnect, this.coreClient);
        this.permission = new permission_1.default(this.grpcConnect, this.coreClient);
        this.auth = new auth_1.default(this.grpcConnect, this.coreClient);
        this.webauthn = new webauthn_1.default(this.grpcConnect, this.coreClient);
        this.token = new token_1.default(this.grpcConnect, this.coreClient);
        this.m2m = new m2mclient_1.default(this.grpcConnect, this.coreClient);
        this.resources = new resource_1.default(this.grpcConnect, this.coreClient);
        this.tools = new tools_1.default(this.grpcConnect, this.coreClient);
        this.connectedAccounts = new connected_accounts_1.default(this.grpcConnect, this.coreClient);
        this.actions = new actions_1.default(this.tools, this.connectedAccounts, this.coreClient, this.connection, new mcp_1.default(this.grpcConnect, this.coreClient), new providers_1.default(this.grpcConnect, this.coreClient));
        this.events = new events_1.default(this.grpcConnect, this.coreClient);
    }
    /**
     * Utility method to generate the OAuth 2.0 authorization URL to initiate the SSO authentication flow.
     *
     * This method doesn't make any network calls but instead generates a fully formed Authorization URL
     * as a string that you can redirect your users to initiate authentication.
     *
     * @param {string} redirectUri - The URL where users will be redirected after authentication.
     *                               Must match one of the redirect URIs configured in your Scalekit dashboard.
     * @param {AuthorizationUrlOptions} [options] - Optional configuration for the authorization request
     * @param {string[]} [options.scopes=['openid', 'profile', 'email']] - OAuth scopes to request. Default includes openid, profile, and email.
     * @param {string} [options.state] - Opaque value to maintain state between request and callback. Used to prevent CSRF attacks.
     * @param {string} [options.nonce] - String value used to associate a client session with an ID Token.
     * @param {string} [options.loginHint] - Hint to the authorization server about the login identifier the user might use (e.g., email address).
     * @param {string} [options.domainHint] - Domain hint to identify which organization's IdP to use for authentication.
     * @param {string} [options.connectionId] - Specific SSO connection ID to use for authentication.
     * @param {string} [options.organizationId] - Organization ID to authenticate against.
     * @param {string} [options.provider] - Social login provider (e.g., 'google', 'github', 'microsoft').
     * @param {string} [options.codeChallenge] - PKCE code challenge for enhanced security in public clients.
     * @param {string} [options.codeChallengeMethod] - Method used to generate the code challenge (we support only 'S256').
     * @param {string} [options.prompt] - Controls the authorization server's authentication behavior (e.g., 'login', 'consent', 'create').
     *
     * @returns {string} The complete authorization URL to redirect the user to
     *
     * @example
     * // Initiate Enterprise SSO authentication for a given org_id
     * const authUrl = scalekitClient.getAuthorizationUrl(
     *   'https://yourapp.com/auth/callback',
     *   {
     *     state: 'random-state-value',
     *     organizationId: 'org_123456'
     *   }
     * );
     * // Redirect user to authUrl
     *
     * @example
     * // Initiate Enterprise SSO authentication for a specific connection id
     * // optionally, pass the loginhint to the 3rd party identity provider.
     * const authUrl = scalekitClient.getAuthorizationUrl(
     *   'https://yourapp.com/auth/callback',
     *   {
     *     connectionId: 'conn_abc123',
     *     loginHint: 'user@company.com'
     *   }
     * );
     *
     * @example
     * // Social login
     * const authUrl = scalekitClient.getAuthorizationUrl(
     *   'https://yourapp.com/auth/callback',
     *   {
     *     provider: 'google',
     *     state: 'random-state'
     *   }
     * );
     *
     * @example
     * // PKCE flow for public clients
     * const authUrl = scalekitClient.getAuthorizationUrl(
     *   'https://yourapp.com/auth/callback',
     *   {
     *     codeChallenge: 'your-code-challenge',
     *     codeChallengeMethod: 'S256',
     *     organizationId: 'org_123456'
     *   }
     * );
     *
     * @see {@link https://docs.scalekit.com/apis/#tag/api%20auth | Authentication API Documentation}
     * @see {@link authenticateWithCode} - Use this method to exchange the authorization code for tokens
     */
    getAuthorizationUrl(redirectUri, options) {
        var _a;
        const defaultOptions = {
            scopes: ['openid', 'profile', 'email'],
        };
        options = Object.assign(Object.assign({}, defaultOptions), options);
        const qs = qs_1.default.stringify(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign({ response_type: 'code', client_id: this.coreClient.clientId, redirect_uri: redirectUri, scope: (_a = options.scopes) === null || _a === void 0 ? void 0 : _a.join(' ') }, (options.state && { state: options.state })), (options.nonce && { nonce: options.nonce })), (options.loginHint && { login_hint: options.loginHint })), (options.domainHint && { domain_hint: options.domainHint })), (options.domainHint && { domain: options.domainHint })), (options.connectionId && { connection_id: options.connectionId })), (options.organizationId && {
            organization_id: options.organizationId,
        })), (options.codeChallenge && { code_challenge: options.codeChallenge })), (options.codeChallengeMethod && {
            code_challenge_method: options.codeChallengeMethod,
        })), (options.provider && { provider: options.provider })), (options.prompt && { prompt: options.prompt })));
        return `${this.coreClient.envUrl}/${authorizeEndpoint}?${qs}`;
    }
    /**
     * Exchanges an authorization code for access tokens and user information.
     *
     * This method completes the OAuth 2.0 authorization code flow by exchanging the code
     * received in the callback for access tokens, ID tokens, and user profile information.
     * Call this method in your redirect URI handler after receiving the authorization code.
     *
     * @param {string} code - The authorization code received in the callback URL after user authentication
     * @param {string} redirectUri - The same redirect URI used in getAuthorizationUrl(). Must match exactly.
     * @param {AuthenticationOptions} [options] - Optional authentication configuration
     * @param {string} [options.codeVerifier] - PKCE code verifier to validate the code challenge (required if PKCE was used)
     *
     * @returns {Promise<AuthenticationResponse>} Authentication response containing:
     *   - user: User profile information (email, name, organization, etc.)
     *   - idToken: JWT ID token containing user claims
     *   - accessToken: Access token for API authorization
     *   - expiresIn: Token expiration time in seconds
     *   - refreshToken: Refresh token for obtaining new access tokens
     *
     * @throws {Error} When the authorization code is invalid, expired, or already used
     * @throws {Error} When the redirect URI doesn't match the one used in authorization
     * @throws {Error} When PKCE code verifier is invalid or missing
     *
     * @example
     * // Basic code exchange (server-side flow)
     * app.get('/auth/callback', async (req, res) => {
     *   const { code } = req.query;
     *
     *   try {
     *     const result = await scalekitClient.authenticateWithCode(
     *       code,
     *       'https://yourapp.com/auth/callback'
     *     );
     *
     *     // Store tokens securely
     *     req.session.accessToken = result.accessToken;
     *     req.session.user = result.user;
     *
     *     res.redirect('/dashboard');
     *   } catch (error) {
     *     console.error('Authentication failed:', error);
     *     res.redirect('/login?error=auth_failed');
     *   }
     * });
     *
     * @example
     * // PKCE flow (for public clients)
     * app.get('/auth/callback', async (req, res) => {
     *   const { code } = req.query;
     *   const codeVerifier = req.session.codeVerifier; // Stored during authorization
     *
     *   const result = await scalekitClient.authenticateWithCode(
     *     code,
     *     'https://yourapp.com/auth/callback',
     *     { codeVerifier }
     *   );
     *
     *   // Use result.user, result.accessToken, etc.
     * });
     *
     * @see {@link getAuthorizationUrl} - Generate the authorization URL first
     * @see {@link validateAccessToken} - Validate tokens in subsequent requests
     */
    authenticateWithCode(code, redirectUri, options) {
        return __awaiter(this, void 0, void 0, function* () {
            const res = yield this.coreClient.authenticate(qs_1.default.stringify(Object.assign({ code: code, redirect_uri: redirectUri, grant_type: scalekit_1.GrantType.AuthorizationCode, client_id: this.coreClient.clientId, client_secret: this.coreClient.clientSecret }, ((options === null || options === void 0 ? void 0 : options.codeVerifier) && { code_verifier: options.codeVerifier }))));
            const { id_token, access_token, expires_in, refresh_token } = res.data;
            const claims = jose_1.jose.decodeJwt(id_token);
            const user = {};
            for (const [k, v] of Object.entries(claims)) {
                if (user_1.IdTokenClaimToUserMap[k]) {
                    user[user_1.IdTokenClaimToUserMap[k]] = v;
                }
            }
            return {
                user,
                idToken: id_token,
                accessToken: access_token,
                expiresIn: expires_in,
                refreshToken: refresh_token,
            };
        });
    }
    /**
     * Extracts and validates claims from an IdP-initiated login token.
     *
     * Use this method when handling IdP-initiated SSO flows, where the authentication is
     * initiated from the identity provider's portal rather than your application. This validates
     * the token and returns the necessary information to initiate a new SP Initiated SSO workflow.
     *
     * @param {string} idpInitiatedLoginToken - The token received in the 'idp_initiated_login' query parameter
     * @param {TokenValidationOptions} [options] - Optional token validation configuration
     * @param {string | string[]} [options.issuer] - Expected token issuer(s); the token is valid if its `iss` equals any entry
     * @param {string} [options.audience] - Expected token audience for validation
     *
     * @returns {Promise<IdpInitiatedLoginClaims>} Claims containing:
     *   - connection_id: The SSO connection identifier
     *   - organization_id: The organization identifier
     *   - login_hint: User's email or login identifier
     *   - relay_state: Optional state parameter from the IdP
     *
     * @throws {ScalekitValidateTokenFailureException} When token validation fails
     *
     * @example
     * // Handle IdP-initiated login
     * app.get('/auth/callback', async (req, res) => {
     *   const { idp_initiated_login } = req.query;
     *
     *   if (idp_initiated_login) {
     *     try {
     *       const claims = await scalekitClient.getIdpInitiatedLoginClaims(idp_initiated_login);
     *
     *       // Redirect to authorization URL with the claims
     *       const authUrl = scalekitClient.getAuthorizationUrl(
     *         'https://yourapp.com/auth/callback',
     *         {
     *           connectionId: claims.connection_id,
     *           organizationId: claims.organization_id,
     *           loginHint: claims.login_hint,
     *           ...(claims.relay_state && { state: claims.relay_state })
     *         }
     *       );
     *
     *       return res.redirect(authUrl);
     *     } catch (error) {
     *       console.error('IdP-initiated login failed:', error);
     *       return res.redirect('/login?error=idp_login_failed');
     *     }
     *   }
     *   // Handle normal callback flow...
     * });
     *
     * @see {@link https://docs.scalekit.com/sso/guides/idp-init-sso/ | IdP-Initiated SSO Documentation}
     * @see {@link getAuthorizationUrl} - Use the claims to construct the authorization URL
     */
    getIdpInitiatedLoginClaims(idpInitiatedLoginToken, options) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.validateToken(idpInitiatedLoginToken, options);
        });
    }
    /**
     * Validates the access token and returns a boolean result.
     *
     * @param {string} token The token to be validated.
     * @param {TokenValidationOptions} options Optional validation options for issuer, audience, and scopes
     * @return {Promise<boolean>} Returns true if the token is valid, false otherwise.
     */
    validateAccessToken(token, options) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.validateToken(token, options);
                return true;
            }
            catch (_) {
                return false;
            }
        });
    }
    /**
     * Returns the logout URL that can be used to log out the user.
     * @param {LogoutUrlOptions} options Logout URL options
     * @param {string} options.idTokenHint The ID Token previously issued to the client
     * @param {string} options.postLogoutRedirectUri URL to redirect after logout
     * @param {string} options.state Opaque value to maintain state between request and callback
     * @returns {string} The logout URL
     *
     * @example
     * const scalekit = new Scalekit(envUrl, clientId, clientSecret);
     * const logoutUrl = scalekit.getLogoutUrl({
     *   postLogoutRedirectUri: 'https://example.com',
     *   state: 'some-state'
     * });
     */
    getLogoutUrl(options) {
        const qs = qs_1.default.stringify(Object.assign(Object.assign(Object.assign({}, ((options === null || options === void 0 ? void 0 : options.idTokenHint) && { id_token_hint: options.idTokenHint })), ((options === null || options === void 0 ? void 0 : options.postLogoutRedirectUri) && {
            post_logout_redirect_uri: options.postLogoutRedirectUri,
        })), ((options === null || options === void 0 ? void 0 : options.state) && { state: options.state })));
        return `${this.coreClient.envUrl}/${logoutEndpoint}${qs ? `?${qs}` : ''}`;
    }
    /**
     * Verifies the authenticity and integrity of webhook payloads from Scalekit.
     *
     * Use this method to validate webhook requests from Scalekit by verifying the HMAC signature.
     * This ensures the webhook was sent by Scalekit and hasn't been tampered with. The method
     * checks the signature and timestamp to prevent replay attacks (5-minute tolerance window).
     *
     * @param {string} secret - Your webhook signing secret from the Scalekit dashboard (format: 'whsec_...')
     * @param {Record<string, string>} headers - The HTTP headers from the webhook request
     * @param {string} payload - The raw webhook request body as a string
     *
     * @returns {boolean} Returns true if the webhook signature is valid
     *
     * @throws {WebhookVerificationError} When required headers are missing
     * @throws {WebhookVerificationError} When the secret format is invalid
     * @throws {WebhookVerificationError} When the signature doesn't match
     * @throws {WebhookVerificationError} When the timestamp is too old (>5 minutes) or in the future
     *
     * @example
     * // Express.js webhook handler
     * app.post('/webhooks/scalekit', express.raw({ type: 'application/json' }), (req, res) => {
     *   const secret = process.env.SCALEKIT_WEBHOOK_SECRET;
     *   const headers = req.headers;
     *   const payload = req.body.toString();
     *
     *   try {
     *     const isValid = scalekitClient.verifyWebhookPayload(secret, headers, payload);
     *
     *     if (isValid) {
     *       const event = JSON.parse(payload);
     *
     *       // Process the webhook event
     *       switch (event.type) {
     *         case 'user.created':
     *           console.log('New user created:', event.data);
     *           break;
     *         case 'connection.enabled':
     *           console.log('Connection enabled:', event.data);
     *           break;
     *       }
     *
     *       res.status(200).send('Webhook received');
     *     }
     *   } catch (error) {
     *     console.error('Webhook verification failed:', error);
     *     res.status(400).send('Invalid webhook signature');
     *   }
     * });
     *
     * @see {@link https://docs.scalekit.com/reference/webhooks/overview/ | Webhook Documentation}
     * @see {@link verifyInterceptorPayload} - Similar method for interceptor payloads
     */
    verifyWebhookPayload(secret, headers, payload) {
        const webhookId = headers['webhook-id'];
        const webhookTimestamp = headers['webhook-timestamp'];
        const webhookSignature = headers['webhook-signature'];
        return this.verifyPayloadSignature(secret, webhookId, webhookTimestamp, webhookSignature, payload);
    }
    /**
     * Verifies the authenticity and integrity of interceptor payloads from Scalekit.
     *
     * Use this method to validate HTTP interceptor requests from Scalekit by verifying the HMAC signature.
     * This ensures the interceptor payload was sent by Scalekit and hasn't been tampered with. The method
     * checks the signature and timestamp to prevent replay attacks (5-minute tolerance window)
     *
     * @param {string} secret Your interceptor signing secret that you can copy from Scalekit Dashboard
     * @param {Record<string, string>} headers The HTTP headers from the interceptor request
     * @param {string} payload The raw interceptor request body as a string
     * @return {boolean} Returns true if the interceptor payload is valid.
     */
    verifyInterceptorPayload(secret, headers, payload) {
        const interceptorId = headers['interceptor-id'];
        const interceptorTimestamp = headers['interceptor-timestamp'];
        const interceptorSignature = headers['interceptor-signature'];
        return this.verifyPayloadSignature(secret, interceptorId, interceptorTimestamp, interceptorSignature, payload);
    }
    /**
     * Common payload signature verification logic
     *
     * @param {string} secret The secret
     * @param {string} id The webhook/interceptor id
     * @param {string} timestamp The timestamp
     * @param {string} signature The signature
     * @param {string} payload The payload
     * @return {boolean} Returns true if the payload signature is valid.
     */
    verifyPayloadSignature(secret, id, timestamp, signature, payload) {
        // `${payload}` keeps the string coercion the signed data has always had
        // for non-string payloads passed from JavaScript.
        return (0, webhook_signature_1.verifyPayloadSignature)(secret, id, timestamp, signature, `${payload}`);
    }
    /**
     * Validates a token and returns the claims as json payload if valid.
     * Supports issuer, audience, and scope validation.
     *
     * The signature must be RS256 and made with one of the environment's
     * signing keys. Keys are cached for 10 minutes; a token signed with a key
     * that is not in the cached set (for example, right after a signing-key
     * rotation) makes the SDK refetch the keys once, at most once every 30
     * seconds, before the token is rejected. If a scheduled refresh fails, the
     * keys fetched earlier stay in use until a refresh succeeds.
     *
     * @param {string} token The token to be validated
     * @param {TokenValidationOptions} options Optional validation options for issuer, audience, and scopes
     * @return {Promise<T>} Returns the token payload if valid
     * @throws {ScalekitValidateTokenFailureException} If token is invalid or missing required scopes,
     * or is signed with a key the environment does not list
     * @throws {AxiosError} If the signing keys have never been fetched and fetching them fails
     * @throws {ScalekitException} If the signing keys have never been fetched and the keys
     * endpoint answers without a `keys` array
     * @example
     * const claims = await scalekit.validateToken<JWTPayload>(accessToken, {
     *   audience: ['https://api.example.com'],
     * });
     */
    validateToken(token, options) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.coreClient.getJwks();
            try {
                const issuer = (0, issuer_1.normalizeIssuer)(options === null || options === void 0 ? void 0 : options.issuer);
                const verifyOptions = Object.assign(Object.assign({ algorithms: ['RS256'] }, (issuer && { issuer })), ((options === null || options === void 0 ? void 0 : options.audience) && { audience: options.audience }));
                let result;
                const keysVerified = this.coreClient.keys;
                try {
                    result = yield jose_1.jose.jwtVerify(token, this.signingKeys(), verifyOptions);
                }
                catch (error) {
                    if (!(error instanceof jose_1.jose.errors.JWKSNoMatchingKey)) {
                        throw error;
                    }
                    let refetched;
                    try {
                        refetched = yield this.coreClient.refetchJwksForUnknownKey();
                    }
                    catch (fetchError) {
                        // The token names a key we could not look up: reject it as an
                        // unknown key, keeping why the lookup failed.
                        const failure = new base_exception_1.ScalekitValidateTokenFailureException(error);
                        Object.defineProperty(failure, 'cause', {
                            value: fetchError,
                            enumerable: false,
                            writable: true,
                            configurable: true,
                        });
                        throw failure;
                    }
                    // In cooldown, the keys may still have been replaced (by a fetch that
                    // finished during this verify): look again once if they were.
                    if (!refetched && this.coreClient.keys === keysVerified) {
                        throw error;
                    }
                    result = yield jose_1.jose.jwtVerify(token, this.signingKeys(), verifyOptions);
                }
                if ((options === null || options === void 0 ? void 0 : options.requiredScopes) && options.requiredScopes.length > 0) {
                    this.verifyScopes(token, options.requiredScopes);
                }
                return result.payload;
            }
            catch (error) {
                if (error instanceof base_exception_1.ScalekitValidateTokenFailureException) {
                    throw error;
                }
                throw new base_exception_1.ScalekitValidateTokenFailureException(error);
            }
        });
    }
    // The verifier for the current signing keys, rebuilt only when they change.
    signingKeys() {
        var _a;
        const keys = this.coreClient.keys;
        if (((_a = this.localJwks) === null || _a === void 0 ? void 0 : _a.keys) !== keys) {
            this.localJwks = { keys, verifier: jose_1.jose.createLocalJWKSet({ keys }) };
        }
        return this.localJwks.verifier;
    }
    /**
     * Verify that the token contains the required scopes
     *
     * @param {string} token The token to verify
     * @param {string[]} requiredScopes The scopes that must be present in the token
     * @return {boolean} Returns true if all required scopes are present
     * @throws {ScalekitValidateTokenFailureException} If required scopes are missing, with details about which scopes are missing
     */
    verifyScopes(token, requiredScopes) {
        const payload = jose_1.jose.decodeJwt(token);
        const scopes = this.extractScopesFromPayload(payload);
        const missingScopes = requiredScopes.filter((scope) => !scopes.includes(scope));
        if (missingScopes.length > 0) {
            throw new base_exception_1.ScalekitValidateTokenFailureException(`Token missing required scopes: ${missingScopes.join(', ')}`);
        }
        return true;
    }
    /**
     * Extract scopes from token payload
     *
     * @param {any} payload The token payload
     * @return {string[]} Array of scopes found in the token
     */
    extractScopesFromPayload(payload) {
        const scopes = payload.scopes;
        return Array.isArray(scopes)
            ? scopes.filter((scope) => { var _a; return !!((_a = scope.trim) === null || _a === void 0 ? void 0 : _a.call(scope)); })
            : [];
    }
    /**
     * Generates an M2M access token using the client credentials grant for the given clientId and clientSecret.
     *
     * @param {string} clientId - The client ID to authenticate with
     * @param {string} clientSecret - The client secret to authenticate with
     * @returns {Promise<string>} The access token string
     * @throws {ScalekitServerException} If the server returns an error response (e.g. invalid credentials)
     * @throws {ScalekitException} If a network, DNS, or timeout failure occurs, or if the access token is missing from the response
     */
    generateClientToken(clientId, clientSecret) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                const res = yield this.coreClient.authenticate(qs_1.default.stringify({
                    grant_type: scalekit_1.GrantType.ClientCredentials,
                    client_id: clientId,
                    client_secret: clientSecret,
                }));
                if (!((_a = res === null || res === void 0 ? void 0 : res.data) === null || _a === void 0 ? void 0 : _a.access_token)) {
                    throw new base_exception_1.ScalekitException('Missing access_token in authentication response');
                }
                return res.data.access_token;
            }
            catch (error) {
                if (error instanceof base_exception_1.ScalekitException) {
                    throw error;
                }
                if (error instanceof axios_1.AxiosError) {
                    if (error.response) {
                        throw base_exception_1.ScalekitServerException.promote(error.response);
                    }
                    throw new base_exception_1.ScalekitException(error);
                }
                throw new base_exception_1.ScalekitException(error);
            }
        });
    }
    /**
     * Generates an M2M access token using the stored client credentials (clientId and clientSecret
     * supplied to the ScalekitClient constructor).
     *
     * @returns {Promise<string>} The access token string
     */
    getClientAccessToken() {
        return this.generateClientToken(this.coreClient.clientId, this.coreClient.clientSecret);
    }
    /**
     * Obtains a new access token using a refresh token.
     *
     * Use this method to get a new access token when the current one expires, without requiring
     * the user to re-authenticate. This implements the OAuth 2.0 refresh token grant type.
     * The method returns both a new access token and a new refresh token (token rotation).
     *
     * @param {string} refreshToken - The refresh token obtained from a previous authentication
     *
     * @returns {Promise<RefreshTokenResponse>} Response containing:
     *   - accessToken: New access token for API authorization
     *   - refreshToken: New refresh token (the old one is invalidated)
     *
     * @throws {Error} When the refresh token is missing
     * @throws {Error} When the refresh token is invalid, expired, or revoked
     * @throws {Error} When the authentication server response is invalid
     *
     * @example
     * // Refresh tokens before they expire
     * async function refreshUserToken(userId) {
     *   try {
     *     const oldRefreshToken = await getStoredRefreshToken(userId);
     *
     *     const result = await scalekitClient.refreshAccessToken(oldRefreshToken);
     *
     *     // Store the new tokens (old refresh token is now invalid)
     *     await storeTokens(userId, {
     *       accessToken: result.accessToken,
     *       refreshToken: result.refreshToken
     *     });
     *
     *     return result.accessToken;
     *   } catch (error) {
     *     console.error('Token refresh failed:', error);
     *     // Redirect user to login
     *     throw new Error('Please log in again');
     *   }
     * }
     *
     * @example
     * // Automatic token refresh middleware
     * app.use(async (req, res, next) => {
     *   const accessToken = req.session.accessToken;
     *   const refreshToken = req.session.refreshToken;
     *
     *   // Check if access token is expired (decode JWT and check exp claim)
     *   if (isTokenExpired(accessToken) && refreshToken) {
     *     try {
     *       const result = await scalekitClient.refreshAccessToken(refreshToken);
     *       req.session.accessToken = result.accessToken;
     *       req.session.refreshToken = result.refreshToken;
     *     } catch (error) {
     *       return res.redirect('/login');
     *     }
     *   }
     *   next();
     * });
     *
     */
    refreshAccessToken(refreshToken) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!refreshToken) {
                throw new Error('Refresh token is required');
            }
            let res;
            try {
                res = yield this.coreClient.authenticate(qs_1.default.stringify({
                    grant_type: scalekit_1.GrantType.RefreshToken,
                    client_id: this.coreClient.clientId,
                    client_secret: this.coreClient.clientSecret,
                    refresh_token: refreshToken,
                }));
            }
            catch (error) {
                throw new Error(`Failed to refresh token: ${error instanceof Error ? error.message : 'Unknown error'}`);
            }
            if (!res || !res.data) {
                throw new Error('Invalid response from authentication server');
            }
            const { access_token, refresh_token } = res.data;
            // Validate that all required properties exist
            if (!access_token) {
                throw new Error('Missing access_token in authentication response');
            }
            if (!refresh_token) {
                throw new Error('Missing refresh_token in authentication response');
            }
            return {
                accessToken: access_token,
                refreshToken: refresh_token,
            };
        });
    }
}
exports.default = ScalekitClient;
//# sourceMappingURL=scalekit.js.map