# MG Packaging — MVP and feature backlog

This file is the product backlog and the single source of truth for the MVP
boundary. A feature is done only when its checklist entry is ticked, tests pass,
`docs/API.md` matches the implemented endpoints, and `docs/CHANGELOG.md` lists
the touched files.

**MVP boundary:** everything under **MVP scope** must ship before launch.
Everything under **Post-MVP** is explicitly out of scope and must not block the
first release.

## MVP definition

**Goal.** One shop owner can publish a real catalogue, take an order from a
guest or registered customer, confirm manual payment, fulfil the order, and keep
stock accurate — end to end through the app, with no manual database edits.

**Who uses it.**

- **Guest customer** — browses the catalogue, builds a cart, checks out with
  name and phone, and retrieves the order with the guest token or the
  rate-limited `number + phone` lookup.
- **Registered customer** — does the same and sees their own order history.
- **Owner (admin)** — manages categories, products/variants, opening stock and
  adjustments, and moves orders through the allowed statuses.

**Success test.** A real order can be placed on the storefront, appears in the
admin order list as `pending`, is confirmed (which sets `paid_at`), moved through
`processing → shipped → completed`, and every stock change is explained by a
`stock_movements` row while the cached variant stock matches the ledger.

## MVP scope (must ship)

### Foundation — already in place

- [x] F01–F07 Sanctum auth, CORS, environment, roles, admin guard, API envelope
  and rate limits.
- [x] F08–F10 Login/register, session bootstrap, account shell.
- [x] F11 Categories API and admin categories UI (including reorder).
- [x] D07–D09, D13 storefront shell, design tokens, home and products pages
  (currently powered by the mock catalogue).
- [x] F04–F05 SPA shell and API reference conventions.

### Catalogue and stock

- [ ] **Products, option axes and variants (F12).** Admin can create and edit a
  product with per-product option axes and generated variant rows. Each variant
  has a unique SKU, integer minor-unit `price`, `cost_price`, cached `stock`, and
  `is_active`. Categories can only be deleted when unused. Variants referenced
  by any order are deactivated, never deleted.
- [ ] **Admin catalogue UI.** List/search/filter products, create/edit products
  and variants, set prices and cost, toggle active state. Stock is read-only on
  the product form and changes only through the stock ledger.
- [ ] **Stock ledger and opening balances (F17).** `stock_movements` is the only
  source of stock changes; `product_variants.stock` is updated in the same
  transaction. Opening stock and manual corrections go through
  `StockAdjustmentService`; past movements are never edited or deleted.
- [ ] **Public catalogue API and storefront wiring (F18).** Replace the mock
  category/product data on the storefront with `/api/categories` and the new
  `/api/products`. Active products only; category filter, search and featured
  sections. Product quick view/detail lets the customer pick a variant and
  quantity, shows server prices, and disables out-of-stock variants.

### Cart and checkout

- [ ] **Cart API and shipping summary (F20).** Server-side cart keyed by the
  authenticated customer or the guest `cart_token`. The client sends only
  `product_variant_id` and `quantity`; the server resolves prices and rejects
  payloads containing price or total. Shipping fee, free threshold and remaining
  amount come from `backend/config/shop.php`; the server recalculates at
  checkout.
- [ ] **Cart UI and ordering flow (F22).** Slide-over or cart page with
  quantity update, remove, stock limits, live shipping summary and a checkout
  entry point. Quantity controls are enabled from quick view.
- [ ] **Checkout and orders (F24).** Guest checkout requires only name + phone
  (delivery address and notes are captured on the order); signed-in customers
  link the order to their account. In one transaction, lock the variant rows,
  verify stock, recompute all totals and shipping, create the order and
  `order_items` snapshots (product name, variant label, SKU, unit price, unit
  cost), write `sale` movements and decrement cached stock. Orders start
  `pending`. An order number and guest token are returned. Any over-stock,
  concurrency or invalid payload failure rolls back completely and returns a
  clear `422`.
- [ ] **Order confirmation and guest retrieval.** Confirmation page after
  checkout. Guest orders are retrievable with `number + guest_token`, or
  `number + phone` through the rate-limited lookup endpoint. Tokens live under
  the namespaced `localStorage` keys defined in `web/AGENTS.md`.

### Order management and account

