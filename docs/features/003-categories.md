# 003 — Categories

**Status:** Draft

## Goal

Give the owner a simple way to manage the four product types the shop sells —
Delivery Bags, Delivery Sticker, OPP Bags and Fancy Bags — so Products (004)
can belong to a category. Categories are the first real data module after the
admin shell.

## Scope

### In scope

- `categories` table with `id`, `name`, `slug` (unique), `sort_order`, timestamps.
- Seed the four default categories idempotently.
- Admin API to list, create, update and delete categories.
- Admin UI at `/admin/products/categories` (nested under Products) reachable
  from the Products placeholder page.
- Category list ordered by `sort_order`, then `name`.
- Auto-generated slug from name when slug is omitted, with collision suffix
  (`-2`, `-3`, …).
- Loading, empty and error states; delete confirmation.

### Out of scope

- Public storefront categories endpoint (Phase 3).
- Category images/uploads.
- Drag-and-drop reorder; `sort_order` is edited as a number.
- Product count or “category in use” delete guard — added in 004 when the
  `products` table exists.
- Changing slug automatically when a category is renamed. Slug changes only
  when explicitly sent in the request.
- Categories in the mobile bottom tab bar (they live under Products).

## Relevant rules and constraints

- `docs/RULES.md` §2: categories represent the four product types; a category
  that still has products cannot be deleted (guard lands with 004).
- `docs/DATA_MODEL.md` `categories` table: `slug` unique, default rows seeded.
- `docs/CONSTRAINTS.md` §4: mobile-first, 360 px first, 44–48 px touch targets,
  no horizontal scrolling, quiet UI.
- `docs/DESIGN.md`: D07 tokens, cards, chips, dialogs/bottom sheets, form
  patterns.
- All `/api/admin/*` routes require Sanctum bearer token + admin (`401` guest,
  `403` non-admin).
- Collections paginated (default 20, max 100), deterministic ordering.
- Timestamps stored in UTC and serialised as ISO 8601.
- No new dependencies.

## Data changes

### Migration: `categories`

| Column | Type | Notes |
|---|---|---|
| `id` | bigint PK | |
| `name` | string(80) | required |
| `slug` | string(80) | unique, indexed |
| `sort_order` | unsignedInteger | default `0`, indexed |
| `created_at` | timestamp | nullable |
| `updated_at` | timestamp | nullable |

Index: `(sort_order, name)` for deterministic list ordering.

### Seeder: `CategorySeeder`

Default rows (idempotent: create only if slug is missing; do not overwrite
owner edits on re-seed):

| Name | Slug | Sort order |
|---|---|---|
| Delivery Bags | `delivery-bags` | 10 |
| Delivery Sticker | `delivery-sticker` | 20 |
| OPP Bags | `opp-bags` | 30 |
| Fancy Bags | `fancy-bags` | 40 |

Called from `DatabaseSeeder`.

## API endpoints

All endpoints require an authenticated admin token.

### Category object

```json
{
  "id": 1,
  "name": "Delivery Bags",
  "slug": "delivery-bags",
  "sort_order": 10,
  "created_at": "2027-01-03T00:00:00.000000Z",
  "updated_at": "2027-01-03T00:00:00.000000Z"
}
```

### `GET /api/admin/categories`

Query params: `per_page`, `page`. Ordered by `sort_order` then `name`.

`200` — Laravel resource collection envelope:

```json
{
  "data": [ { "...": "category object" } ],
  "links": { "first": "...", "last": "...", "prev": null, "next": null },
  "meta": { "current_page": 1, "per_page": 20, "total": 4 }
}
```

### `POST /api/admin/categories`

```json
{ "name": "Delivery Bags", "slug": "delivery-bags", "sort_order": 10 }
```

- `name` required, string, max 80.
- `slug` optional; if omitted/blank, generated from `name` (`Str::slug`),
  suffixed `-2`, `-3`, … on collision. If supplied, must be lowercase
  `[a-z0-9-]`, max 80, unique.
- `sort_order` optional integer ≥ 0, default 0.

`201` with category object; `422` validation failure.

### `PATCH /api/admin/categories/{category}`

Any subset of `name`, `slug`, `sort_order`. Slug uniqueness ignores the current
category. Renaming does not change `slug` unless `slug` is sent.

`200` with category object; `404` unknown id; `422` validation failure.

### `DELETE /api/admin/categories/{category}`

`204` no body; `404` unknown id. Delete guard for categories with products is
deferred to 004.

## Screens and UX

- Route: `/admin/products/categories` (nested under Products; mobile bottom tab
  bar hidden, mobile top bar shows back button + “Categories”, desktop sidebar
  keeps Products active).
- Entry point: Products placeholder page gets a “Manage categories” link.
- Screen layout:
  - `PageHeader` — title “Categories”, subtitle “Product types”, primary action
    “New category”.
  - Category cards/rows: name, slug (muted caption), sort order; edit and delete
    actions (44px targets).
  - Add/Edit: bottom-sheet dialog on mobile / centered dialog at `sm+` with
    fields Name (required), Slug (optional, hint “Generated from name if blank”),
    Sort order (number, default 0). Inline 422 field errors, form-level alert.
  - Delete: confirmation dialog explaining the action; danger confirm button.
  - States: loading skeleton/rows, empty state (“No categories yet” + add
    button), error state with retry.
- Server state via TanStack Query; forms use react-hook-form + zod.
- Optimizations: refetch list after mutations; disable buttons while pending.

## Acceptance criteria

- [ ] Fresh database seed creates the four default categories.
- [ ] Re-running the seeder does not duplicate categories or overwrite edited
      names/slugs/sort order.
- [ ] Admin list returns categories ordered by `sort_order`, then `name`, with
      pagination metadata.
- [ ] Creating without slug generates a unique slug; collisions get `-2`,
      `-3`, …; explicit duplicate slug returns `422`.
- [ ] Updating name without slug keeps the existing slug; explicit duplicate
      slug returns `422`.
- [ ] Deleting returns `204` and removes the category; unknown id returns `404`.
- [ ] Guests get `401` and non-admin tokens get `403` on all category endpoints.
- [ ] `/admin/products/categories` is reachable from Products placeholder,
      shows the list, supports add/edit/delete, and hides mobile bottom tabs.
- [ ] At 360 px width the screen has no horizontal scroll and controls are at
      least 44 px.
- [ ] Lint, build, backend tests and Pint pass.

## Test checklist

- [ ] Backend feature tests: auth guard (401/403), list ordering + pagination,
      create (auto slug, collision, explicit duplicate), update (partial, slug
      stability, duplicate), delete (204/404), validation.
- [ ] Seeder test: creates four defaults, idempotent, preserves edits.
- [ ] `php artisan test` and `./vendor/bin/pint --test` pass.
- [ ] `npm run lint` and `npm run build` pass.
- [ ] Manual check at 360 px and 1024 px+: list, add, edit, delete, errors,
      nested layout (back button, no bottom tabs, sidebar active Products).

## Open questions / decisions

- Decided: no drag-and-drop reorder in 003; edit `sort_order` in the form.
- Decided: delete guard for categories with products lands in 004.
- Decided: categories are managed under Products navigation, not a sixth tab.
- TODO in 004: add `products.category_id` foreign key (restrict delete) and
  enforce “cannot delete category with products”.
