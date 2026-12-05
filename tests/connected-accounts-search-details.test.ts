/**
 * `searchConnectedAccounts` and the credential-free connected account read
 * (`connectedAccounts.getConnectedAccountDetailsByIdentifier`,
 * `actions.getConnectedAccountDetails`).
 *
 * Offline tests, so no environment is needed: the real `ActionsClient` and
 * `ConnectedAccountsClient` reach mocked RPC methods through the real
 * `CoreClient.connectExec`.
 */
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { Code, ConnectError } from '@connectrpc/connect';
import { create } from '@bufbuild/protobuf';
import ScalekitClient from '../src/scalekit';
import ActionsClient from '../src/actions';
import ConnectedAccountsClient from '../src/connected-accounts';
import CoreClient from '../src/core';
import ToolsClient from '../src/tools';
import ConnectionClient from '../src/connection';
import McpClient from '../src/mcp';
import ProvidersClient from '../src/providers';
import {
  ScalekitBadRequestException,
  ScalekitInternalServerException,
  ScalekitNotFoundException,
  ScalekitValidationError,
} from '../src/errors';
import {
  ConnectedAccountForListSchema,
  ConnectedAccountSchema,
  GetConnectedAccountByIdentifierResponseSchema,
  SearchConnectedAccountsResponseSchema,
} from '../src/pkg/grpc/scalekit/v1/connected_accounts/connected_accounts_pb';
import type * as publicApi from '../src/index';

afterEach(() => {
  jest.restoreAllMocks();
});

function setup() {
  const rpc = {
    searchConnectedAccounts: jest.fn(async (_r: any, _o?: any) =>
      create(SearchConnectedAccountsResponseSchema, {
        connectedAccounts: [
          create(ConnectedAccountForListSchema, {
            id: 'ca_1',
            identifier: 'jane@acme.com',
            connector: 'gmail',
          }),
        ],
        totalSize: 1,
        nextPageToken: 'next',
      })
    ),
    getConnectedAccountDetails: jest.fn(async (_r: any, _o?: any) =>
      create(GetConnectedAccountByIdentifierResponseSchema, {
        connectedAccount: create(ConnectedAccountSchema, {
          id: 'ca_1',
          identifier: 'user_123',
          connector: 'gmail',
        }),
      })
    ),
    getConnectedAccountAuth: jest.fn(async (_r: any, _o?: any) =>
      create(GetConnectedAccountByIdentifierResponseSchema, {})
    ),
  };
  const grpcConnect = { createClient: () => rpc } as any;
  const coreClient = new CoreClient(
    'https://test.scalekit.dev',
    'client_id',
    'client_secret'
  );
  // Retries back off with real timers; make them instant.
  jest.spyOn(coreClient as any, 'sleep').mockResolvedValue(undefined);
  const connectedAccounts = new ConnectedAccountsClient(
    grpcConnect,
    coreClient
  );
  const actions = new ActionsClient(
    new ToolsClient(grpcConnect, coreClient),
    connectedAccounts,
    coreClient,
    new ConnectionClient(grpcConnect, coreClient),
    new McpClient(grpcConnect, coreClient),
    new ProvidersClient(grpcConnect, coreClient)
  );
  return { rpc, connectedAccounts, actions };
}

const sentRequest = (fn: jest.Mock<any>) => fn.mock.calls[0][0] as any;

