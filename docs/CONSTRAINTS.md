# MG Packaging — Constraints

This file limits what we build and how we build it. When a request conflicts
with these constraints, stop and update the docs first.

## 1. Business constraints

- **One owner, one admin account.** No staff accounts, roles or permissions in
  Phase 1.
- **Small catalogue.** Four product categories; a handful of products and
  variants. Do not design for thousands of SKUs or multi-warehouse stock.
- **Sales channels are chat apps:** TikTok, Facebook, Viber and Telegram.
  Orders are entered manually by the owner; there is no channel API sync.
- **Payments are manual.** No payment gateway, no automatic bank matching.
  Payment status is simply paid/unpaid plus an amount.
- **Delivery is manual.** The owner books the delivery service outside the app.
  No courier API. The only fees are the customer delivery fee and the transfer
  fee charged when the delivery service transfers COD money.
- **No `delivery_cost`.** The delivery service does not charge the sender a
  separate delivery cost.
- **Phase 1 is back office only.** No public storefront, cart, guest checkout,
  purchases, expenses or full reports yet.
- **Mobile matters.** The owner will often use a phone. Every screen must be
  usable on a 360 px wide screen first.

## 2. Technical constraints

- Existing stack stays: Laravel API on PHP 8.5 (Laravel 13), React 19 +
  TypeScript + Vite 8 + Tailwind 4 SPA, Docker dev stack (`backend` :8000,
  `web` :5173).
- Database:
  - Production/general: PostgreSQL (Supabase, session pooler port 5432,
    `DB_SSLMODE=require`).
  - Local development/tests: SQLite is allowed.
  - Use portable Laravel schema/query-builder features; no Postgres-only
    features required for Phase 1.
- Authentication: Sanctum personal access tokens sent as
  `Authorization: Bearer <token>`. Do not switch to cookie sessions without
  discussing deployment first.
- API is JSON-only for `/api/*`; validation errors use Laravel's field map.
- Money is stored as integers in minor units (1 MMK minor unit = 1 kyat).
- Timestamps are stored in UTC and rendered in `Asia/Yangon`.
- No new dependencies without asking the owner first.
- Do not edit `backend/vendor/`, `web/node_modules/` or `web/dist/`.
- Never commit `backend/.env` or any secrets; update `.env.example` when adding
  variables.

## 3. Data constraints

- Stock changes only through `stock_movements`; `product_variants.stock_sheets`
  is a cached projection updated in the same transaction.
- Never edit or delete a past stock movement; corrections are new movements.
- Never hard-delete an order. Cancel it instead.
- Never hard-delete a variant referenced by an order; deactivate it.
- Order items freeze product/variant/price/`sheets_per_pack` snapshots.
- The database is the source of truth; no stored aggregate counters for reports
  or dashboards — derive them with queries.

## 4. UX / UI constraints

- Mobile-first layouts. Primary actions and inputs have touch targets of at
  least 44–48 px; inputs use at least 16 px text on mobile to prevent iOS zoom.
- Auth screens should fit one phone viewport without scrolling when there are no
  validation errors. Keep copy minimal: no promotional panels or long marketing
  text on login/sign up.
- Use a quiet, practical interface: clear labels, inline field errors, loading
  and empty states.
- Use the project's design tokens/classes rather than raw hex values once the UI
  is rebuilt (brand mark: MG monogram; primary accent: orange; font: Archivo).
- Destructive actions (cancel order, delete unused category) need a clear
  confirmation.
- All admin money displays are formatted consistently (kyat).

## 5. Process constraints

- Write a feature spec in `docs/features/NNN-feature-name.md` before
  implementing the feature.
- Keep specs small and testable. Every feature needs acceptance criteria and a
  test checklist.
- If implementation reveals a missing rule, update `docs/RULES.md`,
  `docs/DATA_MODEL.md` or the feature spec before continuing.
- Backend changes must pass `php artisan test` and `./vendor/bin/pint --test`.
- Frontend changes must pass `npm run lint` and `npm run build`.
- Report exactly what was run; if something could not be run, say so.

## 6. Explicit non-goals (do not build now)

- Customer accounts, customer login, saved addresses, wishlists, reviews.
- Storefront, cart, online checkout, public order tracking.
- Payment gateway, invoice PDFs, accounting double-entry.
- Courier API integration, automatic delivery tracking.
- Supplier payables, purchase orders, expense tracking (Phase 2).
- Full reporting suite, exports and analytics (Phase 2+).
- Multi-language UI, multi-currency, tax engine.
- Staff, roles, permissions, audit trail beyond stock movements.
