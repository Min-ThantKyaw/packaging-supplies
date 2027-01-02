# MG Packaging — project instructions

Small single-owner packaging supplies shop. One admin sells Delivery Bags,
Delivery Sticker, OPP Bags and Fancy Bags; orders arrive through TikTok,
Facebook, Viber and Telegram and are entered manually in the back office.

The app is currently a fresh skeleton after a reset. Product truth lives in
`docs/` — read `docs/README.md` first.

## Layout

- `backend/` — Laravel API (PHP 8.5, PHPUnit, Pint). See `backend/AGENTS.md`.
- `web/` — React 19 + TypeScript + Vite 8 + Tailwind 4 SPA. See `web/AGENTS.md`.
- `docs/` — product, rules, constraints, data model and per-feature specs.
  `docs/docker.md` covers the dev stack.
- `docker-compose.yml` — `backend` on :8000, `web` on :5173.

## Source of truth

- `docs/PRODUCT.md` — scope and Phase 1/2/3 roadmap.
- `docs/RULES.md` — binding business rules and money/stock formulas.
- `docs/CONSTRAINTS.md` — technical, data, UX and process limits.
- `docs/DATA_MODEL.md` — Phase 1 ER diagram, tables, enums and indexes.
- `docs/DESIGN.md` — Phase 1 colour tokens, typography, layout and components.
- `docs/features/NNN-*.md` — one spec per feature. Create/approve the spec
  before implementing; update its checklist and status as it is built.
- If a decision changes a rule or table, update `docs/RULES.md` or
  `docs/DATA_MODEL.md` in the same change.

## Current phase

Phase 1 is **back office only** for the single owner: admin login, categories,
products/variants (stock in sheets, editable `sheets_per_pack`), customers,
manual orders, paid/unpaid + amount, delivery fee + transfer fee/settlement,
inventory ledger and dashboard. No storefront, cart, purchases, expenses or
reports yet.

## Stack decisions

Do not change these without asking.

- Backend: Laravel API with Sanctum personal access tokens (bearer), because
  web and API are separate origins.
- Frontend: React SPA; admin area only in Phase 1. Storefront is Phase 3.
- Payments are manual: `paid`/`unpaid` plus `paid_amount`; no payments table
  and no payment gateway.
- Delivery is manual: no courier API. Only `delivery_fee` (customer charge) and
  `transfer_fee` (deducted by the delivery service on COD transfer) exist.
  There is no `delivery_cost`.
- Variants are product + size + colour; stock is tracked in sheets and
  converted with `sheets_per_pack`.
- Single admin account. No staff roles or customer accounts in Phase 1.

## Commands

Run commands from the package directory they belong to.

```sh
# Backend
cd backend
php artisan test              # PHPUnit
./vendor/bin/pint             # code style
php artisan migrate           # migrations

# Frontend
cd web
npm run dev                   # Vite dev server
npm run build                 # tsc -b && vite build
npm run lint                  # ESLint
```

Docker stack:

```sh
docker compose up --build
docker compose exec backend php artisan migrate
docker compose exec backend php artisan test
docker compose exec web npm run lint
docker compose exec web npm run build
SKIP_MIGRATIONS=1 docker compose up    # when the database is unreachable
```

## Database

- Supabase Postgres is the target database; local SQLite is allowed.
- Connection details come from `backend/.env`. Never commit it; update
  `backend/.env.example` when adding a variable.
- For Supabase use the session pooler on `5432` and `DB_SSLMODE=require`. The
  transaction pooler on `6543` breaks PDO prepared statements.
- Never hardcode credentials or the Supabase host.

## Guardrails

- Do not edit `backend/vendor/`, `web/node_modules/` or `web/dist/`.
- Ask before adding a dependency to either package.
- Never write real credentials into code, seeders or fixtures.
- Do not switch Sanctum bearer tokens to cookie sessions without discussing
  deployment first.
- Keep the project small: if a feature is not in the current phase, defer it.

## Verification

- Backend change: `php artisan test` passes and `./vendor/bin/pint --test` is
  clean.
- Frontend change: `npm run lint` and `npm run build` both pass.
- Report what you ran. If you could not run something, say so explicitly
  instead of implying it passed.
