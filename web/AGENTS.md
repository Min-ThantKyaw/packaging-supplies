# Web app instructions

React 19 + TypeScript + Vite 8 + Tailwind 4 SPA. Read the root `AGENTS.md` and
`docs/RULES.md` / `docs/CONSTRAINTS.md` first; they apply here too.

The web app is a fresh minimal skeleton. Phase 1 is the owner's back office;
the public storefront arrives in Phase 3.

## Layout (to build)

- `src/routes/` — router definition and guards.
- `src/layouts/` — admin shell (and later storefront shell).
- `src/features/` — one folder per feature (`auth/`, `products/`, `orders/`,
  `inventory/`, `customers/`, `dashboard/`).
- `src/api/` — `client.ts` plus one module per resource. All HTTP lives here.
- `src/components/ui/` — shared primitives.
- `src/lib/` — money formatting, query client, shared schemas.
- `src/hooks/` — reusable hooks.

## Conventions

- Mobile-first: design and check at 360 px width first. Touch targets 44–48 px;
  inputs at least 16 px on mobile so iOS does not zoom.
- Keep screens minimal. No promotional panels or long copy on auth screens.
- Router: protect `/admin/*` behind an admin guard; send signed-out users to
  `/login`. Preserve a safe same-origin `redirect` parameter only.
- All server state goes through TanStack Query. No `useEffect` + `fetch` in
  components. Query keys live next to their resource module.
- Every request goes through `src/api/client.ts`: attach the bearer token, clear
  it on `401`, and normalise API errors. Components never call `fetch` directly
  and never read the token from storage themselves.
- Forms use react-hook-form + zod. Map Laravel 422 field errors onto form fields.
- Money comes from the API as integer minor units (1 unit = 1 kyat). Format it
  in `src/lib/money.ts`; never compute totals or parseFloat prices in components.
- Styling uses Tailwind and shared tokens; no raw hex except product colour data.
  Brand mark is the MG monogram; Archivo is the brand typeface.
- Only `VITE_API_URL` goes in Vite env. No secrets in `import.meta.env`.
- Client-side checks are UX only; the server enforces authorization.

## Commands

```sh
npm run dev      # Vite dev server on :5173
npm run build    # tsc -b && vite build
npm run lint     # ESLint
```

## Verification

- `npm run lint` and `npm run build` must pass before a change is considered
  done.
- Route changes: check signed-out visit and admin visit to `/admin/*`.
- Manual mobile check at 360 px width for new screens.
