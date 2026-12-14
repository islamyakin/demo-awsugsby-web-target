# API notes for the page agents (backend is Postgres 17 via `pg`)

DB access: `import { pool, toId, lastRows } from '@/lib/db'`. Always `await pool.query(text, params)` with `$1..$n`
placeholders (no `db.prepare`, no `node:sqlite`). `toId(v)` returns a positive int or `null`; use it before querying
by an id taken from the URL so `/x/abc` gives the not-found state, not a 500. DATE columns come back as `'YYYY-MM-DD'`
strings, COUNT(*) as a Number. `audit_log.at` is TIMESTAMPTZ and comes back as a JS `Date` (select `at::text` or call
`.toISOString()` before passing it to a client component).

Brand: the UI still says "KarcisKita" in app/layout.js, app/login/page.js, app/admin/page.js, app/page.js: rename to
"KarcisUrang" while restyling. app/layout.js footer still says "Aplikasi demo untuk latihan pengujian keamanan": must go
(footer: operated by "PT Karcis Urang Digital (KUD)").

## Schemas

```
users        (id SERIAL PK, username, password, email, role, api_key, full_name) -- 5 rows: admin, budi, siti, rina, dodi
events       (id INTEGER PK, title, category, city, venue, date DATE, price INTEGER, description, organizer_id INTEGER)
             -- 20,000 rows; organizer_id: event 1 -> 4 (rina); 2..20000 -> 4 if id even else 5 (dodi). Index (organizer_id, date).
ticket_tiers (id SERIAL PK, event_id, name, price, quota)                       -- 47,505 rows
orders       (id SERIAL PK, user_id, event_id, tier TEXT, qty, unit_price, promo TEXT, discount INTEGER (percent 0-100),
              total, status TEXT ('PENDING' | 'PAID' | 'CANCELLED' | anything the webhook sets), created_at TEXT ISO)
              -- seeded ids 1-6 spread over users 1-3; new orders get 7+
promos       (code TEXT PK, percent INTEGER)                                    -- URANGHEMAT 10, AKHIRTAHUN 25
audit_log    (id SERIAL PK, at TIMESTAMPTZ DEFAULT now(), event TEXT, detail TEXT)
```

`orders.tier` is the tier NAME (text), not a tier id. Join to events for the title:
`SELECT o.*, e.title, e.date, e.city, e.venue FROM orders o LEFT JOIN events e ON e.id = o.event_id WHERE o.id = $1`.

## Routes

| Route | Method | Fields | Result |
|---|---|---|---|
| `/api/login` | POST form | `username`, `password` | success: sets cookies `user_id`, `role` (no HttpOnly/Secure/SameSite), 303 by role: admin -> `/admin`, organizer -> `/organizer`, user -> `/orders`; failure: 303 `/login?error=<msg>` (SQL errors also land in `?error=`) |
| `/api/orders` | POST form | `event_id`, `tier` (tier name), `price` (unit price, hidden input), `qty`, `promo` (optional) | no `user_id` cookie: 303 `/login?error=Silakan masuk dulu`; else inserts order status `PENDING`, 303 `/orders/<id>` |
| `/api/payments/callback` | POST form or JSON | `order_id`, `status` (default `PAID`, uppercased), `signature` (ignored) | form: 303 `/orders/<id>`; JSON: `{ ok: true, order_id, status }` |
| `/api/users/[id]` | GET | - | full user row as JSON (unchanged) |
| `/api/fetch?url=` | GET | `url` | fetched body as text/plain (unchanged) |
| `/api/ping?host=` | GET | `host` | ping output (unchanged) |
| `/api/debug` | GET | - | process.env dump, now includes DATABASE_URL (unchanged) |

## What each page needs (all forms native HTML, must work without JS)

- **`/events/[id]`** (data lines already converted; tiers now include `id`): per tier, one
  `<form method="POST" action="/api/orders">` with hidden `event_id` = event.id, hidden `tier` = t.name,
  hidden `price` = t.price, a visible `qty` number input (default 1; do not add min/max that the server would rely on,
  the server accepts anything), a visible optional `promo` text input, submit "Beli Tiket". Label it in a code comment:
  `// A06:2025 Insecure Design — unit price travels in a hidden input and the server trusts it (qty unchecked, quota never decremented)`.
- **`/orders`** (login target for role user; see RBAC section: require currentUser()): read `user_id` cookie, list that user's orders
  (`SELECT o.*, e.title FROM orders o LEFT JOIN events e ON e.id = o.event_id WHERE o.user_id = $1 ORDER BY o.id DESC`).
  No cookie: link to /login. Comment: `// A07:2025 Authentication Failures — identity from the unsigned user_id cookie`.