describe('searchConnectedAccounts', () => {
  it.each(['connectedAccounts', 'actions'] as const)(
    '%s sends query, pageSize, pageToken and connectionId and returns the response',
    async (layer) => {
      const s = setup();

      const response = await s[layer].searchConnectedAccounts({
        query: 'jane',
        pageSize: 20,
        pageToken: 'tok',
        connectionId: 'conn_1',
      });

      expect(s.rpc.searchConnectedAccounts).toHaveBeenCalledTimes(1);
      expect(sentRequest(s.rpc.searchConnectedAccounts)).toMatchObject({
        query: 'jane',
        pageSize: 20,
        pageToken: 'tok',
        connectionId: 'conn_1',
      });
      // Management call: inherits the transport default deadline.
      expect(s.rpc.searchConnectedAccounts.mock.calls[0][1]).toBeUndefined();
      expect(response.totalSize).toBe(1);
      expect(response.nextPageToken).toBe('next');
      expect(response.connectedAccounts[0].id).toBe('ca_1');
    }
  );

  it.each(['connectedAccounts', 'actions'] as const)(
    '%s leaves optional fields at their defaults and sends query as given',
    async (layer) => {
      const s = setup();

      await s[layer].searchConnectedAccounts({ query: '  Jane ' });

      expect(sentRequest(s.rpc.searchConnectedAccounts)).toMatchObject({
        query: '  Jane ',
        pageSize: 0,
        pageToken: '',
        connectionId: '',
      });
    }
  );

  it('sends pageSize 0 when given explicitly', async () => {
    const s = setup();

    await s.connectedAccounts.searchConnectedAccounts({
      query: 'jane',
      pageSize: 0,
    });

    expect(sentRequest(s.rpc.searchConnectedAccounts).pageSize).toBe(0);
  });

  describe.each(['connectedAccounts', 'actions'] as const)('%s', (layer) => {
    it.each([[''], [undefined], [null], [42]])(
      'refuses query %p and sends nothing',
      async (query) => {
        const s = setup();

        await expect(
          s[layer].searchConnectedAccounts({ query } as any)
        ).rejects.toThrow(ScalekitValidationError);
        expect(s.rpc.searchConnectedAccounts).not.toHaveBeenCalled();
      }
    );

    it('refuses missing params and sends nothing', async () => {
      const s = setup();

      await expect(
        s[layer].searchConnectedAccounts(undefined as any)
      ).rejects.toThrow(ScalekitValidationError);
      expect(s.rpc.searchConnectedAccounts).not.toHaveBeenCalled();
    });

    it('passes a short or blank query to the server, which decides', async () => {
      const s = setup();

      await s[layer].searchConnectedAccounts({ query: 'ab' });
      await s[layer].searchConnectedAccounts({ query: '   ' });

      expect(s.rpc.searchConnectedAccounts).toHaveBeenCalledTimes(2);
    });
  });

  it('promotes InvalidArgument to ScalekitBadRequestException without retrying', async () => {
    const s = setup();
    s.rpc.searchConnectedAccounts.mockRejectedValue(
      new ConnectError('query too short', Code.InvalidArgument)
    );

    await expect(
      s.actions.searchConnectedAccounts({ query: 'ab' })
    ).rejects.toBeInstanceOf(ScalekitBadRequestException);
    expect(s.rpc.searchConnectedAccounts).toHaveBeenCalledTimes(1);
  });

  it('promotes Internal to ScalekitInternalServerException', async () => {
    const s = setup();
    s.rpc.searchConnectedAccounts.mockRejectedValue(
      new ConnectError('db', Code.Internal)
    );

    await expect(
      s.connectedAccounts.searchConnectedAccounts({ query: 'jane' })
    ).rejects.toBeInstanceOf(ScalekitInternalServerException);
  });

  it('returns an empty page for no match', async () => {
    const s = setup();
    s.rpc.searchConnectedAccounts.mockResolvedValueOnce(
      create(SearchConnectedAccountsResponseSchema, {})
    );

    const response = await s.actions.searchConnectedAccounts({
      query: 'nothing-matches',
    });

    expect(response.connectedAccounts).toEqual([]);
    expect(response.totalSize).toBe(0);
    expect(response.nextPageToken).toBe('');
  });
});

describe('connectedAccounts.getConnectedAccountDetailsByIdentifier', () => {
  it('calls the details RPC, not the one that returns credentials', async () => {
    const s = setup();

    const response =
      await s.connectedAccounts.getConnectedAccountDetailsByIdentifier({
        connector: 'gmail',
        identifier: 'user_123',
        organizationId: 'org_1',
        userId: 'usr_1',
        connectedAccountId: 'ca_1',
      });

    expect(s.rpc.getConnectedAccountAuth).not.toHaveBeenCalled();
    expect(s.rpc.getConnectedAccountDetails).toHaveBeenCalledTimes(1);
    expect(sentRequest(s.rpc.getConnectedAccountDetails)).toMatchObject({
      connector: 'gmail',
      identifier: 'user_123',
      organizationId: 'org_1',
      userId: 'usr_1',
      id: 'ca_1',
    });
    expect(response.connectedAccount?.id).toBe('ca_1');
    expect(response.connectedAccount?.authorizationDetails).toBeUndefined();
  });

  it('does no client-side checks: an empty lookup goes to the server', async () => {
    const s = setup();

    await s.connectedAccounts.getConnectedAccountDetailsByIdentifier({});

    expect(s.rpc.getConnectedAccountDetails).toHaveBeenCalledTimes(1);
    const request = sentRequest(s.rpc.getConnectedAccountDetails);
    expect(request.connector).toBeUndefined();
    expect(request.identifier).toBeUndefined();
    expect(request.id).toBeUndefined();
  });

  it('promotes NotFound to ScalekitNotFoundException', async () => {
    const s = setup();
    s.rpc.getConnectedAccountDetails.mockRejectedValue(
      new ConnectError('connected account not found', Code.NotFound)
    );

    await expect(
      s.connectedAccounts.getConnectedAccountDetailsByIdentifier({
        connector: 'gmail',
        identifier: 'nobody',
      })
    ).rejects.toBeInstanceOf(ScalekitNotFoundException);
  });
});

