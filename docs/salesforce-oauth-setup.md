# Salesforce Developer Org OAuth Setup (V1.8)

This guide walks through configuring a **Connected App** or **External Client App** in a Salesforce Developer Edition org for Nabha Tech – Salesforce Academy.

> **Security notice:** OAuth tokens are encrypted server-side with AES-256-GCM and are never sent to the browser. Only approved read-only REST operations are exposed. Ordinary Salesforce REST APIs do **not** execute arbitrary Apex source.
>
> **Two connection modes:**
> - **Direct / Guest ("Login with Salesforce")** — Workbench/dataloader.io-style: no Nabha Tech account required. Uses a temporary 2-hour server-encrypted session keyed by an `HttpOnly` cookie (`nabha_sf_session`) and supports both Production/Developer (`login.salesforce.com`) and Sandbox (`test.salesforce.com`).
> - **Account mode** — Signed-in students persist their encrypted connection and audit trail in PostgreSQL.

## Official Salesforce references
- [OAuth 2.0 Web Server Flow](https://help.salesforce.com/s/articleView?id=sf.remoteaccess_oauth_web_server_flow.htm)
- [External Client Apps](https://help.salesforce.com/s/articleView?id=sf.external_client_apps.htm)
- [OAuth 2.0 Token Revocation](https://help.salesforce.com/s/articleView?id=sf.remoteaccess_revoke_token.htm)
- [REST API Limits](https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/resources_limits.htm)

## Option A — External Client App (recommended for new orgs)
1. Log into your Developer Edition org and go to **Setup → External Client App Manager**.
2. Click **New External Client App** and provide basic info (name, contact email).
3. Under **API (Enable OAuth Settings)**:
   - Enable **OAuth**.
   - **Callback URL:** `http://localhost:4000/api/v1/integrations/salesforce/callback` (use your HTTPS production URL in deployed environments).
   - **Selected OAuth Scopes (least privilege):**
     - `Manage user data via APIs (api)`
     - `Perform requests at any time (refresh_token, offline_access)`
     - `Access the identity URL service (id, profile, email, address, phone)` or `openid`
   - **Require Proof Key for Code Exchange (PKCE) Extension for Supported Authorization Flows:** **Enabled** (recommended — the backend sends `code_challenge` with `S256`).
   - **Require Secret for Web Server Flow:** **Enabled**.
4. Save and retrieve the **Consumer Key** (`SF_CLIENT_ID`) and **Consumer Secret** (`SF_CLIENT_SECRET`).

## Option B — Connected App
1. Go to **Setup → App Manager → New Connected App**.
2. Enable **OAuth Settings**.
3. Set **Callback URL** to `http://localhost:4000/api/v1/integrations/salesforce/callback`.
4. Select the same least-privilege scopes (`api`, `refresh_token`, `openid`).
5. Enable **Require Proof Key for Code Exchange (PKCE)** and **Require Secret for Web Server Flow**.
6. Save and copy **Consumer Key** and **Consumer Secret**.

## Environment variables (`.env`)
Copy values into your local `.env` (never commit `.env` to Git):

```env
SF_LOGIN_URL=https://login.salesforce.com
SF_API_VERSION=62.0
SF_CLIENT_ID=your_consumer_key
SF_CLIENT_SECRET=your_consumer_secret
SF_REDIRECT_URI=http://localhost:4000/api/v1/integrations/salesforce/callback
SF_SCOPES="api refresh_token openid"
# Generate with: node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
SF_TOKEN_ENCRYPTION_KEY=your_32_byte_base64_key
SF_OAUTH_STATE_TTL_MINUTES=10
SF_HTTP_TIMEOUT_MS=10000
FRONTEND_URL=http://localhost:5173
```

## Database migration
Apply the V1.8 Prisma migration against PostgreSQL:

```bash
cd backend
npx prisma migrate deploy
```

## Approved operations exposed
| Method | Endpoint | Salesforce REST Path | Purpose |
|---|---|---|---|
| `GET` | `/api/v1/integrations/salesforce/ops/limits` | `/services/data/v{ver}/limits` | Inspect API limits |
| `GET` | `/api/v1/integrations/salesforce/ops/sobjects` | `/services/data/v{ver}/sobjects` | List queryable SObjects |
| `GET` | `/api/v1/integrations/salesforce/ops/describe/:sobject` | `/services/data/v{ver}/sobjects/{sobject}/describe` | Describe SObject fields |
| `POST` | `/api/v1/integrations/salesforce/ops/query` | `/services/data/v{ver}/query?q=...` | Read-only SELECT SOQL (auto-capped at 50 rows if `LIMIT` omitted) |
