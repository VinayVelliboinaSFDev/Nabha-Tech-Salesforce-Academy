# STRIDE Threat Model — Nabha Tech Salesforce Academy (V2.3)

## System trust boundaries
1. **Browser (untrusted client)** ↔ **NestJS API (`/api/v1`)**
2. **NestJS API** ↔ **PostgreSQL (via Prisma ORM)**
3. **NestJS API** ↔ **Salesforce Developer Org (OAuth 2.0 + REST APIs)**
4. **NestJS API** ↔ **Optional External AI Provider (OpenAI-compatible API)**

## Threats & implemented mitigations

| Area | Threat (STRIDE) | Mitigation | Residual Risk |
|---|---|---|---|
| **Auth & Sessions** | Credential stuffing / token theft / replay (Spoofing, Tampering) | Argon2id password hashing; short-lived JWT access tokens; HttpOnly/SameSite refresh cookies; hashed refresh tokens with rotation; `@Throttle` rate limiting on login/register/reset. | Enable HSTS + TLS termination at reverse proxy in production; enforce strong `JWT_ACCESS_SECRET`. |
| **RBAC / Admin CMS** | Privilege escalation by STUDENT (Elevation of Privilege) | `@UseGuards(JwtAuthGuard, RolesGuard)` + `@Roles(Role.ADMIN)` enforced server-side on every admin/CMS route; immutable `CmsContentVersion` snapshots and `AdminAuditLog`. | Review admin account list periodically; add MFA before public launch. |
| **Salesforce OAuth (V1.8)** | CSRF, state replay, SSRF, token leakage (Spoofing, Info Disclosure) | PKCE `S256`; single-use SHA-256-hashed `state` with TTL & atomic `updateMany`; strict `SF_REDIRECT_URI` check; HTTPS official Salesforce domain allowlist (SSRF guard); AES-256-GCM server-side token encryption; tokens never leave backend; remote revoke on disconnect; `AbortController` timeouts. | Key rotation tooling for `SF_TOKEN_ENCRYPTION_KEY` is documented as manual post-launch work. |
| **Apex Playground (V1.7)** | Arbitrary code execution on host (Tampering, Elevation) | Pure, deliberately scoped client-side simulator — zero `eval`, zero `Function`, zero host execution; hard caps on source length, loop iterations, and statement count; explicit rejection of unsupported features. | Not a real Apex compiler — clearly labeled as simulated output. |
| **Quizzes & Challenges (V2.0)** | Answer leakage, comment spoofing, DoS (Info Disclosure, DoS) | `correctIndex`, `explanation`, and hidden test rules/expected outputs stripped before submission; hidden patterns withheld even after failure; comment stripping before static rule evaluation; `@Throttle(10/min)` on submissions. | Static rule evaluation does not execute full Apex semantics; clearly labeled `ISOLATED_STATIC_RULE_EVALUATOR`. |
| **AI Learning Assistant (V2.2)** | Prompt injection, PII/secret leakage, runaway cost (Info Disclosure, DoS) | Delimiter-wrapped prompts (`<<<USER_INPUT>>>`); regex scrubbing of emails, `Bearer` tokens, Salesforce Org IDs, and API keys; raw prompts never persisted in `ai_usage_logs`; daily per-user quota (`429`) + `@Throttle(10/min)`; strict no-fake-execution policy. | External LLM provider receives scrubbed prompts when `AI_PROVIDER=openai-compatible` is enabled; keep `grounded-local` for zero-egress deployments. |
| **HTTP Headers** | MIME sniffing, clickjacking, fingerprinting | `x-powered-by` disabled; `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` added in `backend/src/main.ts`. | Add CSP + HSTS at the production reverse proxy/CDN layer. |

## Open risk acceptance before public GA
1. **Live staging E2E & load testing** (`k6` / `autocannon`) must be executed on a deployed staging environment with PostgreSQL running.
2. **PostgreSQL backup/restore rehearsal** must be executed against a live DB instance before accepting real learner data.
3. **NPM dependency audit (`npm audit`)** requires outbound network access and should run inside CI on every release.
