# Deployment, Migration, Backup/Restore & Rollback Runbook (V2.3)

## 1. Pre-deployment checklist
- [ ] All CI checks green: `npm run typecheck && npm run lint && npm run test && npm run build`.
- [ ] `npm audit --omit=dev` reviewed in CI; zero unresolved critical/high vulnerabilities.
- [ ] Production secrets provisioned via secret manager (never `.env` in Git):
  - `DATABASE_URL` (TLS-enabled PostgreSQL)
  - `JWT_ACCESS_SECRET` (32+ cryptographically random bytes)
  - `CORS_ORIGIN` (exact HTTPS frontend origin)
  - `SF_TOKEN_ENCRYPTION_KEY` (32-byte base64 key, if enabling V1.8)
  - `AI_PROVIDER`, `AI_API_KEY` (optional, if enabling external LLM in V2.2)
- [ ] TLS termination, HSTS, and CSP headers configured at reverse proxy / CDN.
- [ ] `NODE_ENV=production` set (enables `Secure` flag on refresh cookies).

## 2. Database migration rehearsal (7 migrations)
Current migrations in `backend/prisma/migrations/`:
1. `20261230061224_init_auth`
2. `20261230062700_academy_engine`
3. `20261230130500_salesforce_integration`
4. `20261230131500_interview_prep`
5. `20261230133800_challenges_analytics`
6. `20261230134200_admin_cms`
7. `20261230134800_ai_assistant`

Run in staging first, then production:
```bash
# Take a backup first (see Section 3)
set -a && source .env && set +a
cd backend
npx prisma migrate deploy
npx prisma migrate status
```

## 3. PostgreSQL backup & restore runbook
### Backup
```bash
pg_dump "$DATABASE_URL" --format=custom --file="backup_$(date +%Y%m%d_%H%M%S).dump"
```
### Restore rehearsal (target a fresh test database!)
```bash
createdb nabha_restore_test
pg_restore --clean --if-exists --no-owner -d "postgresql://USER:PASS@HOST:5432/nabha_restore_test" backup_YYYYMMDD_HHMMSS.dump
psql "postgresql://USER:PASS@HOST:5432/nabha_restore_test" -c "SELECT count(*) FROM users;"
```

## 4. Observability & alerting
- **Health endpoint:** `GET /api/v1/health` (returns API uptime, database status & latency).
- **Recommended alerts:**
  - Health endpoint non-200 for >2 consecutive checks (1 min interval).
  - DB latency > 250 ms sustained for 5 min.
  - HTTP `5xx` rate > 1% or `429` spike (potential abuse / misconfigured quota).
  - External Salesforce/AI timeout rate > 5%.

## 5. Rollback procedure
1. **Application rollback:** Redeploy the previous release image/tag (e.g., `v2.2.0`).
2. **Database rollback:** Prisma migrations in this repo are additive (new tables/enums). Only restore from `pg_dump` if data corruption occurred; otherwise leave additive tables in place while running the previous app version.
3. **Post-rollback verification:** Check `GET /api/v1/health`, verify login/refresh, and inspect recent server logs.
