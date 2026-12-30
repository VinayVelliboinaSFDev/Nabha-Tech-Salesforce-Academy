# Cloud Deployment Roadmap (V2.4 → V3.0)

| Version | Phase | Core Deliverables | Exit Criteria |
|---|---|---|---|
| **V2.4** | **Deployment Audit** *(current)* | Inspect repo, document 14-point audit, env matrix, simplest reliable architecture, checklist & roadmap | Audit reviewed & approved by project owner |
| **V2.5** | **Cloud Deployment** | Fix P0 blockers (localhost links, SPA rewrite, `trust proxy`, `backend/Dockerfile`, CI workflow), provision managed Postgres + API + static frontend, custom domain + HTTPS, apply 7 migrations | Live HTTPS app passing all smoke tests & `/api/v1/health` |
| **V2.6** | **Production Security** | HSTS + CSP headers, verify cross-origin refresh cookie lifecycle, verify `SF_TOKEN_ENCRYPTION_KEY` encryption & OAuth callback, tune rate limits, automated DB backups + restore drill | Security checklist signed off; backup restore verified |
| **V2.7** | **Beta Launch** | Invite initial student cohort, monitor uptime/errors/latency, collect real usage feedback, fix bugs & UX friction | Stable beta cohort usage with monitoring active |
| **V3.0** | **Product Excellence** | Expand curriculum (9 → 120), projects (4 → 30), interview bank (50 → 300+), advanced animated 2D/3D simulations, lazy-loaded route bundles, enhanced AI tutor workflows | Production-grade learning platform at scale |

## Recommended Immediate Next Step
Approve the **Phase A blocker fixes** listed in `DEPLOYMENT_AUDIT.md` and `DEPLOYMENT_CHECKLIST.md`:
1. Remove hardcoded `localhost:4000` URLs in frontend
2. Add SPA rewrite config (`frontend/vercel.json`)
3. Add `trust proxy` + optional `ENABLE_SWAGGER` gating in `backend/src/main.ts`
4. Add `backend/Dockerfile` & `.dockerignore`
5. Add `.github/workflows/ci.yml`

No application code changes or cloud deployments will be performed until you approve.