describe('actions.getConnectedAccountDetails', () => {
  it('maps connectionName to connector and trims like getConnectedAccount', async () => {
    const s = setup();

    await s.actions.getConnectedAccountDetails({
      connectionName: ' gmail ',
      identifier: ' user_123 ',
      organizationId: 'org_1',
      userId: 'usr_1',
    });

    expect(sentRequest(s.rpc.getConnectedAccountDetails)).toMatchObject({
      connector: 'gmail',
      identifier: 'user_123',
      organizationId: 'org_1',
      userId: 'usr_1',
    });
    expect(s.rpc.getConnectedAccountAuth).not.toHaveBeenCalled();
  });

  it.each([
    ['connectedAccountId alone', { connectedAccountId: 'ca_1' }],
    [
      'connectionName + identifier',
      { connectionName: 'gmail', identifier: 'user_123' },
    ],
    [
      'connectionName + organizationId',
      { connectionName: 'gmail', organizationId: 'org_1' },
    ],
    [
      'connectionName + organizationId + userId',
      { connectionName: 'gmail', organizationId: 'org_1', userId: 'usr_1' },
    ],
  ])('accepts %s', async (_name, params) => {
    const s = setup();

    await s.actions.getConnectedAccountDetails(params);

    expect(s.rpc.getConnectedAccountDetails).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['nothing', {}],
    ['connectionName alone', { connectionName: 'gmail' }],
    [
      'connectionName + userId without organizationId',
      { connectionName: 'gmail', userId: 'usr_1' },
    ],
    ['identifier without connectionName', { identifier: 'user_123' }],
    [
      'organizationId without connectionName',
      { organizationId: 'org_1', identifier: 'user_123' },
    ],
    [
      'blank values',
      { connectionName: '  ', identifier: ' ', connectedAccountId: ' ' },
    ],
  ])('refuses %s and sends nothing', async (_name, params) => {
    const s = setup();

    await expect(
      s.actions.getConnectedAccountDetails(params)
    ).rejects.toBeInstanceOf(ScalekitValidationError);
    expect(s.rpc.getConnectedAccountDetails).not.toHaveBeenCalled();
  });

  it('refuses missing params and sends nothing', async () => {
    const s = setup();

    await expect(
      s.actions.getConnectedAccountDetails(undefined as any)
    ).rejects.toBeInstanceOf(ScalekitValidationError);
    expect(s.rpc.getConnectedAccountDetails).not.toHaveBeenCalled();
  });

  it('promotes NotFound to ScalekitNotFoundException', async () => {
    const s = setup();
    s.rpc.getConnectedAccountDetails.mockRejectedValue(
      new ConnectError('connector not found', Code.NotFound)
    );

    await expect(
      s.actions.getConnectedAccountDetails({ connectedAccountId: 'ca_404' })
    ).rejects.toBeInstanceOf(ScalekitNotFoundException);
  });
});

describe('ScalekitClient', () => {
  it('exposes the new methods on connectedAccounts and actions', () => {
    const scalekit = new ScalekitClient(
      'https://test.scalekit.dev',
      'client_id',
      'client_secret'
    );

    expect(typeof scalekit.connectedAccounts.searchConnectedAccounts).toBe(
      'function'
    );
    expect(
      typeof scalekit.connectedAccounts.getConnectedAccountDetailsByIdentifier
    ).toBe('function');
    expect(typeof scalekit.actions.searchConnectedAccounts).toBe('function');
    expect(typeof scalekit.actions.getConnectedAccountDetails).toBe('function');
  });
});

describe('root type exports', () => {
  it('lets callers name the response types from the package root', () => {
    // Compile-time check: these names must resolve from src/index.ts.
    const search: publicApi.SearchConnectedAccountsResponse = create(
      SearchConnectedAccountsResponseSchema,
      {}
    );
    const item: publicApi.ConnectedAccountForList = create(
      ConnectedAccountForListSchema,
      {}
    );
    const details: publicApi.GetConnectedAccountByIdentifierResponse = create(
      GetConnectedAccountByIdentifierResponseSchema,
      {}
    );
    const account: publicApi.ConnectedAccount = create(
      ConnectedAccountSchema,
      {}
    );
    expect([search, item, details, account]).toHaveLength(4);
  });
});
