"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
exports.MIN_PING_INTERVAL_MS = exports.DEFAULT_PING_TIMEOUT_MS = exports.DEFAULT_PING_INTERVAL_MS = exports.DEFAULT_TIMEOUT_MS = exports.headers = void 0;
exports.assertValidTimeout = assertValidTimeout;
exports.assertValidPingInterval = assertValidPingInterval;
const connect_1 = require("@connectrpc/connect");
const axios_1 = __importStar(require("axios"));
const os_1 = __importDefault(require("os"));
const perf_hooks_1 = require("perf_hooks");
const qs_1 = __importDefault(require("qs"));
const scalekit_1 = require("./types/scalekit");
const base_exception_1 = require("./errors/base-exception");
const specific_exceptions_1 = require("./errors/specific-exceptions");
const errdetails_pb_1 = require("./pkg/grpc/scalekit/v1/errdetails/errdetails_pb");
exports.headers = {
    'user-agent': 'user-agent',
    'x-sdk-version': 'x-sdk-version',
    'x-api-version': 'x-api-version',
    authorization: 'authorization',
};
const tokenEndpoint = 'oauth/token';
const jwksEndpoint = 'keys';
const DEFAULT_TOOL_TIMEOUT_MS = 60000;
exports.DEFAULT_TIMEOUT_MS = 20000;
// Must clear the backend's EnforcementPolicy.MinTime (30s, scalekit's cmd/grpc.go)
// with real margin, not just match it: connect-node's ping loop keeps running at
// this interval for as long as a stream is open (see http2-session-manager.js's
// resetPingInterval, gated on streamCount > 0 independent of pingIdleConnection),
// so a value equal to MinTime leaves zero room for jitter between our timer and
// the server's strike window — one early ping is a strike, enough strikes and the
// server GOAWAYs the connection mid-call. This bit the Python SDK for the same
// reason (scalekit-sdk-python#195 raised its equivalent default 30s -> 60s); the
// Java SDK's 60s keepAliveTime is the precedent the backend's own MinTime margin
// was sized against.
exports.DEFAULT_PING_INTERVAL_MS = 60000;
exports.DEFAULT_PING_TIMEOUT_MS = 5000;
// The floor tracks DEFAULT_PING_INTERVAL_MS for the same reason spelled out
// above: connect-node has no clamp of its own (unlike grpc-core, which
// silently raises sub-10s keepalive values to 10s), so a caller-supplied
// value below this genuinely pings at that rate, every ping under the
// backend's 30s MinTime a strike. 0 is handled separately (see
// assertValidPingInterval below) as the deliberate "disabled" escape hatch —
// only 1..59999 is rejected.
exports.MIN_PING_INTERVAL_MS = 60000;
// A non-positive timeout is never what the caller wants: connect-es treats a
// per-call timeoutMs <= 0 as "no deadline" (reintroducing indefinite hangs)
// but a transport defaultTimeoutMs of 0 as an immediately-expired deadline,
// and axios treats 0 as "no timeout". Reject invalid values up front instead
// of letting the same input pick a different semantic per path.
function assertValidTimeout(name, value) {
    if (!Number.isFinite(value) || value <= 0) {
        throw new Error(`${name} must be a positive finite number of milliseconds, got ${value}`);
    }
}
// pingIntervalMs=0 is a deliberate escape hatch (mirrors the Python SDK's
// keepalive_time_ms=0): connect-node's own default is pingIntervalMs:
// Infinity ("never ping"), and a customer whose network path or corporate
// proxy rejects our pings needs a runtime way back to that default without
// downgrading the whole SDK. Anything else must clear MIN_PING_INTERVAL_MS
// with real margin — see the constant's own comment for why.
function assertValidPingInterval(value) {
    if (value === 0) {
        return;
    }
    assertValidTimeout('pingIntervalMs', value);
    if (value < exports.MIN_PING_INTERVAL_MS) {
        throw new Error(`pingIntervalMs must be 0 (disabled) or >= ${exports.MIN_PING_INTERVAL_MS}; got ${value}. ` +
            `A value below the default leaves too little margin over the Scalekit ` +
            `server's 30s keepalive MinTime — early pings are struck as abusive, ` +
            `and enough strikes GOAWAYs the connection mid-call.`);
    }
}
// How long a fetched JWKS is used before it is refetched.
const JWKS_TTL_MS = 10 * 60000;
// Minimum time between JWKS fetches that are not due to the TTL: refetches
// for an unknown key ID, and retries after a failed refresh.
const JWKS_COOLDOWN_MS = 30000;
// A JWKS entry the SDK can verify an RS256 signature with. Anything else (other
// key types, private keys, keys for another algorithm or use, missing fields
// including `kid`, non-object entries) is skipped rather than failing the
// whole set.
function isUsableSigningKey(entry) {
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) {
        return false;
    }
    const key = entry;
    return (key.kty === 'RSA' &&
        typeof key.n === 'string' &&
        key.n.length > 0 &&
        typeof key.e === 'string' &&
        key.e.length > 0 &&
        key.d === undefined &&
        (key.use === undefined || key.use === 'sig') &&
        (key.alg === undefined || key.alg === 'RS256') &&
        typeof key.kid === 'string' &&
        key.kid.length > 0);
}
class CoreClient {
    constructor(envUrl, clientId, clientSecret, toolTimeoutMs = DEFAULT_TOOL_TIMEOUT_MS, timeoutMs = exports.DEFAULT_TIMEOUT_MS, pingIntervalMs = exports.DEFAULT_PING_INTERVAL_MS, pingTimeoutMs = exports.DEFAULT_PING_TIMEOUT_MS) {
        this.envUrl = envUrl;
        this.clientId = clientId;
        this.clientSecret = clientSecret;
        this.toolTimeoutMs = toolTimeoutMs;
        this.timeoutMs = timeoutMs;
        this.pingIntervalMs = pingIntervalMs;
        this.pingTimeoutMs = pingTimeoutMs;
        /**
         * The environment's signing keys, as last loaded by {@link CoreClient.getJwks}.
         * Each refresh replaces the array; it is never changed in place.
         */
        this.keys = [];
        // The cached, non-empty key array this client last put in (or adopted from)
        // `keys`; null while nothing usable is cached. A different non-empty array
        // in `keys` was assigned from outside.
        this.jwksSnapshot = null;
        // When `jwksSnapshot` was fetched (or adopted).
        this.jwksLoadedAt = 0;
        // When the last fetch started, successful or not.
        this.jwksAttemptAt = Number.NEGATIVE_INFINITY;
        this.pendingJwks = null;
        this.accessToken = null;
        this.pendingAuthentication = null;
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        this.sdkVersion = `Scalekit-Node/${require('../package.json').version}`;
        // YYYYMMDD
        this.apiVersion = '20261126';
        this.userAgent = `${this.sdkVersion} Node/${process.version} (${process.platform}; ${os_1.default.arch()})`;
        assertValidTimeout('toolTimeoutMs', toolTimeoutMs);
        assertValidTimeout('timeoutMs', timeoutMs);
        assertValidPingInterval(pingIntervalMs);
        assertValidTimeout('pingTimeoutMs', pingTimeoutMs);
        // A pingTimeoutMs at or above pingIntervalMs means the interval timer can
        // fire again (scheduling the next ping and its own watchdog) before the
        // previous ping's watchdog would ever have tripped — resetPingInterval's
        // stopPingInterval() cancels that stale watchdog outright, so a hung ping
        // response would silently never be detected as hung. Skip when pinging is
        // disabled (pingIntervalMs === 0); pingTimeoutMs is unused in that state.
        if (pingIntervalMs !== 0 && pingTimeoutMs >= pingIntervalMs) {
            throw new Error(`pingTimeoutMs (${pingTimeoutMs}) must be less than pingIntervalMs (${pingIntervalMs}).`);
        }
        // The instance-level timeout bounds every HTTP call made through this
        // client — including the token endpoint and JWKS fetches, which otherwise
        // hang forever on a silently dropped connection (the same failure mode
        // the gRPC transport deadline guards against). Calls that need a longer
        // budget (the actions proxy) set a per-request timeout, which overrides
        // this default.
        this.axios = axios_1.default.create({ baseURL: envUrl, timeout: this.timeoutMs });
        this.axios.interceptors.request.use((config) => {
            config.headers[exports.headers['user-agent']] = this.userAgent;
            config.headers[exports.headers['x-sdk-version']] = this.sdkVersion;
            config.headers[exports.headers['x-api-version']] = this.apiVersion;
            if (this.accessToken && !config.skipAuth) {
                config.headers[exports.headers.authorization] = `Bearer ${this.accessToken}`;
            }
            return config;
        });
        // On failure, axios attaches copies of the outgoing request to the error
        // that carry two credentials: the plaintext client_secret in the token
        // endpoint's request body (`error.config.data`) and the Bearer access token
        // in the Authorization header — the latter living on `error.config.headers`
        // and, with the real Node adapter, on the raw `http.ClientRequest` at
        // `error.request` / `error.response.request` (whose serialized `_header`
        // holds it too). `AxiosError.toJSON()` and util.inspect (`console.error(err)`
        // and Node's default uncaught-exception/unhandledRejection handler) would
        // surface these if the error is logged wholesale or propagates uncaught.
        // Drop the credential-bearing request copies off the error entirely. The
        // response (status/body/headers), `message`, and `code` are untouched, so
        // callers and the retry logic — which read only `error.response`,
        // `error.response.status`, and `error.code` — keep working; only the
        // non-secret request echo (body fields, request headers) is lost with them.
        this.axios.interceptors.response.use((response) => response, (error) => {
            if (error instanceof axios_1.AxiosError) {
                if (error.config) {
                    const config = error.config;
                    delete config.data;
                    delete config.headers;
                }
                delete error.request;
                if (error.response) {
                    delete error.response.request;
                }
            }
            return Promise.reject(error);
        });
        // removing token creation at the time of constructor and instead letting the retry functionality handle generating a token whenever required.
        //this.authenticateClient();
    }
    /**
     * Fetch a client-credentials token if this client doesn't have one yet.
     *
     * gRPC calls get a token lazily: `connectExec` authenticates when a call
     * returns 401 and retries it. HTTP calls that must not be retried on 401,
     * such as the actions proxy (a 401 there can come from the third-party API,
     * and retrying would replay the request), call this first instead.
     * Concurrent callers share one token request.
     */
    ensureAccessToken() {
        return __awaiter(this, void 0, void 0, function* () {
            if (this.accessToken)
                return;
            if (!this.pendingAuthentication) {
                this.pendingAuthentication = this.authenticateClient().finally(() => {
                    this.pendingAuthentication = null;
                });
            }
            yield this.pendingAuthentication;
        });
    }
    authenticateClient() {
        return __awaiter(this, void 0, void 0, function* () {
            const res = yield this.authenticate(qs_1.default.stringify({
                grant_type: scalekit_1.GrantType.ClientCredentials,
                client_id: this.clientId,
                client_secret: this.clientSecret,
            }));
            this.accessToken = res.data.access_token;
        });
    }
    /**
     * Authenticate with the code
     * @param {string} data Data to authenticate
     * @returns {Promise<AxiosResponse<TokenResponse>>} Returns access token and id token
     */
    authenticate(data) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.axios.post(tokenEndpoint, data, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                skipAuth: true,
            });
        });
    }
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
    refreshAccessToken(rejectedToken) {
        return __awaiter(this, void 0, void 0, function* () {
            if (this.accessToken !== rejectedToken)
                return;
            if (!this.pendingAuthentication) {
                this.pendingAuthentication = this.authenticateClient().finally(() => {
                    this.pendingAuthentication = null;
                });
            }
            yield this.pendingAuthentication;
        });
    }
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
    getJwks() {
        return __awaiter(this, void 0, void 0, function* () {
            this.adoptAssignedKeys();
            const now = perf_hooks_1.performance.now();
            if (this.jwksSnapshot && now - this.jwksLoadedAt < JWKS_TTL_MS) {
                return;
            }
            if (!this.jwksSnapshot) {
                // Nothing cached: a failure must reach the caller, as it always has.
                yield this.loadJwks();
                return;
            }
            // Stale set: refresh it, but keep validating with it if the refresh fails.
            // Only the caller that starts the refresh waits for it; everyone else uses
            // the stale keys at once, so a slow keys endpoint delays one validation
            // per cooldown rather than all of them.
            if (this.pendingJwks || now - this.jwksAttemptAt < JWKS_COOLDOWN_MS) {
                return;
            }
            try {
                yield this.loadJwks();
            }
            catch (_a) {
                // Serving the stale set is safe: it is never worse than before this
                // refresh, and revoked keys are dropped on the next successful fetch.
            }
        });
    }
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
    refetchJwksForUnknownKey() {
        return __awaiter(this, void 0, void 0, function* () {
            this.adoptAssignedKeys();
            if (this.pendingJwks) {
                yield this.pendingJwks;
                return true;
            }
            if (perf_hooks_1.performance.now() - this.jwksAttemptAt < JWKS_COOLDOWN_MS) {
                return false;
            }
            yield this.loadJwks();
            return true;
        });
    }
    // Keys assigned to `keys` from outside (for example, preloaded keys) count
    // as a fetch made at the moment they are first seen.
    adoptAssignedKeys() {
        if (this.keys !== this.jwksSnapshot && this.keys.length > 0) {
            this.jwksSnapshot = this.keys;
            this.jwksLoadedAt = perf_hooks_1.performance.now();
        }
    }
    loadJwks() {
        if (!this.pendingJwks) {
            this.jwksAttemptAt = perf_hooks_1.performance.now();
            this.pendingJwks = this.fetchJwks().finally(() => {
                this.pendingJwks = null;
            });
        }
        return this.pendingJwks;
    }
    fetchJwks() {
        return __awaiter(this, void 0, void 0, function* () {
            const { data } = yield this.axios.get(jwksEndpoint);
            const entries = data === null || data === void 0 ? void 0 : data.keys;
            if (!Array.isArray(entries)) {
                throw new base_exception_1.ScalekitException('The JWKS response from the environment is malformed: it has no "keys" array');
            }
            const keys = entries.filter(isUsableSigningKey);
            if (keys.length === 0) {
                if (this.jwksSnapshot) {
                    // Never replace usable keys with none: an empty or unusable set is
                    // treated as a failed refresh, so the cached keys stay in use.
                    throw new base_exception_1.ScalekitException('The JWKS response from the environment has no usable RS256 signing key');
                }
                // Nothing cached: as before, an empty set is not cached and the next
                // call fetches again.
                this.keys = keys;
                return;
            }
            this.keys = keys;
            this.jwksSnapshot = keys;
            this.jwksLoadedAt = perf_hooks_1.performance.now();
        });
    }
    sleep(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
    /**
     * Execute a function with error handling and retry logic.
     *
     * @param fn Function to execute
     * @param data Data to pass to the function
     * @param options Optional per-call gRPC options (e.g. `timeoutMs`), forwarded to `fn` as-is.
     *                Omit to use the transport's default deadline.
     * @returns {Promise<TResponse>} Returns the response
     */
    connectExec(fn, data, options) {
        return __awaiter(this, void 0, void 0, function* () {
            return this._connectExec(fn, data, 3, 0, options);
        });
    }
    _connectExec(fn, data, retryLeft, attempt, options) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return yield fn(data, options);
            }
            catch (error) {
                // Handle gRPC Connect errors
                if (error instanceof connect_1.ConnectError) {
                    // If the error originated from an upstream tool provider (errorCode == "TOOL_ERROR"),
                    // surface it immediately — never retry, never refresh the M2M token.
                    // Retrying a provider 429 would triple the rate-limit damage; refreshing the
                    // Scalekit M2M token does nothing for a provider auth failure.
                    const isToolError = error
                        .findDetails(errdetails_pb_1.ErrorInfoSchema)
                        .some((d) => d.errorCode === 'TOOL_ERROR');
                    if (!isToolError && retryLeft > 0) {
                        if (error.code === connect_1.Code.Unauthenticated) {
                            yield this.authenticateClient();
                            return this._connectExec(fn, data, retryLeft - 1, attempt + 1, options);
                        }
                        // Retry transient infrastructure errors (Unavailable) with backoff.
                        // This covers the Connect transport mapping HTTP 429 → Code.Unavailable.
                        // Scalekit ResourceExhausted (429) is NOT retried — surfaces immediately.
                        if (error.code === connect_1.Code.Unavailable) {
                            const baseBackoff = Math.min(1000 * Math.pow(2, attempt), 30000);
                            const backoffMs = baseBackoff * (0.5 + Math.random() * 0.5);
                            yield this.sleep(backoffMs);
                            return this._connectExec(fn, data, retryLeft - 1, attempt + 1, options);
                        }
                    }
                    throw base_exception_1.ScalekitServerException.promote(error, isToolError);
                }
                // Handle HTTP/Axios errors
                if (error instanceof axios_1.AxiosError) {
                    if (error.response) {
                        if (retryLeft > 0) {
                            if (error.response.status === axios_1.HttpStatusCode.Unauthorized) {
                                yield this.authenticateClient();
                                return this._connectExec(fn, data, retryLeft - 1, attempt + 1, options);
                            }
                            // NOTE: HTTP 429 responses are surfaced immediately — no backoff retry.
                        }
                        throw base_exception_1.ScalekitServerException.promote(error.response);
                    }
                    else {
                        // A timed-out request has no response; surface it as the same
                        // exception type a gRPC deadline expiry produces.
                        if (specific_exceptions_1.ScalekitGatewayTimeoutException.isAxiosTimeout(error)) {
                            throw specific_exceptions_1.ScalekitGatewayTimeoutException.fromAxiosTimeout(error);
                        }
                        throw new base_exception_1.ScalekitException(error);
                    }
                }
                // Handle existing ScalekitException instances
                if (error instanceof base_exception_1.ScalekitException) {
                    throw error;
                }
                // Handle generic errors
                throw new base_exception_1.ScalekitException(error);
            }
        });
    }
}
exports.default = CoreClient;
//# sourceMappingURL=core.js.map