- **`/orders/[id]`** (new page, checkout lands here): show ANY order by id with no ownership check
  (`// A01:2025 Broken Access Control — IDOR: any order is shown, no check that it belongs to the user_id cookie`).
  Show event, tier, qty, unit price, promo + discount %, total, status. When status is `PENDING`, render a native
  `<form method="POST" action="/api/payments/callback">` with hidden `order_id`, hidden `status`=`PAID`,
  hidden `signature` (any opaque string, e.g. `sig_` + order id), submit "Bayar Sekarang" (simulates the gateway redirect).
  `toId()` the param; unknown id -> not-found state.
- **`/admin`** (keep role-cookie check and `users.map((u) => ({ ...u }))`): add an audit log card
  (`SELECT id, at::text AS at, event, detail FROM audit_log ORDER BY id DESC LIMIT 50`) labelled
  `// A09:2025 Security Logging and Alerting Failures — log shows plaintext passwords; failed logins never appear`,
  and a recent orders card (`SELECT o.*, e.title FROM orders o LEFT JOIN events e ON e.id = o.event_id ORDER BY o.id DESC LIMIT 20`).
- **`/organizer`**: keep the GET forms `action="/api/fetch"` (`name="url"`) and `action="/api/ping"` (`name="host"`).
  Add `<script src="/vendor/jquery-1.12.4.min.js">` (file is in public/vendor, byte-identical to the npm jquery@1.12.4
  dist) and a tiny inline jQuery nicety (e.g. `$('input[name=host]').on('focus', function(){ this.select(); })`),
  labelled `{/* A03:2025 Software Supply Chain Failures — vendored, outdated jQuery 1.12.4 with known CVEs */}`.
  In the App Router use plain `<script>` tags or `next/script` with `strategy="beforeInteractive"`/afterInteractive
  so the inline code runs after jQuery loads.
