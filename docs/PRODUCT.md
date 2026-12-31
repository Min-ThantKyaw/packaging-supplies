# MG Packaging — Product

**Status:** Draft for review before Phase 1 implementation

## 1. What we are building

A small, single-owner back office for an online packaging supplies seller in
Yangon. The shop sells four product types:

- Delivery Bags
- Delivery Sticker
- OPP Bags
- Fancy Bags

Customers order through social apps — **TikTok, Facebook, Viber and Telegram** —
by sending the owner their order details in chat. The owner records and manages
those orders in this system.

This is not a large ERP. The business is deliberately small: one owner, a small
catalogue, manual delivery and manual payment confirmation.

## 2. The owner's real sales flow

1. Customer sends order details in chat (item, size, colour, sheet/pack,
   quantity, delivery address, phone).
2. Owner confirms the order and records it in the back office.
3. Owner packs the items.
4. Owner calls / books a delivery service; the service picks up the parcel.
5. Delivery service delivers the parcel.
   - **COD:** the delivery service collects money from the customer.
   - **Prepaid:** the customer already paid the owner (items + delivery fee).
6. If COD, the delivery service later transfers the collected money to the owner,
   after deducting its transfer fee.
7. Owner records the delivery outcome and the settlement.

## 3. Users and roles

| Role | Phase 1 |
|---|---|
| Owner / admin | Single account. Can sign in and manage everything. |
| Customer | Not a login user in Phase 1. A contact record created by the owner. |
| Staff | Not supported. No staff roles or permissions. |

## 4. Product model

A product belongs to one of the four categories. Each product has variants.
A variant is a specific combination of:

- Size in cm (inches are derived for display)
- Colour
- Sheet price, pack price and `sheets_per_pack`
- Stock, stored in sheets

The owner can change `sheets_per_pack` per variant at any time. Existing order
items keep the value that was used when they were ordered.

See `docs/RULES.md` and `docs/DATA_MODEL.md` for the exact rules.

## 5. Roadmap

### Phase 1 — Back office (current scope)

1. Admin login (single owner)
2. Categories (the four product types)
3. Products and variants (Option B: stock in sheets, editable
   `sheets_per_pack`)
4. Customers (name, phone, channel, handle/note)
5. Manual orders from chat channels
6. Order status, delivery fee and delivery tracking
7. Payment (paid/unpaid + amount) and COD/prepaid settlement
8. Inventory ledger, opening stock, manual adjustments, low stock
9. Dashboard: today's orders, unpaid, pending delivery, unsettled COD, low stock

### Phase 2 — Buying and spending

- Purchases from suppliers (adds stock, updates cost)
- Expenses (transport, packaging, other costs)
- Simple profit / sales reports

### Phase 3 — Storefront

- Public product catalogue
- Guest order form or simple cart
- Storefront orders arrive in the same admin order list with channel
  `storefront`
- Shareable catalogue link for TikTok/Facebook/Viber/Telegram

### Explicitly out of scope for now

- Staff accounts and granular permissions
- Payment gateway integration
- Delivery service API / courier integration
- Multi-warehouse stock
- Separate payments table, partial-payment workflow or accounting ledger
- Loyalty points, coupons, reviews, multi-language
- Full PDF invoicing

## 6. Success criteria for Phase 1

- The owner can record a real chat order in under a minute on a phone or desktop.
- Stock in sheets is always accurate and every change has a
  `stock_movements` row.
- The owner can see which COD orders are delivered but not yet settled.
- Every order keeps the product, variant, price and `sheets_per_pack` snapshot
  it was sold with, even after catalogue edits.
- The owner never needs to edit the database directly to run daily sales.

## 7. Working agreement

- Each feature is specified before implementation in
  `docs/features/NNN-feature-name.md`.
- `docs/RULES.md` and `docs/CONSTRAINTS.md` are binding for every feature.
- If a feature changes a business rule, update the rule doc in the same change.
- Keep it small. If a feature is not needed for Phase 1, defer it.
