# Simplest Reliable Cloud Deployment Architecture — V2.4

## Recommended Hosting Stack (Minimal Ops, High Reliability)

Keep the existing **modular monolith** — no Kubernetes, no microservices, no local Mac hosting.

```mermaid
flowchart LR
    U["Student / Admin Browser"] -->|HTTPS| CDN["Edge CDN Static Host\n(Cloudflare Pages / Vercel)\nacademy.yourdomain.com"]
    U -->|HTTPS + HttpOnly Cookie| API["Container Host\n(Render / Railway / Fly.io)\napi.yourdomain.com\nNestJS 11 API"]
    API -->|TLS + Pooled| DB["Managed PostgreSQL 17\n(Neon / Supabase / Railway)\nAutomated Daily Backups"]
    API -.->|Optional OAuth 2.0 + PKCE| SF["Salesforce Developer Org\n(login.salesforce.com)"]
    API -.->|Optional, PII-scrubbed| AI["External AI API\n(OpenAI-compatible)"]
```

## Why This Architecture?
1. **Zero server patching:** Static frontend on CDN (free tier / pennies) + managed container for NestJS + managed Postgres with automated backups & TLS.
2. **Same-site domain solves cookies cleanly:**
   - Frontend: `https://academy.yourdomain.com`
   - Backend API: `https://api.yourdomain.com`
   - Both share the registrable domain `yourdomain.com`, so `SameSite=Lax; Secure; HttpOnly` refresh cookies work reliably in all modern browsers (Chrome, Safari, Firefox).
3. **No object storage needed yet:** All content, progress, attempts, and CMS records live in PostgreSQL. Zero local disk writes.
4. **Estimated Beta Cost:** ~$5–$20/month total (depending on always-on API tier vs. scale-to-zero).

## Component Responsibilities
| Layer | Recommended Service | Key Config |
|---|---|---|
| **Frontend** | Vercel or Cloudflare Pages | Build command: `npm run build --workspace=frontend`, output: `frontend/dist`, SPA rewrite `/* → /index.html`, env: `VITE_API_URL` |
| **Backend API** | Railway, Render, or Fly.io | Multi-stage `backend/Dockerfile`, health check: `/api/v1/health`, graceful shutdown via SIGTERM |
| **Database** | Neon, Supabase, or Railway Postgres | Postgres 17, TLS required (`?sslmode=require`), daily snapshots + PITR enabled |
| **DNS / TLS / WAF** | Cloudflare DNS | Automatic HTTPS, HSTS, DDoS protection, strict TLS mode |
| **Monitoring** | BetterStack / UptimeRobot + Sentry | Poll `GET /api/v1/health` every 60s; alert on non-200 or DB latency spike |
