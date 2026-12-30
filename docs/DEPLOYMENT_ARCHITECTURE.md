# Render Staging Deployment Architecture — V2.4

No custom domain required for staging. Using a **Render Static Site Rewrite Rule** makes the frontend and backend appear on the **same origin**, eliminating cross-site cookie issues on `*.onrender.com`.

```mermaid
flowchart LR
    B["Browser\n(Student / Admin)"] -->|HTTPS| FE["Render Static Site\nnabha-academy-web-staging.onrender.com\n(React 19 + Vite dist/)"]
    FE -->|"/api/v1/* Rewrite\n(Same-Origin Cookies!)"| BE["Render Web Service\nnabha-academy-api-staging.onrender.com\n(NestJS 11 + Prisma 6)"]
    FE -->|"/* Rewrite"| SPA["/index.html\n(React Router)"]
    BE -->|Internal TLS| DB["Render Managed PostgreSQL 17\n(7 Prisma Migrations)"]
    BE -.->|Optional OAuth 2.0 + PKCE| SF["Salesforce Developer Org"]
    BE -.->|Default: grounded-local\nNo egress| AI["Optional External AI API"]
```

## Key Architectural Decisions
1. **Why same-origin rewrite on Render?**
   - `onrender.com` is on the Public Suffix List (PSL). Direct requests from `web.onrender.com` to `api.onrender.com` are cross-site and browsers drop `SameSite=Lax` cookies.
   - Proxying `/api/v1/*` via Render Static Site Rewrite keeps `/auth/refresh` cookies first-party, `HttpOnly`, `Secure`, and `SameSite=Lax` with zero custom domain cost.
2. **Why no local disk / S3?**
   - Zero file upload endpoints exist; all curriculum, progress, quizzes, CMS items, and audit logs live in PostgreSQL.
3. **Why keep the modular monolith?**
   - One NestJS API service + one Postgres DB + one static frontend keeps staging simple, fast to debug, and low-cost.
