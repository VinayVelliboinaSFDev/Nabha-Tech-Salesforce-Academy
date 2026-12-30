# Current Tasks

## Project status
Current milestone: V1.8 — Salesforce Developer Org Integration
Status: Complete (verified locally with mocked Salesforce responses; live org OAuth requires Connected App / External Client App env vars)

## Completed milestones
- [x] V1.0 — Foundation (`v1.0.0`)
- [x] V1.1 — UI & Design System (`v1.1.0`)
- [x] V1.2 — Authentication & RBAC (`v1.2.0`)
- [x] V1.3 — Academy Engine (`v1.3.0`)
- [x] V1.4 — Interactive 2D/3D Simulation Engine (`v1.4.0`)
- [x] V1.5 — Curriculum Batches 1–2 (`v1.5.0-batch2`, **9 / 120** honest count)
- [x] V1.6 — Real-World Projects Batch 1 (`v1.6.0-batch1`, **4 / 30** honest count)
- [x] V1.7 — Apex Playground (`v1.7.0`)

## V1.8 checklist
- [x] Prisma models & migration (`SalesforceOAuthState`, `SalesforceConnection`, `SalesforceAuditLog`)
- [x] Optional Salesforce env validation & `.env.example` placeholders
- [x] AES-256-GCM server-side token encryption, PKCE `S256`, and hashed single-use OAuth `state` validation
- [x] Least-privilege scope allowlist (`api`, `refresh_token`, `openid`, `id`, `profile`), strict Salesforce HTTPS host validation (SSRF guard), SObject API name validation, and read-only `SELECT`-only SOQL validation
- [x] Rate-limited backend module (`backend/src/modules/salesforce/`) with `AbortController` timeouts, auto token refresh, remote revocation on disconnect, and audit trail
- [x] Frontend `/integrations/salesforce` page with Live Org vs. Simulated Playground notice, explicit Apex REST limitation disclaimer, read-only Org Explorer, and Audit Trail
- [x] Unit tests with mocked Salesforce responses (crypto, validators, service, frontend page)
- [x] Connected App / External Client App setup guide (`docs/salesforce-oauth-setup.md`)

## Notes / follow-ups
- Next milestone: V1.9 — Interview preparation (do not start until explicitly requested).
- Note: Applying `20261230130500_salesforce_integration` requires a running PostgreSQL instance (`npx prisma migrate deploy` inside `backend/`).
