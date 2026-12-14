import './globals.css';
import { Text } from '@cloudflare/kumo';
import { currentUser, can, ROLES } from '@/lib/rbac';
import { lookup } from '@/lib/utils';
import KitScripts from '@/components/kit-scripts';

// tasteskill: shared system. Kit copied to /public/assets, loaded here as plain files.
// Dealt (software, type epilogue, radius round):
// palette: client brand (sunset coral) via start.mjs brand, replacing blue-black-cornflower at the client's request
// nav=nav-centre · footer=footer-statement (lit ground tuned to brand peach) · close=close-word (row 1 of footer.closing)
// rhythm=space · buttons=arrow · mark=ring · hero=collage · moment=liquid-type · effect=gradient-mesh (hero art frame).

const KIT_ROOT = `:root {
  --p-bg: #fff8f1; --p-surface: #ffffff; --p-ink: #2b1d16; --p-muted: #7a6458;
  --p-accent: #ff5a36; --p-accent-ink: #111111; --p-action: #ff5a36; --p-action-ink: #111111;
  --p-inv-bg: #2b1d16; --p-inv-surface: #382a22; --p-inv-ink: #fff8f1; --p-inv-muted: #a89d95;
  --p-inv-accent: #ff5a36; --p-inv-accent-ink: #111111; --p-inv-action: #ff5a36; --p-inv-action-ink: #111111;
  --font-display: "Epilogue", system-ui, sans-serif; --font-text: "Epilogue", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;
  --display-weight: 400; --display-tracking: -0.035em; --display-tracking-xl: -0.045em; --ly-scale: 0.97;
}`;

const BOOT = `document.documentElement.classList.add('m-enter');setTimeout(function(){document.documentElement.classList.add('m-enter-done')},700);document.documentElement.classList.add('mo-js');setTimeout(function(){document.documentElement.classList.add('mo-safe')},2500);`;

export const metadata = {
  title: 'KarcisUrang: tiket konser, festival, dan workshop di 10 kota',
  description:
    'Cari dan pesan tiket dari 20.000 event di 10 kota: konser, festival, seminar, workshop, dan olahraga. Bayar dan cek pesanan di Tiket Saya.',
  icons: { icon: '/favicon.svg' },
  openGraph: {
    title: 'KarcisUrang: tiket konser, festival, dan workshop di 10 kota',
    description: 'Cari dan pesan tiket dari 20.000 event di 10 kota di Indonesia.',
    type: 'website',
  },
  other: { 'page-type': 'software', 'site-kind': 'software' },
};

export const viewport = {
  themeColor: '#fff8f1',
  viewportFit: 'cover',
};

