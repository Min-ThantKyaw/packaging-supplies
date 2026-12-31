# Backend instructions

Laravel API for MG Packaging. Read the root `AGENTS.md`, `docs/RULES.md` and
`docs/DATA_MODEL.md` first; they are binding.

## Layout

- Controllers: `app/Http/Controllers/Api/Admin/` (Phase 1); later public/storefront
  controllers under `Api/Public/`.
- Business logic: `app/Services/` (`OrderService`, `StockService`, later
  `PurchaseService`, `ReportService`). Keep controllers thin and keep all stock
  arithmetic in the stock service.
- Enums: `app/Enums/` (`Channel`, `OrderStatus`, `PaymentType`,
  `SettlementStatus`, `SaleUnit`, `StockMovementType`).
- Validation: `app/Http/Requests/`, one class per write endpoint.
- Output: `app/Http/Resources/`, one per model. Never return raw Eloquent
  models.
- Auth: Sanctum bearer tokens; admin middleware guard for `/api/admin/*`.

## Conventions

- Write endpoints use Form Requests; never validate inline in controllers.
- Multi-row writes (orders, stock adjustments) run inside `DB::transaction()`
  and use `lockForUpdate()` on the variant rows they touch.
- Cast statuses and enum fields with backed PHP enums; never compare raw strings.
- Paginate collections (default 20, max 100, deterministic ordering).
- Money columns are integer casts in minor units (1 MMK unit = 1 kyat); never
  use float/decimal casts for money.
- Stock changes only through `stock_movements`; `product_variants.stock_sheets`
  is a cached projection written in the same transaction. Never edit/delete a
  past movement; corrections are new movements.
- Order items snapshot product/variant/price/`sheets_per_pack` data.
- Feature tests live in `tests/Feature/`, one per endpoint group; use factories.
  Tests must not hit the network or Supabase.
- Keep the API contract documented when endpoints are added (feature spec /
  endpoint table in the feature file, and a shared API reference once one
  exists).
- Do not re-run `php artisan boost:install` casually — it rewrites this file.

## Verification

- `php artisan test` passes and `./vendor/bin/pint --test` is clean.
- Run commands inside Docker when using the dev stack:
  `docker compose exec backend php artisan test`.
