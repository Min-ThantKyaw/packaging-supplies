# MG Packaging — Business Rules and Invariants

These rules are binding for every feature. If a feature needs to change one,
update this file in the same change.

## 1. Money

- All money is stored as **integer minor units**. For MMK, 1 minor unit = 1 kyat.
- The API sends integers only; clients format them at the edge.
- Never use floats for prices, totals, fees, payments or settlements.
- Discounts are non-negative integers and cannot exceed the items subtotal.
- Order totals are computed on the server. The client sends only
  `product_variant_id` (or order item references), quantity and sale unit; never
  a price or total.

## 2. Catalogue

- A category represents one of the shop's four product types. Default categories:
  Delivery Bags, Delivery Sticker, OPP Bags, Fancy Bags.
- A category that still has products cannot be deleted.
- A product belongs to one category and can be active or inactive.
- A variant is the sellable unit: product + size + colour.
- Sizes are stored as `width_cm` and `height_cm` (canonical). Inches are derived
  for display using `1 in = 2.54 cm`.
- Variants have:
  - unique `sku`
  - `sheets_per_pack` (positive integer, editable per variant)
  - `price_per_sheet` and `price_per_pack` (integers, both explicit; pack price
    is not auto-calculated because packs can have bulk pricing)
  - `stock_sheets` (cached projection of the stock ledger)
  - `is_active`
- A variant that appears in any order is deactivated, never deleted.

## 3. Stock ledger (Option B)

- Physical stock is tracked **in sheets** on `product_variants.stock_sheets`.
- Stock changes only through `stock_movements`; the cached `stock_sheets` is
  written in the same database transaction as its movement.
- Movement types:
  - `opening` — initial stock
  - `sale` — order created
  - `return` — order cancelled
  - `adjustment` — manual correction (signed quantity)
- Pack-to-sheet conversion:
  - Selling `quantity` sheets moves `-quantity` sheets.
  - Selling `quantity` packs moves `-(quantity × sheets_per_pack)` sheets, using
    the variant's current `sheets_per_pack` at order creation.
- An order cannot be created if it would make stock negative.
- Past movements are never edited or deleted. Corrections are new movements.
- Cancelling an order restores its deducted sheets with a new `return` movement.
- The owner can record opening stock and manual adjustments, with a note.
- Low stock is a read-only query over `stock_sheets`, not a stored counter.

## 4. Orders

- Orders are created manually by the admin from chat channels.
- Channels: `tiktok`, `facebook`, `viber`, `telegram`, `other`
  (`storefront` is reserved for Phase 3).
- Every order has a unique `order_number`.
- An order stores snapshots so history never changes:
  - customer delivery name, phone, address, note
  - per line: product name, variant label, SKU, sale unit, quantity,
    `sheets_per_pack`, unit price, base sheets, line total
- Item line total = `quantity × unit_price`.
- Subtotal = sum of line totals.
- Order total = `subtotal − discount + delivery_fee`.
- Status transitions:
  - `pending → packed → shipped → delivered`
  - `cancelled` is reachable only before handover: `pending → cancelled` and
    `packed → cancelled`.
  - Shipped orders continue to `delivered`; returns and refunds are post-Phase 1.
  - `delivered` and `cancelled` are final.
- Cancelling an order restores stock. Delivered orders never restore stock.
- Orders are never hard-deleted. Use cancellation.
- Creating an order deducts stock immediately via `sale` movements.

## 5. Payment (paid/unpaid + amount only)

- There is no separate payments table in Phase 1.
- `payment_type` is `prepaid` or `cod`.
- Payment status is `is_paid` (paid / unpaid) plus `paid_amount` (integer).
- No partial-payment status. If the owner needs to record a different received
  amount, `paid_amount` is editable; `is_paid` remains the owner's yes/no flag.
- `paid_at` may be recorded when marked paid.
- For COD orders, payment becomes `paid` when the delivery service collects from
  the customer (normally at delivery).
- For prepaid orders, payment becomes `paid` when the customer pays the owner.

## 6. Delivery fees and settlement

- The delivery service does **not** charge the sender a separate delivery cost.
  There is no `delivery_cost` field.
- Two fee fields only:
  - `delivery_fee` — fee charged to the customer for delivery (manual, integer)
  - `transfer_fee` — fee deducted by the delivery service when it transfers
    collected COD money to the owner (manual, integer)
- `delivery_service` records which delivery app/service handled the parcel.
- Delivery address and phone are stored on the order.

### Prepaid

1. Customer pays the owner `total` (items − discount + delivery fee).
2. Owner pays `delivery_fee` to the delivery service.
3. Expected owner net = `subtotal − discount − transfer_fee if charged`.
   Normally `transfer_fee = 0` for prepaid because the service is not
   transferring COD money; enter it only if the service actually charges one.

### COD

1. Delivery service collects `total` from the customer on delivery.
2. Service keeps `delivery_fee` and deducts `transfer_fee`.
3. Expected transfer to owner = `subtotal − discount − transfer_fee`.

### Settlement recording

- `settlement_status`: `pending` or `settled`.
- `settlement_amount`: the actual amount received by the owner (integer).
- `settled_at`: when the owner recorded the transfer.
- The system may show the expected amount as a hint, but the owner confirms the
  actual `settlement_amount` after checking the delivery app.

## 7. Customers

- A customer record stores name, phone, preferred channel, handle and note.
- Phone is the main identifier for finding a customer.
- An order belongs to a customer and also keeps its own delivery snapshot.

## 8. Time, auth and access

- Timestamps are stored in UTC and displayed in `APP_TIMEZONE` (Asia/Yangon).
- There is a single admin account. `/api/admin/*` requires the admin token;
  guests and non-admin tokens receive 401/403.
- Sanctum bearer tokens are used (not cookie sessions).
- Never commit credentials. Admin credentials come from environment variables.

## 9. Reporting (Phase 2)

- Reports are read-only queries over existing tables. Never store aggregate
  counters.
- Profit = sales − cost of goods sold − expenses, once purchases and expenses
  exist.
