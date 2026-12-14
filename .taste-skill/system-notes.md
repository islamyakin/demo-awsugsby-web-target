# system-notes.md — shared system for the page agents (KarcisUrang)

The shared layout (`app/layout.js`) and home page (`app/page.js`) are built. The design kit lives
at `/public/assets` and is loaded from the layout; the dealt palette is wired into Kumo + shadcn in
`app/globals.css`. Build your page with the SAME system. `next build` passes; verify yours the same way.

## The deal (already done — do not re-deal, do not edit the kit)
- kind **software**, type **epilogue**, radius **round**.
- **palette: client brand (sunset coral) via `start.mjs brand`, replacing blue-black-cornflower at the
  client's request.** The printed `:root` block is in `app/globals.css` (verbatim) and repeated in
  `app/layout.js` (`KIT_ROOT`, inline after the kit CSS so it beats system.css's own `:root`).
- nav=`nav-centre` · footer=`footer-statement` · close=`close-word` · rhythm=`space` · buttons=`arrow` · mark=`ring`.
- moment **liquid-type** (home, h2 of `#kategori`), effect **gradient-mesh** (home hero art frame; the
  dealer lists it for light palettes, so it stays and renders cream/peach/coral). Your pages need neither.

## Palette usage (sunset coral) — light page, no navy/dark sections
| Need | Use |
|---|---|
| Page ground (cream `#fff8f1`) | nothing: `body`/`main` already sit on `--bg` (`--p-bg`); shadcn `bg-background`, Kumo `canvas` map to it |
| White cards/panels (`#ffffff`) | `var(--surface)` / `var(--p-surface)`; shadcn `<Card>` (`--card`), Kumo `elevated/base` |
| Text / labels | `var(--ink)` / `var(--muted)` (`#2b1d16` / `#7a6458`) |
| Coral action (`#ff5a36`, label `#111`) | the kit `.btn.btn--primary` (ONE per view); in page CSS `var(--action)` + `var(--action-ink)`. shadcn `--primary`, Kumo `--color-kumo-brand` are coral too. Never white text on coral (3:1) |
| Coral as text (links, prices) | `var(--brand-link)` (`#b93a1c`, 5.5:1 on cream). Raw coral fails as text |
| Category badge (pink `#ff3d7f`) | `<Badge variant="info" className="cat-badge">` — global in globals.css, `var(--brand-tag)`. Pink is ONLY for this: never buttons, grounds, gradients |
| Lit ground (peach `#ffe6d8`) | `--ground-bg/-surface/-ink/-muted/-accent`; used by the footer (`footer--statement`) and the hero art frame. Overridden with `:root:root` in globals.css (system.js otherwise picks sky) |
| The ONE dark band (optional) | `.ground-inverse` on one section (`#2b1d16` brown, coral action). Home uses none; at most one per page, never navy |

Token collision (fixed in globals.css, keep in mind): the kit owns `--muted` (a TEXT colour) and
`--accent` (coral). shadcn's `bg-muted` / `bg-accent` are therefore mapped to `--shadcn-muted` /
`--shadcn-accent` (`#fdeee3`) in `@theme inline`. Don't write `var(--muted)` expecting a background.

## Nav and footer (layout.js, async server component)
- `const me = await currentUser().catch(() => null)` from `@/lib/rbac`; links: Event (always),
  Tiket Saya (logged in), Penyelenggara (`can(role,'event:create')`), Admin (`can(role,'user:manage')`),
  Akun (logged in). Logged out: "Login" link. Logged in: "username · role label" (`ROLES[role]`) and a
  "Keluar" `<button form="logout-form">` submitting a hidden native `<form method="POST" action="/api/logout">`.
- The hide-by-role is labelled **A01:2025 — R5** in layout.js (UI-only enforcement). Pages must still
  enforce server-side with `can()`.
- No primary button in the nav (the page's main action is the one primary per view).
- The close (`close-word`: "Jadwal event sampai Januari 2028" + "Cari tiket") is row 1 of the shared
  `footer.closing` on every page, so **no page adds its own close section**.

## Section wrappers (every page section uses this shape)
```jsx
<section className="section" aria-labelledby="x-h">
  <div className="wrap">
    <div className="section-head">
      <h2 id="x-h">Heading names a thing</h2>
      <p>One sub-line.</p>
    </div>
    {/* content, usually a .grid */}
  </div>
</section>
```
- `.wrap` = the page's edges (max 1280, 80px gutters). Everything sits in one `.wrap`.
- `.grid` = 12 columns, 24px gutter. Children take `span-3 / span-4 / span-5 / span-6` and
  `start-7` for the right half. Card rows: `span-4`×3 or `span-6`×2; all one height.
- One section = one screen (tall content = two). h2 first. For a big statement section add
  `className="section statement"`.
- Each section sets its screens: `style={{ '--h': 1 }}` or `className="section g2"` (two screens, two
  `.group`s, the second without an h2). Content must fit 708px a screen at 1440x900 or it overlaps the
  next section (the old home bug). Nothing absolutely positioned outside its own frame.
- The close lives in the shared footer (see Nav and footer); don't add one.

## Buttons (dealt look = arrow; markup never changes)
```jsx
<a className="btn btn--primary" href="…">Label
  <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
    <path className="m-arrow__stem" d="M1 6h8"/><path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5"/></svg>
</a>
```
Secondary: `className="btn btn--secondary"` (no arrow). Exactly ONE filled `btn--primary` per view =
the main action. Text links: `className="link"`. Motion (hover/press) is automatic via the kit.

## Kumo vs shadcn (BOTH must stay imported and rendered somewhere on your page)
- **Kumo** (`@cloudflare/kumo`): `Button`, `Badge` (`variant="info"`), `Input`, `Text`
  (`variant="secondary"`), `Empty`. Icons from `@phosphor-icons/react/ssr`.
- **shadcn** (`@/components/ui/*`): `Card`+`CardHeader/Title/Description/Footer`, `Alert`+`AlertTitle/Description`,
  `Separator`. Only `card`, `alert`, `separator` exist — run `npx shadcn add <name>` if you need more.
- Both inherit the light coral palette through globals.css (`color-scheme: light`, no `.dark`); render them
  as-is. Kumo `<Button variant="primary">` forces white text: prefer the kit `.btn--primary` for actions.
- For a data table (Tiket Saya, admin): plain `<table>` styled with page-scoped CSS + tokens is fine;
  the kit has `.rows` (`li` with `.rows__name`/`.rows__value`) for label→value lists (order detail).

## Forms (native HTML, must work without JS — this is required by the brief)
Use real `<form method="POST" action="/api/…">` with `<label htmlFor>` + input. Style fields with
page CSS using tokens (see `app/page.js` `.hero-search__select` for a native select). Keep every
security label comment from `api-notes.md` at the exact spot. See `api-notes.md` for every route,
field name, redirect, and the 2025 weakness label each page must carry.

## Images
Plain `<img src="/photos/…" alt="…">` (NOT next/image). Category photos: `/photos/<kategori>-1..4.jpg`;
event 1 has `/photos/event-1.jpg`. `app/page.js` exports the pattern inline (`photoFor`). No caption
under any image — credits are the one footer line (already in layout).

## Motion attributes
The hero/first section of a page may take `data-enter` for the load entrance (the home hero has it).
Everything else is automatic. Don't add scroll-reveal, fade-in, or tilt — the kit forbids them.

## Minimal page example
```jsx
export default async function Page() {
  return (
    <main id="top">
      <section className="section" aria-labelledby="h">
        <div className="wrap">
          <div className="section-head"><h1 id="h">Judul halaman</h1><p>Sub-line.</p></div>
          <div className="grid">
            <article className="span-6">…</article>
            <article className="span-6 start-7">…</article>
          </div>
          <a className="btn btn--primary" href="/#event">Cari tiket</a>
        </div>
      </section>
    </main>
  );
}
```

## Verify your page
`npm run build`, then `node_modules/.bin/next start -p <free port>` and curl your route (DB must be up:
`npm run db:seed` / compose on 55432). Do NOT run `next dev` (PID 3676 may be running) and do NOT run
the gate — the orchestrator does. UI language: Indonesian. Copy for every page is in `.taste-skill/copy.md`.
