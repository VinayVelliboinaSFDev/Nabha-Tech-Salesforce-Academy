# Render Staging Environment Variables — V2.4

Never commit real secrets to Git. Set all values in the **Render Dashboard → Environment**.

## Backend Web Service (`nabha-academy-api-staging`)

| Variable | Required | Staging Value / Format | Secret? |
|---|---|---|---|
| `NODE_ENV` | Yes | `production` | No |
| `PORT` | Auto | *(Render injects automatically, e.g. `10000`)* | No |
| `DATABASE_URL` | Yes | *(Use Render PostgreSQL Internal Database URL; append `?schema=public`)* | **Yes** |
| `CORS_ORIGIN` | Yes | `https://<frontend-service>.onrender.com` | No |
| `FRONTEND_URL` | Yes | `https://<frontend-service>.onrender.com` | No |
| `JWT_ACCESS_SECRET` | Yes | `crypto.randomBytes(48).toString('base64')` | **Yes** |
| `JWT_ACCESS_TTL` | No | `15m` | No |
| `REFRESH_TOKEN_TTL_DAYS` | No | `7` | No |
| `PASSWORD_RESET_TTL_MINUTES` | No | `30` | No |
| `AUTH_COOKIE_NAME` | No | `nabha_refresh_token` | No |
| `ENABLE_SWAGGER` | No | `true` *(staging only; `false` in prod once V2.4 fix lands)* | No |
| `SF_LOGIN_URL` | Opt | `https://login.salesforce.com` | No |
| `SF_API_VERSION` | Opt | `62.0` | No |
| `SF_CLIENT_ID` | Opt | Developer Org Consumer Key | **Yes** |
| `SF_CLIENT_SECRET` | Opt | Developer Org Consumer Secret | **Yes** |
| `SF_REDIRECT_URI` | Opt | `https://<backend-service>.onrender.com/api/v1/integrations/salesforce/callback` | No |
| `SF_SCOPES` | Opt | `api refresh_token openid` | No |
| `SF_TOKEN_ENCRYPTION_KEY` | Opt | `crypto.randomBytes(32).toString('base64')` | **Yes** |
| `AI_PROVIDER` | No | `grounded-local` *(default, zero external calls)* | No |
| `AI_DAILY_QUOTA` | No | `30` | No |

## Frontend Static Site (`nabha-academy-web-staging`)

| Variable | Required | Staging Value | Notes |
|---|---|---|---|
| `VITE_API_URL` | Yes | **`/api/v1`** *(recommended with Render Rewrite Rule)* OR `https://<backend-service>.onrender.com/api/v1` | Using `/api/v1` + Render Static Site Rewrite keeps cookies **same-origin** on `*.onrender.com`! |