export default async function RootLayout({ children }) {
  // A DB hiccup must not take every page down: no user is shown then.
  const me = await currentUser().catch(() => null);
  const role = me?.role;
  // A01:2025 Broken Access Control — R5: UI-only enforcement. Penyelenggara/Admin links are hidden by
  // role here, but hiding a link is not a check: GET /api/admin/users (R4) answers anyone.
  // Logged out, the centred bar would hold a single word, so it points at the landing's sections instead.
  const nav = (me
    ? [
        { href: '/', label: 'Event' },
        { href: '/orders', label: 'Tiket Saya' },
        can(role, 'event:create') && { href: '/organizer', label: 'Penyelenggara' },
        can(role, 'user:manage') && { href: '/admin', label: 'Admin' },
        { href: '/account', label: 'Akun' },
      ]
    : [
        { href: '/#event', label: 'Event' },
        { href: '/#kategori', label: 'Kategori' },
        { href: '/#kota', label: 'Kota' },
        { href: '/#cara-beli', label: 'Cara beli' },
      ]
  ).filter(Boolean);

  return (
    <html lang="id" data-type="software" data-radius="round" data-buttons="arrow" data-motion="" suppressHydrationWarning>
      <body>
        <style dangerouslySetInnerHTML={{ __html: KIT_ROOT }} />
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />

        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" precedence="kit-1" href="https://fonts.googleapis.com/css2?family=Epilogue:wght@400..700&family=JetBrains+Mono:wght@400..500&display=swap" />
        <link rel="stylesheet" precedence="kit-2" href="/assets/system.css" />
        <link rel="stylesheet" precedence="kit-3" href="/assets/ui/cards.css" />
        <link rel="stylesheet" precedence="kit-4" href="/assets/motion/motion.css" />
        <link rel="stylesheet" precedence="kit-5" href="/assets/layout/layout.css" />
        <link rel="stylesheet" precedence="kit-6" href="/assets/moments/liquid-type/moment.css" />

        <header className="nav nav--centre">
          <div className="wrap nav__bar">
            <a className="skip-link" href="#top">Lewati ke konten</a>
            <a className="nav__logo" href="/">
              <span className="mark" data-mark="ring" aria-hidden="true"></span>KarcisUrang
            </a>
            <nav className="nav__links" aria-label="Utama">
              {nav.map((n) => (
                <div className="nav__item" key={n.href}>
                  <a className="nav__link" href={n.href}>{n.label}</a>
                </div>
              ))}
            </nav>
            <div className="nav__actions">
              {me ? (
                <>
                  <span className="nav__role">{String(me.username)} · {lookup(ROLES, role) ?? String(role ?? '')}</span>
                  <button className="nav__link" type="submit" form="logout-form">Keluar</button>
                </>
              ) : (
                <a className="btn btn--secondary" href="/login">Login</a>
              )}
            </div>
            <button className="nav__toggle" type="button" aria-expanded="false" aria-label="Menu">
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </header>
        {me && <form id="logout-form" method="POST" action="/api/logout" hidden />}

        {children}

        <footer className="footer closing footer--statement" id="contact" aria-labelledby="close-h">
          <div className="wrap">
            <div className="closing__cta close--word">
              <div className="section-head--split">
                <div>
                  <h2 id="close-h">Jadwal event sampai Januari 2028</h2>
                  <p className="t-lead">Pakai kode AKHIRTAHUN buat potongan 25% waktu pesan tiket.</p>
                </div>
                <a className="btn btn--primary" href="/#event">
                  Cari tiket
                  <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
                    <path className="m-arrow__stem" d="M1 6h8" />
                    <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
                  </svg>
                </a>
              </div>
              <p className="close__word" aria-hidden="true">KarcisUrang</p>
            </div>
            <div className="closing__links">
              <div className="grid">
                <div className="span-6 stack-4">
                  <a className="nav__logo" href="/">
                    <span className="mark" data-mark="ring" aria-hidden="true"></span>KarcisUrang
                  </a>
                  <Text as="p" className="footer__lede">Ticketing buat event yang urang pengen datengin.</Text>
                  <p className="t-small muted">Dioperasikan oleh PT Karcis Urang Digital (KUD)</p>
                </div>
                <div className="span-3 start-7 footer__col">
                  <h3>Jelajah</h3>
                  <ul>
                    <li><a href="/">Event</a></li>
                    <li><a href="/orders">Tiket Saya</a></li>
                    {can(role, 'event:create') && <li><a href="/organizer">Penyelenggara</a></li>}
                  </ul>
                </div>
                <div className="span-3 footer__col">
                  <h3>Kontak</h3>
                  <ul>
                    <li><a href="mailto:bantuan@karcisurang.example">Email tim bantuan</a></li>
                    <li><a href="mailto:mitra@karcisurang.example">Email tim mitra</a></li>
                  </ul>
                </div>
              </div>
              <div className="footer__legal">
                <span>&copy; 2026 KarcisUrang</span>
                <details className="credits">
                  <summary>Foto oleh Moniruj, Geoff Peters, dan lainnya via Wikimedia Commons</summary>
                  <p>Foto oleh Moniruj, Geoff Peters from Vancouver, BC, Canada, Time Lock Photo, Gary Stevens, Asaf antman, Hannah Rodrigo, Snehrashmi, Rituraj Suryawanshi, Unknown author, US Army - Rob McIlvaine FMWRC, dan lainnya via Wikimedia Commons (lisensi CC / Domain Publik).</p>
                </details>
              </div>
            </div>
          </div>
        </footer>

        <KitScripts />
      </body>
    </html>
  );
}
