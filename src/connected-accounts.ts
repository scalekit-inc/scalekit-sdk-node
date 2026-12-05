import { create, type MessageInitShape } from '@bufbuild/protobuf';
import type { Client } from '@connectrpc/connect';
import GrpcConnect from './connect';
import CoreClient from './core';
import {
  ScalekitException,
  ScalekitNotFoundException,
  ScalekitValidationError,
} from './errors';
import {
  AuthorizationDetails,
  AuthorizationDetailsSchema,
  ConnectedAccountService,
  CreateConnectedAccount,
  CreateConnectedAccountRequestSchema,
  CreateConnectedAccountResponse,
  CreateConnectedAccountResponseSchema,
  CreateConnectedAccountSchema,
  DeleteConnectedAccountRequestSchema,
  DeleteConnectedAccountResponse,
  GetConnectedAccountByIdentifierRequestSchema,
  GetConnectedAccountByIdentifierResponse,
  GetMagicLinkForConnectedAccountRequestSchema,
  GetMagicLinkForConnectedAccountResponse,
  ListConnectedAccountsRequestSchema,
  ListConnectedAccountsResponse,
  OauthTokenSchema,
  SearchConnectedAccountsRequestSchema,
  SearchConnectedAccountsResponse,
  UpdateConnectedAccount,
  UpdateConnectedAccountRequestSchema,
  UpdateConnectedAccountResponse,
  UpdateConnectedAccountSchema,
  VerifyConnectedAccountUserRequestSchema,
  VerifyConnectedAccountUserResponse,
} from './pkg/grpc/scalekit/v1/connected_accounts/connected_accounts_pb';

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
export default class ConnectedAccountsClient {
  private client: Client<typeof ConnectedAccountService>;

