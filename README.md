# PizzaHub Client

The **Next.js frontend** for the PizzaHub ordering platform: a public menu,
customer ordering, a vendor workspace with Stripe Premium, and an admin console.

It signs users in with **Better Auth**, then talks to the Express API in
[`pizzahub-server`](https://github.com/<your-username>/pizzahub-server) over a
bearer JWT. The browser never writes to MongoDB directly.

---

## Features

- **Public menu** — search, category chips, location filter, five sort orders
  and pagination, all kept in the URL so a link or reload reproduces the list.
- **Item pages** — full description, rating, review list, an order form for
  signed-in customers and a 1–5 star review form.
- **Customer workspace** — order history with a status timeline, details dialog
  and cancellation of pending orders.
- **Vendor workspace** — dashboard stats, menu CRUD (create / edit / publish /
  delete), an order inbox with accept-or-reject behind a confirmation dialog,
  and the subscription page with payment history.
- **Admin workspace** — user management, menu approval queue and a read-only
  Stripe transaction log.
- **Stripe Premium** — Checkout is started server-side with the caller's own
  vendor id; the plan is only granted by the API's signed webhook. The success
  page reports what the server says and refreshes itself until the webhook lands.
- **Profile editing** — name, phone, address, restaurant name and photo. Role,
  block state, plan and password are not in the form and are ignored by the API.
- **Auth** — email/password plus Google sign-in, `?next=` deep links that only
  accept same-site paths, and blocked-account handling.
- **Theme** — light/dark toggle in the navbar (or press <kbd>D</kbd>), with a
  root 404 page, an error boundary and loading skeletons throughout.

---

## Tech stack

| Concern | Package |
| --- | --- |
| Framework | `next` 16 (App Router, RSC + Server Actions) |
| UI | `react` 19, shadcn/ui on Base UI (`@base-ui/react`), Tailwind CSS v4 |
| Auth | `better-auth` + `@better-auth/mongo-adapter` |
| API JWT | `jsonwebtoken` (signed with the API's `JWT_SECRET`) |
| Animation | `framer-motion` |
| Toasts | `sonner` |
| Styling helpers | `cn`, `class-variance-authority`, `next-themes` |

---

## Architecture

```
browser
  │  Better Auth cookie (session)
  ▼
Next.js (this repo)
  │  1. auth.api.getSession()          → who is calling
  │  2. jwt.sign({ sub, role }, JWT_SECRET)
  │  3. fetch(API_URL + path, Bearer)  → lib/api-client.ts
  ▼
Express API (pizzahub-server)
  │  verify JWT → re-read the user from MongoDB → role / block / plan
  ▼
MongoDB + Stripe + ImgBB
```

Three rules keep that split honest:

1. **`lib/api-client.ts` is server-only.** Client components import *types*
   from the query modules, never the fetch helpers — otherwise `mongodb` leaks
   into the browser bundle. The one deliberate escape hatch is
   `GET /api/session-token`, which returns a short-lived JWT for a client that
   genuinely has to call the API itself. The same route's `POST` starts a
   Stripe Checkout session, but only ever *creates* it: the plan is upgraded
   by the API server's signed webhook, never by the redirect back.
2. **Roles are never trusted from the browser.** Server actions call
   `guardRole()` / `guardDashboardUser()` for a friendly error, and the API
   re-reads the user row regardless, so the guard is UX and the API is truth.
3. **Server-only money formatting lives in `lib/money.ts`, not
   `lib/payment-queries.ts`**, so a client button can format a price without
   dragging the API client along.

Query modules (`lib/menu-queries.ts`, `lib/order-queries.ts`,
`lib/users-queries.ts`, `lib/payment-queries.ts`) keep the same exported
signatures the pages already used, so pages read like data access even though
they now go over HTTP.

---

## Getting started

```bash
# 1. install dependencies
npm install

# 2. create your environment file (never commit it)
cp .env.example .env
#    ...fill in the values described below

# 3. start the API first — see pizzahub-server/README.md
#    (it must be listening on the URL in API_URL)

# 4. run the client
npm run dev          # http://localhost:3000
```

Seed some menu data if the public menu is empty:

```bash
npm run seed:menu         # 14 approved items
npm run seed:dashboard    # demo users + orders for each role
```

### Environment variables

`.env*` is gitignored (only `.env.example` is committed) and the real file
holds secrets — never print or commit it.

| Variable | Where it is read | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | server (Better Auth) | MongoDB connection string for the `user` collection |
| `BETTER_AUTH_SECRET` | server | Better Auth signing secret |
| `BETTER_AUTH_URL` | server | Base URL used to build OAuth callback URLs |
| `API_URL` | server | Base URL of the Express API, e.g. `http://localhost:5000` |
| `MENU_API_URL` | server | Legacy alias, used only if `API_URL` is unset |
| `JWT_SECRET` | server | **Must be identical** to the API server's `JWT_SECRET` |
| `JWT_EXPIRES_IN` | server | Optional token lifetime, defaults to `7d` |
| `GOOGLE_CLIENT_ID` | server | Google OAuth client id (optional) |
| `GOOGLE_CLIENT_SECRET` | server | Google OAuth client secret (optional) |
| `STRIPE_SECRET_KEY` | server (route handlers) | Stripe secret key used by `POST /api/session-token`; **same value** as the API's |

`IMGBB_API_KEY`, `CORS_ORIGIN` and the rest of the API's own keys belong in
`pizzahub-server/.env` — never here. `STRIPE_SECRET_KEY` is the one exception:
the checkout route handler reads it from this file too, so both `.env` files
must carry the same value.

---

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | `eslint` |
| `npx prettier --write <files>` | Format only the files you changed |
| `npm run seed:menu` | Upsert the demo menu |
| `npm run seed:dashboard` | Upsert demo users, orders and reviews |

> Run `npx prettier --write <changed files>` rather than `npm run format` — the
> latter rewrites the whole repository and produces a large unrelated diff.

There is no test runner; `npm run typecheck && npm run lint` is the check, plus
`npm run smoke` in `pizzahub-server` for the API.

---

## Routes

### Public

| Route | Description |
| --- | --- |
| `/` | Marketing homepage (featured items, how it works, categories) |
| `/menu` | Menu with search, category, location, sort and pagination |
| `/menu/[id]` | Item detail, order form and reviews |
| `/about` `/contact` `/faq` `/help` `/terms` `/privacy-policy` | Static pages |
| `/signin` `/signup` | Email/password and Google sign-in, `?next=` supported |
| `/blocked` | Shown when an account has been blocked |

### Shared

| Route | Description |
| --- | --- |
| `/dashboard` | Role-agnostic entry point; redirects to the right workspace |
| `/profile` | Editable profile plus read-only account details |
| `/payment/success` `/payment/cancel` | Stripe return URLs |

### Customer (`role: "customer"`)

| Route | Description |
| --- | --- |
| `/customer/dashboard` | Order summary and recent activity |
| `/customer/orders` | Order list, status timeline, details, cancellation |

### Vendor (`role: "vendor"`)

| Route | Description |
| --- | --- |
| `/vendor/dashboard` | Stats, plan usage, new-order banner |
| `/vendor/menu` | Own items with Edit / Delete controls |
| `/vendor/menu/new` | Add an item (subject to the plan limit) |
| `/vendor/menu/[id]/edit` | Edit or delete one item |
| `/vendor/orders` | Incoming orders with accept / reject |
| `/vendor/subscription` | Plan comparison, Stripe checkout, payment history |

### Admin (`role: "admin"`)

| Route | Description |
| --- | --- |
| `/admin/dashboard` | Platform stats |
| `/admin/users` | Search users, block / unblock |
| `/admin/menu` | Approve, reject, unpublish or delete items |
| `/admin/transactions` | Read-only Stripe payment log |

### Internal API routes

| Route | Description |
| --- | --- |
| `/api/auth/[...all]` | Better Auth handler; `/update-user` rejects protected fields |
| `/api/session-token` | `GET` short-lived JWT for a client that must call the API itself; `POST` starts a Stripe Checkout session for Premium |

---

## Project structure

```
app/
├── (auth)/               # signin, signup
├── (dashboard)/          # role workspaces + profile (shared layout/sidebar)
├── api/                  # auth catch-all + session-token
├── menu/                 # public menu list and [id] detail
├── payment/              # Stripe success / cancel
├── about|contact|faq|help|terms|privacy-policy/
├── error.tsx             # root error boundary (retry, never a blank page)
├── not-found.tsx         # root 404
└── loading.tsx           # root skeleton
components/
├── dashboard/            # role-specific cards, forms, dialogs, sidebar
├── menu/                 # grid, cards, filters, order + review panels
├── payment/              # auto-refresh used by the success page
├── shared/               # navbar, footer, theme toggle, info page shell
└── ui/                   # shadcn primitives
lib/
├── api-client.ts         # server-only path to the Express API
├── auth-guard.ts         # session + role guards for pages and actions
├── auth-client.ts        # browser Better Auth client
├── *-queries.ts          # API-backed reads with page-friendly signatures
├── menu.ts | orders.ts   # client-safe types, labels and formatters
├── money.ts              # client-safe Stripe money formatting
├── next-path.ts          # safe ?next= validation
├── roles.ts              # role labels and dashboard URLs
└── stripe.ts             # server-only Stripe client for the checkout route
```

---

## Related repositories

> **TODO:** push both repositories to GitHub and paste the real URLs here and
> in `pizzahub-server/README.md`.
>
> - Client: `https://github.com/<your-username>/pizzahub-client`
> - Server: `https://github.com/<your-username>/pizzahub-server`
> - Live site: `https://<your-deployment>/`