- [ ] **Admin orders.** List (status filter, pagination), detail with delivery
  info, snapshots and totals. Status changes go only through the transition map
  in `App\Enums\OrderStatus`. Moving to `confirmed` sets `paid_at` (manual
  payment confirmation). Cancelling before dispatch writes restoring movements
  and returns stock. Line-item snapshots never change after catalogue edits.
- [ ] **Customer order history (F27).** Account orders list and detail for the
  signed-in customer. Requesting another customer's order returns `404`, not
  `403`. The account addresses page stays a placeholder until F23.
- [ ] **Minimal admin overview.** Dashboard shows live counts (pending orders,
  active products, low/out-of-stock variants) and recent orders derived from
  existing tables. No stored aggregate counters.

### Release hardening

- [ ] **D11 + D14.** Move the remaining auth/admin surfaces onto the D07 tokens
  and remove the legacy D01 aliases; fix remaining `text-accent` contrast
  failures.
- [ ] **Launch configuration.** Real delivery fee and free-delivery threshold in
  `backend/config/shop.php` (env-backed), production `ADMIN_EMAIL` /
  `ADMIN_PASSWORD`, and real product/variant seed data. Never commit `.env`.
- [ ] **Verification.** `php artisan test` and `./vendor/bin/pint --test` pass;
  `npm run lint` and `npm run build` pass; `docs/API.md` covers every endpoint
  and matches `Http\Resources` output.

## MVP acceptance scenarios

1. The owner creates a category, a product with option axes and variants, sets
   price/cost and records opening stock. Only active products appear on the
   storefront.
2. A guest adds a variant to the cart, sees the server shipping summary, and
   checks out. The order is `pending`, stock is decremented, a `sale` movement
   exists, and the cached stock equals the ledger.
3. Editing or deactivating the product afterwards does not change the existing
   order's snapshots or totals.
4. The admin confirms the order (`paid_at` is set), then moves it through
   `processing → shipped → completed`. An invalid transition is rejected.
5. Cancelling a dispatchable order restores stock with new movements; no past
   movement is edited or deleted.
6. Over-stock or concurrent checkout is rejected with `422` and leaves no
   partial order or stock write. A payload carrying a price or total is
   rejected.
7. A signed-in customer sees only their own orders; another customer's order
   returns `404`. A guest retrieves the order with the guest token, or with
   `number + phone` subject to rate limiting.

## Post-MVP (explicitly out of scope for launch)

- **F16 media uploads / image library.** Category `image_url` stays nullable and
  the storefront uses icons/blueprint fallbacks.
- **F23 saved addresses.** Checkout captures delivery details per order.
- **F31 supplier purchases and weighted-average cost automation.** The MVP sets
  the initial variant `cost_price` and still snapshots `unit_cost` on sale; the
  purchase service and cost averaging follow after launch.
- **F36 full reports.** Date-range/filtered sales, inventory and payment reports
  wait; the MVP dashboard shows only live counts and recent orders.
- **PDF invoices.** The MVP order detail is the printable record; a numbered PDF
  invoice document is post-MVP.
- **Payments gateway, courier API, email/SMS notifications.**
- **Staff/sales roles and permissions.** MVP has `customer` and `admin` only.
- **Sale channels / attribution.** MVP orders are website orders.
- **Bag size finder, wholesale tier pricing beyond pack variants, advanced
  search filters, reviews/wishlist.**
- **Burmese/English i18n, multi-currency and tax.** MVP is English UI and MMK
  only.

## Suggested build order

1. `F12` products, option axes, variants and admin catalogue API + UI.
2. `F17` stock movement ledger, opening stock and adjustment service/UI.
3. Public catalogue API and storefront wiring (`F18`, `F22` quick view).
4. Cart API, shipping summary and cart UI (`F20`, `F22`).
5. Checkout, orders, stock reservation and guest retrieval (`F24`).
6. Admin order management, status transitions and cancellation restock.
7. Customer order history (`F27`) and minimal admin overview.
8. Hardening: D11, D14, launch config, API docs and verification.

## Open decisions before launch

- Confirm real delivery fee, free-delivery threshold and the env variable names
  in `backend/config/shop.php`.
- Confirm whether a delivery address is required at checkout or optional for
  pickup/chat coordination (the MVP requires name + phone).
- Confirm order-number format and whether an existing order needs a printable
  invoice before PDF invoices land.
- Confirm the initial product/variant catalogue, prices and opening stock.
- Revisit whether supplier purchases belong in the first month after launch or
  remain post-MVP.
