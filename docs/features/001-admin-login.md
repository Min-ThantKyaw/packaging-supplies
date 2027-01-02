# 001 — Admin Login

**Status:** Done

## Goal

Allow the single shop owner to sign in to the back office securely from a phone
or desktop and keep the admin area protected.

## Scope

### In scope

- One admin account, created/seeded from environment variables
  (`ADMIN_EMAIL`, `ADMIN_PASSWORD`).
- Email + password login against the Laravel API.
- Sanctum bearer token returned once on login.
- `GET /api/me` to restore the current admin session.
- `POST /api/logout` to revoke the current token.
- Protected `/api/admin/*` routes return 401 for guests, 403 for non-admin.
- Minimal mobile-first login screen at `/login`.
- Redirect to `/admin` after login; `/login` redirects to `/admin` when already
  signed in.

### Out of scope

- Customer registration or customer login.
- Staff accounts, roles or permissions.
- Password reset / email verification.
- Remember-me cookies, social login.
- Promotional content, signup CTA or extra info on the login screen.

## Relevant rules and constraints

- One owner/admin account only (`docs/PRODUCT.md` §3).
- Sanctum personal access tokens, `Authorization: Bearer <token>`.
- Timestamps stored in UTC, displayed in `Asia/Yangon`.
- Mobile-first: login must fit one phone viewport without scrolling when there
  are no validation errors; touch targets 44–48 px; inputs at least 16 px text on
  mobile (`docs/CONSTRAINTS.md` §4).
- Never commit real credentials.

## Data changes

- Standard Laravel `users` table (id, name, email unique, password, timestamps)
  plus `is_admin` boolean (not mass-assignable) for admin-route checks.
- Personal access tokens table for Sanctum.
- Seeder: idempotent admin account from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
  Skips with a warning when either variable is empty.

## API endpoints

### `POST /api/login`

Request:

```json
{ "email": "owner@example.com", "password": "secret-password" }
```

Success `200`:

```json
{
  "data": {
    "token": "1|plaintext-token",
    "token_type": "Bearer",
    "user": {
      "id": 1,
      "name": "Owner",
      "email": "owner@example.com",
      "created_at": "2026-12-31T00:00:00.000000Z",
      "updated_at": "2026-12-31T00:00:00.000000Z"
    }
  }
}
```

Errors:
- `422` validation failure / invalid credentials (`errors.email`).
- `429` more than 5 attempts per minute for the same email + IP.

### `GET /api/me`

Requires bearer token. Returns `200` with `{ "data": user }`; `401` when the
token is missing, invalid, expired or revoked.

### `POST /api/logout`

Requires bearer token. Revokes only the current token. Returns `204`; `401` when
unauthenticated.

### Protected admin routes

- `/api/admin/*` requires a valid admin token; guests get `401`, non-admin
  users get `403`.

## Screens and UX

- Route: `/login`.
- One-screen mobile layout with only:
  - small MG mark + “Back to shop” link (if the storefront route exists; can
    remain a simple link to `/`),
  - “Sign in” heading,
  - Email field,
  - Password field,
  - full-width 48 px “Sign in” button.
- No signup button or marketing panel. Phase 1 is admin-only.
- Validation errors show inline below the relevant field; credential/rate-limit
  errors show a clear alert.
- Inputs use `inputMode="email"`, `autoComplete`, `enterKeyHint`.

## Acceptance criteria

- [x] Owner can sign in with the seeded admin credentials.
- [x] Invalid credentials return a clear error and do not leak whether the email
      exists.
- [x] Missing/invalid/expired/revoked tokens receive `401` on `/api/me` and
      `/api/admin/*`.
- [x] An authenticated non-admin user receives `403` on `/api/admin/*`.
- [x] Logout revokes only the token used for that request.
- [x] On a 360 × 640 viewport the login screen needs no scrolling when no error
      is shown, and all touch targets are at least 44 px.
- [x] Seeding is idempotent and skips when credentials are blank.

## Test checklist

- [x] Backend feature tests: login success, invalid credentials, validation,
      rate limit, me, logout, revoked token, guest/non-admin admin-route access.
- [x] Seeder test: creates/updates admin without duplicate; skips blank env.
- [x] `php artisan test` and `./vendor/bin/pint --test` pass.
- [x] `npm run lint` and `npm run build` pass.
- [x] Manual mobile check at 360 px width.

## Open questions / decisions

- None blocking. Login screen design was simplified: text-link sign up is not
  needed in Phase 1 because customer accounts are out of scope; keep only the
  admin sign-in form and a small back link.
