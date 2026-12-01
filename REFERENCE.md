## Table of Contents

- [Getting Started](#getting-started)
- [ScalekitClient](#scalekitclient)
- [Organizations](#organizations)
- [Connections](#connections)
- [Actions](#actions)
- [Domains](#domains)
- [Directories](#directories)
- [Users & Memberships](#users--memberships)
- [Sessions](#sessions)
- [Roles](#roles)
- [Permissions](#permissions)
- [Passwordless](#passwordless)
- [Auth](#auth)
- [Events](#events)
- [Resources](#resources)
- [Tools](#tools)
- [Actions](#actions)
- [Virtual MCP Servers](#virtual-mcp-servers)
- [Custom Connectors](#custom-connectors)
- [Trigger Events](#trigger-events)
- [WebAuthn](#webauthn)
- [Error Handling](#error-handling)
- [Type Definitions](#type-definitions)

## Getting Started

<details>
<summary><code>new ScalekitClient(envUrl, clientId, clientSecret)</code></summary>

#### 📝 Description
Initialize the Scalekit client to interact with all Scalekit API endpoints. This is the primary entry point for authentication services including SSO, SCIM, user management, roles, permissions, and passwordless authentication.

Find your Environment URL, Client ID, and Client Secret in Scalekit Dashboard → Developers (Settings) → API Credentials.

#### 🔌 Usage
```typescript
import { ScalekitClient } from '@scalekit-sdk/node';

const scalekitClient = new ScalekitClient(
  process.env.SCALEKIT_ENV_URL!,
  process.env.SCALEKIT_CLIENT_ID!,
  process.env.SCALEKIT_CLIENT_SECRET!
);
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| envUrl | `string` | Yes | The Scalekit environment URL (e.g., "https://yourorg.scalekit.com" or your configured custom domain like "https://auth.yourapp.ai") |
| clientId | `string` | Yes | Your Scalekit client ID from the Scalekit Dashboard |
| clientSecret | `string` | Yes | Your Scalekit client secret from the Scalekit Dashboard |

**Source**: [src/scalekit.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/scalekit.ts)

</details>

## ScalekitClient

<details><summary><code>client.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/scalekit.ts">getAuthorizationUrl</a>(redirectUri, options?) -> string</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Utility method to generate the OAuth 2.0 authorization URL to initiate the SSO authentication flow.

This method doesn't make any network calls but instead generates a fully formed Authorization URL as a string that you can redirect your users to initiate authentication.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
// Initiate Enterprise SSO authentication for a given org_id
const authUrl = scalekitClient.getAuthorizationUrl(
  'https://yourapp.com/auth/callback',
  {
    state: 'random-state-value',
    organizationId: 'org_123456'
  }
);
// Redirect user to authUrl
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**redirectUri:** `string` - The URL where users will be redirected after authentication. Must match one of the redirect URIs configured in your Scalekit dashboard.

</dd>
</dl>

<dl>
<dd>

**options:** `AuthorizationUrlOptions` - Optional configuration for the authorization request
- `scopes?: string[]` - OAuth scopes to request (default: ['openid', 'profile', 'email'])
- `state?: string` - Opaque value to maintain state between request and callback
- `nonce?: string` - String value used to associate a client session with an ID Token
- `loginHint?: string` - Hint about the login identifier the user might use
- `domainHint?: string` - Domain hint to identify which organization's IdP to use
- `connectionId?: string` - Specific SSO connection ID to use for authentication
- `organizationId?: string` - Organization ID to authenticate against
- `provider?: string` - Social login provider (e.g., 'google', 'github', 'microsoft')
- `codeChallenge?: string` - PKCE code challenge for enhanced security
- `codeChallengeMethod?: string` - Method used to generate the code challenge (S256)
- `prompt?: string` - Controls authentication behavior (e.g., 'login', 'consent', 'create')

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/scalekit.ts">authenticateWithCode</a>(code, redirectUri, options?) -> Promise&lt;AuthenticationResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Exchanges an authorization code for access tokens and user information.

This method completes the OAuth 2.0 authorization code flow by exchanging the code received in the callback for access tokens, ID tokens, and user profile information. Call this method in your redirect URI handler after receiving the authorization code.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
app.get('/auth/callback', async (req, res) => {
  const { code } = req.query;

  const result = await scalekitClient.authenticateWithCode(
    code,
    'https://yourapp.com/auth/callback'
  );

  req.session.accessToken = result.accessToken;
  req.session.user = result.user;

  res.redirect('/dashboard');
});
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**code:** `string` - The authorization code received in the callback URL after user authentication

</dd>
</dl>

<dl>
<dd>

**redirectUri:** `string` - The same redirect URI used in getAuthorizationUrl(). Must match exactly.

</dd>
</dl>

<dl>
<dd>

**options:** `AuthenticationOptions` - Optional authentication configuration
- `codeVerifier?: string` - PKCE code verifier to validate the code challenge (required if PKCE was used)

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/scalekit.ts">getIdpInitiatedLoginClaims</a>(idpInitiatedLoginToken, options?) -> Promise&lt;IdpInitiatedLoginClaims&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Extracts and validates claims from an IdP-initiated login token.

Use this method when handling IdP-initiated SSO flows, where the authentication is initiated from the identity provider's portal rather than your application. This validates the token and returns the necessary information to initiate a new SP Initiated SSO workflow.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
app.get('/auth/callback', async (req, res) => {
  const { idp_initiated_login } = req.query;

  if (idp_initiated_login) {
    const claims = await scalekitClient.getIdpInitiatedLoginClaims(idp_initiated_login);

    const authUrl = scalekitClient.getAuthorizationUrl(
      'https://yourapp.com/auth/callback',
      {
        connectionId: claims.connection_id,
        organizationId: claims.organization_id,
        loginHint: claims.login_hint,
        ...(claims.relay_state && { state: claims.relay_state })
      }
    );

    return res.redirect(authUrl);
  }
});
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**idpInitiatedLoginToken:** `string` - The token received in the 'idp_initiated_login' query parameter

</dd>
</dl>

<dl>
<dd>

**options:** `TokenValidationOptions` - Optional token validation configuration

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/scalekit.ts">validateAccessToken</a>(token, options?) -> Promise&lt;boolean&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Validates the access token and returns a boolean result.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const isValid = await scalekitClient.validateAccessToken(token);
if (isValid) {
  // Token is valid, proceed with request
}
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**token:** `string` - The token to be validated

</dd>
</dl>

<dl>
<dd>

**options:** `TokenValidationOptions` - Optional validation options for issuer, audience, and scopes

`options.issuer` accepts a `string` or a `string[]`. With an array, the token is valid if its `iss` claim exactly equals any entry, e.g. `issuer: [envUrl, `${envUrl}/resources/res_123`]`. An unset, empty-string or empty-array issuer skips the issuer check.

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/scalekit.ts">getLogoutUrl</a>(options?) -> string</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Returns the logout URL that can be used to log out the user.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const logoutUrl = scalekitClient.getLogoutUrl({
  postLogoutRedirectUri: 'https://example.com',
  state: 'some-state'
});
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**options:** `LogoutUrlOptions` - Logout URL options
- `idTokenHint?: string` - The ID Token previously issued to the client
- `postLogoutRedirectUri?: string` - URL to redirect after logout
- `state?: string` - Opaque value to maintain state between request and callback

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details>
<summary><code>client.validateAccessToken(token, options?) -> Promise&lt;boolean&gt;</code></summary>

#### 📝 Description
Validate an access token to ensure it's authentic and hasn't expired. This method performs signature verification and checks token validity against Scalekit's public keys.

#### 🔌 Usage
```typescript
const isValid = await scalekitClient.validateAccessToken(accessToken);
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| token | `string` | Yes | The access token to validate |
| options | `TokenValidationOptions` | No | Optional validation options |

**Returns**: `Promise<boolean>` - True if the token is valid, false otherwise.

**Source**: [src/scalekit.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/scalekit.ts)

</details>

<details>
<summary><code>client.getLogoutUrl(options?) -> string</code></summary>

#### 📝 Description
Generate the OAuth 2.0 logout URL to end the user's session and redirect them after logout.

#### 🔌 Usage
```typescript
const logoutUrl = scalekitClient.getLogoutUrl({
  postLogoutRedirectUri: 'https://example.com',
  state: 'some-state'
});
// Redirect user to logoutUrl
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| options | `LogoutUrlOptions` | No | Optional logout options |

**Returns**: `string` - The complete logout URL.

**Source**: [src/scalekit.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/scalekit.ts)

</details>

<details>
<summary><code>client.refreshAccessToken(refreshToken) -> Promise&lt;RefreshTokenResponse&gt;</code></summary>

#### 📝 Description
Refresh an expired access token using a valid refresh token. This exchanges the refresh token for a new access token and optionally a new refresh token.

#### 🔌 Usage
```typescript
const result = await scalekitClient.refreshAccessToken(oldRefreshToken);
// Store the new tokens
await storeTokens(userId, {
  accessToken: result.accessToken,
  refreshToken: result.refreshToken
});
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| refreshToken | `string` | Yes | The refresh token to use for obtaining new tokens |

**Returns**: `Promise<RefreshTokenResponse>` - Object containing new access token and optionally new refresh token.

**Source**: [src/scalekit.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/scalekit.ts)

</details>

<details>
<summary><code>client.validateToken(token, options?) -> Promise&lt;T&gt;</code></summary>

#### 📝 Description
Decode and validate a JWT token, returning the payload. This method verifies the token's signature and claims.

#### 🔌 Usage
```typescript
const payload = await scalekitClient.validateToken(accessToken);
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| token | `string` | Yes | The JWT token to validate |
| options | `TokenValidationOptions` | No | Optional validation options |

**Returns**: `Promise<T>` - The decoded token payload.

**Source**: [src/scalekit.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/scalekit.ts)

</details>

<details>
<summary><code>client.verifyScopes(token, requiredScopes) -> boolean</code></summary>

#### 📝 Description
Verify that a token contains all required scopes. This checks if the token's scope claim includes the specified scopes.

#### 🔌 Usage
```typescript
const hasScopes = scalekitClient.verifyScopes(accessToken, ['read:user', 'write:user']);
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| token | `string` | Yes | The JWT token to check |
| requiredScopes | `string[]` | Yes | Array of required scopes |

**Returns**: `boolean` - True if the token has all required scopes.

**Source**: [src/scalekit.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/scalekit.ts)

</details>

<details><summary><code>client.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/scalekit.ts">verifyWebhookPayload</a>(secret, headers, payload) -> boolean</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Verifies the authenticity and integrity of webhook payloads from Scalekit.

Use this method to validate webhook requests from Scalekit by verifying the HMAC signature. This ensures the webhook was sent by Scalekit and hasn't been tampered with. The method checks the signature and timestamp to prevent replay attacks (5-minute tolerance window).
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
app.post('/webhooks/scalekit', express.raw({ type: 'application/json' }), (req, res) => {
  const secret = process.env.SCALEKIT_WEBHOOK_SECRET;
  const headers = req.headers;
  const payload = req.body.toString();

  const isValid = scalekitClient.verifyWebhookPayload(secret, headers, payload);

  if (isValid) {
    const event = JSON.parse(payload);

    switch (event.type) {
      case 'user.created':
        console.log('New user created:', event.data);
        break;
      case 'connection.enabled':
        console.log('Connection enabled:', event.data);
        break;
    }

    res.status(200).send('Webhook received');
  }
});
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**secret:** `string` - Your webhook signing secret from the Scalekit dashboard (format: 'whsec_...')

</dd>
</dl>

<dl>
<dd>

**headers:** `Record<string, string>` - The HTTP headers from the webhook request

</dd>
</dl>

<dl>
<dd>

**payload:** `string` - The raw webhook request body as a string

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/scalekit.ts">verifyInterceptorPayload</a>(secret, headers, payload) -> boolean</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Verifies the authenticity and integrity of interceptor payloads from Scalekit.

Use this method to validate HTTP interceptor requests from Scalekit by verifying the HMAC signature. This ensures the interceptor payload was sent by Scalekit and hasn't been tampered with.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const isValid = scalekitClient.verifyInterceptorPayload(secret, headers, payload);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**secret:** `string` - Your interceptor signing secret from Scalekit Dashboard

</dd>
</dl>

<dl>
<dd>

**headers:** `Record<string, string>` - The HTTP headers from the interceptor request

</dd>
</dl>

<dl>
<dd>

**payload:** `string` - The raw interceptor request body as a string

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Connections

<details>
<summary><strong>Connections</strong> - Manage SSO connections, identity providers and environment-scoped (AgentKit app) connections</summary>

Access via `scalekitClient.connection`.

<details>
<summary><code>connection.getConnection(id) -> Promise&lt;GetConnectionResponse&gt;</code></summary>

#### 📝 Description
Retrieves a specific SSO connection by ID.

#### 🔌 Usage
```typescript
const connection = await scalekitClient.connection.getConnection('conn_123');
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | `string` | Yes | Connection ID |

**Returns**: `Promise<GetConnectionResponse>` - Connection details.

**Source**: [src/connection.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/connection.ts)

</details>

<details>
<summary><code>connection.listConnections(options?) -> Promise&lt;ListConnectionsResponse&gt;</code></summary>

#### 📝 Description
Lists all SSO connections with pagination.

#### 🔌 Usage
```typescript
const response = await scalekitClient.connection.listConnections({ pageSize: 10 });
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| options | `{ pageSize?: number; pageToken?: string }` | No | Pagination options |

**Returns**: `Promise<ListConnectionsResponse>` - Paginated connections.

**Source**: [src/connection.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/connection.ts)

</details>

<details>
<summary><code>connection.listAppConnections(params?) -> Promise&lt;ListAppConnectionsResponse&gt;</code></summary>

#### 📝 Description
Lists the environment's app-level connections, including AgentKit app connections created with `createEnvironmentConnection`. Unlike `listConnections`, these are not scoped to an organization.

#### 🔌 Usage
```typescript
const response = await scalekitClient.connection.listAppConnections({ pageSize: 30 });
for (const connection of response.connections) {
  console.log(connection.id, connection.provider);
}
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| params | `{ pageSize?: number; pageToken?: string; provider?: string; query?: string }` | No | Pagination and filtering. `pageSize` is capped at 30; a larger value fails with `[invalid_argument] Validation error`. `provider` filters by provider key (case-sensitive) |

**Returns**: `Promise<ListAppConnectionsResponse>` - Paginated app connections, with `nextPageToken`, `prevPageToken` and `totalSize`.

**Source**: [src/connection.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/connection.ts)

</details>

<details>
<summary><code>connection.listConnectionsByDomain(domain, options?) -> Promise&lt;ListConnectionsResponse&gt;</code></summary>

#### 📝 Description
Lists connections filtered by domain.

#### 🔌 Usage
```typescript
const response = await scalekitClient.connection.listConnectionsByDomain('example.com');
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| domain | `string` | Yes | Domain to filter by |
| options | `{ pageSize?: number; pageToken?: string }` | No | Pagination options |

**Returns**: `Promise<ListConnectionsResponse>` - Filtered connections.

**Source**: [src/connection.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/connection.ts)

</details>

<details>
<summary><code>connection.enableConnection(connectionId) -> Promise&lt;MessageShape&lt;typeof EmptySchema&gt;&gt;</code></summary>

#### 📝 Description
Enables an SSO connection.

#### 🔌 Usage
```typescript
await scalekitClient.connection.enableConnection('conn_123');
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| connectionId | `string` | Yes | Connection ID |

**Returns**: `Promise<MessageShape<typeof EmptySchema>>` - Empty on success.

**Source**: [src/connection.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/connection.ts)

</details>

<details>
<summary><code>connection.disableConnection(connectionId) -> Promise&lt;MessageShape&lt;typeof EmptySchema&gt;&gt;</code></summary>

#### 📝 Description
Disables an SSO connection.

#### 🔌 Usage
```typescript
await scalekitClient.connection.disableConnection('conn_123');
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| connectionId | `string` | Yes | Connection ID |

**Returns**: `Promise<MessageShape<typeof EmptySchema>>` - Empty on success.

**Source**: [src/connection.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/connection.ts)

</details>

<details>
<summary><code>connection.createEnvironmentConnection(connection, flags?) -> Promise&lt;CreateConnectionResponse&gt;</code></summary>

#### 📝 Description
**Preview.** Creates an environment-scoped connection, such as an AgentKit app connection for a connector. It has no organization. `POST /api/v1/connections`; requires a workspace client and `sso:write`.

#### 🔌 Usage
```typescript
import { ConnectionType } from '@scalekit-sdk/node';

const { connection } = await scalekitClient.connection.createEnvironmentConnection(
  { providerKey: '<CONNECTOR_IDENTIFIER>', type: ConnectionType.OAUTH },
  { isApp: true }
);
const connectionName = connection!.keyId; // pass to the actions methods
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| connection | `CreateConnection` | Yes | `providerKey` (the connector identifier) and `type` |
| flags | `Flags` | No | Pass `{ isApp: true }` for an AgentKit app connection |

**Returns**: `Promise<CreateConnectionResponse>` - The created connection. Its `keyId` is the connection name.

**Source**: [src/connection.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/connection.ts)

</details>

<details>
<summary><code>connection.getEnvironmentConnection(connectionId) -> Promise&lt;GetConnectionResponse&gt;</code></summary>

#### 📝 Description
**Preview.** Retrieves an environment-scoped connection by ID. `GET /api/v1/connections/{connection_id}`; accepts a workspace or actions-portal client and needs `sso:read`.

#### 🔌 Usage
```typescript
const { connection } = await scalekitClient.connection.getEnvironmentConnection('conn_123');
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| connectionId | `string` | Yes | Connection ID |

**Returns**: `Promise<GetConnectionResponse>` - Connection details.

**Source**: [src/connection.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/connection.ts)

</details>

<details>
<summary><code>connection.updateEnvironmentConnection(connectionId, connection) -> Promise&lt;UpdateConnectionResponse&gt;</code></summary>

#### 📝 Description
**Preview.** Updates the OAuth settings of an environment-scoped connection. `PATCH /api/v1/connections/{connection_id}`; requires a workspace client and `sso:write`.

Despite the `PATCH` verb, the server requires `type`, `providerKey` and `keyId` on every call, so read the connection first and send them back alongside what you are changing. Fields you leave out keep their stored values. On an app connection `settings` is the only field an update actually changes — every other field is accepted and then discarded.

#### 🔌 Usage
```typescript
import { ConnectionType } from '@scalekit-sdk/node';

const { connection: current } =
  await scalekitClient.connection.getEnvironmentConnection('conn_123');
if (current?.settings.case !== 'oauthConfig') throw new Error('not an OAuth connection');

await scalekitClient.connection.updateEnvironmentConnection('conn_123', {
  type: ConnectionType.OAUTH,
  providerKey: current.providerKey,
  keyId: current.keyId,
  settings: {
    case: 'oauthConfig',
    value: { ...current.settings.value, scopes: ['openid', 'email', 'profile'] },
  },
});
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| connectionId | `string` | Yes | Connection ID |
| connection | `UpdateConnection` | Yes | The connection to store. `type`, `providerKey` and `keyId` are required on every call; `settings` is a oneof taking `{ case, value }` |

**Returns**: `Promise<UpdateConnectionResponse>` - The updated connection.

**Source**: [src/connection.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/connection.ts)

</details>

</details>

## Actions

<details>
<summary><strong>Actions</strong> - Agent actions: execute tools, manage connected accounts, and list app connections</summary>

Access via `scalekitClient.actions`. This namespace composes the tools and connected-accounts clients and exposes a consumer-friendly surface for AgentKit workflows. Input params use friendly names (e.g. `connectionName`) that are mapped to the underlying request fields.

<details>
<summary><code>actions.listConnections(options?) -> Promise&lt;ListAppConnectionsResult&gt;</code></summary>

#### 📝 Description
Lists app-level connections (tool/provider integrations) with pagination and optional provider filtering. Returns a normalized shape: `providerKey` is exposed as `provider`, `keyId` as `connectionName`, and `type`/`status` are decoded from their protobuf enums to string names (e.g. `"OAUTH"`, `"COMPLETED"`). This is distinct from `connection.listConnections`, which lists SSO connections scoped to an organization.

#### 🔌 Usage
```typescript
// List app connections
const res = await scalekitClient.actions.listConnections({ pageSize: 20 });
res.connections.forEach((c) =>
  console.log(c.provider, c.connectionName, c.status)
);

// Filter by provider key (case-sensitive, e.g. "SALESFORCE", "GMAIL")
const salesforce = await scalekitClient.actions.listConnections({
  provider: 'SALESFORCE',
});

// Paginate through all results
let pageToken: string | undefined;
const all = [];
do {
  const page = await scalekitClient.actions.listConnections({ pageSize: 30, pageToken });
  all.push(...page.connections);
  pageToken = page.nextPageToken || undefined;
} while (pageToken);
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| options | `{ pageSize?: number; pageToken?: string; provider?: string }` | No | `pageSize` max 30; `provider` filters on the case-sensitive provider key (not the enum name) |

**Returns**: `Promise<ListAppConnectionsResult>` - `{ connections: AppConnection[]; nextPageToken: string; prevPageToken: string; totalSize: number }`, where each `AppConnection` is `{ id, type, status, enabled, provider, connectionName, createdAt? }`.

**Source**: [src/actions.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/actions.ts)

</details>

<details>
<summary><code>actions.executeTool(params) -> Promise&lt;ExecuteToolResponse&gt;</code></summary>

#### 📝 Description
Executes a tool on behalf of a connected account.

#### 🔌 Usage
```typescript
const response = await scalekitClient.actions.executeTool({
  toolName: 'gmail_fetch_mails',
  toolInput: { max_results: 5 },
  identifier: 'default',
  connector: 'GMAIL',
});
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| params.toolName | `string` | Yes | Name of the tool to execute |
| params.toolInput | `Record<string, unknown>` | Yes | Input payload passed to the tool |
| params.identifier | `string` | No | Connected-account identifier |
| params.connectedAccountId | `string` | No | Connected-account ID |
| params.connector | `string` | No | Connector / connection name |
| params.organizationId | `string` | No | Organization ID |
| params.userId | `string` | No | User ID |

**Returns**: `Promise<ExecuteToolResponse>` - Execution result including `executionId` and `data`.

**Source**: [src/actions.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/actions.ts)

</details>

<details>
<summary><code>actions.request(params) -> Promise&lt;AxiosResponse&gt;</code></summary>

#### 📝 Description
Makes a proxied REST API call on behalf of a connected account.

#### 🔌 Usage
```typescript
const response = await scalekitClient.actions.request({
  connectionName: 'GMAIL',
  identifier: 'default',
  path: '/gmail/v1/users/me/profile',
  method: 'GET',
});
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| params.connectionName | `string` | Yes | Connector / connection name |
| params.identifier | `string` | Yes | Connected-account identifier |
| params.path | `string` | Yes | Provider API path (leading `/` optional) |
| params.method | `string` | No | HTTP method (defaults to `GET`) |
| params.queryParams | `Record<string, unknown>` | No | Query string parameters |
| params.body | `unknown` | No | Request body |
| params.formData | `Record<string, unknown>` | No | Form-encoded body |
| params.headers | `Record<string, string>` | No | Additional request headers |
| params.timeoutMs | `number` | No | Per-call timeout (defaults to 30000) |

**Returns**: `Promise<AxiosResponse>` - The raw proxied HTTP response.

**Source**: [src/actions.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/actions.ts)

</details>

<details>
<summary><code>actions.getAuthorizationLink(params) -> Promise&lt;GetMagicLinkForConnectedAccountResponse&gt;</code></summary>

#### 📝 Description
Gets an authorization magic link for a connected account.

#### 🔌 Usage
```typescript
const { link } = await scalekitClient.actions.getAuthorizationLink({
  connectionName: 'GMAIL',
  identifier: 'default',
  state: 'csrf-token',
  userVerifyUrl: 'https://yourapp.com/auth/callback',
});
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| params.connectionName | `string` | No | Connector / connection name |
| params.identifier | `string` | No | Connected-account identifier |
| params.connectedAccountId | `string` | No | Connected-account ID |
| params.organizationId | `string` | No | Organization ID |
| params.userId | `string` | No | User ID |
| params.state | `string` | No | Opaque state echoed back on callback |
| params.userVerifyUrl | `string` | No | Redirect URL after authorization |

**Returns**: `Promise<GetMagicLinkForConnectedAccountResponse>` - Contains the authorization `link`.

**Source**: [src/actions.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/actions.ts)

</details>

<details>
<summary><code>actions.verifyConnectedAccountUser(params) -> Promise&lt;VerifyConnectedAccountUserResponse&gt;</code></summary>

#### 📝 Description
Verifies the connected-account user after the OAuth callback, activating the account once the asserted identifier is confirmed.

#### 🔌 Usage
```typescript
await scalekitClient.actions.verifyConnectedAccountUser({
  authRequestId: 'req_123',
  identifier: 'user_123',
});
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| params.authRequestId | `string` | Yes | Auth request ID from the user-verify redirect URL |
| params.identifier | `string` | Yes | The current user's identifier |

**Returns**: `Promise<VerifyConnectedAccountUserResponse>`

**Source**: [src/actions.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/actions.ts)

</details>

<details>
<summary><code>actions.listConnectedAccounts(options?) -> Promise&lt;ListConnectedAccountsResponse&gt;</code></summary>

#### 📝 Description
Lists connected accounts with optional filters.

#### 🔌 Usage
```typescript
const response = await scalekitClient.actions.listConnectedAccounts({
  connectionName: 'GMAIL',
  pageSize: 20,
});
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| options.connectionName | `string` | No | Connector / connection name |
| options.identifier | `string` | No | Connected-account identifier |
| options.provider | `string` | No | Provider filter |
| options.organizationId | `string` | No | Organization ID |
| options.userId | `string` | No | User ID |
| options.pageSize | `number` | No | Page size |
| options.pageToken | `string` | No | Pagination cursor |
| options.query | `string` | No | Free-text query |

**Returns**: `Promise<ListConnectedAccountsResponse>` - Paginated connected accounts.

**Source**: [src/actions.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/actions.ts)

</details>

<details>
<summary><code>actions.getConnectedAccount(params) -> Promise&lt;GetConnectedAccountByIdentifierResponse&gt;</code></summary>

#### 📝 Description
Gets a connected account. Requires either `connectedAccountId` or both `connectionName` + `identifier`.

#### 🔌 Usage
```typescript
const response = await scalekitClient.actions.getConnectedAccount({
  connectionName: 'GMAIL',
  identifier: 'default',
});
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| params.connectionName | `string` | Conditional | Connector name (with `identifier`) |
| params.identifier | `string` | Conditional | Connected-account identifier (with `connectionName`) |
| params.connectedAccountId | `string` | Conditional | Connected-account ID (alternative to name + identifier) |
| params.organizationId | `string` | No | Organization ID |
| params.userId | `string` | No | User ID |

**Returns**: `Promise<GetConnectedAccountByIdentifierResponse>`

**Source**: [src/actions.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/actions.ts)

</details>

<details>
<summary><code>actions.createConnectedAccount(params) -> Promise&lt;CreateConnectedAccountResponse&gt;</code></summary>

#### 📝 Description
Creates a new connected account.

#### 🔌 Usage
```typescript
const response = await scalekitClient.actions.createConnectedAccount({
  connectionName: 'GMAIL',
  identifier: 'user_123',
  authorizationDetails,
});
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| params.connectionName | `string` | Yes | Connector / connection name |
| params.identifier | `string` | Yes | Connected-account identifier |
| params.authorizationDetails | `CreateConnectedAccount['authorizationDetails']` | Yes | Authorization details (e.g. OAuth token, static auth) |
| params.organizationId | `string` | No | Organization ID |
| params.userId | `string` | No | User ID |
| params.apiConfig | `Record<string, unknown>` | No | Provider-specific API configuration |

**Returns**: `Promise<CreateConnectedAccountResponse>`

**Source**: [src/actions.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/actions.ts)

</details>

<details>
<summary><code>actions.getOrCreateConnectedAccount(params) -> Promise&lt;CreateConnectedAccountResponse&gt;</code></summary>

#### 📝 Description
Gets an existing connected account or creates one if it doesn't exist. Also available as `actions.upsertConnectedAccount` (alias with upsert semantics).

#### 🔌 Usage
```typescript
const response = await scalekitClient.actions.getOrCreateConnectedAccount({
  connectionName: 'GMAIL',
  identifier: 'user_123',
});
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| params.connectionName | `string` | Yes | Connector / connection name |
| params.identifier | `string` | Yes | Connected-account identifier |
| params.authorizationDetails | `CreateConnectedAccount['authorizationDetails']` | No | Authorization details |
| params.organizationId | `string` | No | Organization ID |
| params.userId | `string` | No | User ID |
| params.apiConfig | `Record<string, unknown>` | No | Provider-specific API configuration |

**Returns**: `Promise<CreateConnectedAccountResponse>`

**Source**: [src/actions.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/actions.ts)

</details>

<details>
<summary><code>actions.updateConnectedAccount(params) -> Promise&lt;UpdateConnectedAccountResponse&gt;</code></summary>

#### 📝 Description
Updates an existing connected account. Requires either `connectedAccountId` or both `connectionName` + `identifier`.

#### 🔌 Usage
```typescript
const response = await scalekitClient.actions.updateConnectedAccount({
  connectionName: 'GMAIL',
  identifier: 'user_123',
  authorizationDetails,
});
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| params.connectionName | `string` | Conditional | Connector name (with `identifier`) |
| params.identifier | `string` | Conditional | Connected-account identifier (with `connectionName`) |
| params.connectedAccountId | `string` | Conditional | Connected-account ID (alternative to name + identifier) |
| params.authorizationDetails | `UpdateConnectedAccount['authorizationDetails']` | No | Updated authorization details |
| params.apiConfig | `UpdateConnectedAccount['apiConfig']` | No | Updated provider-specific API configuration |
| params.organizationId | `string` | No | Organization ID |
| params.userId | `string` | No | User ID |

**Returns**: `Promise<UpdateConnectedAccountResponse>`

**Source**: [src/actions.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/actions.ts)

</details>

<details>
<summary><code>actions.deleteConnectedAccount(params) -> Promise&lt;DeleteConnectedAccountResponse&gt;</code></summary>

#### 📝 Description
Deletes a connected account. Requires either `connectedAccountId` or both `connectionName` + `identifier`.

#### 🔌 Usage
```typescript
await scalekitClient.actions.deleteConnectedAccount({
  connectionName: 'GMAIL',
  identifier: 'user_123',
});
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| params.connectionName | `string` | Conditional | Connector name (with `identifier`) |
| params.identifier | `string` | Conditional | Connected-account identifier (with `connectionName`) |
| params.connectedAccountId | `string` | Conditional | Connected-account ID (alternative to name + identifier) |
| params.organizationId | `string` | No | Organization ID |
| params.userId | `string` | No | User ID |

**Returns**: `Promise<DeleteConnectedAccountResponse>`

**Source**: [src/actions.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/actions.ts)

</details>

</details>

## Domains

<details>
<summary><strong>Domains</strong> - Manage verified domains for organizations</summary>

Access via `scalekitClient.domain`.

<details>
<summary><code>domain.createDomain(domain) -> Promise&lt;CreateDomainResponse&gt;</code></summary>

#### 📝 Description
Creates and verifies a new domain for an organization.

#### 🔌 Usage
```typescript
const response = await scalekitClient.domain.createDomain('example.com');
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| domain | `string` | Yes | Domain name to create |

**Returns**: `Promise<CreateDomainResponse>` - Created domain.

**Source**: [src/domain.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/domain.ts)

</details>

<details>
<summary><code>domain.getDomain(domain) -> Promise&lt;GetDomainResponse&gt;</code></summary>

#### 📝 Description
Retrieves domain information.

#### 🔌 Usage
```typescript
const response = await scalekitClient.domain.getDomain('example.com');
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| domain | `string` | Yes | Domain name |

**Returns**: `Promise<GetDomainResponse>` - Domain details.

**Source**: [src/domain.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/domain.ts)

</details>

<details>
<summary><code>domain.listDomains(options?) -> Promise&lt;ListDomainsResponse&gt;</code></summary>

#### 📝 Description
Lists all domains with pagination.

#### 🔌 Usage
```typescript
const response = await scalekitClient.domain.listDomains({ pageSize: 10 });
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| options | `{ pageSize?: number; pageToken?: string }` | No | Pagination options |

**Returns**: `Promise<ListDomainsResponse>` - Paginated domains.

**Source**: [src/domain.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/domain.ts)

</details>

<details>
<summary><code>domain.deleteDomain(domain) -> Promise&lt;MessageShape&lt;typeof EmptySchema&gt;&gt;</code></summary>

#### 📝 Description
Deletes a domain.

#### 🔌 Usage
```typescript
await scalekitClient.domain.deleteDomain('example.com');
```

#### ⚙️ Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| domain | `string` | Yes | Domain name to delete |

**Returns**: `Promise<MessageShape<typeof EmptySchema>>` - Empty on success.

**Source**: [src/domain.ts](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/domain.ts)

</details>

</details>

## Error Handling

### Exception Hierarchy

Scalekit SDK uses a typed exception hierarchy rooted at `ScalekitException`:

- `ScalekitException` (base)
  - `ScalekitValidateTokenFailureException` - Token validation failures
  - `ScalekitValidationError` - An invalid method argument, raised before any request is sent
  - `ScalekitAbortError` - The caller's `AbortSignal` cancelled the call
  - `ScalekitServerException` - HTTP errors (400-599)
    - Specific subclasses for each status code (400, 401, 403, 404, 409, 422, 429, 500, 502, 503, 504)
    - `ScalekitGatewayTimeoutException`
      - `ScalekitUploadTimeoutException` - An `actions.uploadResumable` request timed out
    - `ScalekitUploadHttpException` - An `actions.uploadResumable` request got an HTTP error
      - `ScalekitUploadSessionExpiredException` - The upload session expired or no longer exists
  - `ScalekitUploadConnectionException` - An `actions.uploadResumable` request got no response
  - `ScalekitUploadProtocolException` - A response broke the resumable-upload protocol
  - `WebhookVerificationError` - Webhook signature verification failures
    - `ScalekitTriggerEventParseError` - A trigger event whose signature is valid but whose body is not a readable trigger event

### Usage Example

```typescript
import { ScalekitServerException } from '@scalekit-sdk/node';

try {
  const result = await scalekitClient.organization.getOrganization('invalid_id');
} catch (error) {
  if (error instanceof ScalekitServerException) {
    console.log('HTTP Status:', error.httpStatus);
    console.log('Error Code:', error.errorCode);
    console.log('Message:', error.message);
  }
}
```

### ScalekitServerException Properties

- `grpcStatus`: gRPC status code
- `httpStatus`: HTTP status code (e.g., 404)
- `errorCode`: Scalekit error code
- `message`: Error message
- `errDetails`: Additional error details
- `unpackedDetails`: Unpacked protobuf details

## Type Definitions

### Authentication Types

- `AuthorizationUrlOptions`: Options for generating auth URLs
- `AuthenticationOptions`: Options for authentication
- `AuthenticationResponse`: Response from authentication
- `TokenValidationOptions`: Options for token validation
- `LogoutUrlOptions`: Options for logout URLs
- `RefreshTokenResponse`: Response from token refresh

### User Types

- `User`: User object
- `Identity`: User identity
- `IdpInitiatedLoginClaims`: Claims from IdP-initiated login

### Organization Types

- `CreateUserRequest`: Request to create user
- `UpdateUserRequest`: Request to update user
- `OrganizationSettings`: Organization settings

### Grant Types

- `GrantType`: OAuth grant types

### AgentKit Types

- `ConnectorStatus`: Numeric status on `connectedAccount.status` (`ACTIVE`, `EXPIRED`, `PENDING_AUTH`, `PENDING_VERIFICATION`, `DISCONNECTED`). Compare against these constants, not raw numbers.
- `ConnectorType`: Numeric `connectedAccount.authorizationType` (`OAUTH`, `API_KEY`, `BASIC_AUTH`, `BEARER_TOKEN`, `OAUTH_M2M`, and others)
- `ToolReadinessState`: Per-connection readiness on `searchTools` results (`READY`, `NEEDS_CONNECTION`, `NEEDS_REAUTH`)
- `McpConfig`, `McpConfigConnectionToolMapping`: A Virtual MCP server configuration and its connection-to-tool mappings
- `ProviderType`: Connector kind filter for `listProviders` (`DEFAULT`, `CUSTOM`, `ALL`)
- `Provider`: A connector, built-in or custom. `authPatterns` is decoded into `AuthPattern[]`, so it can be passed back to `updateCustomProvider`. `openapiSpecUrl` is the spec a connector was created from, and empty for any other connector
- `CreateCustomProviderParams`, `UpdateCustomProviderParams`: The parameters of `createCustomProvider` (exactly one of `proxyUrl` and `openapiSpecUrl`) and `updateCustomProvider`
- `AuthPattern`, `AuthField`: Hand-written types for custom connector `authPatterns`
- `ToolCollectionRun`, `SkippedTool`: A tool collection run, and one operation it skipped. `ToolCollectionRun.skippedTools` is `skippedToolsJson` parsed
- `ToolCollectionRunStatus`: String constants for `ToolCollectionRun.status` (`QUEUED`, `PROCESSING`, `COMPLETED`, `FAILED`). A status the SDK does not know yet arrives as a plain string
- `ConnectionType`, `ConnectionProvider`, `ConnectionAuthMode`: Numeric enums on a connection's `type`, `provider` and `authMode`
- `Connection`, `CreateConnection`, `UpdateConnection`, `Flags`: Environment connection shapes used by `createEnvironmentConnection` and `updateEnvironmentConnection`
- `TriggerEvent`: A verified trigger event returned by `verifyTriggerEvent` and `actions.triggers.verifyEvent`
- `DeliveryScope` (`ACCOUNT`, `CONNECTION`), `DetectionMode` (`WEBHOOK`, `POLL`), `PayloadState` (`FULL`, `REFERENCE`): String constants for the matching `TriggerEvent` fields. Values the SDK does not know yet arrive as plain strings
- `TriggerEventVerifyParams`, `TriggerEventHeaders`: The parameters of `verifyTriggerEvent`
- `JsonValue`, `JsonObject`: Any JSON value, and a JSON object

## Organizations

<details><summary><code>client.organization.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/organization.ts">createOrganization</a>(name, options?) -> Promise&lt;CreateOrganizationResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates a new organization (tenant) in your Scalekit application.

Organizations represent your B2B customers. Each organization can have its own SSO connections, users, and configuration. Use the external ID to map Scalekit organizations to your internal system's identifiers.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const org = await scalekitClient.organization.createOrganization(
  'Acme Corporation',
  { externalId: 'customer_12345' }
);

console.log('Organization ID:', org.organization.id);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**name:** `string` - Display name for the organization

</dd>
</dl>

<dl>
<dd>

**options:** `object` - Optional configuration
- `externalId?: string` - Your system's unique identifier for this organization

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.organization.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/organization.ts">listOrganization</a>(options?) -> Promise&lt;ListOrganizationsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Retrieves a paginated list of all organizations in your Scalekit environment.

This method returns all organizations with support for pagination. Use this to display a list of your B2B customers, search for organizations, or perform bulk operations.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.organization.listOrganization({
  pageSize: 20
});

console.log('Organizations:', response.organizations);
console.log('Total:', response.totalSize);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**options:** `object` - Optional pagination parameters
- `pageSize?: number` - Number of organizations to return per page (default: 10, max: 100)
- `pageToken?: string` - Token for retrieving the next page of results

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.organization.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/organization.ts">getOrganization</a>(id) -> Promise&lt;GetOrganizationResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Retrieves detailed information about a specific organization using its Scalekit ID.

Use this method to fetch complete organization details including display name, region, metadata, settings, and configuration.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.organization.getOrganization('org_12345');
const org = response.organization;

console.log('Organization:', org.displayName);
console.log('External ID:', org.externalId);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**id:** `string` - The Scalekit-generated organization identifier (format: "org_...")

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.organization.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/organization.ts">getOrganizationByExternalId</a>(externalId) -> Promise&lt;GetOrganizationResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Retrieves detailed information about an organization using your system's external identifier.

This is particularly useful when you need to look up an organization using your own internal identifiers rather than Scalekit's ID.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.organization.getOrganizationByExternalId('customer_12345');
const org = response.organization;

console.log('Scalekit ID:', org.id);
console.log('Organization:', org.displayName);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**externalId:** `string` - Your system's unique identifier for the organization

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.organization.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/organization.ts">updateOrganization</a>(id, organization) -> Promise&lt;UpdateOrganizationResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Updates an organization's properties using its Scalekit ID.

Use this method to modify an organization's display name, external ID, or custom metadata. Only the fields you specify in the update object will be changed.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.organization.updateOrganization('org_12345', {
  displayName: 'Acme Corporation (Updated)',
  metadata: {
    industry: 'Technology',
    size: 'Enterprise'
  }
});
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**id:** `string` - The Scalekit organization identifier (format: "org_...")

</dd>
</dl>

<dl>
<dd>

**organization:** `PartialMessage<UpdateOrganization>` - Object containing fields to update

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.organization.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/organization.ts">updateOrganizationByExternalId</a>(externalId, organization) -> Promise&lt;UpdateOrganizationResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Updates an organization's properties using your system's external identifier.

This method provides the same functionality as updateOrganization but allows you to reference the organization using your own internal identifier.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.organization.updateOrganizationByExternalId(
  'customer_12345',
  { displayName: 'New Company Name' }
);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**externalId:** `string` - Your system's unique identifier for the organization

</dd>
</dl>

<dl>
<dd>

**organization:** `PartialMessage<UpdateOrganization>` - Object containing fields to update

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.organization.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/organization.ts">deleteOrganization</a>(organizationId) -> Promise&lt;Empty&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Permanently deletes an organization from your Scalekit environment.

This operation removes the organization and all associated data including SSO connections, users, and settings. This action cannot be undone, so use with caution.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await scalekitClient.organization.deleteOrganization('org_12345');
console.log('Organization deleted successfully');
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**organizationId:** `string` - The Scalekit organization identifier to delete

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.organization.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/organization.ts">generatePortalLink</a>(organizationId) -> Promise&lt;Link&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates a single use Admin Portal URL valid for 1 minute.

Once the generated admin portal URL is accessed or rendered, a temporary session of 6 hours is created to allow the admin to update SSO/SCIM configuration.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
app.get('/admin/sso-settings', async (req, res) => {
  const organizationId = req.user.organizationId;

  const link = await scalekitClient.organization.generatePortalLink(organizationId);

  res.redirect(link.location);
});
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**organizationId:** `string` - The Scalekit organization ID

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.organization.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/organization.ts">updateOrganizationSettings</a>(organizationId, settings) -> Promise&lt;GetOrganizationResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Updates configuration settings and feature flags for an organization.

Use this method to enable or disable organization-level features such as SSO configuration, directory synchronization, session management, and other organization-specific settings.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.organization.updateOrganizationSettings('org_12345', {
  features: [
    { name: 'sso', enabled: true },
    { name: 'directory_sync', enabled: true }
  ]
});
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**organizationId:** `string` - The Scalekit organization identifier

</dd>
</dl>

<dl>
<dd>

**settings:** `OrganizationSettings` - Configuration settings object

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.organization.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/organization.ts">upsertUserManagementSettings</a>(organizationId, settings) -> Promise&lt;OrganizationUserManagementSettings | undefined&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates or updates user management settings for an organization.

This method allows you to configure user-related constraints and policies at the organization level, such as setting a maximum number of allowed users.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const settings = await scalekitClient.organization.upsertUserManagementSettings(
  'org_12345',
  { maxAllowedUsers: 100 }
);

console.log('Max users allowed:', settings?.maxAllowedUsers);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**organizationId:** `string` - The Scalekit organization identifier

</dd>
</dl>

<dl>
<dd>

**settings:** `OrganizationUserManagementSettingsInput` - User management configuration

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Connections

<details><summary><code>client.connection.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/connection.ts">getConnection</a>(organizationId, id) -> Promise&lt;GetConnectionResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Retrieves complete configuration and status details for a specific SSO connection.

Use this method to fetch comprehensive information about an organization's SSO connection, including provider settings, protocol details (SAML/OIDC), enabled status, and configuration metadata.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.connection.getConnection(
  'org_123456',
  'conn_abc123'
);

const conn = response.connection;
console.log('Provider:', conn.provider);
console.log('Type:', conn.type);
console.log('Status:', conn.enabled ? 'Enabled' : 'Disabled');
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**organizationId:** `string` - The organization ID that owns the connection

</dd>
</dl>

<dl>
<dd>

**id:** `string` - The connection identifier to retrieve

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.connection.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/connection.ts">listConnectionsByDomain</a>(domain) -> Promise&lt;ListConnectionsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists all SSO connections associated with a specific email domain.

Use this method to discover which organizations have SSO configured for a particular domain. This is useful for implementing domain-based SSO routing where users are automatically directed to their organization's SSO based on their email domain.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.connection.listConnectionsByDomain('acme.com');

if (response.connections.length > 0) {
  console.log('SSO available for domain acme.com');
  const connection = response.connections[0];
  console.log('Organization:', connection.organizationId);
}
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**domain:** `string` - The email domain to search for (e.g., "acme.com")

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.connection.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/connection.ts">listAppConnections</a>(params?) -> Promise&lt;ListAppConnectionsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the app-level connections configured for the environment, including the AgentKit app connections created with `createEnvironmentConnection`. Unlike `listConnections`, which returns an organization's SSO connections, these belong to the environment and have no organization.

Results are paginated. `pageSize` is capped at 30 by the server; a larger value fails with `[invalid_argument] Validation error`, which does not name the field.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
// Find an AgentKit app connection by id, following pagination
let pageToken: string | undefined;
do {
  const response = await scalekitClient.connection.listAppConnections({
    pageSize: 30,
    pageToken,
  });
  const match = response.connections.find((c) => c.id === 'conn_abc123');
  if (match) {
    console.log(match.id, match.provider);
    break;
  }
  pageToken = response.nextPageToken || undefined;
} while (pageToken);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**params?:** `object` - Optional pagination and filtering:
- `pageSize?: number` - Connections per page (max 30)
- `pageToken?: string` - Token from a previous response
- `provider?: string` - Filter by provider key, case-sensitive (e.g. `"GMAIL"`)
- `query?: string` - Free-text search

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.connection.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/connection.ts">listConnections</a>(organizationId) -> Promise&lt;ListConnectionsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists all SSO connections configured for an organization.

Retrieves all enterprise SSO connections (SAML, OIDC) that have been configured for the specified organization.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.connection.listConnections('org_123456');

console.log(`Found ${response.connections.length} connections`);
response.connections.forEach(conn => {
  console.log(`- ${conn.provider} (${conn.type}): ${conn.enabled ? 'Enabled' : 'Disabled'}`);
});
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**organizationId:** `string` - The organization ID

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.connection.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/connection.ts">enableConnection</a>(organizationId, id) -> Promise&lt;ToggleConnectionResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Enables an SSO connection for an organization.

Activates a previously disabled or newly configured SSO connection, allowing users from the organization to authenticate using this identity provider.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.connection.enableConnection(
  'org_123456',
  'conn_abc123'
);

console.log('Connection enabled:', response.connection.enabled);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**organizationId:** `string` - The organization ID

</dd>
</dl>

<dl>
<dd>

**id:** `string` - The connection ID to enable

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.connection.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/connection.ts">disableConnection</a>(organizationId, id) -> Promise&lt;ToggleConnectionResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Disables an SSO connection for an organization.

Deactivates an SSO connection, preventing users from authenticating via this identity provider. Existing user sessions remain valid.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.connection.disableConnection(
  'org_123456',
  'conn_abc123'
);

console.log('Connection disabled:', !response.connection.enabled);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**organizationId:** `string` - The organization ID

</dd>
</dl>

<dl>
<dd>

**id:** `string` - The connection ID to disable

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.connection.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/connection.ts">createEnvironmentConnection</a>(connection, flags?) -> Promise&lt;CreateConnectionResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates an environment-scoped connection. Unlike `createConnection`, which creates an SSO connection owned by an organization, this connection belongs to the environment itself.

Use it for AgentKit app connections: pass `flags: { isApp: true }` and set `providerKey` to the connector's identifier, such as a custom connector's `provider.identifier`. The returned connection's `keyId` is the connection name that the AgentKit methods on `actions` take.

**Preview:** the underlying `CreateEnvironmentConnection` RPC is marked preview in the API and may change. It maps to `POST /api/v1/connections`, requires a workspace client, and needs the `sso:write` permission.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
import { ConnectionType } from '@scalekit-sdk/node';

// 1. Create a custom OAuth connector (or look one up with listProviders)
const { provider } = await scalekitClient.actions.providers.createCustomProvider({
  displayName: 'Custom Pylon MCP',
  description: 'Pylon integration via MCP',
  proxyUrl: 'https://mcp.usepylon.com',
  authPatterns: [
    {
      type: 'OAUTH',
      display_name: 'OAuth 2.1',
      description: 'Authenticate via browser OAuth.',
      is_mcp: true,
      oauth_config: {},
    },
  ],
});

// 2. Create an AgentKit app connection for it
const created = await scalekitClient.connection.createEnvironmentConnection(
  { providerKey: provider!.identifier, type: ConnectionType.OAUTH },
  { isApp: true }
);
const connectionId = created.connection!.id;

// 3. Fetch it by id; keyId is the connection name AgentKit uses
const { connection } =
  await scalekitClient.connection.getEnvironmentConnection(connectionId);
const connectionName = connection!.keyId!;

// 4. Send the user an authorization link for that connection
const { link } = await scalekitClient.actions.getAuthorizationLink({
  connectionName,
  identifier: 'user_123',
});
console.log(connectionName, link);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**connection:** `CreateConnection` - The connection to create, as a plain object:
- `providerKey: string` - Identifier of the connector the connection is for, e.g. a custom connector's `provider.identifier`
- `type: ConnectionType` - Authentication type, e.g. `ConnectionType.OAUTH`
- `keyId?: string` - Connection name; generated when omitted
- `authMode?: ConnectionAuthMode` - Whether each user connects their own account (`USER`) or shares one (`ORG_WIDE`)

</dd>
</dl>
<dl>
<dd>

**flags?:** `Flags` - Optional flags:
- `isApp?: boolean` - Set to `true` for an AgentKit app connection
- `isLogin?: boolean` - Leave unset for AgentKit app connections

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.connection.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/connection.ts">getEnvironmentConnection</a>(connectionId) -> Promise&lt;GetConnectionResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Retrieves an environment-scoped connection by id, such as an AgentKit app connection created with `createEnvironmentConnection`. For an organization's SSO connection, use `getConnection` instead.

**Preview:** the underlying `GetEnvironmentConnection` RPC is marked preview in the API and may change. It maps to `GET /api/v1/connections/{connection_id}`, accepts a workspace or actions-portal client, and needs the `sso:read` permission.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const { connection } =
  await scalekitClient.connection.getEnvironmentConnection('conn_abc123');

console.log(connection?.keyId, connection?.providerKey, connection?.enabled);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**connectionId:** `string` - The connection identifier (format: `conn_...`)

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.connection.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/connection.ts">updateEnvironmentConnection</a>(connectionId, connection) -> Promise&lt;UpdateConnectionResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Updates the OAuth settings of an environment-scoped connection created with `createEnvironmentConnection`. Organization SSO connections are not updated through this method.

Despite the `PATCH` verb, the server validates the whole connection rather than merging a partial one. Read the connection with `getEnvironmentConnection` first, then send `type`, `providerKey` and `keyId` back alongside what you are changing. Each missing field fails differently, and none of the errors name the method:

- no `keyId` -> `[invalid_argument] keyId is required`
- no `providerKey` -> `[invalid_argument] Validation error`
- no `type` -> `[internal] error converting connection`

On an AgentKit app connection `settings` is the only field an update actually changes. `provider`, `uiButtonTitle`, `debugEnabled`, `configurationType` and `attributeMapping` are all accepted and then discarded: the call succeeds and the stored values do not move. Change those from the Scalekit dashboard instead.

**Preview:** the underlying `UpdateEnvironmentConnection` RPC is marked preview in the API and may change. It maps to `PATCH /api/v1/connections/{connection_id}`, requires a workspace client, and needs the `sso:write` permission.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
// Narrow the OAuth scopes on an app connection
import { ConnectionType } from '@scalekit-sdk/node';

const { connection: current } =
  await scalekitClient.connection.getEnvironmentConnection('conn_abc123');
if (current?.settings.case !== 'oauthConfig') {
  throw new Error('not an OAuth connection');
}

const { connection } = await scalekitClient.connection.updateEnvironmentConnection(
  'conn_abc123',
  {
    type: ConnectionType.OAUTH,
    providerKey: current.providerKey,
    keyId: current.keyId,
    settings: {
      case: 'oauthConfig',
      value: { ...current.settings.value, scopes: ['openid', 'email', 'profile'] },
    },
  }
);

console.log(connection?.settings.value);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**connectionId:** `string` - The connection identifier (format: `conn_...`)

</dd>
</dl>
<dl>
<dd>

**connection:** `UpdateConnection` - The connection to store, as a plain object. `type`, `providerKey` and `keyId` are required on every call. `settings` is a protobuf oneof, so it takes `{ case: 'oauthConfig', value: {...} }`

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Users

<details><summary><code>client.user.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/user.ts">createUserAndMembership</a>(organizationId, options) -> Promise&lt;CreateUserAndMembershipResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates a new user and adds them as a member of an organization in a single operation.

This is the primary method for user provisioning. It creates the user account and establishes their membership in the specified organization. Optionally sends an invitation email to the user.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.user.createUserAndMembership(
  'org_123456',
  {
    email: 'john.doe@company.com',
    userProfile: {
      firstName: 'John',
      lastName: 'Doe'
    },
    sendInvitationEmail: true,
    metadata: {
      department: 'Engineering'
    }
  }
);

console.log('User created:', response.user.id);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**organizationId:** `string` - The organization ID to add the user to

</dd>
</dl>

<dl>
<dd>

**options:** `CreateUserRequest` - User creation configuration
- `email: string` - User's email address (required)
- `userProfile?: object` - User profile information
- `metadata?: Record<string, string>` - Custom metadata
- `sendInvitationEmail?: boolean` - Whether to send invitation email

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.user.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/user.ts">getUser</a>(userId) -> Promise&lt;GetUserResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Retrieves comprehensive details about a specific user including their profile and memberships.

Use this method to fetch complete user information including their organization memberships, roles, profile details, and custom metadata.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.user.getUser('usr_123456');
const user = response.user;

console.log('User:', user.email);
console.log('Name:', user.userProfile?.firstName, user.userProfile?.lastName);
console.log('Organizations:', user.memberships?.length);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**userId:** `string` - The Scalekit-generated user identifier

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.user.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/user.ts">listUsers</a>(options?) -> Promise&lt;ListUsersResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Retrieves a paginated list of all users across your Scalekit environment.

This method returns all users in your environment regardless of organization membership.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.user.listUsers({
  pageSize: 20
});

console.log('Users:', response.users.length);
console.log('Total users:', response.totalSize);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**options:** `object` - Optional pagination parameters
- `pageSize?: number` - Number of users to return per page (10-100)
- `pageToken?: string` - Token for retrieving the next page

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.user.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/user.ts">updateUser</a>(userId, options) -> Promise&lt;UpdateUserResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Updates a user's profile information and custom metadata.

Use this method to modify user profile details such as name or to update custom metadata associated with the user.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.user.updateUser('usr_123456', {
  userProfile: {
    firstName: 'John',
    lastName: 'Smith'
  },
  metadata: {
    department: 'Engineering',
    title: 'Senior Developer'
  }
});
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**userId:** `string` - The Scalekit user identifier

</dd>
</dl>

<dl>
<dd>

**options:** `UpdateUserRequestType` - Object containing fields to update

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.user.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/user.ts">deleteUser</a>(userId) -> Promise&lt;Empty&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Permanently deletes a user from your Scalekit environment.

This operation removes the user's profile, all organization memberships, and related data. This action is irreversible.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await scalekitClient.user.deleteUser('usr_123456');
console.log('User deleted successfully');
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**userId:** `string` - The Scalekit user identifier to delete

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.user.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/user.ts">createMembership</a>(organizationId, userId, options?) -> Promise&lt;CreateMembershipResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Adds an existing user as a member of a new organization with specified roles.

Use this method to grant organization access to users who already have accounts in your Scalekit environment.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.user.createMembership(
  'org_123456',
  'usr_789012',
  {
    roles: ['admin'],
    sendInvitationEmail: true
  }
);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**organizationId:** `string` - The organization ID to add the user to

</dd>
</dl>

<dl>
<dd>

**userId:** `string` - The user ID to add as a member

</dd>
</dl>

<dl>
<dd>

**options:** `object` - Optional membership configuration
- `roles?: string[]` - Array of role names
- `metadata?: Record<string, string>` - Custom metadata
- `sendInvitationEmail?: boolean` - Whether to send invitation email

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.user.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/user.ts">deleteMembership</a>(organizationId, userId) -> Promise&lt;Empty&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Removes a user's membership from a specific organization.

This operation revokes the user's access to the specified organization while keeping their user account intact.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await scalekitClient.user.deleteMembership('org_123456', 'usr_789012');
console.log('User removed from organization');
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**organizationId:** `string` - The organization ID to remove the user from

</dd>
</dl>

<dl>
<dd>

**userId:** `string` - The user ID to remove

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.user.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/user.ts">updateMembership</a>(organizationId, userId, options?) -> Promise&lt;UpdateMembershipResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Updates a user's roles and metadata within a specific organization.

Use this method to modify a user's permissions by changing their assigned roles or to update membership-specific metadata.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.user.updateMembership(
  'org_123456',
  'usr_789012',
  { roles: ['admin'] }
);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**organizationId:** `string` - The organization ID

</dd>
</dl>

<dl>
<dd>

**userId:** `string` - The user ID

</dd>
</dl>

<dl>
<dd>

**options:** `object` - Fields to update
- `roles?: string[]` - Array of role names (replaces existing)
- `metadata?: Record<string, string>` - Custom metadata

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.user.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/user.ts">listOrganizationUsers</a>(organizationId, options?) -> Promise&lt;ListOrganizationUsersResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Retrieves a paginated list of all users who are members of a specific organization.

This method returns all users with access to the specified organization, including their roles, membership details, and profiles.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.user.listOrganizationUsers('org_123456', {
  pageSize: 25
});

console.log('Organization users:', response.users.length);
console.log('Total members:', response.totalSize);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**organizationId:** `string` - The organization ID

</dd>
</dl>

<dl>
<dd>

**options:** `object` - Optional pagination parameters
- `pageSize?: number` - Number of users per page (1-100)
- `pageToken?: string` - Token for next page

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.user.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/user.ts">resendInvite</a>(organizationId, userId) -> Promise&lt;ResendInviteResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Resends an invitation email to a user for a specific organization.

Use this method when a user hasn't received or has lost their invitation email.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.user.resendInvite('org_123456', 'usr_789012');
console.log('Invitation resent:', response.invite);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**organizationId:** `string` - The organization ID

</dd>
</dl>

<dl>
<dd>

**userId:** `string` - The user ID

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Domains

<details><summary><code>client.domain.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/domain.ts">createDomain</a>(organizationId, name, options?) -> Promise&lt;CreateDomainResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Adds a new domain configuration to an organization for SSO routing or user suggestions.

Domains serve two purposes based on their type:
- **ORGANIZATION_DOMAIN**: Used to identify the SSO connection for the organization
- **ALLOWED_EMAIL_DOMAIN**: Enables users to join the organization with automatic suggestions

Note: Public disposable domains (gmail.com, outlook.com, etc.) are automatically blocked for security.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.domain.createDomain(
  'org_123456',
  'acme.com',
  { domainType: 'ORGANIZATION_DOMAIN' }
);

console.log('Domain created:', response.domain.id);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**organizationId:** `string` - The organization ID

</dd>
</dl>

<dl>
<dd>

**name:** `string` - The domain name (e.g., "acme.com")

</dd>
</dl>

<dl>
<dd>

**options:** `object` - Optional domain configuration
- `domainType?: DomainType | string` - Domain type: 'ALLOWED_EMAIL_DOMAIN' or 'ORGANIZATION_DOMAIN'

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.domain.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/domain.ts">getDomain</a>(organizationId, domainId) -> Promise&lt;GetDomainResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Retrieves detailed information about a specific domain configuration.

Returns complete domain details including the domain name, type, verification status, and timestamps.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.domain.getDomain(
  'org_123456',
  'domain_abc123'
);

console.log('Domain:', response.domain.domain);
console.log('Type:', response.domain.domainType);
console.log('Verified:', response.domain.verificationStatus);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**organizationId:** `string` - The organization ID

</dd>
</dl>

<dl>
<dd>

**domainId:** `string` - The domain ID

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.domain.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/domain.ts">listDomains</a>(organizationId, options?) -> Promise&lt;ListDomainResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Retrieves all domain configurations for an organization.

Returns a complete list of domains configured for the organization, including both ORGANIZATION_DOMAIN and ALLOWED_EMAIL_DOMAIN types.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.domain.listDomains('org_123456');

console.log(`Found ${response.domains.length} domains`);
response.domains.forEach(domain => {
  console.log(`- ${domain.domain} (${domain.domainType}): ${domain.verificationStatus}`);
});
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**organizationId:** `string` - The organization ID

</dd>
</dl>

<dl>
<dd>

**options:** `object` - Optional parameters
- `domainType?: DomainType | string` - Filter by domain type

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.domain.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/domain.ts">deleteDomain</a>(organizationId, domainId) -> Promise&lt;Empty&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes a domain from an organization.

Removes the domain configuration from the organization. Users with email addresses from this domain will no longer be automatically routed to this organization's SSO connection.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await scalekitClient.domain.deleteDomain('org_123456', 'domain_abc123');
console.log('Domain deleted successfully');
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**organizationId:** `string` - The organization ID

</dd>
</dl>

<dl>
<dd>

**domainId:** `string` - The domain ID to delete

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Directories

<details><summary><code>client.directory.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/directory.ts">listDirectories</a>(organizationId) -> Promise&lt;ListDirectoriesResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Retrieves all SCIM directories configured for an organization.

Lists all directory sync connections that have been set up for the organization. Each directory represents a SCIM integration with an identity provider.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.directory.listDirectories('org_123456');

console.log(`Found ${response.directories.length} directories`);
response.directories.forEach(dir => {
  console.log(`- ${dir.provider}: ${dir.enabled ? 'Active' : 'Inactive'}`);
  console.log(`  Users: ${dir.userCount}, Groups: ${dir.groupCount}`);
});
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**organizationId:** `string` - The organization ID

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.directory.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/directory.ts">getDirectory</a>(organizationId, directoryId) -> Promise&lt;GetDirectoryResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Retrieves comprehensive details about a specific SCIM directory.

Fetches complete configuration and status information for a directory, including provider settings, synchronization status, user/group counts, and metadata.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.directory.getDirectory(
  'org_123456',
  'dir_abc123'
);

const dir = response.directory;
console.log('Provider:', dir.provider);
console.log('Status:', dir.enabled ? 'Active' : 'Inactive');
console.log('Users:', dir.userCount);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**organizationId:** `string` - The organization ID

</dd>
</dl>

<dl>
<dd>

**directoryId:** `string` - The directory ID

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.directory.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/directory.ts">getPrimaryDirectoryByOrganizationId</a>(organizationId) -> Promise&lt;Directory&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Retrieves the primary (first) directory for an organization.

This is a convenience method that fetches the first directory from the organization's list of directories. Most organizations have a single directory.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const directory = await scalekitClient.directory.getPrimaryDirectoryByOrganizationId('org_123456');

console.log('Primary Directory:', directory.provider);
console.log('Users:', directory.userCount);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**organizationId:** `string` - The organization ID

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.directory.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/directory.ts">listDirectoryUsers</a>(organizationId, directoryId, options?) -> Promise&lt;ListDirectoryUsersResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists users synchronized from an identity provider via SCIM directory sync.

Retrieves all users that have been synced from the organization's IdP to your application.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.directory.listDirectoryUsers(
  'org_123456',
  'dir_abc123',
  { pageSize: 50 }
);

console.log(`Found ${response.totalSize} users`);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**organizationId:** `string` - The organization ID

</dd>
</dl>

<dl>
<dd>

**directoryId:** `string` - The directory ID

</dd>
</dl>

<dl>
<dd>

**options:** `object` - Optional filtering and pagination parameters
- `pageSize?: number` - Number of users per page (max: 100)
- `pageToken?: string` - Token for next page
- `includeDetail?: boolean` - Include full user profile details
- `directoryGroupId?: string` - Filter by group membership
- `updatedAfter?: string` - ISO 8601 timestamp

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.directory.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/directory.ts">listDirectoryGroups</a>(organizationId, directoryId, options?) -> Promise&lt;ListDirectoryGroupsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Retrieves groups synchronized from an identity provider via SCIM directory sync.

Fetches all groups that have been synced from the organization's IdP to your application.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.directory.listDirectoryGroups(
  'org_123456',
  'dir_abc123',
  { pageSize: 30 }
);

console.log(`Found ${response.totalSize} groups`);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**organizationId:** `string` - The organization ID

</dd>
</dl>

<dl>
<dd>

**directoryId:** `string` - The directory ID

</dd>
</dl>

<dl>
<dd>

**options:** `object` - Optional filtering and pagination parameters
- `pageSize?: number` - Number of groups per page (max: 30)
- `pageToken?: string` - Token for next page
- `includeDetail?: boolean` - Include full group details
- `updatedAfter?: string` - ISO 8601 timestamp

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.directory.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/directory.ts">enableDirectory</a>(organizationId, directoryId) -> Promise&lt;ToggleDirectoryResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Enables SCIM directory synchronization for an organization.

Activates automatic user and group synchronization from the organization's identity provider.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.directory.enableDirectory(
  'org_123456',
  'dir_abc123'
);

console.log('Directory enabled:', response.directory.enabled);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**organizationId:** `string` - The organization ID

</dd>
</dl>

<dl>
<dd>

**directoryId:** `string` - The directory ID to enable

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.directory.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/directory.ts">disableDirectory</a>(organizationId, directoryId) -> Promise&lt;ToggleDirectoryResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Disables SCIM directory synchronization for an organization.

Stops automatic user and group synchronization from the organization's identity provider. Existing synced users and groups remain in your application.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.directory.disableDirectory(
  'org_123456',
  'dir_abc123'
);

console.log('Directory disabled:', !response.directory.enabled);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**organizationId:** `string` - The organization ID

</dd>
</dl>

<dl>
<dd>

**directoryId:** `string` - The directory ID to disable

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Sessions

<details><summary><code>client.session.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/session.ts">getSession</a>(sessionId) -> Promise&lt;SessionDetails&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Retrieves comprehensive metadata and status for a specific user session.

Fetches complete session information including authentication status, device details, IP address, geolocation, and expiration timelines.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const session = await scalekitClient.session.getSession('ses_123456');

console.log('Status:', session.status);
console.log('User:', session.userId);
console.log('Device:', session.deviceInfo);
console.log('Location:', session.geoLocation);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**sessionId:** `string` - The session identifier to retrieve

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.session.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/session.ts">getUserSessions</a>(userId, options?) -> Promise&lt;UserSessionDetails&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Retrieves a paginated list of all sessions for a specific user across all devices and browsers.

Lists all user sessions with support for filtering by status and time range. Essential for displaying active sessions in account management.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.session.getUserSessions('usr_123456', {
  filter: { status: ['active'] },
  pageSize: 20
});

console.log(`User has ${response.totalSize} active sessions`);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**userId:** `string` - The user identifier

</dd>
</dl>

<dl>
<dd>

**options:** `object` - Optional pagination and filtering parameters
- `pageSize?: number` - Number of sessions per page
- `pageToken?: string` - Token for next page
- `filter?: object` - Filter criteria
  - `status?: string[]` - Filter by status ('active', 'expired', 'revoked', 'logout')
  - `startTime?: Date` - Include sessions created after this time
  - `endTime?: Date` - Include sessions created before this time

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.session.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/session.ts">revokeSession</a>(sessionId) -> Promise&lt;RevokeSessionResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Immediately invalidates a specific user session by setting its status to 'revoked'.

Terminates a single session, forcing the user to re-authenticate on that specific device. The revocation is instantaneous and irreversible.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.session.revokeSession('ses_123456');
console.log('Session revoked at:', response.revokedAt);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**sessionId:** `string` - The session identifier to revoke

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.session.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/session.ts">revokeAllUserSessions</a>(userId) -> Promise&lt;RevokeAllUserSessionsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Immediately invalidates all active sessions for a user across all devices and browsers.

Terminates all active sessions simultaneously, forcing the user to re-authenticate everywhere. Only active sessions are revoked.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.session.revokeAllUserSessions('usr_123456');

console.log(`Revoked ${response.totalCount} sessions`);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**userId:** `string` - The user identifier whose sessions should be revoked

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Roles

<details><summary><code>client.role.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/role.ts">createRole</a>(role) -> Promise&lt;CreateRoleResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates a new environment-level role with specified permissions.

Environment roles are available across all organizations in your environment.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.role.createRole({
  name: 'content_editor',
  displayName: 'Content Editor',
  description: 'Can create and edit content',
  permissions: ['content:read', 'content:write', 'content:edit']
});
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**role:** `CreateRole` - Role creation object containing:
- `name: string` - Unique role identifier
- `displayName: string` - Human-readable name
- `description: string` - Purpose and scope
- `permissions: string[]` - Array of permission strings
- `baseRole?: string` - Optional parent role for inheritance

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.role.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/role.ts">getRole</a>(roleName) -> Promise&lt;GetRoleResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Retrieves complete information for a specific environment role.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.role.getRole('content_editor');
console.log('Role:', response.role.displayName);
console.log('Permissions:', response.role.permissions);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**roleName:** `string` - Unique role identifier

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.role.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/role.ts">listRoles</a>() -> Promise&lt;ListRolesResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists all environment-level roles available in your Scalekit environment.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.role.listRoles();
response.roles.forEach(role => {
  console.log(`${role.displayName}: ${role.permissions.length} permissions`);
});
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

None

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.role.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/role.ts">updateRole</a>(roleName, role) -> Promise&lt;UpdateRoleResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Updates an existing environment role's properties and permissions.

Only specified fields are updated. The new permission list replaces existing permissions.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await scalekitClient.role.updateRole('content_editor', {
  displayName: 'Content Editor (Updated)',
  permissions: ['content:read', 'content:write', 'content:edit', 'content:review']
});
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**roleName:** `string` - Role to update

</dd>
</dl>

<dl>
<dd>

**role:** `UpdateRole` - Updated role properties

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.role.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/role.ts">deleteRole</a>(roleName, reassignRoleName?) -> Promise&lt;Empty&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes an environment role and reassigns its users to another role.

Cannot delete if dependent roles exist. Users must be reassigned before deletion. This operation is irreversible.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await scalekitClient.role.deleteRole('old_role', 'new_role');
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**roleName:** `string` - Role to delete

</dd>
</dl>

<dl>
<dd>

**reassignRoleName:** `string` - Target role for user migration (optional)

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.role.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/role.ts">getRoleUsersCount</a>(roleName) -> Promise&lt;GetRoleUsersCountResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Gets the number of users assigned to an environment role.

Useful for capacity planning, security auditing, and impact assessment before role changes.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.role.getRoleUsersCount('admin');
console.log(`${response.count} users have admin role`);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**roleName:** `string` - Role to count users for

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.role.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/role.ts">createOrganizationRole</a>(orgId, role) -> Promise&lt;CreateOrganizationRoleResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates a new organization-specific role with custom permissions.

Organization roles are scoped to a specific organization for multi-tenant isolation.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await scalekitClient.role.createOrganizationRole('org_123456', {
  name: 'department_lead',
  displayName: 'Department Lead',
  description: 'Manages department members',
  permissions: ['dept:members:read', 'dept:members:invite']
});
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**orgId:** `string` - Organization identifier

</dd>
</dl>

<dl>
<dd>

**role:** `CreateOrganizationRole` - Role configuration

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.role.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/role.ts">getOrganizationRole</a>(orgId, roleName) -> Promise&lt;GetOrganizationRoleResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Retrieves details for a specific organization role.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.role.getOrganizationRole(
  'org_123456',
  'department_lead'
);

console.log('Permissions:', response.role.permissions);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**orgId:** `string` - Organization identifier

</dd>
</dl>

<dl>
<dd>

**roleName:** `string` - Role name to retrieve

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.role.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/role.ts">listOrganizationRoles</a>(orgId) -> Promise&lt;ListOrganizationRolesResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists all roles available to an organization (environment + organization-specific).

Returns both environment-level roles and organization-scoped roles.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.role.listOrganizationRoles('org_123456');
response.roles.forEach(role => {
  console.log(`${role.displayName} (${role.scope})`);
});
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**orgId:** `string` - Organization identifier

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.role.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/role.ts">updateOrganizationRole</a>(orgId, roleName, role) -> Promise&lt;UpdateOrganizationRoleResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Updates an organization role's properties and permissions.

Only specified fields are updated. New permissions replace existing ones.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await scalekitClient.role.updateOrganizationRole('org_123456', 'department_lead', {
  permissions: ['dept:members:read', 'dept:members:invite', 'dept:members:remove']
});
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**orgId:** `string` - Organization identifier

</dd>
</dl>

<dl>
<dd>

**roleName:** `string` - Role to update

</dd>
</dl>

<dl>
<dd>

**role:** `UpdateRole` - Updated role properties

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.role.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/role.ts">deleteOrganizationRole</a>(orgId, roleName, reassignRoleName?) -> Promise&lt;Empty&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes an organization role and reassigns its users.

Cannot delete if dependent roles exist. Users must be reassigned. Operation is irreversible.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await scalekitClient.role.deleteOrganizationRole(
  'org_123456',
  'old_role',
  'new_role'
);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**orgId:** `string` - Organization identifier

</dd>
</dl>

<dl>
<dd>

**roleName:** `string` - Role to delete

</dd>
</dl>

<dl>
<dd>

**reassignRoleName:** `string` - Target role for user migration (optional)

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.role.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/role.ts">getOrganizationRoleUsersCount</a>(orgId, roleName) -> Promise&lt;GetOrganizationRoleUsersCountResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Gets the number of users assigned to an organization role.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.role.getOrganizationRoleUsersCount(
  'org_123456',
  'admin'
);

console.log(`${response.count} admins in this organization`);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**orgId:** `string` - Organization identifier

</dd>
</dl>

<dl>
<dd>

**roleName:** `string` - Role to count users for

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.role.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/role.ts">updateDefaultOrganizationRoles</a>(orgId, defaultMemberRole) -> Promise&lt;UpdateDefaultOrganizationRolesResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Sets the default role automatically assigned to new organization members.

This is the role that is by default assigned to every new user added to this organization.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await scalekitClient.role.updateDefaultOrganizationRoles('org_123456', 'member');
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**orgId:** `string` - Organization identifier

</dd>
</dl>

<dl>
<dd>

**defaultMemberRole:** `string` - Role name to assign by default

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.role.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/role.ts">deleteOrganizationRoleBase</a>(orgId, roleName) -> Promise&lt;Empty&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Removes a role's inheritance relationship, eliminating inherited permissions from base role.

Role retains only directly assigned permissions after removal. This action cannot be undone.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await scalekitClient.role.deleteOrganizationRoleBase('org_123456', 'custom_role');
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**orgId:** `string` - Organization identifier

</dd>
</dl>

<dl>
<dd>

**roleName:** `string` - Role to remove inheritance from

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Permissions

<details><summary><code>client.permission.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/permission.ts">createPermission</a>(permission) -> Promise&lt;CreatePermissionResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates a new permission defining a specific action users can perform.

Permissions represent granular access controls following the 'action:resource' format.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await scalekitClient.permission.createPermission({
  name: 'read:invoices',
  description: 'View invoice details'
});
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**permission:** `CreatePermission` - Permission object containing:
- `name: string` - Permission identifier (e.g., 'read:documents')
- `description?: string` - Explanation of what this permission grants

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.permission.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/permission.ts">getPermission</a>(permissionName) -> Promise&lt;GetPermissionResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Retrieves complete information for a specific permission.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.permission.getPermission('read:invoices');
console.log('Description:', response.permission.description);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**permissionName:** `string` - Permission identifier

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.permission.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/permission.ts">listPermissions</a>(pageToken?, pageSize?) -> Promise&lt;ListPermissionsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists all permissions with pagination support.

View all permission definitions for auditing, role management, or understanding available access controls.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.permission.listPermissions();
response.permissions.forEach(perm => {
  console.log(`${perm.name}: ${perm.description}`);
});
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**pageToken:** `string` - Token for retrieving the next page (optional)

</dd>
</dl>

<dl>
<dd>

**pageSize:** `number` - Number of permissions per page (max: 100) (optional)

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.permission.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/permission.ts">updatePermission</a>(permissionName, permission) -> Promise&lt;UpdatePermissionResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Updates an existing permission's attributes.

Note: The permission name itself cannot be changed as it serves as the immutable identifier.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await scalekitClient.permission.updatePermission('read:invoices', {
  name: 'read:invoices',
  description: 'View invoice details and history (updated)'
});
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**permissionName:** `string` - Permission to update

</dd>
</dl>

<dl>
<dd>

**permission:** `CreatePermission` - Updated permission properties

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.permission.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/permission.ts">deletePermission</a>(permissionName) -> Promise&lt;Empty&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Permanently removes a permission.

Ensure no active roles depend on the permission before deletion.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await scalekitClient.permission.deletePermission('deprecated:feature');
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**permissionName:** `string` - Permission identifier to delete

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.permission.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/permission.ts">listRolePermissions</a>(roleName) -> Promise&lt;ListRolePermissionsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists direct permissions assigned to a role (excluding inherited permissions).

Use this to view explicit permission assignments without inheritance from base roles.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.permission.listRolePermissions('editor');
console.log('Direct permissions:', response.permissions);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**roleName:** `string` - Role to examine

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.permission.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/permission.ts">addPermissionsToRole</a>(roleName, permissionNames) -> Promise&lt;AddPermissionsToRoleResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Grants additional permissions to a role without removing existing assignments.

This is an incremental operation that adds new permissions while preserving existing ones.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await scalekitClient.permission.addPermissionsToRole('editor', [
  'read:documents',
  'write:documents',
  'edit:documents'
]);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**roleName:** `string` - Target role to enhance

</dd>
</dl>

<dl>
<dd>

**permissionNames:** `string[]` - Array of permission identifiers to add

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.permission.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/permission.ts">removePermissionFromRole</a>(roleName, permissionName) -> Promise&lt;Empty&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Revokes a specific permission from a role, restricting access for all assigned users.

Only affects direct assignments; doesn't impact inherited permissions from base roles.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await scalekitClient.permission.removePermissionFromRole('editor', 'delete:documents');
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**roleName:** `string` - Role to modify

</dd>
</dl>

<dl>
<dd>

**permissionName:** `string` - Permission to remove

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.permission.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/permission.ts">listEffectiveRolePermissions</a>(roleName) -> Promise&lt;ListEffectiveRolePermissionsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists all effective permissions for a role including both direct and inherited permissions.

This returns the complete set of capabilities available through the role hierarchy.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.permission.listEffectiveRolePermissions('senior_editor');

console.log('Total effective permissions:', response.permissions.length);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**roleName:** `string` - Role to analyze

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Passwordless

<details><summary><code>client.passwordless.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/passwordless.ts">sendPasswordlessEmail</a>(email, options?) -> Promise&lt;SendPasswordlessResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Send a passwordless authentication email with OTP or magic link.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.passwordless.sendPasswordlessEmail(
  'user@example.com',
  {
    template: 'SIGNIN',
    state: 'random-state',
    expiresIn: 3600
  }
);

console.log('Auth Request ID:', response.authRequestId);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**email:** `string` - The email address to send the passwordless link to

</dd>
</dl>

<dl>
<dd>

**options:** `object` - The options for sending the passwordless email
- `template?: TemplateType` - The template type (SIGNIN/SIGNUP)
- `state?: string` - Optional state parameter
- `magiclinkAuthUri?: string` - Optional auth URI for magic link
- `expiresIn?: number` - Optional expiration time in seconds (default: 3600)
- `templateVariables?: Record<string, string>` - Optional template variables

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.passwordless.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/passwordless.ts">verifyPasswordlessEmail</a>(credential, authRequestId?) -> Promise&lt;VerifyPasswordLessResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Verify a passwordless authentication code or link token.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.passwordless.verifyPasswordlessEmail(
  { code: '123456' },
  'auth_request_id'
);

console.log('Email:', response.email);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**credential:** `object` - The credential to verify
- `code?: string` - The one-time code received via email
- `linkToken?: string` - The link token received via email

</dd>
</dl>

<dl>
<dd>

**authRequestId:** `string` - Optional auth request ID from the send response

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.passwordless.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/passwordless.ts">resendPasswordlessEmail</a>(authRequestId) -> Promise&lt;SendPasswordlessResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Resend a passwordless authentication email.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.passwordless.resendPasswordlessEmail('auth_request_id');
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**authRequestId:** `string` - The auth request ID from the original send response

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## WebAuthn

<details><summary><code>client.webauthn.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/webauthn.ts">listCredentials</a>(userId) -> Promise&lt;ListCredentialsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

List all WebAuthn credentials for a user.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.webauthn.listCredentials('usr_123456');
console.log('Credentials:', response.credentials);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**userId:** `string` - The user ID to list credentials for

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.webauthn.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/webauthn.ts">updateCredential</a>(credentialId, displayName) -> Promise&lt;UpdateCredentialResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Update a WebAuthn credential's display name.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.webauthn.updateCredential(
  'cred_123',
  'My YubiKey'
);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**credentialId:** `string` - The credential ID to update

</dd>
</dl>

<dl>
<dd>

**displayName:** `string` - The new display name for the credential

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.webauthn.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/webauthn.ts">deleteCredential</a>(credentialId) -> Promise&lt;DeleteCredentialResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Delete a WebAuthn credential.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.webauthn.deleteCredential('cred_123');
console.log('Deleted:', response.success);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**credentialId:** `string` - The credential ID to delete

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Auth

<details><summary><code>client.auth.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/auth.ts">updateLoginUserDetails</a>(connectionId, loginRequestId, user) -> Promise&lt;UpdateLoginUserDetailsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Updates user details for an ongoing authentication request.

If you are using Auth for MCP solution of Scalekit in "Bring your own Auth" mode, this method helps updating Scalekit with the currently logged in user details for the ongoing authentication request.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.auth.updateLoginUserDetails(
  'conn_abc123',
  'login_xyz789',
  {
    email: 'john.doe@company.com',
    sub: 'unique_user_id_456',
  }
);

// The auth request ID can be used to look up the authentication journey via auth logs.
console.log(response.authRequestId);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**connectionId:** `string` - The SSO connection ID being used for authentication

</dd>
</dl>

<dl>
<dd>

**loginRequestId:** `string` - The unique login request identifier from the auth flow

</dd>
</dl>

<dl>
<dd>

**user:** `UserInput` - User details to update
- `email?: string` - User's email address
- `sub?: string` - Unique user identifier (subject)

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.auth.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/auth.ts">getLoginRequestDetails</a>(loginRequestId) -> Promise&lt;GetLoginRequestDetailsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Resolves a login request ID into the authorization request it was issued for, the OAuth client that started it, and the resource being accessed.

If you are using Auth for MCP solution of Scalekit in "Bring your own Auth" mode, call this when your own authentication service receives a login request ID on the authorize redirect and needs to know which client is asking, which scopes were requested, and which resource is being accessed.

The login request ID is ephemeral: it is created when the authorization request is handed off to your authentication service and lives for 15 minutes. Once it expires the authorization request has expired too, and this call fails from then on.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const details = await scalekitClient.auth.getLoginRequestDetails(
  'lri_73415099636808061'
);

// Which client is asking, and what it requested
console.log(details.client?.clientName);
console.log(details.client?.clientId); // CIMD metadata URL for a CIMD client, otherwise m2m_xxx
console.log(details.client?.skClientId); // always m2m_xxx, for every client
console.log(details.authRequest?.scopes);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**loginRequestId:** `string` - The login request identifier from the authorize redirect, in `lri_` format

</dd>
</dl>
</dd>
</dl>

#### 🔄 Returns

<dl>
<dd>

<dl>
<dd>

**authRequest:** `AuthRequestDetails` - The authorization request the login request ID was issued for
- `id: string` - Auth request ID (`req_` format), usable to look up the authentication journey via auth logs
- `scopes: string[]` - Scopes the client requested

**client:** `AuthRequestClient` - The OAuth client that started the authorization request
- `clientId: string` - The identifier the client authenticated with. For a CIMD client this is the HTTPS URL of its client ID metadata document; for a non-CIMD client it is in `m2m_xxx` format and matches `skClientId`
- `skClientId: string` - The Scalekit client identifier, always in `m2m_xxx` format. So for a CIMD client `clientId` is the CIMD URL while `skClientId` is `m2m_xxx`; for a non-CIMD client both are `m2m_xxx`
- `clientName: string` - Display name of the client, empty when registered without one
- `isDcr: boolean` - Whether the client registered through Dynamic Client Registration
- `isCimd: boolean` - Whether the client registered through a Client ID Metadata Document

**resource:** `AuthRequestResource | undefined` - The resource the client is requesting access to.
- `id: string` - Scalekit identifier of the resource (`res_` format)
- `name: string` - Display name of the resource

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Events

<details><summary><code>client.events.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/events.ts">listEventsPaginated</a>(pageSize?, pageToken?, filter?) -> Promise&lt;ListEventsPaginatedResponse&gt;</code></summary>
<dl>
<dd>

### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists events for the current environment using cursor-based pagination.

Returns a page of events ordered most-recent first. The response carries cursor tokens for forward and backward pagination but omits the total event count. To page forward, pass the returned `nextPageToken` as the `pageToken` on the next call.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await scalekitClient.events.listEventsPaginated(10, '');

response.events.forEach((event) => {
  console.log(event.type, event.object);
});

// Cursor tokens for paging forward/backward.
console.log(response.nextPageToken, response.prevPageToken);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**pageSize:** `number?` - Number of events per page. Defaults to 10 and is clamped to 100 server-side.

</dd>
</dl>

<dl>
<dd>

**pageToken:** `string?` - Opaque cursor from a previous response (`nextPageToken`/`prevPageToken`).

</dd>
</dl>

<dl>
<dd>

**filter:** `MessageInitShape<typeof EventFilterSchema>?` - Optional filter. Pass a plain object literal (no cast required); all fields are optional and fully type-checked:
- `eventTypes?: string[]` - Event types to match
- `startTime?: Timestamp` - Start of the time window
- `endTime?: Timestamp` - End of the time window
- `organizationId?: string` - Restrict to a single organization
- `source?: Source` - Event source (e.g. `Source.SCALEKIT`)
- `authRequestId?: string` - Restrict to a single auth request
- `interceptorId?: string` - Restrict to a single interceptor
- `interceptorStatus?: string` - Match interceptor status
- `interceptorDecision?: string` - Match interceptor decision
- `connectionId?: string` - Restrict to a single connection
- `connectedAccountId?: string` - Restrict to a single connected account

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Resources

Manage the API clients scoped to a resource (such as an MCP server), and access the consents your end users grant against one. A consent records that one end user allowed a specific API client to act on their behalf. Each consent identifies the user by `externalUserId` — the identifier your application supplied when the consent was granted.

Access via `scalekitClient.resources`.

<details><summary><code>client.resources.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/resource.ts">getResource</a>(resourceId) -> Promise&lt;GetResourceResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Retrieves a single resource by id.

A resource client's `scopes` are only actually granted in an issued token when they also appear in the resource's own `scopes` allowlist (the server intersects requested scopes against the environment's permissions, the resource's allowed scopes, and the client's own scopes) — call this first to see what the resource actually allows before creating or updating a resource client with `scopes`.

`resource.scopes` is every scope defined in the environment, not just the ones this resource allows — each entry carries an `enabled` flag, and only the ones with `enabled: true` are actually usable on this resource. Filter on that flag to get the actual allowlist.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const res = await scalekitClient.resources.getResource('<RESOURCE_ID>');
console.log(res.resource);
const allowedScopes = res.resource?.scopes.filter((s) => s.enabled).map((s) => s.name);
console.log(allowedScopes);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**resourceId:** `string` - The resource to fetch (format: `res_...`)

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.resources.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/resource.ts">listResources</a>(resourceType, options?) -> Promise&lt;ListResourcesResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists resources of a given type in the environment, with pagination.

`resourceType` is required by the underlying API — there is no way to list every type in one call; list each type separately if needed.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
import { ResourceType } from '@scalekit-sdk/node';

const res = await scalekitClient.resources.listResources(ResourceType.MCP_SERVER, {
  pageSize: 20,
});

for (const resource of res.resources) {
  console.log(resource.id, resource.scopes);
}
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**resourceType:** `ResourceType` - The resource type to filter by (e.g. `ResourceType.MCP_SERVER`)

</dd>
</dl>

<dl>
<dd>

**options:** `ListResourcesOptions` - Optional pagination
- `pageSize?: number` - Page size, max 30
- `pageToken?: string` - Pagination cursor

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.resources.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/resource.ts">createResourceClient</a>(resourceId, options?) -> Promise&lt;CreateResourceClientResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates a resource client.

Returns the created `client` and a `plainSecret` — the plaintext client secret, only available at creation time.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const resResource = await scalekitClient.resources.getResource('<RESOURCE_ID>');
const allowedScopes = resResource.resource?.scopes.filter((s) => s.enabled).map((s) => s.name);
console.log(allowedScopes);

const res = await scalekitClient.resources.createResourceClient('<RESOURCE_ID>', {
  name: 'My Resource Client',
  scopes: allowedScopes,
});

console.log(res.client?.clientId, res.plainSecret);
```

`options` also accepts `description`, `customClaims`, `expiry` and `redirectUris` — see Parameters below.
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**resourceId:** `string` - The resource to create the client for (format: `res_...`)

</dd>
</dl>

<dl>
<dd>

**options:** `CreateResourceClientOptions` - Optional client properties
- `name?: string` - Human-readable name for the client. Defaults to "Resource Client" if omitted.
- `description?: string` - Optional description
- `scopes?: string[]` - Scopes to grant. These scopes should be the same or subset of the scopes available for the resource.
- `customClaims?: { [key: string]: string }` - Custom claims to embed in access tokens. Flat JSON structure only.
- `expiry?: number` - Access token lifetime in seconds. Defaults to the resource's configured expiry, or one day.
- `redirectUris?: string[]` - Allowed redirect URIs, for a pre-registered (non-DCR) client

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.resources.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/resource.ts">getResourceClient</a>(resourceId, clientId) -> Promise&lt;GetResourceClientResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Fetches a single resource client, along with the end-users who have granted it consent.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const res = await scalekitClient.resources.getResourceClient('<RESOURCE_ID>', '<CLIENT_ID>');

console.log(res.client?.name);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**resourceId:** `string` - The resource the client must belong to (format: `res_...`)

</dd>
</dl>

<dl>
<dd>

**clientId:** `string` - The client ID (format: `m2m_...`)

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.resources.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/resource.ts">listResourceClients</a>(resourceId) -> Promise&lt;ListResourceClientsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists resource clients.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const res = await scalekitClient.resources.listResourceClients('<RESOURCE_ID>');

console.log(res.totalDcrClients, res.totalStaticClients);
for (const c of res.clients) {
  console.log(c.clientId, c.name);
}
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**resourceId:** `string` - The resource whose clients to list (format: `res_...`)

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.resources.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/resource.ts">updateResourceClient</a>(resourceId, clientId, options?) -> Promise&lt;UpdateResourceClientResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Updates a resource client.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const resResource = await scalekitClient.resources.getResource('<RESOURCE_ID>');
const allowedScopes = resResource.resource?.scopes.filter((s) => s.enabled).map((s) => s.name);
console.log(allowedScopes);

const res = await scalekitClient.resources.updateResourceClient('<RESOURCE_ID>', '<CLIENT_ID>', {
  name: 'Updated Name',
  scopes: allowedScopes,
});

console.log(res.client?.name, res.client?.scopes);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**resourceId:** `string` - The resource the client must belong to (format: `res_...`)

</dd>
</dl>

<dl>
<dd>

**clientId:** `string` - The client ID to update (format: `m2m_...`)

</dd>
</dl>

<dl>
<dd>

**options:** `UpdateResourceClientOptions` - Fields to update (only fields present are changed)
- `name?: string` - Updated name. An empty string is a no-op server-side, not a clear.
- `description?: string` - Updated description. An empty string is a no-op server-side, not a clear.
- `scopes?: string[]` - Updated scopes (replaces existing; pass `[]` to clear). These scopes should be the same or subset of the scopes available for the resource.
- `customClaims?: { [key: string]: string }` - Custom claims to set (replaces existing; pass `{}` to clear). Flat JSON structure only.
- `expiry?: number` - Updated access token lifetime in seconds
- `redirectUris?: string[]` - Updated redirect URIs (replaces existing; pass `[]` to clear)

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.resources.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/resource.ts">deleteResourceClient</a>(resourceId, clientId) -> Promise&lt;DeleteResourceClientResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes resource clients. Throws if the client is missing or scoped to a different resource.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await scalekitClient.resources.deleteResourceClient('<RESOURCE_ID>', '<CLIENT_ID>');
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**resourceId:** `string` - The resource the client must belong to (format: `res_...`)

</dd>
</dl>

<dl>
<dd>

**clientId:** `string` - The client ID to delete (format: `m2m_...`)

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.resources.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/resource.ts">createResourceClientSecret</a>(resourceId, clientId) -> Promise&lt;CreateClientSecretResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates a new secret for resource client. Only 2 client secrets are recommended to exist at a given point in time. If need for more secret creation arises, please use `deleteResourceClientSecret` to delete an existing secret first.

The plaintext client secret, only available at creation time.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const res = await scalekitClient.resources.createResourceClientSecret('<RESOURCE_ID>', '<CLIENT_ID>');
console.log(res.plainSecret);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**resourceId:** `string` - The resource the client must belong to (format: `res_...`)

</dd>
</dl>

<dl>
<dd>

**clientId:** `string` - The client ID to create a secret for (format: `m2m_...`)

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.resources.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/resource.ts">deleteResourceClientSecret</a>(resourceId, clientId, secretId) -> Promise&lt;Empty&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Permanently deletes a secret from resource client. A client must always keep at least 1 secret. Calling this on a client's last remaining secret throws an error.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await scalekitClient.resources.deleteResourceClientSecret('<RESOURCE_ID>', '<CLIENT_ID>', '<SECRET_ID>');
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**resourceId:** `string` - The resource the client must belong to (format: `res_...`)

</dd>
</dl>

<dl>
<dd>

**clientId:** `string` - The client ID the secret belongs to (format: `m2m_...`)

</dd>
</dl>

<dl>
<dd>

**secretId:** `string` - The secret ID to delete (format: `sks_...`)

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.resources.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/resource.ts">listUserConsents</a>(resourceId, options?) -> Promise&lt;ListResourceUserConsentsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the end-user consents granted against a resource, with pagination.

Each returned consent carries `id`, `externalUserId`, `clientId`, `clientName`, `scopes` and `grantedAt`. The response also carries `totalSize` plus `nextPageToken` / `prevPageToken` cursors.

Filter in one of three ways. Pass `consentIds` to fetch specific consents by ID, for example to find the `clientId` you need to revoke a consent you already hold the ID of. Pass `userIds` to match specific external user IDs exactly and case-sensitively. Pass `search` for a case-insensitive substring match. When you give more than one, the priority is `consentIds`, then `userIds`, then `search`, and the lower-priority ones are ignored without an error. Blank-only `consentIds` values are ignored, so the next filter applies instead.

When you filter by `consentIds`, check that every returned `id` is one you asked for before you revoke anything. A server that predates this filter ignores it and returns the unfiltered first page. Do not combine `consentIds` with `userIds` as an ownership check, because `consentIds` overrides `userIds`. Compare `externalUserId` on the returned consent instead.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const res = await scalekitClient.resources.listUserConsents('<RESOURCE_ID>', {
  search: '<OPTIONAL_SEARCH>',
  pageSize: 20,
  consentIds: ['<CONSENT_ID>'], // optional; takes precedence over userIds and search
  userIds: ['<EXTERNAL_USER_ID>'], // optional; ignored when consentIds is set
});

console.log(res.totalSize, res.nextPageToken);
for (const consent of res.consents) {
  console.log(consent.id, consent.externalUserId, consent.clientId, consent.scopes);
}
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**resourceId:** `string` - The resource whose consents to list (format: `res_...`)

</dd>
</dl>

<dl>
<dd>

**options:** `ListUserConsentsOptions` - Optional filter, search and pagination options
- `search?: string` - Case-insensitive substring match on external user IDs. Ignored when `consentIds` or `userIds` is set.
- `pageSize?: number` - Page size, max 30
- `pageToken?: string` - Pagination cursor from a previous response (`nextPageToken`/`prevPageToken`)
- `userIds?: string[]` - Exact match on external user IDs, max 25. Ignored when `consentIds` is set; takes precedence over `search`.
- `consentIds?: string[]` - Exact match on consent IDs (format `usrcnst_xxxxx`), max 25 distinct. IDs that do not exist or belong to another resource are omitted from the result. Takes precedence over `userIds` and `search`.

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.resources.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/resource.ts">revokeUserConsent</a>(clientId, consentId) -> Promise&lt;RevokeUserConsentResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Revokes a single end-user consent held by an API client.

Deletes the consent, so the client is prompted for consent again on its next authorization attempt, and revokes every active refresh token issued to that client for the same user. Access tokens already issued stay valid until they expire.

Note that `clientId` is the API client that holds the consent (format: `m2m_...`), not the resource id. This matches the underlying route `DELETE /clients/{client_id}/consents/{consent_id}`.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await scalekitClient.resources.revokeUserConsent('<CLIENT_ID>', '<CONSENT_ID>');
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**clientId:** `string` - The client holding the consent (format: `m2m_...`)

</dd>
</dl>

<dl>
<dd>

**consentId:** `string` - The consent to revoke (format: `usrcnst_...`)

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Tools

Access via `scalekitClient.tools`.

<details><summary><code>client.tools.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/tools.ts">searchTools</a>(query, options?) -> Promise&lt;SearchToolsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Searches tools ranked by relevance to a natural-language query — the job to be done, not an exact tool name.

Pass `options.identifier` to also get per-connection readiness (`READY`, `NEEDS_CONNECTION`, or `NEEDS_REAUTH`) on each result, so you can gate execution on the right auth step before calling `executeTool`. `NEEDS_CONNECTION` means an existing connected account for that provider is inactive; an empty `connections` list means no account exists for the provider at all (not an error). Only pass a result's `connectedAccountId` to `executeTool` when `readinessState` is `ToolReadinessState.READY`.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
import { ToolReadinessState } from '@scalekit-sdk/node';

const res = await scalekitClient.tools.searchTools(
  'send a message to a slack channel',
  { identifier: 'user@example.com', topK: 10 }
);

for (const tool of res.tools) {
  console.log(tool.name, tool.score);
  for (const connection of tool.connections) {
    // readinessState is a number at runtime -- always compare against the
    // named enum constant, never a raw number or a string.
    const isReady = connection.readinessState === ToolReadinessState.READY;
    console.log(' ', connection.connectionName, isReady, connection.connectedAccountId);
  }
}
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**query:** `string` - Natural-language query or keywords describing the job to be done. 1-256 characters.

</dd>
</dl>

<dl>
<dd>

**options:** `object` - Optional search options
- `identifier?: string` - Connected-account identifier (e.g. the end user's email or ID). When set, each result is annotated with readiness for this identifier's connections.
- `topK?: number` - Maximum number of ranked results to return. Defaults to 10, capped at 50.

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Actions

Connect end users' accounts to third-party services and run tools against them. This section covers tool discovery on `actions` (also available on `scalekitClient.tools`) and authorizing a connected account. To create or update a connected account, send the user an authorization link with `getAuthorizationLink`.

Virtual MCP servers and custom connectors are also under `actions`, as [`actions.mcp`](#virtual-mcp-servers) and [`actions.providers`](#custom-connectors).

`actions.invokeToolCollection` and `actions.getToolCollectionRun`, which queue and follow the tool collection runs of a connector created from an OpenAPI spec, and `actions.deleteCustomTool` are on `actions` itself.

Access via `scalekitClient.actions`.

<details><summary><code>client.actions.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/actions.ts">searchTools</a>(query, options?) -> Promise&lt;SearchToolsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Finds tools that fit a goal, ranked by relevance. Same behavior as [`tools.searchTools`](#tools).

Pass `options.identifier` and each result's `connections` carries that user's `readinessState` per connection. Only execute against a connection whose `readinessState` is `ToolReadinessState.READY`.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
import { ToolReadinessState } from '@scalekit-sdk/node';

const res = await scalekitClient.actions.searchTools('star a github repository', {
  identifier: 'user_123',
  topK: 5,
});

for (const tool of res.tools) {
  const ready = tool.connections.find(
    (c) => c.readinessState === ToolReadinessState.READY
  );
  console.log(tool.name, tool.score, ready?.connectedAccountId);
}
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**query:** `string` - The job to be done, in plain language. 1-256 characters.

</dd>
</dl>
<dl>
<dd>

**options:** `object` - Optional search options
- `identifier?: string` - Your application's identifier for the end user. When set, each result is annotated with readiness for this identifier's connections.
- `topK?: number` - Maximum number of ranked results. Defaults to 10, capped at 50.

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.actions.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/actions.ts">listScopedTools</a>(identifier, options) -> Promise&lt;ListScopedToolsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists tools for one identifier, narrowed by an explicit filter.

`options.filter` is required by the server even though each of its fields is optional.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const res = await scalekitClient.actions.listScopedTools('user_123', {
  filter: { connectionNames: ['github-connect'] },
  pageSize: 50,
});
console.log(res);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**identifier:** `string` - Your application's identifier for the end user

</dd>
</dl>
<dl>
<dd>

**options:** `object`
- `filter: { providers?: string[]; toolNames?: string[]; connectionNames?: string[] }` - Required. Narrows the result to matching providers, tool names or connection names.
- `pageSize?: number` - Page size
- `pageToken?: string` - Pagination cursor

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.actions.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/actions.ts">listAvailableTools</a>(identifier, options?) -> Promise&lt;ListAvailableToolsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists every tool available to one identifier across all of their connections.

Paginated. Follow `nextPageToken` if you need the complete set.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const res = await scalekitClient.actions.listAvailableTools('user_123', {
  pageSize: 100,
});
console.log(res);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**identifier:** `string` - Your application's identifier for the end user

</dd>
</dl>
<dl>
<dd>

**options:** `object` - Optional pagination
- `pageSize?: number` - Page size
- `pageToken?: string` - Pagination cursor

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.actions.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/actions.ts">deleteCustomTool</a>(params) -> Promise&lt;void&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes one tool of a connector created from an OpenAPI spec, by its name or its ID. Use it to stop agents from calling one operation of a connector without changing the connector's spec. The tool is gone when the call returns. It needs a workspace client with the `agent_connectors:write` permission.

**Which tool.** `toolIdentifier` is the tool's name or its ID. The name is the one the tool is listed under: `a-<connector name>_<operation>`, for example `a-acmeapi_deletepet`; capitals are folded to lower case (ASCII letters only). The ID is `tol_` followed by a number, for example `tol_153432495478538376`: the `id` of each tool that `actions.listTools({ provider })` returns for the connector (not in summary mode). A value that starts with `tol_`, in any case, is always read as an ID.

**What can be deleted.** Only a tool of a connector created from an OpenAPI spec, in your own environment. A tool of an MCP connector, a built-in tool, another environment's tool, a tool whose connector no longer exists and a name or ID that matches nothing all fail the same way, with `ScalekitNotFoundException`; the message does not say which.

**Tool collection runs.** A tool collection run that regenerates the tools (the spec, the base URL or the auth patterns changed since the last completed run, or the spec references external files) creates the tool again while its operation is still in the spec: to keep it deleted, remove its endpoint from the spec. A run of an unchanged connector changes no tools, so `actions.invokeToolCollection` alone does not bring a deleted tool back. While a run of the connector is queued or processing, the call deletes nothing and fails with `ScalekitConflictException`: wait for the run with `actions.getToolCollectionRun`, then call again.

Errors:
- `ScalekitValidationError` if `toolIdentifier` is not a string, or is empty or blank; nothing is sent.
- `ScalekitBadRequestException` (`400`, the request validation error on `tool_identifier`) if `toolIdentifier` is longer than 2048 characters.
- `ScalekitBadRequestException` (`400`, `invalid tool identifier`) if `toolIdentifier` has a control character other than surrounding whitespace, which the SDK trims.
- `ScalekitForbiddenException` (`403`) if the client lacks the `agent_connectors:write` permission.
- `ScalekitNotFoundException` (`404`, `custom tool not found`) if no deletable tool has this name or ID.
- `ScalekitConflictException` (`409`) with the error code `RESOURCE_ALREADY_EXISTS` if a tool collection run of the connector is queued or processing (the message names the connector, the run and its status): nothing is deleted, so call again once it has finished.
- `ScalekitConflictException` (`409`) with the error code `TOOL_NAME_AMBIGUOUS` when deleting by name and tools of more than one connector of your environment have this name (leftovers of an earlier connector): nothing is deleted, and the message names two of the connectors and the ID of each tool. Delete the tool by its ID.
- `ScalekitNotImplementedException` (`501`) if the backend is older than release v0.1.165.0, which does not have this call.
- `ScalekitServerException` if a network or server error occurs.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await scalekitClient.actions.deleteCustomTool({
  toolIdentifier: 'a-acmeapi_deletepet',
});

// By ID: the `id` of the tool in actions.listTools({ provider })
await scalekitClient.actions.deleteCustomTool({ toolIdentifier: 'tol_153432495478538376' });
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `params.toolIdentifier` | `string` | Yes | Name of the tool, as listed for its connector (`a-<connector name>_<operation>`, matched in lower case), or its ID (`tol_153432495478538376`). Surrounding whitespace is ignored. At most 2048 characters |

**Returns**: `Promise<void>` - Resolves once the tool is deleted.

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.actions.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/actions.ts">invokeToolCollection</a>(params) -> Promise&lt;ToolCollectionRun&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Queues a new tool collection run for a connector created from an OpenAPI spec, and returns it with the status `QUEUED`. The run reads the connector's stored spec again and brings its tools in line with it.

Creating the connector, and changing its base URL or spec URL, already queue a run for you. Call this to pick up a spec that changed upstream, or to retry a run that failed. It returns at once: poll `actions.getToolCollectionRun` for the outcome.

Scalekit checks the stored spec URL during this call, with the same checks and errors as `createCustomProvider`. A run of a spec that has not changed since the last completed run changes no tools: see [Unchanged specs](#the-tool-collection-run).

Errors:
- `ScalekitValidationError` if `params` or `providerIdentifier` is missing, not a string, empty or blank; nothing is sent.
- `ScalekitNotFoundException` (`404`) if no connector in your environment has that identifier.
- `ScalekitBadRequestException` (`400`) if the connector was not created from an OpenAPI spec (`this connector is not sourced from an OpenAPI spec`), if OpenAPI-sourced connectors are not enabled for your environment (error code `FEATURE_NOT_ENABLED`), or if the stored spec URL fails the check.
- `ScalekitConflictException` (`409`), with the error code `RESOURCE_ALREADY_EXISTS`, if a run is already in progress: a connector has at most one active run.
- `ScalekitServerException` if a network or server error occurs.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const run = await scalekitClient.actions.invokeToolCollection({
  providerIdentifier: 'ACMEAPI:70219645518265104',
});
console.log(run.runId, run.status); // 'QUEUED'
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `params.providerIdentifier` | `string` | Yes | The connector's `identifier` (`NAME:environment-id`, from `provider.identifier`), not `provider.id`. Whitespace around it is removed |

**Returns**: `Promise<ToolCollectionRun>` - The queued run, with the status `QUEUED`.

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.actions.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/actions.ts">getToolCollectionRun</a>(params) -> Promise&lt;ToolCollectionRun&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Gets one tool collection run of a connector created from an OpenAPI spec: its status, its counters and, once it has finished, the operations that were skipped and why. Omit `runId`, or pass `'latest'` (an empty or blank string means the same), for the connector's newest run.

After `actions.providers.createCustomProvider`, after `actions.invokeToolCollection` and after an `actions.providers.updateCustomProvider` that queued a run (a base URL or spec URL change: see its rules), poll it until `status` is `COMPLETED` or `FAILED`. Any other update queues no run, so this call then returns an older run, or `ScalekitNotFoundException` if there is none. After your own `actions.invokeToolCollection`, pass the `runId` it returned: without one you get the newest run, which can be one that another caller queued. Right after `actions.providers.createCustomProvider` the first run is still being queued in the background, so this call can answer `ScalekitNotFoundException` for a moment. If it keeps doing so for about 45 seconds, queueing failed (Scalekit only logs it): call `actions.invokeToolCollection` once. See [The tool collection run](#the-tool-collection-run) for the fields of the result.

Errors:
- `ScalekitValidationError` if `params` or `providerIdentifier` is missing, not a string, empty or blank, or `runId` is given and is not a string; nothing is sent.
- `ScalekitNotFoundException` (`404`) if no connector has that identifier, if the connector has no run yet, or if `runId` is not one of its runs (`tool collection run not found`).
- `ScalekitBadRequestException` (`400`) if `runId` is malformed (`invalid run_id`).
- `ScalekitServerException` if a network or server error occurs.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const run = await scalekitClient.actions.getToolCollectionRun({
  providerIdentifier: 'ACMEAPI:70219645518265104',
  runId: 'latest', // or the runId that invokeToolCollection returned
});
console.log(run.status, run.toolsCreated, run.skippedTools.length);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `params.providerIdentifier` | `string` | Yes | The connector's `identifier` (`NAME:environment-id`, from `provider.identifier`), not `provider.id`. Whitespace around it is removed |
| `params.runId` | `string` | No | A run's `runId`. Omit it, or pass `'latest'` (an empty or blank string means the same), for the connector's newest run. Whitespace around it is removed |

**Returns**: `Promise<ToolCollectionRun>` - The run: its status, its counters and, once it has finished, the skipped operations. See [The tool collection run](#the-tool-collection-run) for the fields.

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.actions.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/actions.ts">getAuthorizationLink</a>(params) -> Promise&lt;GetMagicLinkForConnectedAccountResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Generates a time-limited authorization link that the end user opens to connect, or re-authorize, their account on a connection. This is the way to create or update a connected account: if the account doesn't exist yet, it is created in the `PENDING_AUTH` state, and it becomes active once the user completes the flow.

Send `link` to the user before `expiry`. Generate a fresh link whenever the account needs authorizing again, for example when `connectedAccount.status` is `ConnectorStatus.EXPIRED`.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
import { ConnectorStatus } from '@scalekit-sdk/node';

// Create the account (or re-authorize an existing one) by sending the user a link
const { link, expiry } = await scalekitClient.actions.getAuthorizationLink({
  connectionName: 'github-connect',
  identifier: 'user_123',
});
console.log('Authorize here:', link, 'before', expiry);

// Later: check whether the user has finished
const { connectedAccount } = await scalekitClient.actions.getConnectedAccount({
  connectionName: 'github-connect',
  identifier: 'user_123',
});
console.log(connectedAccount?.status === ConnectorStatus.ACTIVE);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**params.connectionName?:** `string` - Connection name as shown in the dashboard. Case-sensitive. Use with `identifier`.

</dd>
</dl>
<dl>
<dd>

**params.identifier?:** `string` - Your application's identifier for the end user. Use with `connectionName`.

</dd>
</dl>
<dl>
<dd>

**params.connectedAccountId?:** `string` - An existing connected account, as an alternative to `connectionName` + `identifier`

</dd>
</dl>
<dl>
<dd>

**params.organizationId?:** `string` - Organization to scope the account to

</dd>
</dl>
<dl>
<dd>

**params.userId?:** `string` - Scalekit user to scope the account to. Not the same field as `identifier`.

</dd>
</dl>
<dl>
<dd>

**params.userVerifyUrl?:** `string` - Your app's user-verification redirect URL. When set, the user is sent there after authorizing, and you complete the connection by calling `actions.verifyConnectedAccountUser` with the `authRequestId` from that redirect.

</dd>
</dl>
<dl>
<dd>

**params.state?:** `string` - Opaque value added to the `userVerifyUrl` redirect's query parameters, so you can validate the redirect

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.actions.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/actions.ts">uploadResumable</a>(params, options?) -> Promise&lt;Record&lt;string, unknown&gt;&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Uploads a file of any size to a Google API that supports resumable uploads (Drive v3, the Cloud Storage JSON API, YouTube Data API) through a connected account, and returns the created or updated resource from the final response, such as the Drive file object (`{}` when that response has no body).

The content is sent in chunks (4 MiB by default), one request each. After a timeout, a connection error or HTTP 408/429/500/502/503/504, the SDK waits (exponential backoff with full jitter, or `Retry-After` on 429/503, at most 30 s), asks the server how many bytes it has and resumes from there instead of restarting. After a `308` that commits no new bytes, it waits the same way and resends from the offset that `308` reported, without asking first. Each chunk gets `maxRetries` retries (default 3); the count resets only when the server confirms bytes beyond the most it had confirmed before. The session-start request is never retried, because a retry would open a second upload session.

`data` is bytes (`Buffer`, `Uint8Array`) or any async iterable of bytes, such as `fs.createReadStream(path)`. There is no file-path parameter: pass `fs.createReadStream(path)`. A stream is read one chunk at a time and never buffered whole. The total size is known for bytes and for an unread `fs.createReadStream(path)` without `start`/`end`; otherwise pass `totalBytes`, or let the SDK send the size with the last chunk. A stream that turns out shorter or longer than `totalBytes` fails before its last chunk is sent. Errors thrown while reading the stream propagate unchanged.

| Error | When |
|---|---|
| `ScalekitValidationError` | An argument is invalid (nothing is sent), or a stream is shorter or longer than `totalBytes` |
| `ScalekitUploadSessionExpiredException` | A chunk or status request got 404 or 410: the session expired or no longer exists. The SDK does not start a new session; upload again |
| `ScalekitUploadHttpException` | The session-start request failed (`uploadId` is `undefined`), a chunk got any other 4xx or 5xx (such as 403, 501 or 505) or a 2xx other than 200/201, or a retryable status (408, 429, 500, 502, 503, 504) persisted after `maxRetries` retries. `status`, `headers` and `body` describe the response |
| `ScalekitUploadTimeoutException` | A request timed out (a chunk: after `maxRetries` retries). Extends `ScalekitGatewayTimeoutException` |
| `ScalekitUploadConnectionException` | A request got no response (a chunk: after `maxRetries` retries) |
| `ScalekitUploadProtocolException` | A response broke the protocol: no `upload_id`, a bad `Range`, the upload completed before the last chunk was sent, a chunk still committed no new bytes after `maxRetries` retries, or the final body is not a JSON object |
| `ScalekitAbortError` | `options.signal` was aborted, including during a wait between retries |

Every upload error carries `uploadId` and `bytesCommitted`, and none carries the access token. A Scalekit `401` (expired access token) is answered by one token refresh and one resend; a `401` from Google is raised as `ScalekitUploadHttpException`.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
import fs from 'node:fs';
import { ScalekitUploadSessionExpiredException } from '@scalekit-sdk/node';

try {
  const file = await scalekitClient.actions.uploadResumable(
    {
      connectionName: 'googledrive',
      identifier: 'user_123',
      path: '/upload/drive/v3/files',
      data: fs.createReadStream('video.mp4'),
      contentType: 'video/mp4',
      metadata: { name: 'video.mp4', parents: ['folder_123'] },
      queryParams: { supportsAllDrives: true },
    },
    {
      signal: AbortSignal.timeout(10 * 60_000),
      onProgress: ({ bytesCommitted, totalBytes }) =>
        console.log(`${bytesCommitted} / ${totalBytes ?? '?'} bytes`),
    }
  );
  console.log(file.id);
} catch (err) {
  if (err instanceof ScalekitUploadSessionExpiredException) {
    // The session is gone; upload the file again.
  }
  throw err;
}

// Replace an existing Drive file's content
await scalekitClient.actions.uploadResumable({
  connectionName: 'googledrive',
  identifier: 'user_123',
  path: '/upload/drive/v3/files/file_123',
  method: 'PATCH',
  data: Buffer.from('new content'),
  contentType: 'text/plain',
});
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**params:** `ResumableUploadParams` - What to upload and where:
- `connectionName: string` - Connection name as shown in the dashboard, e.g. `'googledrive'`. Must not contain CR/LF
- `identifier: string` - Your application's identifier for the end user whose account is used. Must not contain CR/LF
- `path: string` - Provider upload path, e.g. `/upload/drive/v3/files`, `/upload/storage/v1/b/{bucket}/o` or `/upload/youtube/v3/videos`. A leading `/` is added if missing. Must not contain `?`, `#`, spaces, control characters or `.`/`..` segments (also percent-encoded); pass query parameters in `queryParams`
- `data: Uint8Array | AsyncIterable<Uint8Array>` - The content: bytes, or a stream such as `fs.createReadStream(path)`
- `totalBytes?: number` - Total size in bytes, when the SDK can't know it (see Description)
- `contentType?: string` - MIME type of the content, sent as `X-Upload-Content-Type` and on each chunk. Defaults to `application/octet-stream`. Must not be empty or contain CR/LF
- `metadata?: Record<string, unknown>` - Resource metadata, sent as JSON with the session-start request, e.g. `{ name, parents }` for Drive or `{ snippet, status }` for YouTube
- `queryParams?: Record<string, string | number | boolean>` - Extra query parameters for the session-start request only, e.g. `{ supportsAllDrives: true }` or YouTube's `{ part: 'snippet,status' }`. The SDK always sends `uploadType=resumable`; an `uploadType` key (exact, case-sensitive) is rejected
- `method?: 'POST' | 'PUT' | 'PATCH'` - Method of the session-start request (case-insensitive). Defaults to `'POST'`; Drive uses `'PATCH'` to replace a file's content
- `chunkSize?: number` - Bytes per chunk request: a positive multiple of 262144 (256 KiB). Defaults to 4 MiB

</dd>
</dl>
<dl>
<dd>

**options:** `ResumableUploadOptions` - Optional per-call options:
- `signal?: AbortSignal` - Cancels the upload, including a wait between retries
- `timeoutMs?: number` - Timeout for each HTTP request. Defaults to the client's `toolTimeoutMs` (60000)
- `maxRetries?: number` - Retries per chunk (see Description). Defaults to 3; `0` disables retries
- `onProgress?: (progress: UploadProgress) => void | Promise<void>` - Called with `{ bytesCommitted, totalBytes }` each time the server confirms more bytes, and once on completion (a zero-byte upload gets one call with 0/0). `totalBytes` is `undefined` while unknown. The upload waits for a returned promise; an error thrown here stops the upload and is rethrown unchanged

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Virtual MCP Servers

A Virtual MCP server exposes a chosen set of connections and tools over the Model Context Protocol, so any MCP-capable agent can call them. Create one configuration per agent role (not per user), and mint a short-lived session token per user per run. The server URL stays the same; the token carries the user's identity. Each AgentKit connection also has its own MCP server with all of its tools; mint tokens for it with `createSessionToken({ connectionName, ... })`.

`createConfig` and `updateConfig` take an optional `toolExposure`: `'DIRECT'` (the default) lists every mapped tool and allows at most 25 connections; `'META'` gives agents five search and execute tools with no connection limit and must be enabled for your environment. An update without `toolExposure` keeps the stored mode.

Only the generally available `McpConfig` API is covered. The older `Mcp` and `McpInstance` families are marked PREVIEW and are not exposed.

**Custom connectors.** A mapping can name a connection on a custom connector, in either exposure mode:

- A connector created from an OpenAPI spec needs OpenAPI-sourced connectors to be enabled for your environment, and its tools are named `a-<connector name>_<operation>` in lower case, after the operation's `operationId` or its method and path (the full rule is under [Connectors created from an OpenAPI spec](#connectors-created-from-an-openapi-spec); list the connector's tools for the exact names).
- A connector that fronts an MCP server must be enabled for your environment and needs a connected account that has authorized, so that Scalekit has the connector's tool list. Its tool names start with `c-`.
- Any other custom connector is refused with `[invalid_argument] custom connectors are not supported yet. please contact support@scalekit.com`.

A tool name the connection does not have fails with `invalid tool '<name>' for connection '<connection name>'`. The server serves the tools of a custom connection only while OpenAPI-sourced (or custom MCP) connectors are enabled for your environment.

Access via `scalekitClient.actions.mcp`.

<details><summary><code>client.actions.mcp.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/mcp.ts">createConfig</a>(params) -> Promise&lt;CreateMcpConfigResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates a Virtual MCP server configuration. The response's `config.mcpServerUrl` is the URL every user and session reuses.

`config.mcpServerUrl` comes back as an empty string when the `mcp_config_server_url` feature flag is not enabled for your environment, and the call still succeeds. Check it before you store it.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const res = await scalekitClient.actions.mcp.createConfig({
  name: 'support-agent',
  description: 'Tools for the support triage agent',
  connectionToolMappings: [
    { connectionName: 'github-connect', tools: ['github_issue_create'] },
    { connectionName: 'slack-connect' }, // omit tools to expose every tool
  ],
});

if (!res.config?.mcpServerUrl) {
  throw new Error('mcpServerUrl is empty -- check the feature flag');
}
console.log(res.config.id, res.config.mcpServerUrl);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**params.name:** `string` - Unique name. 1-100 characters: lowercase letters, digits, hyphens and underscores.

</dd>
</dl>
<dl>
<dd>

**params.description?:** `string` - What this server exposes

</dd>
</dl>
<dl>
<dd>

**params.connectionToolMappings?:** `Array<{ connectionName?: string; connectionId?: string; tools?: string[] }>` - Connections to expose and, optionally, which of their tools. Omit `tools` to expose every tool for that connection. Maximum 25 connections in `DIRECT` mode. A connection on a custom connector can be mapped too; see the rules above.

</dd>
</dl>
<dl>
<dd>

**params.toolExposure?:** `'DIRECT' | 'META'` - `'DIRECT'` is the default and exposes every mapped tool. `'META'` exposes five search and execute tools, has no connection limit, and must be enabled for the environment.

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.actions.mcp.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/mcp.ts">getConfig</a>(configId) -> Promise&lt;GetMcpConfigResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Fetches one MCP configuration by id.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const res = await scalekitClient.actions.mcp.getConfig('<CONFIG_ID>');
console.log(res.config?.name, res.config?.mcpServerUrl);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**configId:** `string` - The configuration to fetch

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.actions.mcp.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/mcp.ts">listConfigs</a>(options?) -> Promise&lt;ListMcpConfigsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists MCP configurations in the environment, with pagination.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const res = await scalekitClient.actions.mcp.listConfigs({ search: 'support', pageSize: 20 });
for (const config of res.configs) {
  console.log(config.id, config.name);
}
console.log(res.totalSize, res.nextPageToken);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**options:** `object` - Optional
- `search?: string` - Free-text search across configuration metadata
- `pageSize?: number` - Page size (max 30; a larger value fails with `[invalid_argument] Validation error`)
- `pageToken?: string` - Pagination cursor

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.actions.mcp.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/mcp.ts">updateConfig</a>(params) -> Promise&lt;UpdateMcpConfigResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Updates a configuration's description and connection-to-tool mappings. The name cannot be changed after creation.

Avoid updating while agent sessions are running, because tools can become unavailable mid-session. For a significant change, create a new configuration and switch to its URL.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const res = await scalekitClient.actions.mcp.updateConfig({
  configId: '<CONFIG_ID>',
  description: 'Support agent, read-only GitHub',
  connectionToolMappings: [
    { connectionName: 'github-connect', tools: ['github_issue_list'] },
  ],
});
console.log(res.config?.connectionToolMappings);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**params.configId:** `string` - The configuration to update

</dd>
</dl>
<dl>
<dd>

**params.description?:** `string` - New description

</dd>
</dl>
<dl>
<dd>

**params.connectionToolMappings?:** `Array<{ connectionName?: string; connectionId?: string; tools?: string[] }>` - Replacement mappings

</dd>
</dl>
<dl>
<dd>

**params.toolExposure?:** `'DIRECT' | 'META'` - New exposure mode. Omit it to keep the stored mode. Switching to `'DIRECT'` is refused above 25 connections or when tools overlap, and `'META'` must be enabled for the environment.

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.actions.mcp.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/mcp.ts">deleteConfig</a>(configId) -> Promise&lt;DeleteMcpConfigResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes an MCP configuration.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await scalekitClient.actions.mcp.deleteConfig('<CONFIG_ID>');
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**configId:** `string` - The configuration to delete

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.actions.mcp.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/mcp.ts">listConnectedAccounts</a>(params) -> Promise&lt;ListMcpConnectedAccountsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the connected accounts behind a configuration for one user.

Call this before minting a session token. OAuth credentials can expire or be revoked, and an agent that starts without an active connection fails on every tool call. For any account whose `connectedAccountStatus` is not `"ACTIVE"`, send the user its `authenticationLink`.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const res = await scalekitClient.actions.mcp.listConnectedAccounts({
  configId: '<CONFIG_ID>',
  identifier: 'user_123',
  includeAuthLink: true,
});

const pending = res.connectedAccounts.filter(
  (a) => a.connectedAccountStatus !== 'ACTIVE'
);
for (const account of pending) {
  console.log(account.connectionName, account.authenticationLink);
}
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**params.configId:** `string` - The configuration

</dd>
</dl>
<dl>
<dd>

**params.identifier:** `string` - Your application's identifier for the end user

</dd>
</dl>
<dl>
<dd>

**params.includeAuthLink?:** `boolean` - Include authorization links for inactive connections

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.actions.mcp.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/mcp.ts">createSessionToken</a>(params) -> Promise&lt;CreateMcpSessionTokenResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Mints a session token for one user, for either a Virtual MCP server or a connection's own MCP server. Set a target; if both are set, `mcpConfigId` is used:

- `mcpConfigId`: the token works on that configuration's `config.mcpServerUrl`.
- `connectionName`: the token works on the connection's own MCP server at `<environment URL>/mcp/v3/connections/<connection name>`, which exposes all of that connection's tools without an MCP configuration. The name is matched without regard to case, but the URL path is case-sensitive: build it from the connection's name exactly as stored.

A token works only on the server it was minted for. The token carries the user's identity. Mint a fresh one before every agent run, never reuse one across runs, and set the expiry longer than the run is expected to take.

TypeScript rejects a call with neither target at compile time. At run time, only the connection form is checked before the request is sent: a non-string `connectionName` throws, and so does an `identifier` that is not a non-empty string (`identifier is required`). Calls with `mcpConfigId` are unchanged: they are not checked beyond `expirySeconds`, so a missing or empty ID is sent and rejected by the server, and `connectionName` is ignored when a non-empty `mcpConfigId` is set.

For a connection, the user should have an active connected account on it. When they do not, depending on the environment, the call either fails with `ScalekitBadRequestException`, or succeeds after creating a pending connected account, in which case tool calls report the account as not connected. The call fails with `ScalekitNotFoundException` when no active connection has that name, and with `ScalekitBadRequestException` when the connection is not an AgentKit connection or the identifier or expiry is rejected.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
// Virtual MCP server built from a configuration
const { config } = await scalekitClient.actions.mcp.getConfig('<CONFIG_ID>');
const session = await scalekitClient.actions.mcp.createSessionToken({
  mcpConfigId: '<CONFIG_ID>',
  identifier: 'user_123',
  expirySeconds: 900,
});

// Hand both to your MCP client
console.log(config?.mcpServerUrl, session.token, session.expiresAt);
```

```typescript
// A connection's own MCP server
const session = await scalekitClient.actions.mcp.createSessionToken({
  connectionName: 'gmail',
  identifier: 'user_123',
  expirySeconds: 900,
  accessLevel: 'READ_ONLY',
});

// Hand both to your MCP client. The URL path is case-sensitive: use the connection's stored name.
const serverUrl = `${process.env.SCALEKIT_ENVIRONMENT_URL}/mcp/v3/connections/gmail`;
console.log(serverUrl, session.token, session.expiresAt);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

Type: `CreateMcpSessionTokenParams`. Set `mcpConfigId` or `connectionName`; if both are set, `mcpConfigId` is used.

<dl>
<dd>

<dl>
<dd>

**params.mcpConfigId?:** `string` - The configuration. If both targets are set, this one is used and `connectionName` is ignored.

</dd>
</dl>
<dl>
<dd>

**params.connectionName?:** `string` - The connection name: the same value used as `connectionName` elsewhere in the SDK. Used when `mcpConfigId` is omitted or empty. It is matched without regard to case, and the token is always issued for the server URL built from the connection's stored name. That URL is case-sensitive, so connect using the stored name exactly as it appears.

</dd>
</dl>
<dl>
<dd>

**params.identifier:** `string` - Your application's identifier for the end user, 1 to 255 characters. For a connection, the user whose connected account the token acts as; required (non-empty) for a connection before the request is sent.

</dd>
</dl>
<dl>
<dd>

**params.expirySeconds?:** `number` - Token lifetime in whole seconds. Must be a positive integer; any other value, such as `900.5`, `0` or `NaN`, throws before the request is sent. The server accepts 60 seconds to 24 hours (86400), 1 hour (3600) by default.

</dd>
</dl>
<dl>
<dd>

**params.accessLevel?:** `'FULL' | 'READ_ONLY'` - Tools the token can use. `'READ_ONLY'` limits the token to tools annotated read-only (`read_only_hint`): other tools are left out of the tool list and refused when called. `'FULL'`, or omitting it, exposes every tool the configuration or connection exposes.

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Custom Connectors

A custom connector (custom provider) puts a service Scalekit doesn't ship behind the same flow as a built-in one: users connect an account, you call the service through `actions.request`, and Scalekit injects the credentials.

A connector is sourced from an MCP server (`proxyUrl`) or from an OpenAPI spec (`openapiSpecUrl`); set exactly one. A connector created from an OpenAPI spec gets a tool for each operation it supports, generated by a background tool collection run that you can follow with `actions.getToolCollectionRun`. The operations it cannot convert are listed in `skippedTools`. See [Connectors created from an OpenAPI spec](#connectors-created-from-an-openapi-spec).

Users connect their accounts to a connection on the connector. The connections of a custom connector are AgentKit connections: create one with `actions.createConnection` and change its settings with `actions.updateConnection`. See [Connections on a custom connector](#connections-on-a-custom-connector).

`authPatterns` are passed to the API as-is, so their keys are snake_case (`type`, `display_name`, `field_name`, `input_type`) rather than the camelCase used elsewhere in this SDK. Exactly one pattern is supported today: `createCustomProvider` and `updateCustomProvider` throw `ScalekitValidationError` for more than one, and send nothing. `type` is one of `OAUTH`, `BEARER`, `API_KEY`, `BASIC` or `NO_AUTH`. `BEARER`, `API_KEY` and `BASIC` patterns take `fields`; an `OAUTH` pattern collects its own credentials through `oauth_config`, and `NO_AUTH` takes none. A `BASIC` pattern has the two fields `username` and `password` (`input_type: 'password'` for the second), which Scalekit sends as an HTTP Basic `Authorization` header. Use `BASIC` on a connector created from an OpenAPI spec or another REST connector, not on one that fronts an MCP server.

**Credentials in tool calls.** On a connector created from an OpenAPI spec, `actions.executeTool` sends the connected account's static credential (`BEARER`, `API_KEY` or `BASIC`) only for an operation that requires authentication: its own `security` list, or the spec's top-level one when the operation has none, is not empty and has no empty `{}` alternative.

- Any other operation has no authentication: the call goes out without credentials, and an upstream that needs them answers 401. That includes an operation with `security: []`, which overrides a top-level requirement, and one whose list has an empty `{}` alternative, because authentication is then optional.
- The scheme type in the spec is not read: the connector's auth pattern decides which header is sent. A request through `actions.request` attaches the credential whatever the spec says.
- An upstream 401 on a tool call sets a static-credential connected account to `ConnectorStatus.EXPIRED`, even when the call carried no credential. That call raises `ScalekitToolUnauthorizedException` (`toolErrorCode` `REAUTHENTICATION_NEEDED`), and every later call of the account raises it too, with `toolErrorCode` `UNAUTHENTICATED` and the message `token expired`. Update the account with its credentials again to make it `ConnectorStatus.ACTIVE`; for a `BASIC` account: `actions.updateConnectedAccount({ connectedAccountId, authorizationDetails: { details: { case: 'staticAuth', value: { details: { username, password } } } } })`.

Access via `scalekitClient.actions.providers`.

<details><summary><code>client.actions.providers.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/providers.ts">createCustomProvider</a>(params) -> Promise&lt;CreateProviderResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates a custom connector, sourced from an MCP server or from an OpenAPI spec. The connector is identified by `provider.identifier` in the response (not by `provider.id`): pass it as `identifier` to `updateCustomProvider` and `deleteCustomProvider`, as `provider` to `actions.createConnection`, and as `providerIdentifier` to `actions.invokeToolCollection` and `actions.getToolCollectionRun`.

Set exactly one of `proxyUrl` (an MCP server, or a REST service you call through `actions.request`) and `openapiSpecUrl` (an OpenAPI spec to generate tools from). Both URLs must start with `https://` and are at most 2048 characters. For what happens with `openapiSpecUrl`, see [Connectors created from an OpenAPI spec](#connectors-created-from-an-openapi-spec).

Errors:
- `ScalekitValidationError` if `authPatterns` holds more than one pattern; nothing is sent.
- `ScalekitBadRequestException` (`400`) if you set both `proxyUrl` and `openapiSpecUrl` (a message that starts `[invalid_argument] proxy_url cannot be set together with openapi_spec_url`) or neither (`[invalid_argument] either proxy_url or openapi_spec_url must be set`). Each message goes on with a dash and a sentence that says what to do instead.
- `ScalekitBadRequestException` (`400`, `[invalid_argument] Validation error`) if a URL does not start with `https://` or is longer than 2048 characters. A spec URL is checked this way before the spec is fetched.
- `ScalekitBadRequestException` (`400`, `[invalid_argument] openapi_spec_url failed validation: <reason>`) if the spec fails the check. The reasons are under [Connectors created from an OpenAPI spec](#connectors-created-from-an-openapi-spec).
- `ScalekitBadRequestException` (`400`) with the error code `FEATURE_NOT_ENABLED` (`OpenAPI-sourced connectors are not enabled for this environment`) if you set `openapiSpecUrl` and your environment has not enabled OpenAPI-sourced connectors.
- `ScalekitConflictException` (`409`) with the error code `RESOURCE_ALREADY_EXISTS` (`[already_exists] an OpenAPI connector named "<NAME>" already exists in this environment`) if you set `openapiSpecUrl` and the environment already holds an OpenAPI-sourced connector with this name, ignoring case and spaces.
- `ScalekitServerException` if a network or server error occurs.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
import type { AuthPattern } from '@scalekit-sdk/node';

const authPatterns: AuthPattern[] = [
  {
    type: 'BEARER',
    display_name: 'Bearer Token',
    description: 'Authenticate with an Acme API token.',
    fields: [
      {
        field_name: 'token',
        label: 'API Token',
        input_type: 'password',
        hint: 'Create a token under Settings > API in Acme.',
        required: true,
      },
    ],
  },
];

// Other shapes:
// OAuth, using the upstream server's discovered defaults:
//   { type: 'OAUTH', display_name: 'OAuth 2.1', description: '...', is_mcp: true, oauth_config: {} }
// API key sent in a custom header:
//   { type: 'API_KEY', display_name: 'API Key', description: '...',
//     fields: [{ field_name: 'api_key', label: 'API Key', input_type: 'password' }],
//     auth_header_key_override: 'X-API-Key' }
// Several API keys, each sent as its own header (multiple-headers mode). Set
// `header_name` on every credential field; `auth_header_key_override` does not apply:
//   { type: 'API_KEY', display_name: 'API Key', description: '...',
//     fields: [
//       { field_name: 'x_key_id', header_name: 'X-Key-Id', label: 'Key ID', input_type: 'text', required: true },
//       { field_name: 'x_secret', header_name: 'X-Secret', label: 'Secret', input_type: 'password', required: true },
//     ] }
// Public server, no credentials:
//   { type: 'NO_AUTH', display_name: 'No Auth', description: '...', fields: [] }

// A connector for a REST service or an MCP server (`proxyUrl`), with every parameter that applies
const res = await scalekitClient.actions.providers.createCustomProvider({
  displayName: 'Acme Tickets',
  description: 'Internal ticketing API',
  proxyUrl: 'https://api.acme.example.com',
  iconSrc: 'https://acme.example.com/icon.png',
  metadata: { team: 'support', environment: 'production' },
  authPatterns,
});
console.log(res.provider?.identifier);
```

**Creating a connector from an OpenAPI spec.** Pass `openapiSpecUrl` instead of `proxyUrl`; every other parameter stays the same:

```ts
const { provider } = await scalekitClient.actions.providers.createCustomProvider({
  displayName: 'Acme Tickets',
  description: 'Internal ticketing API',
  openapiSpecUrl: 'https://api.acme.example.com/openapi.json',
  iconSrc: 'https://acme.example.com/icon.png',
  metadata: { team: 'support', environment: 'production' },
  authPatterns, // the Bearer pattern from the example above
});
// provider.proxyUrl is empty here: Scalekit fills the base URL from the spec.
// Tools are generated in the background; follow them with actions.getToolCollectionRun.
console.log(provider?.identifier, provider?.openapiSpecUrl);
```

**Connecting an account to a multi-header connector.** Create a connector whose `API_KEY` fields each set `header_name`, create a connection on it with `actions.createConnection`, then supply one credential per header, keyed by the header name, under `staticAuth.details`. Scalekit derives each stored `field_name` from the header name. Pass the generated message shape below; a snake_case `{ static_auth: { ... } }` object is silently ignored.

```ts
// 1. A connector that sends two credentials as separate headers.
const { provider: gateway } = await scalekitClient.actions.providers.createCustomProvider({
  displayName: 'Acme Gateway',
  proxyUrl: 'https://api.acme.example.com',
  authPatterns: [
    {
      type: 'API_KEY',
      display_name: 'API Key',
      fields: [
        { field_name: 'x_key_id', header_name: 'X-Key-Id', label: 'Key ID', input_type: 'text', required: true },
        { field_name: 'x_secret', header_name: 'X-Secret', label: 'Secret', input_type: 'password', required: true },
      ],
    },
  ],
});

// 2. A connection on it, then a connected account with one value per header.
await scalekitClient.actions.createConnection({
  provider: gateway!.identifier,
  connectionName: 'my-connection',
});
await scalekitClient.actions.createConnectedAccount({
  connectionName: 'my-connection',
  identifier: 'user_123',
  authorizationDetails: {
    details: {
      case: 'staticAuth',
      value: { details: { 'X-Key-Id': '[X-KEY-ID]', 'X-Secret': '[X-SECRET]' } },
    },
  },
});
```

Unknown keys are rejected with `UNKNOWN_HEADER_FIELD`, and a missing required header with `MISSING_REQUIRED_HEADER`. Creating a multi-header provider needs the `api_key_multi_header` feature enabled for the environment, otherwise the call fails with `FEATURE_NOT_ENABLED`.

Scalekit rejects a violation of these rules with the error code `INVALID_HEADER_CONFIG`: every credential field needs a `header_name`; there can be at most 10 headers; a name may use only letters, `.`, `-` and `_`, so no digits or spaces; names must be unique, ignoring case; and `connection`, `keep-alive`, `proxy-authenticate`, `proxy-authorization`, `te`, `trailer`, `transfer-encoding`, `upgrade`, `host` and `content-length` are reserved. A connector cannot be switched between single-key and multiple-headers mode after it is created. Renaming or removing a header later makes the calls of the accounts connected before the change fail with `MISSING_REQUIRED_HEADER` until their users connect again.
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `params.displayName` | `string` | Yes | Letters, digits and spaces only. End it with "MCP" when the connector fronts an MCP server |
| `params.proxyUrl` | `string` | Yes, or `openapiSpecUrl` | HTTPS URL of the upstream service: the MCP server URL for an MCP connector, at most 2048 characters. Leave it out when you set `openapiSpecUrl` |
| `params.openapiSpecUrl` | `string` | Yes, or `proxyUrl` | HTTPS URL of an OpenAPI spec, in JSON or YAML, to generate the connector's tools from. Swagger 2.0 and 1.x documents are converted. At most 2048 characters. Leave it out when you set `proxyUrl` |
| `params.description` | `string` | No | Description |
| `params.authPatterns` | `AuthPattern[]` | No | How users authenticate. Exactly one pattern is supported: more than one throws `ScalekitValidationError`, and nothing is sent. The properties of an `AuthPattern` and of its `AuthField` are listed below |
| `params.iconSrc` | `string` | No | Icon URL |
| `params.metadata` | `Record<string, string>` | No | Arbitrary key-value metadata |

An `AuthPattern` is passed to the API as-is, so its keys are snake_case:

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `type` | `string` | Yes | One of `OAUTH`, `BEARER`, `API_KEY`, `BASIC` or `NO_AUTH`. A `BASIC` pattern takes the two fields `username` and `password`: use it on a connector created from an OpenAPI spec or another REST connector, not on one that fronts an MCP server |
| `display_name` | `string` | Yes | Name of this method, shown to the user while they connect |
| `description` | `string` | No | Short explanation of this method, shown to the user |
| `is_mcp` | `boolean` | No | Set `true` when the connector fronts an MCP server. Scalekit sets it to `false` on a connector created from an OpenAPI spec, whatever you send |
| `is_open_api` | `boolean` | No | Set by Scalekit, never by you: `true` on every pattern of a connector created from an OpenAPI spec, whatever you send. When you update such a connector, send the stored patterns back unchanged, `is_open_api` included, or the update is rejected |
| `fields` | `AuthField[]` | No | Credential inputs for `BEARER`, `API_KEY` and `BASIC`. Leave it empty for `OAUTH` and `NO_AUTH` |
| `oauth_config` | `object` | No | OAuth settings for an `OAUTH` pattern. Pass `{}` to use the upstream server's discovered defaults |
| `auth_header_key_override` | `string` | No | The header an `API_KEY` credential is sent in, when the upstream expects something other than the default. It belongs to single-key mode: leave it out when a field sets `header_name` |

An `AuthField` is one credential input:

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `field_name` | `string` | Yes | Key the credential is stored under. Use `token` for a `BEARER` pattern, `api_key` for a single-key `API_KEY` pattern, and `username` and `password` for a `BASIC` pattern. When `header_name` is set, Scalekit derives it from the header name |
| `label` | `string` | No | Label shown above the input |
| `input_type` | `string` | No | `text`, `password` or `select`. Use `password` for anything secret so the UI masks it |
| `hint` | `string` | No | Helper text shown with the input |
| `required` | `boolean` | No | Whether the user must fill this in before the connection can be saved |
| `header_name` | `string` | No | On an `API_KEY` pattern, sends this field's value as this exact HTTP header (case preserved). Setting it on any field puts the pattern in multiple-headers mode, where each field is sent as its own header |

**Returns**: `Promise<CreateProviderResponse>` - `{ provider }`, the created connector.

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.actions.providers.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/providers.ts">updateCustomProvider</a>(params) -> Promise&lt;UpdateProviderResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Updates a custom connector.

Treat this as a PUT: read the current connector with `listProviders` first, then send back every field you want to keep alongside the ones you are changing. `authPatterns` on a response is already decoded into plain `AuthPattern` objects, so `provider.authPatterns` and `provider.proxyEnabled` can be passed back as-is.

What the server does with each field:
- `displayName` and `authPatterns` are required on every update, and so is `proxyUrl` for an MCP-sourced connector. `authPatterns` replaces the whole list rather than merging into it. A pattern's `type` and `is_mcp` cannot be changed.
- `metadata` replaces the stored map, so leaving it out clears it.
- `proxyEnabled` is always applied. It defaults to `true`, the value `createCustomProvider` always sets, so pass the current value to keep a connector that has proxying switched off (created that way by another client such as the dashboard or the REST API, or by an earlier release of this SDK) as it is.
- `description` and `iconSrc` keep their stored values when left out.

A connector created from an OpenAPI spec (`provider.openapiSpecUrl` is set) follows stricter rules, because Scalekit manages its tools and its auth:
- Only `displayName`, `description`, `iconSrc`, `metadata` and `proxyUrl` can change, apart from `openapiSpecUrl` (below). Send back `provider.proxyEnabled` and `provider.authPatterns` from `listProviders` exactly as they came, `is_open_api` included: sending the stored values is not a change.
- `proxyUrl` is the connector's base URL. Leave it out to keep the stored value. A different value is saved and re-reads the spec, so every tool is generated against the new base URL. A value that differs only by a trailing slash is saved as sent but queues no run.
- `openapiSpecUrl` is fixed once the connector exists. Sending the stored URL changes nothing. Where your workspace has changing it enabled, Scalekit checks a different URL as `createCustomProvider` does, saves it and re-reads the spec. A connector that was not created from a spec can never get one.
- Changing `proxyUrl` or `openapiSpecUrl` queues a tool collection run; follow it with `actions.getToolCollectionRun`. If a run is already in progress, the new value is still saved but no run is queued, and the call fails with `ScalekitConflictException`. Call `actions.invokeToolCollection` once that run has finished.
- Both changes need OpenAPI-sourced connectors to be enabled for your environment, as on create.

Errors:
- `ScalekitValidationError` if `authPatterns` holds more than one pattern; nothing is sent.
- `ScalekitNotFoundException` (`404`) if no connector has this `identifier`.
- `ScalekitBadRequestException` (`400`) with one of these messages or error codes:
  - `[invalid_argument] Validation error` if `authPatterns` is left out.
  - `[invalid_argument] proxy_url is required for an MCP-sourced connector` if `proxyUrl` is left out for such a connector.
  - `[invalid_argument] an OpenAPI-sourced connector can only update metadata, display_name, description, icon_src and proxy_url` if you send a different `proxyEnabled`, or `authPatterns` that differ in content from the stored ones, for a connector created from an OpenAPI spec.
  - `[invalid_argument] openapi_spec_url can only be set on a connector that was created as an OpenAPI-sourced connector` if you send an `openapiSpecUrl` for any other connector.
  - The error code `FEATURE_NOT_ENABLED` with `OpenAPI-sourced connectors are not enabled for this environment`, if you change `proxyUrl` or `openapiSpecUrl` and your environment has not enabled OpenAPI-sourced connectors.
  - The error code `FEATURE_NOT_ENABLED` with `updating the OpenAPI spec URL of an existing connector is not enabled for this workspace`, if you send a different `openapiSpecUrl` and your workspace has not enabled changing it.
- `ScalekitConflictException` (`409`) if a run is already in progress when you change `proxyUrl` or `openapiSpecUrl`: the new value is saved, but no run is queued. After a `proxyUrl` change the message is `[already_exists] base_url was saved, but an ingestion run is already in progress for this connector — call TriggerToolCollection once it completes to re-ingest against the new base_url`.
- `ScalekitServerException` if a network or server error occurs.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
import { ProviderType } from '@scalekit-sdk/node';

// Read the current state first, then send back everything you want to keep.
// Pass ProviderType.CUSTOM: without it, only built-in connectors are searched.
const { providers } = await scalekitClient.actions.providers.listProviders({
  identifier: 'ACMEAPI:70219645518265104',
  providerType: ProviderType.CUSTOM,
});
const current = providers[0];

// A connector for a REST service or an MCP server, with every parameter that applies
const res = await scalekitClient.actions.providers.updateCustomProvider({
  identifier: current.identifier,
  displayName: current.displayName,
  proxyUrl: current.proxyUrl,
  authPatterns: current.authPatterns, // already plain AuthPattern objects
  proxyEnabled: current.proxyEnabled,
  description: 'Internal ticketing API, v2',
  iconSrc: current.iconSrc,
  metadata: { ...current.metadata, updated_by: 'sync-job' },
});
console.log(res.provider?.description);
```

**Updating a connector created from an OpenAPI spec.** Send back the stored `openapiSpecUrl`, `authPatterns` and `proxyEnabled` unchanged, and change only what the rules above allow:

```ts
const { provider } = await scalekitClient.actions.providers.updateCustomProvider({
  identifier: current.identifier,
  displayName: current.displayName,
  proxyUrl: 'https://api-v2.acme.example.com', // a new base URL: every tool is generated again against it
  openapiSpecUrl: current.openapiSpecUrl, // the stored URL: sending it changes nothing
  authPatterns: current.authPatterns, // unchanged, is_open_api included
  proxyEnabled: current.proxyEnabled, // unchanged
  description: 'Internal ticketing API, v2',
  iconSrc: current.iconSrc,
  metadata: { ...current.metadata, updated_by: 'sync-job' },
});
// The new base URL queues a tool collection run: follow it with actions.getToolCollectionRun.
console.log(provider?.proxyUrl);
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `params.identifier` | `string` | Yes | The connector's `identifier` (`NAME:environment-id`, from `provider.identifier`), not `provider.id` |
| `params.displayName` | `string` | Yes | Required on every update |
| `params.proxyUrl` | `string` | For an MCP-sourced connector | Required for an MCP-sourced connector. For a connector created from an OpenAPI spec this is its base URL, and leaving it out keeps the stored value |
| `params.openapiSpecUrl` | `string` | No | Only for a connector created from an OpenAPI spec. Sending the stored URL changes nothing; a different one is rejected unless your workspace has that capability enabled |
| `params.authPatterns` | `AuthPattern[]` | Yes | Required on every update. Replaces the existing list. It has the same properties as in [`createCustomProvider`](#custom-connectors). For a connector created from an OpenAPI spec, send back `provider.authPatterns` unchanged. Only one pattern is supported: more than one throws `ScalekitValidationError`, and nothing is sent |
| `params.proxyEnabled` | `boolean` | No | Whether Scalekit proxies requests. Always sent; defaults to `true`, so pass `current.proxyEnabled` to keep the stored value |
| `params.description` | `string` | No | Description. Keeps the stored value when left out |
| `params.iconSrc` | `string` | No | Icon URL. Keeps the stored value when left out |
| `params.metadata` | `Record<string, string>` | No | Arbitrary key-value metadata. Replaces the stored map, so leaving it out clears it |

**Returns**: `Promise<UpdateProviderResponse>` - `{ provider }`, the updated connector.

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.actions.providers.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/providers.ts">deleteCustomProvider</a>(identifier) -> Promise&lt;DeleteProviderResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes a custom connector. Deleting a connector cannot be undone.

Remove its connections and connected accounts first: the server won't delete a connector that still has connections. Connected accounts come off with `actions.deleteConnectedAccount`, and then the connector's connections with `actions.deleteConnection`, which fails with the code `CONNECTION_IN_USE` while connected accounts or Virtual MCP servers still use the connection: remove those first.

A connector created from an OpenAPI spec cannot be deleted while a tool collection run of it is queued or processing, and nothing is deleted. Wait for the run with `actions.getToolCollectionRun`, then call again until the conflict stops.

Errors:
- `ScalekitBadRequestException` (`400`) with the error code `PROVIDER_HAS_EXISTING_CONNECTIONS` (`[invalid_argument] cannot delete custom provider with existing connections`) if the connector still has connections; nothing is deleted.
- `ScalekitNotFoundException` (`404`) if no custom connector has this identifier.
- `ScalekitConflictException` (`409`) with the error code `RESOURCE_ALREADY_EXISTS` if the connector was created from an OpenAPI spec and a tool collection run of it is queued or processing. The message names the run; nothing is deleted.
- `ScalekitServerException` if a network or server error occurs.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
// Remove the connected accounts, then the connections, then the connector
await scalekitClient.actions.deleteConnectedAccount({
  connectionName: 'acme-tickets',
  identifier: 'user_123',
});
await scalekitClient.actions.deleteConnection('acme-tickets');
await scalekitClient.actions.providers.deleteCustomProvider('ACMEAPI:70219645518265104');
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `identifier` | `string` | Yes | The connector's `identifier` (`NAME:environment-id`, from `provider.identifier`), not `provider.id` |

**Returns**: `Promise<DeleteProviderResponse>` - An empty response: the connector is deleted.

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.actions.providers.<a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/providers.ts">listProviders</a>(params?) -> Promise&lt;ListProvidersResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists connectors, built-in and custom. Use it to find a connector's `identifier` before updating or deleting it. Each provider's `authPatterns` comes back as plain `AuthPattern` objects, ready to pass to `updateCustomProvider`.

**Preview:** the underlying `ListProviders` RPC is marked preview in the API and may change.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
import { ProviderType } from '@scalekit-sdk/node';

const res = await scalekitClient.actions.providers.listProviders({
  providerType: ProviderType.CUSTOM,
  pageSize: 50,
});
for (const provider of res.providers) {
  console.log(provider.identifier, provider.displayName, provider.isCustom);
}
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**params:** `object` - Optional
- `providerType?: ProviderType` - `ProviderType.CUSTOM` for your own connectors, `ProviderType.ALL` for built-ins and custom together. Omitting it behaves like `ProviderType.DEFAULT` and returns built-ins only, so pass `CUSTOM` or `ALL` to find a custom connector's `identifier`.
- `identifier?: string` - Filter to one connector: its identifier (`NAME:environment-id`, from `provider.identifier`), not `provider.id`. For a custom connector, also pass `providerType: ProviderType.CUSTOM` (or `ALL`), or nothing is found.
- `pageSize?: number` - Page size
- `pageToken?: string` - Pagination cursor

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

### Connections on a custom connector

Users connect their accounts to a connection, and a connection belongs to a connector. The connections of a custom connector are AgentKit connections: create one with `actions.createConnection`, passing the custom connector's `provider.identifier` as `provider`, and change its settings with `actions.updateConnection`.

```typescript
const connection = await scalekitClient.actions.createConnection({
  provider: 'ACMEAPI:70219645518265104', // the custom connector
  connectionName: 'acme-mcp',
  authMode: 'USER',
  providerDomain: 'mcp.eu.acme.example.com', // replaces {{domain}} in the connector's proxyUrl
});

const result = await scalekitClient.actions.updateConnection({
  connectionId: connection.id, // or connectionName: 'acme-mcp'
  oauth: {
    clientId: process.env.ACME_CLIENT_ID!,
    clientSecret: process.env.ACME_CLIENT_SECRET!,
    scopes: ['read', 'write'],
    tokenEndpointAuthMethod: 'BASIC_AUTH',
  },
});
console.log(result.id);
```

- `provider`: the connector's identifier. For a custom connector it is `provider.identifier` (`NAME:environment-id`, not `provider.id`) from `createCustomProvider` or `listProviders`. There is no `type`: the connection type comes from the connector.
- `connectionName`: letters, digits and hyphens, unique per environment. Scalekit generates one when you leave it out.
- `authMode`: `'USER'` (the default: each user connects their own account) or `'ORG_WIDE'`. It cannot be changed after the connection is created.
- `providerDomain`: the host name that replaces `{{domain}}` in the connector's `proxyUrl`. Pass it only for a connector whose `proxyUrl` has that placeholder. You set it when you create the connection: it cannot be changed later and is not returned.
- When the connection has OAuth settings (`settings.case` is `'oauthConfig'`), `settings.value.redirectUri` is the redirect URI to register with the provider's OAuth app.
- `updateConnection` takes `connectionName` or `connectionId`. Send only the settings you want to change: everything else keeps its stored value, including the stored client secret.
- `oauth.tokenEndpointAuthMethod`: how Scalekit sends the client credentials to the provider's token endpoint. `'BASIC_AUTH'` sends `client_id` and `client_secret` in an HTTP Basic `Authorization` header, `'REQUEST_BODY'` sends them as POST body parameters, `'NONE'` is for public or PKCE clients, and `'DEFAULT'` lets Scalekit choose. Choose the value the provider's token endpoint documentation requires: a wrong value makes new authorizations fail. Leave it out to keep the stored value.

What each value sends in each flow, the other AgentKit connection methods (`getConnection`, `listAppConnections`, `deleteConnection`) and the error codes of `ScalekitAgentKitConnectionError` are in the [AgentKit guide](https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/AGENTKIT.md#connections).

### Connectors created from an OpenAPI spec

Pass `openapiSpecUrl` to `createCustomProvider` and Scalekit generates the connector's tools from the spec: a tool for each operation it supports, and the rest are listed in `skippedTools`.

```typescript
import { ScalekitNotFoundException, ToolCollectionRun } from '@scalekit-sdk/node';

// Create the connector. The first tool collection run is queued for you.
const { provider } = await scalekitClient.actions.providers.createCustomProvider({
  displayName: 'Acme Tickets',
  openapiSpecUrl: 'https://api.acme.example.com/openapi.json',
  authPatterns: [
    {
      type: 'BEARER',
      display_name: 'Bearer Token',
      fields: [{ field_name: 'token', label: 'API Token', input_type: 'password' }],
    },
  ],
});
const providerIdentifier = provider!.identifier;

// Follow the first run until it is COMPLETED or FAILED. It is queued in the background after
// the create call returns, so the first calls can answer NotFound.
let run: ToolCollectionRun | undefined;
for (let i = 0; i < 30 && run?.status !== 'COMPLETED' && run?.status !== 'FAILED'; i++) {
  await new Promise((resolve) => setTimeout(resolve, 2000));
  run = await scalekitClient.actions
    .getToolCollectionRun({ providerIdentifier })
    .catch((e) => (e instanceof ScalekitNotFoundException ? undefined : Promise.reject(e)));
}
if (run?.status !== 'COMPLETED') throw new Error(run?.errorMessage || 'the first run did not finish');

// The connector's tools. No connected account is needed: they belong to the connector.
const { toolNames } = await scalekitClient.actions.listTools({
  provider: providerIdentifier,
  summary: true,
});
console.log(run.status, toolNames); // for example 'COMPLETED', ['a-acmeapi_listpets', ...]
```

To run one of the tools, create a connection on the connector (an AgentKit connection), connect an account to it, and call `executeTool` with that account:

```typescript
await scalekitClient.actions.createConnection({
  provider: 'ACMEAPI:70219645518265104',
  connectionName: 'acme-tickets',
  authMode: 'USER',
});
const { connectedAccount } = await scalekitClient.actions.createConnectedAccount({
  connectionName: 'acme-tickets',
  identifier: 'user_123',
  authorizationDetails: {
    details: { case: 'staticAuth', value: { details: { token: process.env.ACME_API_TOKEN! } } },
  },
});
const result = await scalekitClient.actions.executeTool({
  toolName: 'a-acmeapi_listpets',
  toolInput: { status: 'open' },
  connectedAccountId: connectedAccount!.id,
});
console.log(result);
```

What Scalekit does:

- **Checks the spec first.** `createCustomProvider` fetches and checks the spec before it stores anything, and rejects a spec that fails with `[invalid_argument] openapi_spec_url failed validation: <reason>`: not a valid URL, a host that cannot be reached for security reasons, a URL that could not be reached or read, not a valid OpenAPI or Swagger document, or larger than the environment's size limit. A URL that does not start with `https://` or is longer than 2048 characters fails request validation (`[invalid_argument] Validation error`) before the spec is fetched. A check that a server restart interrupts fails with `[internal] validating the spec url was interrupted — please retry`.
- **Accepts JSON or YAML.** OpenAPI 3.x, and Swagger 2.0 and 1.x documents, which Scalekit converts. A spec that a Swagger UI or Redoc page embeds is read from that page.
- **Limits.** The spec must download within 20 seconds, follow at most 5 redirects, and be at most 5 MB for each file by default (Scalekit can raise this for an environment). The spec and the external files it references together can be at most 50 MB, and it can reference at most 500 external files.
- **Fills in the base URL.** `provider.proxyUrl` is empty after create. When a tool collection run reads the spec, Scalekit sets `proxyUrl` to the spec's own server URL, but only while `proxyUrl` is still empty and that server URL is `https://`. A value you set with `updateCustomProvider` is kept, and every tool then calls it.
- **Fills in OAuth settings.** For an `OAUTH` pattern, a run fills a blank `authorize_uri`, `token_uri` and the available scopes of `oauth_config` from the spec's OAuth2 security scheme. The stored pattern can then differ from the one you sent, so read it back with `listProviders` before you update the connector.
- **Allows one connector per name.** An environment holds one OpenAPI-sourced connector per name, ignoring case and spaces: a second one fails with `[already_exists] an OpenAPI connector named "<NAME>" already exists in this environment`.
- **Locks tools and auth.** The tools and the auth pattern are managed by Scalekit, so `updateCustomProvider` can change only the name, description, icon, metadata and base URL, and the spec URL where your workspace allows changing it. See [`updateCustomProvider`](#custom-connectors) for the exact rules.
- **Must be enabled.** OpenAPI-sourced connectors must be enabled for your environment; otherwise creating one, changing its base URL or spec URL, and `actions.invokeToolCollection` fail with the error code `FEATURE_NOT_ENABLED` and `OpenAPI-sourced connectors are not enabled for this environment`. While they are not enabled, the connector's tools are not listed and cannot be called. Changing `openapiSpecUrl` on an existing connector must also be enabled for your workspace.

**Tool names.** Each tool is named `a-<connector name>_<operationId>`, in lower case, with the connector name taken from the connector's identifier (`ACMEAPI:70219645518265104` gives `acmeapi`). An operation without an `operationId` uses its method and path instead, and a name that is already taken gets a numeric suffix. Tools of a connector that fronts an MCP server are different: they belong to a connected account and their names start with `c-`.

**Calling the tools.** A tool belongs to the connector, so list it with `actions.listTools({ provider: provider.identifier })` and run it with any connected account of a connection on that connector. The account has to belong to the tool's connector: Scalekit rejects a mismatch before it sends anything. `actions.listTools({ query })` searches built-in tools only, so it never finds these tools.

**Deleting a tool.** `actions.deleteCustomTool({ toolIdentifier })` deletes one tool by its name or its ID. A tool collection run that regenerates the tools creates it again while its operation is still in the spec, so remove its endpoint from the spec to keep it deleted. A run that is queued or processing blocks the call (`ScalekitConflictException`). See [`actions.deleteCustomTool`](#actions) for when a run regenerates the tools.

**Virtual MCP servers.** A connection on such a connector can be mapped in a [Virtual MCP server](#virtual-mcp-servers) configuration, with `DIRECT` or `META` tool exposure. Map the tool names above, or leave `tools` out for all of them. The server serves them only while OpenAPI-sourced connectors are enabled for your environment.

### The tool collection run

A tool collection run reads a connector's spec and turns its operations into tools. `actions.invokeToolCollection` and `actions.getToolCollectionRun` return a `ToolCollectionRun`:

| Field | Meaning |
| --- | --- |
| `runId`, `providerIdentifier` | The run, and the connector it belongs to |
| `status` | `QUEUED`, then `PROCESSING`, then `COMPLETED` or `FAILED`. Compare with `ToolCollectionRunStatus`; a status this SDK does not know passes through as a string |
| `totalEndpoints` | Operations found in the spec, before leaving out those that cannot become tools |
| `toolsCreated`, `toolsUpdated` | Tools added, and existing tools refreshed (for example after a base URL change) |
| `toolsDeleted` | Tools removed because their operation is no longer in the spec. Putting the operation back creates a new tool |
| `skippedTools` | The operations that did not become tools, as `{ operationId, method, path, reason }[]` |
| `skippedToolsJson` | The same list as JSON text, empty until the run has finished. Its shape is not settled yet, so prefer `skippedTools` |
| `errorMessage` | Why the run failed. Empty unless `status` is `FAILED` |
| `createdAt`, `startedAt`, `finishedAt` | When the run was queued, started (unset while `QUEUED`) and finished (unset until `COMPLETED` or `FAILED`). Protobuf timestamps: `timestampDate(run.createdAt!)` from `@bufbuild/protobuf/wkt` gives a `Date` |

**Skipped operations.** An operation that cannot become a tool is skipped and reported; it does not fail the run. Scalekit skips an operation that:

- uses a method other than GET, POST, PUT, PATCH or DELETE;
- has a request body that is not JSON, form-encoded or a plain string (for example multipart, binary or XML), or a form-encoded body that is not an object, so operations that upload files with `multipart/form-data` are not available as tools;
- needs authentication while the connector's auth type is not one that Scalekit can sign requests for;
- has no base URL, or needs authentication but has a plain `http://` base URL (other than on localhost);
- uses a path parameter it does not declare, or an object query parameter with `style: form`.

`reason` is text for people: Scalekit can reword it, so do not match on it.

**Failed runs.** A run fails when Scalekit cannot fetch or parse the spec, when the spec yields no tool at all, when processing takes longer than 3 minutes, or when the run makes no progress for 30 minutes. Fix the cause, then call `actions.invokeToolCollection`.

**Unchanged specs.** When the spec, the connector's base URL and its auth patterns are all unchanged since the last completed run, and the spec does not reference external files, a run changes no tools: it reports `toolsCreated`, `toolsUpdated` and `toolsDeleted` as 0 and keeps the earlier `totalEndpoints` and `skippedTools`. If the first run fills in the base URL, that counts as a change: the next run updates every tool, and only the run after that reports 0.

**One run at a time.** A connector has at most one active run (`QUEUED` or `PROCESSING`). `actions.invokeToolCollection` answers `ScalekitConflictException` while one is active.

## Trigger Events

Scalekit delivers trigger events to your endpoint as signed HTTP requests. Verify and parse each one with `verifyTriggerEvent`, which needs no client, or with the same method on `scalekitClient.actions.triggers`.

<details><summary><code><a href="https://github.com/scalekit-inc/scalekit-sdk-node/blob/main/src/triggers.ts">verifyTriggerEvent</a>({ body, headers, secret }) -> TriggerEvent</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Checks the signature first (HMAC-SHA256 over `webhook-id.webhook-timestamp.body`, a 5-minute timestamp tolerance, constant-time comparison), then parses the body into a `TriggerEvent`. Also available as `scalekitClient.actions.triggers.verifyEvent(params)`, with identical behaviour.

- Delivery is at least once, and a redelivery can arrive while the first delivery is still being handled. Make processing idempotent, keyed on `dedupeKey` together with the connected account you act as:
  - Claim that key atomically before you handle the event, so two concurrent deliveries cannot both handle it. For example, use a row with a unique key on both, inserted with a lease (an expiry time). The claim succeeds only when no row exists, or when the row is unfinished and its lease has expired.
  - Make the lease longer than handling can take. A claim left by a worker that stopped mid-handling then expires, and a later redelivery can take it, but an active claim is never taken.
  - Mark the claim finished after handling, so a finished event is never handled again. Release it if handling fails, so a redelivery can retry at once.
  - Answer `2xx` only once the event is finished, handled, or durably queued. When another delivery still holds an unexpired claim, answer a non-`2xx` status such as `409`, so Scalekit delivers the event again later instead of treating it as done.
- Branch on `deliveryScope`: `'account'` events are for `connectedAccountId`; `'connection'` events are for the whole connection, and `connectedAccountId` is `''`.
- When `payloadState` is `'reference'`, `payload` is `null`: fetch the resource identified by `resourceType` and `resourceId`.
- `payload` is decoded with `JSON.parse`, so integers above `Number.MAX_SAFE_INTEGER` lose precision. Parse the raw body yourself if you need them exactly.
- Header names are matched case-insensitively. Malformed `webhook-signature` candidates (including any that are not padded standard base64) are skipped.
- Throws `WebhookVerificationError` when the request is not authentic (missing or conflicting headers, a malformed secret, a `webhook-timestamp` that is not decimal digits, stale timestamp, no matching signature, body not UTF-8), and its subclass `ScalekitTriggerEventParseError` when the signature is valid but the body is not a readable trigger event (including a body that starts with a byte order mark). Throws `TypeError` when called with arguments of the wrong type.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
import express from 'express';
import {
  DeliveryScope,
  PayloadState,
  verifyTriggerEvent,
  WebhookVerificationError,
} from '@scalekit-sdk/node';

const app = express();

// express.raw keeps the body as the exact bytes that were signed.
app.post('/scalekit/triggers', express.raw({ type: 'application/json' }), async (req, res) => {
  let event;
  try {
    event = verifyTriggerEvent({
      body: req.body,
      headers: req.headers,
      secret: process.env.SCALEKIT_TRIGGER_SECRET!,
    });
  } catch (err) {
    if (err instanceof WebhookVerificationError) {
      return res.status(400).send('invalid trigger event');
    } else {
      throw err; // a bug or a wrong argument, not a bad request
    }
  }

  // Account events are for one connected account; for connection-wide events
  // your app decides which connected accounts act on them.
  let accountIds: string[];
  if (event.deliveryScope === DeliveryScope.ACCOUNT) {
    accountIds = [event.connectedAccountId];
  } else if (event.deliveryScope === DeliveryScope.CONNECTION) {
    accountIds = await accountsToActFor(event.connectionId);
  } else {
    // A scope this SDK version does not know yet: acknowledge and skip it.
    return res.sendStatus(204);
  }

  let inProgress = false;
  for (const accountId of accountIds) {
    // Delivery is at least once, and a redelivery can arrive while the first is
    // still being handled: claim dedupeKey + the account you act as atomically,
    // with a lease longer than handling takes. Returns 'claimed', 'finished'
    // (already handled) or 'in_progress' (another delivery holds an unexpired lease).
    const claim = await claimDelivery(event.dedupeKey, accountId, { leaseSeconds: 900 });
    if (claim === 'finished') continue;
    if (claim === 'in_progress') {
      inProgress = true;
      continue;
    }

    try {
      const resource =
        event.payloadState === PayloadState.REFERENCE
          ? await fetchResource(accountId, event.resourceType, event.resourceId)
          : event.payload;

      await handle(event.triggerType, resource, accountId);
    } catch (err) {
      await releaseDelivery(event.dedupeKey, accountId); // let a redelivery retry
      throw err;
    }
    await finishDelivery(event.dedupeKey, accountId); // never handled again
  }
  // Not done yet: a non-2xx answer makes Scalekit deliver the event again later.
  res.sendStatus(inProgress ? 409 : 204);
});
```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**params:** `TriggerEventVerifyParams`
- `body: string | Uint8Array` - The raw request body exactly as received. A `Buffer` (for example from `express.raw()`) is preferred; never pass a parsed object
- `headers: Headers | Record<string, string | string[] | undefined>` - The request headers: a Fetch `Headers` object or Node's `req.headers`. Names are matched case-insensitively
- `secret: string` - The signing secret for your trigger endpoint (`whsec_...`)

**Returns:** `TriggerEvent`
- `version: string`, `triggerType: string` (for example `'example.item.created'`), `subscriptionId: string`, `connectionId: string`, `resourceType: string`
- `dedupeKey: string` - Stable key for de-duplicating redeliveries
- `correlationId: string` - Links follow-up work back to the event that caused it
- `deliveryScope: DeliveryScope` - `'account'` or `'connection'`
- `connectedAccountId: string` - `''` when `deliveryScope` is `'connection'`
- `resourceId: string | undefined`
- `occurredAt: Date | undefined`
- `detectionMode: DetectionMode` - `'webhook'` or `'poll'`
- `payloadState: PayloadState` - `'full'` or `'reference'`
- `deliveryScope`, `detectionMode` and `payloadState` can also hold a value added after this SDK version, as a plain string; handle the values you know and skip the rest
- `payload: JsonValue` - `null` when absent, and always for `'reference'`
- `extra: Record<string, JsonValue>` - Top-level fields this SDK version does not recognise, under their wire (snake_case) names

</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>
