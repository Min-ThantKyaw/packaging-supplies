# MG Packaging — Phase 1 Design Document

**Scope:** Phase 1 back office (single-owner admin), mobile-first.

This document defines the visual system, tokens, typography, layout rules and
component patterns. Implementation uses Tailwind CSS 4 tokens in
`web/src/index.css`. If a screen needs something not defined here, extend this
document first instead of inventing one-off styles.

## 1. Design principles

1. **Mobile-first, one-handed.** Design for a 360 px wide phone first. Primary
   actions sit within thumb reach. Test every screen at 360 px before desktop.
2. **Quiet and practical.** This is a working back office, not a marketing site.
   No promotional panels, long helper copy or decorative clutter.
3. **One clear primary action per screen.** Primary buttons use the strong
   accent; everything else is quiet or plain text.
4. **Fast to scan.** Orders, stock and money need clear hierarchy: number,
   status chip, amount, date. Use tabular numbers for money and quantities.
5. **Few taps, no scroll on simple forms.** Login fits one phone viewport. Order
   creation keeps totals and save visible in a bottom action bar.
6. **Consistent feedback.** Every list has loading, empty and error states; every
   form shows inline field errors and a form-level alert when needed.

## 2. Brand

- **Name:** MG Packaging
- **Mark:** MG monogram, two bold letters inside a rounded square.
  - On light surfaces: white letters on `accent` or `accent-strong`.
  - Minimum size: 32 × 32 px; standard: 36 × 36 px.
- **Voice:** Short, direct English labels. No exclamation marks or marketing
  slogans inside the admin.
- **Typeface:** Archivo Variable (self-hosted, Latin subset, OFL) for headings and
  body.
- **Brand colour:** Orange accent family on clean slate surfaces.

## 3. Colour system

### 3.1 Tokens

Define these as Tailwind `@theme` tokens in `web/src/index.css`.

| Token | Hex | Use |
|---|---|---|
| `surface` | `#F8FAFC` | App background, page canvas |
| `card` | `#FFFFFF` | Cards, panels, inputs, top/bottom bars |
| `ink` | `#0F172A` | Primary text, headings, dark button hover |
| `line` | `#E2E8F0` | Borders, dividers, table rules, input borders |
| `muted` | `#64748B` | Secondary text, captions, placeholders, icons |
| `accent` | `#EA580C` | Brand mark, active indicators, focus ring, decorative accents |
| `accent-strong` | `#C2410C` | Primary button fill, accent links/text on light backgrounds |
| `accent-soft` | `#FFF7ED` | Selected/active nav background, soft accent panels |
| `danger` | `#DC2626` | Errors, destructive actions, cancelled status |
| `danger-soft` | `#FEF2F2` | Error alert background, cancelled chip background |
| `success` | `#15803D` | Paid/settled/delivered status text and icons |
| `success-soft` | `#F0FDF4` | Success chip background |
| `warning` | `#B45309` | Pending/unpaid warning text and icons |
| `warning-soft` | `#FFFBEB` | Warning chip background |

### 3.2 Colour rules

- Primary button: `bg-accent-strong text-white hover:bg-ink`.
  Do **not** use `accent` behind white text for normal-size text — use
  `accent-strong` for AA contrast.
- Links and accent text on light backgrounds use `text-accent-strong`.
- `accent` is for the brand mark, focus ring, active underline/indicator and
  small non-text decorations.
- Body text is `ink`; supporting text is `muted`. Never use lighter than `muted`
  for information the owner needs to read.
- Status chips use soft background + strong text:
  - pending / unpaid → `warning-soft` + `warning`
  - delivered / paid / settled → `success-soft` + `success`
  - cancelled → `danger-soft` + `danger`
  - packed / shipped / other neutral → `surface` + `ink` with `line` border
- Product colour swatches are business data and may use their real hex values
  inline; everything else uses tokens.
- Do not use colour alone to convey status; include a text label.

### 3.3 Contrast and accessibility

- Aim for WCAG 2.1 AA: 4.5:1 for normal text, 3:1 for large text and UI
  boundaries.
- Focus visible: `2px solid accent` with `2px` offset on all interactive
  elements.
- Disabled controls use opacity 50–60% and remain labelled.

## 4. Typography

### 4.1 Font setup

