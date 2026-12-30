# Authentication & Security Decisions (V1.2)

## Password storage
- Passwords are hashed using **Argon2id** (`argon2` package).
- Plaintext passwords and `passwordHash` values are never logged or returned in API responses.
- Registration and password reset require a minimum length of 10 characters (max 128).

## Roles & server-side RBAC
- Supported roles in PostgreSQL (`Role` enum): `STUDENT` (default on registration) and `ADMIN`. Unauthenticated visitors are guests.
- `RegisterDto` explicitly omits `role`; global `ValidationPipe` (`whitelist: true`, `forbidNonWhitelisted: true`) rejects attempts to self-assign `ADMIN` with HTTP `400`.
- Protected endpoints enforce `JwtAuthGuard` (verifies Bearer JWT signature, expiry, `type === 'access'`, and active DB account) and `RolesGuard` (`@Roles(Role.ADMIN)`).
- Frontend `ProtectedRoute` is UX-only; security is always enforced on the server.
- Example verification endpoint: `GET /api/v1/admin/overview` returns `401` to guests, `403` to `STUDENT`, and `200` to `ADMIN`.

## Token lifecycle
- **Access Token:** Short-lived JWT (`JWT_ACCESS_TTL`, default `15m`) signed with `JWT_ACCESS_SECRET` (min 32 chars). Kept **in memory only** on the frontend (`AuthContext`) — never written to `localStorage` or `sessionStorage`.
- **Refresh Token:** Opaque 48-byte CSPRNG value delivered via **`HttpOnly`, `SameSite=Lax`, `Path=/api/v1/auth` cookie** (`Secure` when `NODE_ENV === 'production'`).
- **Storage:** Only the **SHA-256 hash** of the refresh token is stored in `refresh_tokens`.
- **Rotation & reuse detection:** `POST /api/v1/auth/refresh` rotates the token inside a Prisma transaction and marks the old token revoked (`replacedById`). Presenting an already-revoked token revokes the entire `familyId` and returns `401`.
- **Logout:** Revokes the current refresh token in PostgreSQL and clears the cookie.

## Password recovery workflow
- `POST /api/v1/auth/forgot-password` always returns the same generic `200 OK` message to prevent email enumeration.
- Generates a 48-byte CSPRNG reset token stored as a **SHA-256 hash** in `password_reset_tokens` with expiry (`PASSWORD_RESET_TTL_MINUTES`, default `30`).
- **Never logged or returned:** outbound email delivery is not configured yet in local development; raw reset tokens are intentionally never written to logs or HTTP responses.
- `POST /api/v1/auth/reset-password` verifies the token is unused and unexpired, hashes the new password with Argon2id, marks the token used, and revokes **all** active refresh tokens for that user inside one Prisma transaction.

## Rate limiting & input validation
- Global `ThrottlerGuard` (`100 req / 60s` default) with stricter per-route limits:
  - `/auth/register`, `/auth/login`: `10 req / 60s`
  - `/auth/refresh`: `20 req / 60s`
  - `/auth/forgot-password`, `/auth/reset-password`: `5 req / 60s`
- All request DTOs are validated via `class-validator` and `class-transformer` (email trimmed/lowercased).

## Known deferred items
- CSRF double-submit token / Origin enforcement hardening for cross-site cookie flows in production (V2.3).
- Outbound SMTP/email provider for delivering password reset links (later milestone).
- Account lockout / audit log persistence table (V2.1 / V2.3).
