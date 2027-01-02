# MG Packaging — Data Model

**Status:** Conceptual design for Phase 1. Migrations are created when each
feature spec is implemented.

Conventions:
- Table names plural, `id` bigint primary key, timestamps in UTC.
- Money columns are integers (MMK minor units, 1 unit = 1 kyat).
- Enum-like columns are strings mapped to PHP backed enums.
- `order_items` and `stock_movements` are historical records and are never
  rewritten.

## 1. Phase 1 ER diagram

```mermaid
erDiagram
    USERS {
        bigint id PK
        string name
        string email UK
        string password
        boolean is_admin
        timestamp created_at
        timestamp updated_at
    }

    CATEGORIES {
        bigint id PK
        string name
        string slug UK
        int sort_order
        timestamp created_at
        timestamp updated_at
    }

    PRODUCTS {
        bigint id PK
        bigint category_id FK
        string name
        text description
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    PRODUCT_VARIANTS {
        bigint id PK
        bigint product_id FK
        string sku UK
        decimal width_cm
        decimal height_cm
        string color
        int sheets_per_pack
        int price_per_sheet
        int price_per_pack
        int stock_sheets
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    CUSTOMERS {
        bigint id PK
        string name
        string phone UK
        string channel
        string handle
        text note
        timestamp created_at
        timestamp updated_at
    }

    ORDERS {
        bigint id PK
        string order_number UK
        bigint customer_id FK
        bigint created_by FK
        string channel
        string status
        string payment_type
        boolean is_paid
        int paid_amount
        timestamp paid_at
        string delivery_service
        string delivery_name
        string delivery_phone
        text delivery_address
        text delivery_note
        int delivery_fee
        int transfer_fee
        int subtotal
        int discount
        int total
        string settlement_status
        int settlement_amount
        timestamp settled_at
        timestamp created_at
        timestamp updated_at
    }

    ORDER_ITEMS {
        bigint id PK
        bigint order_id FK
        bigint product_id FK
        bigint product_variant_id FK
        string product_name
        string variant_label
        string sku
        string sale_unit
        int quantity
        int sheets_per_pack_snapshot
        int unit_price
        int base_sheets
        int line_total
        timestamp created_at
        timestamp updated_at
    }

    STOCK_MOVEMENTS {
        bigint id PK
        bigint product_variant_id FK
        string type
        int quantity_sheets
        string note
        bigint order_id FK
        bigint created_by FK
        timestamp created_at
    }

    CATEGORIES ||--o{ PRODUCTS : contains
    PRODUCTS ||--o{ PRODUCT_VARIANTS : has
    CUSTOMERS ||--o{ ORDERS : places
    USERS ||--o{ ORDERS : creates
    ORDERS ||--|{ ORDER_ITEMS : contains
    PRODUCT_VARIANTS ||--o{ ORDER_ITEMS : ordered_as
    PRODUCT_VARIANTS ||--o{ STOCK_MOVEMENTS : moves
    ORDERS ||--o{ STOCK_MOVEMENTS : causes
    USERS ||--o{ STOCK_MOVEMENTS : records
```

## 2. Enums

| Enum | Values | Notes |
|---|---|---|
| `Channel` | `tiktok`, `facebook`, `viber`, `telegram`, `other` | `storefront` reserved for Phase 3 |
| `OrderStatus` | `pending`, `packed`, `shipped`, `delivered`, `cancelled` | Transitions in `docs/RULES.md` |
| `PaymentType` | `prepaid`, `cod` | Manual payment model |
| `SettlementStatus` | `pending`, `settled` | COD/prepaid money received by owner |
| `SaleUnit` | `sheet`, `pack` | Unit chosen on an order item |
| `StockMovementType` | `opening`, `sale`, `return`, `adjustment` | `adjustment` carries signed quantity |

## 3. Table notes

### `users`
- Single owner account seeded from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
- `is_admin` is set only by trusted server code (never mass-assignable);
  `/api/admin/*` requires `is_admin = true`.
- `password` is hashed by the model cast and never serialized.

### `categories`
- Default rows: Delivery Bags, Delivery Sticker, OPP Bags, Fancy Bags.
- `slug` unique, generated from name when omitted.
- Categories with products cannot be deleted.

### `products`
- Belongs to one category.
- `is_active = false` hides the product from future storefront catalogue.
- Product images are deferred; do not add uploads until specified.

### `product_variants`
- One row per product + size + colour.
- `width_cm`, `height_cm` are canonical decimal values; inches are calculated
  (`cm / 2.54`) for display.
- `sheets_per_pack` is editable at any time; positive integer.
- `price_per_sheet` and `price_per_pack` are both required integers.
- `stock_sheets` is a cached projection; only the inventory service may write it.
- Index: `(product_id, is_active)`; unique `sku`.

### `customers`
- Lightweight contact record created by the owner.
- `phone` unique and indexed for lookup.
- Orders keep their own delivery name/phone/address snapshot, so editing a
  customer later does not change past orders.

### `orders`
- `order_number` unique human-friendly number, generated by the server.
- `customer_id` links the customer; delivery fields are snapshots.
- `created_by` links the admin user.
- `status`, `payment_type`, `settlement_status` use the enums above.
- `is_paid`, `paid_amount`, `paid_at` implement the paid/unpaid + amount rule.
- `delivery_fee` is charged to the customer; `transfer_fee` is deducted by the
  delivery service on COD remittance. There is no `delivery_cost`.
- `subtotal`, `discount`, `total` are computed server-side at creation and are
  integers.
- `settlement_amount` is the actual amount received by the owner; `settled_at`
  is set when marked settled.
- Indexes: `(status, created_at)`, `(is_paid, created_at)`,
  `(settlement_status, created_at)`, `(customer_id)`, `(channel)`.

### `order_items`
- Immutable snapshots of what was sold.
- `product_variant_id` points to the variant, but display fields are snapshotted.
- `sale_unit` is `sheet` or `pack`.
- `sheets_per_pack_snapshot` records the conversion used at sale time.
- `base_sheets` = `quantity` for sheets, or `quantity × sheets_per_pack_snapshot`
  for packs.
- `unit_price` = price per chosen sale unit.
- `line_total = quantity × unit_price`.

### `stock_movements`
- Append-only ledger; no `updated_at` needed.
- `quantity_sheets` is signed: positive for opening/return/positive adjustment,
  negative for sale/negative adjustment.
- `order_id` is nullable (opening and adjustments are not order-driven).
- `created_by` is the admin user.
- Index: `(product_variant_id, created_at)`.

## 4. Phase 2 tables (planned, not implemented)

These will get their own feature specs and migrations later:

- `purchases` — supplier purchase header (supplier name, date, totals, note,
  created_by).
- `purchase_items` — variant, quantity in sheets, unit cost, line total; receipt
  creates `purchase` stock movements and updates variant cost.
- `expenses` — category, description, amount, spent_at, created_by.

Do not create these tables during Phase 1 unless a spec asks for them.