Self-hosted Archivo Variable in `web/public/fonts/archivo-var.woff2` with a
matched Arial fallback:

```css
@font-face {
  font-family: "Archivo Variable";
  src: url("/fonts/archivo-var.woff2") format("woff2");
  font-style: normal;
  font-weight: 100 900;
  font-stretch: 62% 125%;
  font-display: swap;
}

@theme {
  --font-sans: "Archivo Variable", "Archivo Fallback", ui-sans-serif, system-ui, sans-serif;
}
```

Do not add another typeface in Phase 1.

### 4.2 Type scale

| Role | Mobile | Desktop (`sm:` and up) | Weight | Notes |
|---|---|---|---|---|
| Page title (`h1`) | 28 px / 1.1 | 34 px / 1.1 | 700 | `[font-stretch:84%]`, tight tracking |
| Section heading (`h2`) | 20 px / 1.2 | 22 px / 1.2 | 700 | `[font-stretch:90%]` |
| Card title | 16 px / 1.3 | 16 px / 1.3 | 700 | |
| Body | 15 px / 1.5 | 15 px / 1.5 | 400 | Default reading size |
| Small body | 14 px / 1.45 | 13 px / 1.45 | 400 | Secondary rows, notes |
| Label | 14 px / 1.3 | 13 px / 1.3 | 600 | Form labels |
| Caption / meta | 12 px / 1.35 | 12 px / 1.35 | 400–500 | Dates, helper text |
| Button | 15 px | 14 px | 600 | Centered, no letter-spacing |
| Money / quantity | inherit | inherit | 600 | Always `tabular-nums` |

Rules:
- Headings use condensed Archivo via `font-stretch` (82–92%).
- Never go below 12 px for readable UI text.
- Inputs must use at least **16 px** on mobile to prevent iOS Safari zoom; use
  `text-base sm:text-[15px]`.
- Numbers that can change (money, stock, quantities, order numbers) use
  `tabular-nums`.

## 5. Spacing, layout and shape

### 5.1 Spacing scale

Use the 4 px grid. Common values:

| Purpose | Value |
|---|---|
| Page side padding (mobile) | 16 px (`px-4`) |
| Page side padding (`sm+`) | 24 px (`sm:px-6`) |
| Card padding (mobile) | 16 px (`p-4`) |
| Card padding (`sm+`) | 20–24 px (`sm:p-5` / `sm:p-6`) |
| Stack gap between fields | 14–16 px |
| Stack gap between sections | 24 px |
| Inline control gap | 8–12 px |

### 5.2 Radii and elevation

| Token | Value | Use |
|---|---|---|
| `radius-control` | `0.5rem` (8 px) | Inputs, buttons, chips, small controls |
| `radius-card` | `1rem` (16 px) | Cards, panels, modals |
| `rounded-full` | — | Status chips/pills, avatars/swatches |

- Borders: 1 px `line` on cards, inputs, dividers and bars.
- Shadow: very subtle only for floating elements / bottom action bars:
  `0 4px 16px rgba(15, 23, 42, 0.08)`. Cards normally use border, not shadow.
- Avoid nested cards. One card level is enough.

### 5.3 Responsive breakpoints

Use Tailwind defaults: `sm` 640 px, `md` 768 px, `lg` 1024 px, `xl` 1280 px.

- Base styles are mobile.
- Admin shell switches from mobile top/bottom navigation to a left sidebar at
  `lg` (1024 px).
- Tables are desktop-only (`md`/`lg`); below that, show stacked list rows/cards,
  never a horizontally scrolling wide table.
- Forms are single-column by default; only use two columns at `md+` when fields
  are naturally paired (e.g. width + height, quantity + unit).

## 6. Navigation and app shell (Phase 1)

### Mobile (< 1024 px)

- **Top bar:** 56 px, `bg-card/95 backdrop-blur`, bottom border `line`; MG mark
  + current section title. On nested screens the MG mark is replaced by a 44px
  back button and the title shows the nested screen (e.g. “New order”). Sign-out
  icon button 44×44 sits on the right.
- **Bottom tab bar:** fixed, 56–64 px + safe-area inset, `bg-card`, top border
  `line`, 5 tabs:
  - Dashboard
  - Orders
  - Products
  - Inventory
  - Customers
