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
Object.defineProperty(exports, "__esModule", { value: true });
const protobuf_1 = require("@bufbuild/protobuf");
const errors_1 = require("./errors");
const connected_accounts_pb_1 = require("./pkg/grpc/scalekit/v1/connected_accounts/connected_accounts_pb");
/**
 * Client for managing connected accounts for third-party integrations.
 *
 * This mirrors the Python SDK `ConnectedAccountsClient` and exposes a typed,
 * ergonomic API around the `ConnectedAccountService` to:
 * - list and search connected accounts
 * - create/update/delete connected accounts
 * - generate magic links for authorization
 * - fetch a connected account with or without its authentication details
 */
class ConnectedAccountsClient {
    constructor(grpcConnect, coreClient) {
        this.grpcConnect = grpcConnect;
        this.coreClient = coreClient;
        /** Alias for {@link getOrCreateConnectedAccount} — preferred name for upsert semantics. */
        this.upsertConnectedAccount = this.getOrCreateConnectedAccount.bind(this);
        this.client = this.grpcConnect.createClient(connected_accounts_pb_1.ConnectedAccountService);
    }
    /**
     * Lists connected accounts with optional filters and pagination.
     *
     * @param options Optional filtering and pagination parameters
     * @param options.query Text to search for (up to 100 characters). Matches anywhere in the
     *                      account identifier, the provider, the connection name and the
     *                      provider's display name, ignoring case. With `query`, only
     *                      `connector` and the paging options narrow the search;
     *                      `identifier`, `provider`, `connectionNames` and
     *                      `isOrgWideCredential` are not applied, so use those without it.
     * @param options.isOrgWideCredential For connections that share one credential across the
     *                      organization: `true` returns only the account that holds that
     *                      shared credential, `false` returns only the per-user accounts.
     *                      Leave it out to get both.
     * @throws {ScalekitServerException} If a network or server error occurs.
     */
    listConnectedAccounts(options) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d;
            return this.coreClient.connectExec(this.client.listConnectedAccounts, (0, protobuf_1.create)(connected_accounts_pb_1.ListConnectedAccountsRequestSchema, Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign({}, ((options === null || options === void 0 ? void 0 : options.organizationId) && {
                organizationId: options.organizationId,
            })), ((options === null || options === void 0 ? void 0 : options.userId) && { userId: options.userId })), (((_a = options === null || options === void 0 ? void 0 : options.connector) === null || _a === void 0 ? void 0 : _a.trim()) && {
                connector: options.connector.trim(),
            })), (((_b = options === null || options === void 0 ? void 0 : options.identifier) === null || _b === void 0 ? void 0 : _b.trim()) && {
                identifier: options.identifier.trim(),
            })), (((_c = options === null || options === void 0 ? void 0 : options.provider) === null || _c === void 0 ? void 0 : _c.trim()) && { provider: options.provider.trim() })), ((options === null || options === void 0 ? void 0 : options.pageSize) !== undefined && { pageSize: options.pageSize })), ((options === null || options === void 0 ? void 0 : options.pageToken) && { pageToken: options.pageToken })), ((options === null || options === void 0 ? void 0 : options.query) && { query: options.query })), (((_d = options === null || options === void 0 ? void 0 : options.connectionNames) === null || _d === void 0 ? void 0 : _d.length) && {
                connectionNames: options.connectionNames,
            })), ((options === null || options === void 0 ? void 0 : options.isOrgWideCredential) !== undefined && {
                isOrgWideCredential: options.isOrgWideCredential,
            }))));
        });
    }
    /**
     * Searches connected accounts in the environment by text, newest first.
     *
     * `query` matches, ignoring case, anywhere in the account's identifier, its
     * provider, its connection name or the provider's display name. A whole
     * connected account ID (`ca_...`) matches only that account. Results never
     * include credentials. A search that matches nothing resolves with an empty
     * `connectedAccounts` list and `totalSize` 0; it does not throw.
     *
     * Pagination: pass `nextPageToken` from the previous response as `pageToken`
     * to get the next page.
     *
     * @param params Search parameters.
     * @param params.query Text to search for. Required. The server accepts 3 to
     *   200 characters and sends it as given (no trimming).
     * @param params.pageSize Results per page. At most 30; leave it out, or pass
     *   0, for the server default of 10.
     * @param params.pageToken `nextPageToken` (or `prevPageToken`) from a previous
     *   response with the same `query`.
     * @param params.connectionId Only return accounts of this connection
     *   (`conn_...`).
     * @returns The matching accounts (`connectedAccounts`), `totalSize`, and the
     *   `nextPageToken` / `prevPageToken` page tokens (empty when there is no such
     *   page).
     * @throws {ScalekitValidationError} If `query` is missing or empty. No request
     *   is sent.
     * @throws {ScalekitBadRequestException} If the server rejects the arguments,
     *   for example a `query` shorter than 3 or longer than 200 characters, a
     *   `pageSize` over 30, a malformed `connectionId` or a `pageToken` it did not
     *   issue.
     * @throws {ScalekitServerException} If a network or server error occurs.
     *
     * @example
     * ```ts
     * const { connectedAccounts, nextPageToken } =
     *   await scalekit.connectedAccounts.searchConnectedAccounts({
     *     query: 'jane@acme.com',
     *     pageSize: 20,
     *   });
     * for (const account of connectedAccounts) {
     *   console.log(account.id, account.connector, account.identifier);
     * }
     * ```
     */
    searchConnectedAccounts(params) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = params === null || params === void 0 ? void 0 : params.query;
            if (typeof query !== 'string' || query === '') {
                throw new errors_1.ScalekitValidationError('query is required');
            }
            return this.coreClient.connectExec(this.client.searchConnectedAccounts, (0, protobuf_1.create)(connected_accounts_pb_1.SearchConnectedAccountsRequestSchema, Object.assign(Object.assign(Object.assign({ query }, (params.pageSize !== undefined && { pageSize: params.pageSize })), (params.pageToken && { pageToken: params.pageToken })), (params.connectionId && { connectionId: params.connectionId }))));
        });
    }
    /**
     * Creates a new connected account.
     *
     * @param params Connected account creation parameters
     * @throws {ScalekitServerException} If a network or server error occurs.
     */
    createConnectedAccount(params) {
        return __awaiter(this, void 0, void 0, function* () {
            const { connector, identifier, connectedAccount, organizationId, userId } = params;
            return this.coreClient.connectExec(this.client.createConnectedAccount, (0, protobuf_1.create)(connected_accounts_pb_1.CreateConnectedAccountRequestSchema, Object.assign(Object.assign({ connector,
                identifier,
                connectedAccount }, (organizationId && { organizationId })), (userId && { userId }))));
        });
    }
    /**
     * Gets an existing connected account by connector and identifier, or creates one if none exists.
     * Mirrors the Python SDK `get_or_create_connected_account`. When creating, the backend may require
     * valid authorization details; if omitted, a minimal payload is sent and the server may return
     * a validation error.
     *
     * @param params Get-or-create parameters
     * @param params.connector Connector identifier (required)
     * @param params.identifier Connected account identifier (required)
     * @param params.authorizationDetails Optional auth details for the create path (OAuth token or static auth)
     * @param params.organizationId Optional organization ID
     * @param params.userId Optional user ID
     * @param params.apiConfig Optional API config for the create path
     * @throws {ScalekitServerException} If a network or server error occurs.
     * @throws {ScalekitException} If connector or identifier is missing.
     */
    getOrCreateConnectedAccount(params) {
        return __awaiter(this, void 0, void 0, function* () {
            const { connector: rawConnector, identifier: rawIdentifier, authorizationDetails, organizationId, userId, apiConfig, } = params;
            const connector = rawConnector === null || rawConnector === void 0 ? void 0 : rawConnector.trim();
            const identifier = rawIdentifier === null || rawIdentifier === void 0 ? void 0 : rawIdentifier.trim();
            if (!connector) {
                throw new Error('connector is required');
            }
            if (!identifier) {
                throw new Error('identifier is required');
            }
            try {
                const getResponse = yield this.getConnectedAccountByIdentifier({
                    connector,
                    identifier,
                    organizationId,
                    userId,
                });
                // True upsert: if credentials were supplied, apply them regardless of
                // the account's current status (PENDING_AUTH, EXPIRED, DISCONNECTED, ACTIVE).
                if (authorizationDetails) {
                    const updateResponse = yield this.updateConnectedAccount({
                        connector,
                        identifier,
                        connectedAccount: (0, protobuf_1.create)(connected_accounts_pb_1.UpdateConnectedAccountSchema, Object.assign({ authorizationDetails: (0, protobuf_1.create)(connected_accounts_pb_1.AuthorizationDetailsSchema, authorizationDetails) }, (apiConfig != null && {
                            apiConfig: apiConfig,
                        }))),
                        organizationId,
                        userId,
                    });
                    return (0, protobuf_1.create)(connected_accounts_pb_1.CreateConnectedAccountResponseSchema, {
                        connectedAccount: updateResponse.connectedAccount,
                    });
                }
                return (0, protobuf_1.create)(connected_accounts_pb_1.CreateConnectedAccountResponseSchema, {
                    connectedAccount: getResponse.connectedAccount,
                });
            }
            catch (err) {
                if (!(err instanceof errors_1.ScalekitNotFoundException)) {
                    throw err;
                }
            }
            const resolvedAuthDetails = authorizationDetails
                ? (0, protobuf_1.create)(connected_accounts_pb_1.AuthorizationDetailsSchema, authorizationDetails)
                : (0, protobuf_1.create)(connected_accounts_pb_1.AuthorizationDetailsSchema, {
                    details: { case: 'oauthToken', value: (0, protobuf_1.create)(connected_accounts_pb_1.OauthTokenSchema, {}) },
                });
            const connectedAccountPayload = (0, protobuf_1.create)(connected_accounts_pb_1.CreateConnectedAccountSchema, Object.assign({ authorizationDetails: resolvedAuthDetails }, (apiConfig != null && {
                apiConfig: apiConfig,
            })));
            return this.createConnectedAccount({
                connector,
                identifier,
                connectedAccount: connectedAccountPayload,
                organizationId,
                userId,
            });
        });
    }
    /**
     * Updates an existing connected account.
     *
     * You can target the account either by `connectedAccountId` alone, or by the
     * combination of `connector` and `identifier`.
     *
     * @throws {ScalekitServerException} If a network or server error occurs.
     * @throws {ScalekitException} If required parameters are missing.
     */
    updateConnectedAccount(params) {
        return __awaiter(this, void 0, void 0, function* () {
            const { connector, identifier, connectedAccount, organizationId, userId, connectedAccountId, } = params;
            if (!connectedAccountId && !((connector === null || connector === void 0 ? void 0 : connector.trim()) && (identifier === null || identifier === void 0 ? void 0 : identifier.trim()))) {
                throw new Error('either connectedAccountId or connector + identifier is required');
            }
            return this.coreClient.connectExec(this.client.updateConnectedAccount, (0, protobuf_1.create)(connected_accounts_pb_1.UpdateConnectedAccountRequestSchema, Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign({}, ((connector === null || connector === void 0 ? void 0 : connector.trim()) && { connector: connector.trim() })), ((identifier === null || identifier === void 0 ? void 0 : identifier.trim()) && { identifier: identifier.trim() })), { connectedAccount }), (organizationId && { organizationId })), (userId && { userId })), (connectedAccountId && { id: connectedAccountId }))));
        });
    }
    /**
     * Deletes a connected account and revokes its credentials.
     *
     * You can target the account either by `connectedAccountId` alone, or by the
     * combination of `connector` and `identifier`.
     *
     * @throws {ScalekitServerException} If a network or server error occurs.
     * @throws {ScalekitException} If required parameters are missing.
     */
    deleteConnectedAccount(params) {
        return __awaiter(this, void 0, void 0, function* () {
            const { connector, identifier, organizationId, userId, connectedAccountId, } = params;
            if (!connectedAccountId && !((connector === null || connector === void 0 ? void 0 : connector.trim()) && (identifier === null || identifier === void 0 ? void 0 : identifier.trim()))) {
                throw new Error('either connectedAccountId or connector + identifier is required');
            }
            return this.coreClient.connectExec(this.client.deleteConnectedAccount, (0, protobuf_1.create)(connected_accounts_pb_1.DeleteConnectedAccountRequestSchema, Object.assign(Object.assign(Object.assign(Object.assign(Object.assign({}, ((connector === null || connector === void 0 ? void 0 : connector.trim()) && { connector: connector.trim() })), ((identifier === null || identifier === void 0 ? void 0 : identifier.trim()) && { identifier: identifier.trim() })), (organizationId && { organizationId })), (userId && { userId })), (connectedAccountId && { id: connectedAccountId }))));
        });
    }
    /**
     * Generates a time-limited magic link for connecting or re-authorizing a third-party account.
     *
     * @throws {ScalekitServerException} If a network or server error occurs.
     */
    getMagicLinkForConnectedAccount(params) {
        return __awaiter(this, void 0, void 0, function* () {
            const { connector, identifier, organizationId, userId, connectedAccountId, state, userVerifyUrl, } = params;
            return this.coreClient.connectExec(this.client.getMagicLinkForConnectedAccount, (0, protobuf_1.create)(connected_accounts_pb_1.GetMagicLinkForConnectedAccountRequestSchema, Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign({}, (connector && { connector })), (identifier && { identifier })), (organizationId && { organizationId })), (userId && { userId })), (connectedAccountId && { id: connectedAccountId })), (state && { state })), (userVerifyUrl && { userVerifyUrl }))));
        });
    }
    /**
     * Verifies the connected account user after OAuth callback.
     *
     * Called by the B2B app server with the `auth_request_id` from the user verify
     * redirect URL and the current user's identifier. Validates that the asserted
     * identifier matches the one stored on the auth request and activates the account.
     *
     * @throws {ScalekitServerException} If a network or server error occurs.
     */
    verifyConnectedAccountUser(params) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            const authRequestId = (_a = params.authRequestId) === null || _a === void 0 ? void 0 : _a.trim();
            const identifier = (_b = params.identifier) === null || _b === void 0 ? void 0 : _b.trim();
            if (!authRequestId) {
                throw new Error('authRequestId is required');
            }
            if (!identifier) {
                throw new Error('identifier is required');
            }
            return this.coreClient.connectExec(this.client.verifyConnectedAccountUser, (0, protobuf_1.create)(connected_accounts_pb_1.VerifyConnectedAccountUserRequestSchema, {
                authRequestId,
                identifier,
            }));
        });
    }
    /**
     * Retrieves complete authentication details for a connected account.
     *
     * This method returns sensitive credential information, so ensure you protect access
     * to this in your application.
     *
     * @throws {ScalekitServerException} If a network or server error occurs.
     * @throws {ScalekitNotFoundException} If no matching connected account is found.
     */
    getConnectedAccountByIdentifier(params) {
        return __awaiter(this, void 0, void 0, function* () {
            const { connector, identifier, organizationId, userId, connectedAccountId, } = params;
            return this.coreClient.connectExec(this.client.getConnectedAccountAuth, (0, protobuf_1.create)(connected_accounts_pb_1.GetConnectedAccountByIdentifierRequestSchema, Object.assign(Object.assign(Object.assign(Object.assign(Object.assign({}, (connector && { connector })), (identifier && { identifier })), (organizationId && { organizationId })), (userId && { userId })), (connectedAccountId && { id: connectedAccountId }))));
        });
    }
    /**
     * Gets a connected account without its credentials.
     *
     * Takes the same parameters as {@link getConnectedAccountByIdentifier} and
     * finds the account the same way, but the returned `connectedAccount` never
     * has `authorizationDetails` (no tokens or secrets); `apiConfig` and the other
     * fields are included. Use it to show or check an account's status where the
     * credentials are not needed. It needs only read access to connected accounts.
     *
     * The account is found by `connectedAccountId` when given (the other fields
     * are then ignored). Otherwise `connector` is required, together with
     * `identifier`, or with `organizationId` (optionally plus `userId`). The SDK
     * does not check this; the server rejects other combinations.
     *
     * Side effects: like {@link getConnectedAccountByIdentifier}, for an `ACTIVE`
     * account the server refreshes an expired access token and updates
     * `lastUsedAt`.
     *
     * @param params Lookup parameters.
     * @param params.connector Connection name (key). Required unless
     *   `connectedAccountId` is given.
     * @param params.identifier Your application's identifier for the end user.
     * @param params.organizationId Organization the account belongs to; used when
     *   `identifier` is not given.
     * @param params.userId Scalekit user the account belongs to; only together
     *   with `organizationId`.
     * @param params.connectedAccountId Connected account ID (`ca_...`).
     * @returns `{ connectedAccount }`, without `authorizationDetails`.
     * @throws {ScalekitBadRequestException} If the combination of parameters is
     *   not enough to find an account, or a value is malformed.
     * @throws {ScalekitNotFoundException} If no matching connector or connected
     *   account is found.
     * @throws {ScalekitServerException} If a network or server error occurs.
     *
     * @example
     * ```ts
     * import { ConnectorStatus } from '@scalekit-sdk/node';
     *
     * const { connectedAccount } =
     *   await scalekit.connectedAccounts.getConnectedAccountDetailsByIdentifier({
     *     connector: 'gmail',
     *     identifier: 'user_123',
     *   });
     * console.log(connectedAccount?.status === ConnectorStatus.ACTIVE);
     * ```
     */
    getConnectedAccountDetailsByIdentifier(params) {
        return __awaiter(this, void 0, void 0, function* () {
            const { connector, identifier, organizationId, userId, connectedAccountId, } = params;
            return this.coreClient.connectExec(this.client.getConnectedAccountDetails, (0, protobuf_1.create)(connected_accounts_pb_1.GetConnectedAccountByIdentifierRequestSchema, Object.assign(Object.assign(Object.assign(Object.assign(Object.assign({}, (connector && { connector })), (identifier && { identifier })), (organizationId && { organizationId })), (userId && { userId })), (connectedAccountId && { id: connectedAccountId }))));
        });
    }
}
exports.default = ConnectedAccountsClient;
//# sourceMappingURL=connected-accounts.js.map