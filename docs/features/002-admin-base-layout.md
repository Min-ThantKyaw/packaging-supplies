# 002 — Admin Base Layout (AdminLayout.tsx)

**Status:** Done

## Goal

Replace the minimal placeholder admin shell with the real Phase 1 back-office
layout: a mobile-first shell with a top bar and bottom tab bar on phones, and a
fixed sidebar on desktop. Every Phase 1 admin screen should render inside this
layout without repeating navigation, padding or sign-out logic.

## Scope

### In scope

- Responsive `AdminLayout.tsx` shared by all `/admin/*` pages.
- Navigation items for Phase 1:
  - Dashboard — `/admin`
  - Orders — `/admin/orders`
  - Products — `/admin/products`
  - Inventory — `/admin/inventory`
  - Customers — `/admin/customers`
- Mobile layout (`< 1024px`):
  - Sticky top bar (56px): MG mark + section title; back button on nested
    screens; 44×44 sign-out icon button on the right.
  - Fixed bottom tab bar with the 5 sections, safe-area aware.
  - Hide the bottom tab bar on nested screens (detail/create/edit) so the
    screen can use a sticky bottom action bar.
- Desktop layout (`≥ 1024px`):
  - Sticky left sidebar (240px) with brand, nav links, owner identity and
    sign-out button.
  - Main content column with `max-w-5xl` and consistent padding.
- Active route highlighting (`NavLink`, `aria-current="page"`), including
  nested routes highlighting their parent section on desktop.
- Shared `PageHeader` component: page title, optional subtitle, optional primary
  action; wraps cleanly on mobile.
- Sign out reuses `useSignOut` (clears token/cache and returns to `/login`).
- Semantic landmarks (`header`, `nav`, `main`), visible focus ring, 44px+
  touch targets.

### Out of scope

- Implementing the actual Dashboard, Orders, Products, Inventory or Customers
  content beyond current placeholder routes.
- Collapsible sidebar, mobile drawer/hamburger menu (not needed for 5 items).
- Notifications, badges, search in the shell.
- Storefront or customer-account layouts.
- Theme switching / dark mode.

## Relevant rules and constraints

- `docs/DESIGN.md` §5–6: mobile-first, 5-tab bottom navigation, desktop sidebar
  at `lg`, D07 colour tokens, Archivo typography, focus ring.
- `docs/CONSTRAINTS.md` §4: 360px first, touch targets 44–48px, no horizontal
  scrolling, simple/quiet UI.
- Layout only renders behind `RequireAuth`; it must not own auth tokens
  directly.
- Session data comes from `useSession()`; sign-out from `useSignOut()`.
- Do not add new dependencies.
- No raw hex colours outside product colour data; use token classes.

## Data changes

None. No database tables, migrations or enum changes.

## API endpoints

No new endpoints. The layout uses the existing `GET /api/me` session query and
`POST /api/logout` through `useSession` / `useSignOut`.

The nav item list should be a small shared config so future route files and nav
rendering stay in sync:

```ts
type AdminNavItem = {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}
```

## Screens and UX

### Structure

```
web/src/
  layouts/AdminLayout.tsx              # responsive shell
  components/ui/PageHeader.tsx         # shared page heading
  features/admin/nav.ts                # nav items + section title helper
```

`AdminLayout` renders `<Outlet />` inside its content area. Page components
render their own `<PageHeader />` and content cards.

A static interactive layout prototype is at `docs/admin-layout-draft.html`
(open in a browser; test at 360 px width and at 1024 px+; click Orders → New
order to see the nested-screen behaviour).

### Mobile (`< 1024px`)

- Top bar: 56px, sticky, `bg-card/95 backdrop-blur`, bottom border `line`.
  - Left: MG mark (32px) + current section title, or back button + title on
    nested screens.
  - Right: sign-out icon button 44×44 with `aria-label="Sign out"`.
- Bottom tab bar: fixed, `bg-card/97`, top border `line`, 5 equal tabs,
  `padding-bottom: env(safe-area-inset-bottom)`.
  - Each tab: min-height 56px, icon 20px + label 11–12px.
  - Active: `accent-soft` background, `accent-strong` icon/label.
  - Inactive: `muted`.
- Main content padding: `px-4 py-4` with enough bottom padding for the tab bar
  when visible.
- Nested screens: hide bottom tab bar (decided); reserve safe-area bottom space
  for a sticky action bar inside the screen.

### Desktop (`≥ 1024px`)

- Sidebar: `w-60` (240px), `sticky top-0 h-dvh`, `bg-card`, right border `line`,
  `overflow-y-auto`, `p-3`.
  - Brand row: MG mark + “MG Packaging”.
  - Nav links: 44px height, icon 20px + label 14px, `rounded-control`.
    Active: `bg-accent-soft text-accent-strong`; inactive: `text-muted` with
    `hover:bg-surface hover:text-ink`.
  - Footer: owner name + email from `useSession()`, quiet sign-out button.
- Main content: `max-w-5xl mx-auto px-8 py-8`.
- No mobile top bar / bottom tab bar at `lg+`.

### `PageHeader`

```tsx
<PageHeader
  title="Dashboard"
  subtitle="Optional supporting line"
  action={<button ...>New order</button>}
/>
```

- `h1`: 28px mobile / 32px desktop, bold, `[font-stretch:84%]`.
- Subtitle: 13px `muted`.
- Action: right-aligned on desktop; wraps below the title on mobile.

### Nested screen detection

A route is nested when its pathname is longer than its nav item's root path
(e.g. `/admin/orders/new`, `/admin/orders/1042`, `/admin/products/5`). The
layout derives this from `useLocation()` and the nav config. Nested screens
still show the parent section active in the desktop sidebar.

## Acceptance criteria

- [x] `/admin` and all top-level admin routes render inside one shared
      `AdminLayout` behind `RequireAuth`.
- [x] At 360×640, top bar is 56px, bottom tab bar has 5 tabs, each tab and the
      sign-out button is at least 44px tall, and the page has no horizontal
      scroll.
- [x] Active tab/sidebar item matches the current section; nested routes
      highlight their parent section.
- [x] Nested routes hide the mobile bottom tab bar and still show the top bar
      with a back button.
- [x] At `1024px+`, sidebar is 240px fixed, no mobile bars are visible, and
      content is constrained to `max-w-5xl`.
- [x] Sign out works from both mobile and desktop, clearing the session and
      navigating to `/login`.
- [x] Owner name/email renders in the desktop sidebar; missing session data does
      not crash the layout.
- [x] All nav/buttons meet 44px touch target and visible focus ring.
- [x] Lint and build pass; existing login/admin tests remain green.

## Test checklist

- [x] `npm run lint` and `npm run build` pass.
- [x] Manual check at 360×640: top bar, bottom tabs, active states, sign out,
      no horizontal scroll.
- [x] Manual check at 1024px+: sidebar, active states, owner block, content
      width, sign out.
- [x] Signed-out visit to `/admin/*` still redirects to `/login?redirect=...`.
- [x] Nested placeholder route (e.g. `/admin/orders/new`) shows back button and
      hides bottom tabs.
- [x] Keyboard navigation: tab order through nav, visible focus ring, Enter
      activates links.

## Open questions / decisions

- Decided: bottom tab bar is shown on top-level sections only; nested screens
  use a back button + sticky action bar.
- Decided: desktop sidebar is fixed at 240px with no collapse toggle in
  Phase 1.
- Decided: shared nav config lives in `features/admin/nav.ts`; icons come from
  `lucide-react` at stroke width 1.75.