- Active tab: `accent-strong` icon/label with `accent-soft` indicator or pill;
  inactive: `muted`.
- Icons 20 px (Lucide, stroke 1.75), label 11–12 px below.
- Nested screens (`/admin/orders/new`, detail/edit pages) hide the bottom tab
  bar, keep the top bar with a back button, and use a sticky bottom action bar
  (e.g. “Save order”) above the safe area.

### Desktop (≥ 1024 px)

- Left sidebar 240 px, `bg-card`, right border `line`; brand at top, nav links,
  sign out at bottom.
- Main content column `max-w-5xl`, padding 32 px.
- Active nav item: `bg-accent-soft text-accent-strong`.

### Auth screen (`/login`)

- Minimal full-screen `surface` layout, no storefront header/footer, no promo
  panel.
- Top row: MG mark on the left, small “Back to shop” link on the right.
- Single column `max-w-sm` with “Sign in” heading and the form.
- Must fit a 360 × 640 viewport without scrolling when no validation errors are
  shown. Keep copy to labels + button + error text.

## 7. Components

### 7.1 Buttons

| Variant | Classes / style | Use |
|---|---|---|
| Primary | `bg-accent-strong text-white hover:bg-ink`, min-height 48 px on mobile, 44 px desktop, `rounded-control`, `px-4 py-3`, `font-semibold` | One main action per view |
| Secondary / quiet | `bg-card border border-line text-ink hover:bg-surface` | Cancel, secondary actions |
| Ghost / text | no border, `text-accent-strong` or `text-ink underline` | Links, low-priority actions |
| Danger | `bg-danger text-white` or danger text + soft background | Cancel order, delete unused category |

- Full width on mobile forms; inline/auto width elsewhere.
- Disabled: opacity 50%, no pointer events.
- Loading: keep button width stable; label “Saving…”, “Signing in…” etc. and
  disable repeat taps.

### 7.2 Inputs and form fields

- Height: **48 px** mobile, 44–48 px desktop; `rounded-control`.
- Border `line`, background `card`, text `ink`; placeholder `muted/60`.
- Label above input, 14 px mobile / 13 px desktop, weight 600.
- Hint text optional `muted`; error text `danger` below field.
- Error state: border `danger`, `aria-invalid="true"`, error connected with
  `aria-describedby`.
- Mobile keyboard hints: email `inputMode="email"`, `autoCapitalize="none"`,
  `autoComplete` set, `enterKeyHint` where useful.
- Never hide the label inside the placeholder as the only label.

### 7.3 Cards and stat blocks

- `bg-card border border-line rounded-card p-4 sm:p-5`.
- Dashboard stat: small `muted` label (12–13 px), large bold number (24–28 px),
  optional caption; 2-column grid on mobile, 4-column at `lg`.
- Clickable cards need visible hover border/background change and focus ring.

### 7.4 Status chips

- Pill or `rounded-control` small label: 12 px, weight 600, 2–10 px padding.
- Soft background + strong text per colour rules.
- Always include text; dot optional.

| Context | Values |
|---|---|
| Order status | Pending, Packed, Shipped, Delivered, Cancelled |
| Payment | Unpaid, Paid |
| Settlement | Unsettled, Settled |

### 7.5 Lists and tables

- Every list has: loading skeleton/row, empty state message, error state with
  retry.
- Desktop: table with `text-sm`, sticky header optional, row divider `line`,
  right-aligned numeric columns with `tabular-nums`.
- Mobile: each item is a compact card/row with title, meta, amount and status
  chip; tap target is the whole row.
- Search/filter bar: sticky under top bar when inside long order/product lists;
  input height 44–48 px, filter chips scroll horizontally if needed.

### 7.6 Order create / detail

- Sections in order: Customer → Items → Delivery → Payment → Settlement.
- On mobile, sections are cards stacked vertically; customer and delivery fields
  collapse into summary cards with an “Edit” action where appropriate.
- Order items: choose variant, show unit (`sheet`/`pack`), quantity, resolved
  unit price and line total; show remaining stock in sheets.
- Totals panel at the bottom: subtotal, discount, delivery fee, total. Server
  values only; no client price math.
- Sticky bottom action bar on mobile with primary action (“Save order” /
  “Update status”).