  constructor(
    private readonly grpcConnect: GrpcConnect,
    private readonly coreClient: CoreClient
  ) {
    this.client = this.grpcConnect.createClient(ConnectedAccountService);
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
  async listConnectedAccounts(options?: {
    organizationId?: string;
    userId?: string;
    connector?: string;
    identifier?: string;
    provider?: string;
    pageSize?: number;
    pageToken?: string;
    query?: string;
    connectionNames?: string[];
    isOrgWideCredential?: boolean;
  }): Promise<ListConnectedAccountsResponse> {
    return this.coreClient.connectExec(
      this.client.listConnectedAccounts,
      create(ListConnectedAccountsRequestSchema, {
        ...(options?.organizationId && {
          organizationId: options.organizationId,
        }),
        ...(options?.userId && { userId: options.userId }),
        ...(options?.connector?.trim() && {
          connector: options.connector.trim(),
        }),
        ...(options?.identifier?.trim() && {
          identifier: options.identifier.trim(),
        }),
        ...(options?.provider?.trim() && { provider: options.provider.trim() }),
        ...(options?.pageSize !== undefined && { pageSize: options.pageSize }),
        ...(options?.pageToken && { pageToken: options.pageToken }),
        ...(options?.query && { query: options.query }),
        ...(options?.connectionNames?.length && {
          connectionNames: options.connectionNames,
        }),
        // `false` is a real filter (per-user accounts only), so test for
        // undefined, not truthiness.
        ...(options?.isOrgWideCredential !== undefined && {
          isOrgWideCredential: options.isOrgWideCredential,
        }),
      })
    );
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
  async searchConnectedAccounts(params: {
    query: string;
    pageSize?: number;
    pageToken?: string;
    connectionId?: string;
  }): Promise<SearchConnectedAccountsResponse> {
    const query = params?.query;
    if (typeof query !== 'string' || query === '') {
      throw new ScalekitValidationError('query is required');
    }

    return this.coreClient.connectExec(
      this.client.searchConnectedAccounts,
      create(SearchConnectedAccountsRequestSchema, {
        query,
        ...(params.pageSize !== undefined && { pageSize: params.pageSize }),
        ...(params.pageToken && { pageToken: params.pageToken }),
        ...(params.connectionId && { connectionId: params.connectionId }),
      })
    );
  }

  /**
   * Creates a new connected account.
   *
   * @param params Connected account creation parameters
   * @throws {ScalekitServerException} If a network or server error occurs.
   */
  async createConnectedAccount(params: {
    connector: string;
    identifier: string;
    connectedAccount: CreateConnectedAccount;
    organizationId?: string;
    userId?: string;
  }): Promise<CreateConnectedAccountResponse> {
    const { connector, identifier, connectedAccount, organizationId, userId } =
      params;

    return this.coreClient.connectExec(
      this.client.createConnectedAccount,
      create(CreateConnectedAccountRequestSchema, {
        connector,
        identifier,
        connectedAccount,
        ...(organizationId && { organizationId }),
        ...(userId && { userId }),
      })
    );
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
  async getOrCreateConnectedAccount(params: {
    connector: string;
    identifier: string;
    authorizationDetails?: MessageInitShape<typeof AuthorizationDetailsSchema>;
    organizationId?: string;
    userId?: string;
    apiConfig?: Record<string, unknown>;
  }): Promise<CreateConnectedAccountResponse> {
    const {
      connector: rawConnector,
      identifier: rawIdentifier,
      authorizationDetails,
      organizationId,
      userId,
      apiConfig,
    } = params;

    const connector = rawConnector?.trim();
    const identifier = rawIdentifier?.trim();

    if (!connector) {
      throw new Error('connector is required');
    }
    if (!identifier) {
      throw new Error('identifier is required');
    }

    try {
      const getResponse = await this.getConnectedAccountByIdentifier({
        connector,
        identifier,
        organizationId,
        userId,
      });

      // True upsert: if credentials were supplied, apply them regardless of
      // the account's current status (PENDING_AUTH, EXPIRED, DISCONNECTED, ACTIVE).
      if (authorizationDetails) {
        const updateResponse = await this.updateConnectedAccount({
          connector,
          identifier,
          connectedAccount: create(UpdateConnectedAccountSchema, {
            authorizationDetails: create(
              AuthorizationDetailsSchema,
              authorizationDetails
            ),
            ...(apiConfig != null && {
              apiConfig: apiConfig as UpdateConnectedAccount['apiConfig'],
            }),
          }),
          organizationId,
          userId,
        });
        return create(CreateConnectedAccountResponseSchema, {
          connectedAccount: updateResponse.connectedAccount,
        });
      }

      return create(CreateConnectedAccountResponseSchema, {
        connectedAccount: getResponse.connectedAccount,
      });
    } catch (err) {
      if (!(err instanceof ScalekitNotFoundException)) {
        throw err;
      }
    }

    const resolvedAuthDetails: AuthorizationDetails = authorizationDetails
      ? create(AuthorizationDetailsSchema, authorizationDetails)
      : create(AuthorizationDetailsSchema, {
          details: { case: 'oauthToken', value: create(OauthTokenSchema, {}) },
        });

    const connectedAccountPayload = create(CreateConnectedAccountSchema, {
      authorizationDetails: resolvedAuthDetails,
      ...(apiConfig != null && {
        apiConfig: apiConfig as unknown as CreateConnectedAccount['apiConfig'],
      }),
    });

    return this.createConnectedAccount({
      connector,
      identifier,
      connectedAccount: connectedAccountPayload,
      organizationId,
      userId,
    });
  }

  /** Alias for {@link getOrCreateConnectedAccount} — preferred name for upsert semantics. */
  upsertConnectedAccount = this.getOrCreateConnectedAccount.bind(this);

  /**
   * Updates an existing connected account.
   *
   * You can target the account either by `connectedAccountId` alone, or by the
   * combination of `connector` and `identifier`.
   *
   * @throws {ScalekitServerException} If a network or server error occurs.
   * @throws {ScalekitException} If required parameters are missing.
   */
  async updateConnectedAccount(params: {
    connector?: string;
    identifier?: string;
    connectedAccount: UpdateConnectedAccount;
    organizationId?: string;
    userId?: string;
    connectedAccountId?: string;
  }): Promise<UpdateConnectedAccountResponse> {
    const {
      connector,
      identifier,
      connectedAccount,
      organizationId,
      userId,
      connectedAccountId,
    } = params;

    if (!connectedAccountId && !(connector?.trim() && identifier?.trim())) {
      throw new Error(
        'either connectedAccountId or connector + identifier is required'
      );
    }

    return this.coreClient.connectExec(
      this.client.updateConnectedAccount,
      create(UpdateConnectedAccountRequestSchema, {
        ...(connector?.trim() && { connector: connector.trim() }),
        ...(identifier?.trim() && { identifier: identifier.trim() }),
        connectedAccount,
        ...(organizationId && { organizationId }),
        ...(userId && { userId }),
        ...(connectedAccountId && { id: connectedAccountId }),
      })
    );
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
  async deleteConnectedAccount(params: {
    connector?: string;
    identifier?: string;
    organizationId?: string;
    userId?: string;
    connectedAccountId?: string;
  }): Promise<DeleteConnectedAccountResponse> {
    const {
      connector,
      identifier,
      organizationId,
      userId,
      connectedAccountId,
    } = params;

    if (!connectedAccountId && !(connector?.trim() && identifier?.trim())) {
      throw new Error(
        'either connectedAccountId or connector + identifier is required'
      );
    }

    return this.coreClient.connectExec(
      this.client.deleteConnectedAccount,
      create(DeleteConnectedAccountRequestSchema, {
        ...(connector?.trim() && { connector: connector.trim() }),
        ...(identifier?.trim() && { identifier: identifier.trim() }),
        ...(organizationId && { organizationId }),
        ...(userId && { userId }),
        ...(connectedAccountId && { id: connectedAccountId }),
      })
    );
  }

  /**
   * Generates a time-limited magic link for connecting or re-authorizing a third-party account.
   *
   * @throws {ScalekitServerException} If a network or server error occurs.
   */
  async getMagicLinkForConnectedAccount(params: {
    connector?: string;
    identifier?: string;
    organizationId?: string;
    userId?: string;
    connectedAccountId?: string;
    state?: string;
    userVerifyUrl?: string;
  }): Promise<GetMagicLinkForConnectedAccountResponse> {
    const {
      connector,
      identifier,
      organizationId,
      userId,
      connectedAccountId,
      state,
      userVerifyUrl,
    } = params;

    return this.coreClient.connectExec(
      this.client.getMagicLinkForConnectedAccount,
      create(GetMagicLinkForConnectedAccountRequestSchema, {
        ...(connector && { connector }),
        ...(identifier && { identifier }),
        ...(organizationId && { organizationId }),
        ...(userId && { userId }),
        ...(connectedAccountId && { id: connectedAccountId }),
        ...(state && { state }),
        ...(userVerifyUrl && { userVerifyUrl }),
      })
    );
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
  async verifyConnectedAccountUser(params: {
    authRequestId: string;
    identifier: string;
  }): Promise<VerifyConnectedAccountUserResponse> {
    const authRequestId = params.authRequestId?.trim();
    const identifier = params.identifier?.trim();

    if (!authRequestId) {
      throw new Error('authRequestId is required');
    }
    if (!identifier) {
      throw new Error('identifier is required');
    }

    return this.coreClient.connectExec(
      this.client.verifyConnectedAccountUser,
      create(VerifyConnectedAccountUserRequestSchema, {
        authRequestId,
        identifier,
      })
    );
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
  async getConnectedAccountByIdentifier(params: {
    connector?: string;
    identifier?: string;
    organizationId?: string;
    userId?: string;
    connectedAccountId?: string;
  }): Promise<GetConnectedAccountByIdentifierResponse> {
    const {
      connector,
      identifier,
      organizationId,
      userId,
      connectedAccountId,
    } = params;

    return this.coreClient.connectExec(
      this.client.getConnectedAccountAuth,
      create(GetConnectedAccountByIdentifierRequestSchema, {
        ...(connector && { connector }),
        ...(identifier && { identifier }),
        ...(organizationId && { organizationId }),
        ...(userId && { userId }),
        ...(connectedAccountId && { id: connectedAccountId }),
      })
    );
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
  async getConnectedAccountDetailsByIdentifier(params: {
    connector?: string;
    identifier?: string;
    organizationId?: string;
    userId?: string;
    connectedAccountId?: string;
  }): Promise<GetConnectedAccountByIdentifierResponse> {
    const {
      connector,
      identifier,
      organizationId,
      userId,
      connectedAccountId,
    } = params;

    return this.coreClient.connectExec(
      this.client.getConnectedAccountDetails,
      create(GetConnectedAccountByIdentifierRequestSchema, {
        ...(connector && { connector }),
        ...(identifier && { identifier }),
        ...(organizationId && { organizationId }),
        ...(userId && { userId }),
        ...(connectedAccountId && { id: connectedAccountId }),
      })
    );
  }
}