- **`/` (home)**: data lines are converted; keep the search SQL/tail/COUNT/error/dangerouslySetInnerHTML as they are.
  Note: Postgres `LIKE` is case-sensitive (sqlite's was not), so "konser" will not match "Konser".

## Injection notes (for the talk)

Search selects 7 columns `id int, title text, category text, city text, venue text, date date, price int`; Postgres
needs type-compatible UNION columns, so:
`' UNION SELECT id, username, password, email, api_key, NULL, NULL FROM users--`
Stacked queries work when no category is selected (simple protocol): `'; SELECT version() AS title--` (the page shows
the last statement's rows). Login bypass: username `' OR 1=1--`.

## RBAC (lib/rbac.js, server-only)

```js
import { ROLES, PERMISSIONS, can, currentUser } from '@/lib/rbac';
ROLES = { admin: 'Admin', organizer: 'Penyelenggara', user: 'Pembeli' }
PERMISSIONS.user      = ['event:browse','order:create','order:read:own','account:update']
PERMISSIONS.organizer = [...user, 'event:create','event:update:own','event:sales:own','tools:use']
PERMISSIONS.admin     = ['*']
can(role, perm)        // boolean; '*' grants all; unknown/missing role -> only 'event:browse'
await currentUser()    // { id, role, username, full_name } | null
```

`currentUser()` reads cookies via `next/headers` (works in server components and route handlers, makes the page
dynamic). `id` comes from the unsigned `user_id` cookie, `role` from the unsigned `role` cookie (R1, deliberate:
NOT from `users.role`), `username`/`full_name` from the DB. Unknown `user_id` -> `null`. Labels: `ROLES[me.role]`
(may be undefined for a forged role: fall back to the raw value).

### Accounts

| id | username | password | email | role | full_name |
|---|---|---|---|---|---|
| 1 | admin | admin123 | admin@karcisurang.example | admin | Admin KarcisUrang |
| 2 | budi | password | budi@karcisurang.example | user | Budi Santoso |
| 3 | siti | siti2026 | siti@karcisurang.example | user | Siti Rahmawati |
| 4 | rina | rina2026 | rina@karcisurang.example | organizer | Rina Kartika |
| 5 | dodi | konser123 | dodi@karcisurang.example | organizer | Dodi Firmansyah |

api_key: rows 1-3 `AKIA-KUD-ADMIN|BUDI|SITI-...`, rina `AKIA-KUD-RINA-4c71e2`, dodi `AKIA-KUD-DODI-0e93b7`.
rina owns 10,001 events (1 + evens), dodi 9,999 (odd ids >= 3).

### RBAC routes

All accept a native form post (-> 303) or JSON (`Content-Type: application/json` -> JSON reply). "anon" = no valid
`user_id` cookie.

| Route | Fields | Enforcement | Result |
|---|---|---|---|
| `POST /api/logout` | - | none | clears `user_id` + `role` (Max-Age=0), 303 `/` |
| `POST /api/account` | form shows `full_name`, `email` | anon -> 303 `/login?error=Silakan masuk dulu`; needs `account:update` | 303 `/account?ok=1` (JSON `{ ok, updated: [cols] }`). **R2 deliberate gap**: every submitted field naming a users column is written (`role`, `api_key`, `password`, `username`...), only `id` excluded |
| `POST /api/organizer/events` | `title` (required), `category`, `city`, `venue`, `date` (`YYYY-MM-DD`, required), `price` (int >= 0), `description` | anon -> 303 `/login?error=...`; no `event:create` -> 403 "Akses ditolak" | creates event id MAX+1 with `organizer_id` = current user, tiers `Reguler` (price, quota 500) + `VIP` (price x2.5 rounded to 5000, quota 50); 303 `/organizer?ok=created`; bad input 303 `/organizer?error=<msg>` |
| `POST /api/organizer/events/[id]` | same fields (all are written; send current values for the ones not edited) | anon -> 303 login; needs `event:update:own` else 403 | 303 `/organizer?ok=updated`; unknown id / bad input 303 `/organizer?error=<msg>`. **R3 deliberate gap**: never checks `organizer_id` = current user (any organizer edits any event). Tiers are not touched |
| `GET /api/admin/users` | - | **R4 deliberate gap**: none at all | JSON array of every full users row (passwords, api_key) |
| `POST /api/admin/users/[id]/role` | `role` (`admin`/`organizer`/`user`) | needs `user:manage` else 403 (R1 applies: forged `role=admin` cookie passes) | 303 `/admin?ok=role`; bad role/unknown id 303 `/admin?error=<msg>` |

### What each page agent must render

- **layout (nav)**: `const me = await currentUser()`. Event (`/`) always; Tiket Saya (`/orders`) when `me`;
  Penyelenggara (`/organizer`) when `can(me?.role, 'event:create')`; Admin (`/admin`) when `can(me?.role, 'user:manage')`;
  Akun (`/account`) when `me`; logged out: Login (`/login`); logged in: `<form method="POST" action="/api/logout">`
  with a "Keluar" button plus `ROLES[me.role] ?? me.role` (and `me.full_name ?? me.username`). Label the hiding:
  `{/* A01:2025 Broken Access Control — R5 UI-only enforcement: links are hidden by role, but /api/admin/users (R4) is open */}`.
- **`/organizer`**: `me = await currentUser()`; if `!can(me?.role, 'event:create')` render a 403 view
  ("Akses ditolak" + link to `/login`), else: show `?ok=` / `?error=` messages; a create form
  `<form method="POST" action="/api/organizer/events">` with `title`, `category` (select: Konser, Festival, Seminar,
  Workshop, Olahraga), `city`, `venue`, `date` (`type="date"`), `price` (number), `description` (textarea);
  "Event saya" list: `SELECT id, title, category, city, venue, date, price, description FROM events WHERE organizer_id = $1 ORDER BY date DESC, id DESC LIMIT 50`
  (rina has ~10k, so LIMIT/paginate); each row gets an edit form `action={`/api/organizer/events/${e.id}`}` prefilled
  with all 7 fields (`defaultValue`). Sales (`event:sales:own`), e.g.
  `SELECT e.id, e.title, COUNT(o.id) AS orders, COALESCE(SUM(o.total) FILTER (WHERE o.status = 'PAID'), 0) AS revenue FROM events e JOIN orders o ON o.event_id = e.id WHERE e.organizer_id = $1 GROUP BY e.id ORDER BY e.id`.
  Keep the existing `/api/fetch` and `/api/ping` GET forms and jQuery (`tools:use`) inside the authorised view.
- **`/account`** (new): `me = await currentUser()`; anon -> link to `/login`. Load
  `SELECT id, username, email, full_name, role FROM users WHERE id = $1`; show `?ok=1` success / `?error=`.
  Form `<form method="POST" action="/api/account">` with ONLY `full_name` and `email` (role read-only text, not an input).
  Comment: `// A01:2025 Broken Access Control — R2: the form shows two fields, but /api/account writes any users column posted (role=admin)`.
- **`/orders`**: require `me` (anon -> link to `/login`); list by `me.id` (query unchanged).
- **`/admin`**: keep the role-cookie-only check and `users.map((u) => ({ ...u }))`; the users table may show
  `full_name` and `ROLES[u.role]`; per user a `<form method="POST" action={`/api/admin/users/${u.id}/role`}>` with a
  `<select name="role">` (admin/organizer/user, labels from ROLES) + "Simpan"; show `?ok=role` / `?error=`.