- Show computed hints for expected COD transfer / prepaid net, but the owner
  confirms `settlement_amount`.

### 7.7 Stock display

- Stock is stored in sheets. Display primary number in sheets and a secondary
  hint in packs when useful:
  - `1,250 sheets` with caption `≈ 125 packs` using the variant's current
    `sheets_per_pack`.
- Low stock: `warning-soft` + `warning` chip/label with the threshold text.
- Stock adjustments use a small form/modal with signed quantity, reason/note,
  and a new movement is recorded; never edit past movements.

### 7.8 Feedback: alerts, toasts, dialogs

- Form-level error: `danger-soft` background, `danger` border/text, role alert.
- Success confirmation: small inline message or toast; keep it brief.
- Destructive confirmation (cancel order, delete unused category): dialog with
  explicit consequence, cancel as quiet button, danger action on the right.
- Dialogs: `rounded-card`, max width 420 px, focus trapped, Escape closes,
  backdrop `ink/50`.

## 8. Iconography

- Use `lucide-react` only (already a dependency); stroke width 1.75.
- Sizes: 16 px inline, 20 px nav/buttons, 24 px empty states/illustrations.
- Icon-only buttons need an accessible label (`aria-label` or `sr-only`).
- Icons never replace a text label in primary navigation or status chips.

## 9. Money, numbers and dates

- API sends integer kyat. Format only at the edge with `formatMoney`:
  thousands separators + `Ks` suffix, e.g. `12,500 Ks`.
- Money and stock use `tabular-nums`; right-align in tables.
- Dates: store UTC; display in `Asia/Yangon` (`APP_TIMEZONE`), e.g.
  `31 Dec 2026, 10:30 AM`.
- Order numbers use a compact human-readable format; never wrap awkwardly.

## 10. Motion and interaction

- Transitions: 150 ms ease for hover, colour and small reveals. Respect
  `prefers-reduced-motion`.
- No decorative animation in Phase 1.
- Pressed/loading feedback is immediate; optimistic updates only for simple
  toggles (e.g. status), with rollback/refetch on error.

## 11. Screen checklist (Phase 1)

- [x] `/login` — one-screen sign in (see `features/001-admin-login.md`)
- [ ] `/admin` — dashboard stat cards + recent orders + low stock
- [ ] `/admin/orders` — filters + list; `/admin/orders/new`; `/admin/orders/:id`
- [ ] `/admin/products` — product list; `/admin/products/new`; editor with variants
- [ ] `/admin/customers` — search by phone; list; create/edit
- [ ] `/admin/inventory` — stock list, low stock, adjustment form
- [ ] `/admin/categories` — category list/reorder (simple)

## 12. Tailwind token snippet

```css
@import "tailwindcss";

@theme {
  --font-sans: "Archivo Variable", "Archivo Fallback", ui-sans-serif, system-ui, sans-serif;

  --color-surface: #f8fafc;
  --color-card: #ffffff;
  --color-ink: #0f172a;
  --color-line: #e2e8f0;
  --color-muted: #64748b;
  --color-accent: #ea580c;
  --color-accent-strong: #c2410c;
  --color-accent-soft: #fff7ed;
  --color-danger: #dc2626;
  --color-danger-soft: #fef2f2;
  --color-success: #15803d;
  --color-success-soft: #f0fdf4;
  --color-warning: #b45309;
  --color-warning-soft: #fffbeb;

  --radius-card: 1rem;
  --radius-control: 0.5rem;
}

@layer base {
  html {
    -webkit-text-size-adjust: 100%;
  }

  body {
    @apply bg-surface text-ink antialiased;
  }

  :where(a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])):focus-visible {
    outline: 2px solid var(--color-accent);
    outline-offset: 2px;
  }
}
```

## 13. Don'ts

- Do not add a second font, gradient hero, promotional banner or marketing copy
  to admin/auth screens.
- Do not use `accent` (#EA580C) with white text for normal buttons; use
  `accent-strong`.
- Do not use raw hex values in components except product colour swatches.
- Do not use wide tables on mobile; use stacked rows/cards.
- Do not put prices, totals or stock math in the client; display server values.
- Do not hide required labels or rely on placeholder-only fields.
- Do not add unplanned colours for statuses; use the chip mapping above.
