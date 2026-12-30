# Production Environment Variables — V2.4

Never commit real values to Git. Inject all backend secrets through your hosting provider's encrypted secret manager.

## Backend (NestJS API Service)

| Variable | Required | Example / Format | Secret? | Notes |
|---|---|---|---|---|
| `NODE_ENV` | Yes | `production` | No | Enables `Secure` cookie flag & prod behavior |
| `PORT` | Yes | `4000` (or host-injected `$PORT`) | No | Listening port |
| `DATABASE_URL` | Yes | `postgresql://user:pass@host:5432/db?schema=public&sslmode=require` | **Yes** | Managed PostgreSQL with TLS |
| `CORS_ORIGIN` | Yes | `https://academy.nabhatech.com` | No | Exact HTTPS frontend origin(s), comma-separated |
| `FRONTEND_URL` | Yes | `https://academy.nabhatech.com` | No | Used for Salesforce OAuth redirect back to UI |
| `JWT_ACCESS_SECRET` | Yes | 32+ random bytes (base64/hex) | **Yes** | Generate via `crypto.randomBytes(48).toString('base64')` |
| `JWT_ACCESS_TTL` | No | `15m` | No | Short-lived access token |
| `REFRESH_TOKEN_TTL_DAYS` | No | `7` | No | Refresh token DB expiry |
| `PASSWORD_RESET_TTL_MINUTES` | No | `30` | No | Reset token expiry |
| `AUTH_COOKIE_NAME` | No | `nabha_refresh_token` | No | HttpOnly cookie name |
| `ENABLE_SWAGGER` | No | `false` (proposed in V2.4 fix) | No | Keep disabled in production unless needed |
| `SF_LOGIN_URL` | Opt | `https://login.salesforce.com` | No | Use `https://test.salesforce.com` for sandboxes |
| `SF_API_VERSION` | Opt | `62.0` | No | REST API version |
| `SF_CLIENT_ID` | Opt | Connected App Consumer Key | **Yes** | Required only when enabling live org OAuth |
| `SF_CLIENT_SECRET` | Opt | Connected App Consumer Secret | **Yes** | Required only when enabling live org OAuth |
| `SF_REDIRECT_URI` | Opt | `https://api.nabhatech.com/api/v1/integrations/salesforce/callback` | No | Must match Connected App Callback URL exactly |
| `SF_SCOPES` | Opt | `api refresh_token openid` | No | Least-privilege allowlisted scopes only |
| `SF_TOKEN_ENCRYPTION_KEY` | Opt | 32-byte base64 key | **Yes** | `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` |
| `SF_OAUTH_STATE_TTL_MINUTES` | No | `10` | No | OAuth state validity |
| `SF_HTTP_TIMEOUT_MS` | No | `10000` | No | Outbound SF request timeout |
| `AI_PROVIDER` | No | `grounded-local` | No | Default zero-egress mode; or `openai-compatible` |
| `AI_API_KEY` | Opt | Provider API key | **Yes** | Required only when `AI_PROVIDER=openai-compatible` |
| `AI_BASE_URL` | Opt | `https://api.openai.com/v1` | No | OpenAI-compatible base URL |
| `AI_MODEL` | Opt | `gpt-4o-mini` | No | Target model |
| `AI_DAILY_QUOTA` | No | `30` | No | Per-user daily cap |
| `AI_HTTP_TIMEOUT_MS` | No | `15000` | No | Outbound AI timeout |

## Frontend (React + Vite Static Build)

| Variable | Required | Example | Secret? | Notes |
|---|---|---|---|---|
| `VITE_API_URL` | Yes | `https://api.nabhatech.com/api/v1` | No | Baked into build bundle — **never** put secrets in `VITE_*` |

## Secrets Generation Commands
```bash
# JWT Access Secret
node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"

# Salesforce Token Encryption Key (32 bytes)
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```
