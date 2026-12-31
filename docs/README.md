# MG Packaging — Documentation

Read in this order before implementing anything:

1. [PRODUCT.md](PRODUCT.md) — what the shop system is, the sales flow, and the
   Phase 1 / 2 / 3 scope.
2. [RULES.md](RULES.md) — binding business rules and formulas (stock, orders,
   payment, delivery fees, settlement).
3. [CONSTRAINTS.md](CONSTRAINTS.md) — scope, technical, data and UX limits.
4. [DATA_MODEL.md](DATA_MODEL.md) — Phase 1 ER diagram, tables, enums and indexes.
5. [features/](features/) — one spec file per feature, numbered in build order.
6. [docker.md](docker.md) — local Docker development stack.

## Feature workflow

- Copy [features/000-template.md](features/000-template.md) to
  `features/NNN-feature-name.md`.
- Keep the status as `Draft` until it is reviewed and approved.
- Implement only an `Approved` feature.
- Update the spec's checklist and status as it is built and tested.
- If a decision changes a rule or table, update `RULES.md` / `DATA_MODEL.md` in
  the same change.

## Current feature queue

| # | Feature | Status |
|---|---|---|
| 001 | [Admin login](features/001-admin-login.md) | Draft |
| 002 | Categories | Not started |
| 003 | Products and variants | Not started |
| 004 | Inventory ledger | Not started |
| 005 | Customers | Not started |
| 006 | Manual orders | Not started |
| 007 | Order payment and settlement | Not started |
| 008 | Dashboard | Not started |
