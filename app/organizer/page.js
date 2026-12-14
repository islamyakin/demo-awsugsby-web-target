import { Badge, Button, Empty, Input, Text } from '@cloudflare/kumo';
import { CalendarPlusIcon, CheckCircleIcon, GlobeIcon, LockIcon, MagnifyingGlassIcon, TicketIcon, WarningCircleIcon } from '@phosphor-icons/react/ssr';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { pool } from '@/lib/db';
import { can, currentUser, ROLES } from '@/lib/rbac';
import { lookup, rupiah, tanggal } from '@/lib/utils';

export const metadata = { title: 'Dashboard penyelenggara · KarcisUrang' };

const PER_PAGE = 16; // two screens: 7 rows under the heading, 9 with the pager
const FIRST = 7;
const CATEGORIES = ['Konser', 'Festival', 'Seminar', 'Workshop', 'Olahraga'];
const OK = {
  created: ['Event dibuat.', 'Event baru ada paling atas di Event saya, dengan kelas Reguler dan VIP.'],
  updated: ['Perubahan event disimpan.', 'Data event di bawah sudah yang terbaru.'],
};
const ARROW = (
  <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
    <path className="m-arrow__stem" d="M1 6h8" />
    <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
  </svg>
);

// Inline jQuery nicety: toggle the host example. Polls for window.jQuery so load order
// with the vendored script never matters (plain <script> tags may be hoisted/async).
const HOST_EXAMPLE_JS = `
(function wait() {
  if (!window.jQuery) { return setTimeout(wait, 30); }
  jQuery(function ($) {
    var $hint = $('#host-example'), $btn = $('#host-example-toggle');
    $btn.on('click', function () {
      var show = !$hint.is(':visible');
      $hint.slideToggle(120);
      $btn.text(show ? 'Tutup contoh host' : 'Lihat contoh host');
    });
  });
})();
`;

export default async function Organizer({ searchParams }) {
  const sp = await searchParams;
  const me = await currentUser();

  // Enforced server-side (R1 still applies: the role itself comes from the unsigned cookie).
  if (!can(me?.role, 'event:create')) {
    return (
      <main id="top">
        <style>{ORG_CSS}</style>
        <section className="section" style={{ '--h': 1 }} aria-labelledby="deny-h">
          <div className="wrap state-view">
            <div className="section-head">
              <h1 id="deny-h">Akses ditolak</h1>
              <p>Dashboard ini untuk akun penyelenggara.</p>
            </div>
            <Alert variant="destructive">
              <LockIcon weight="fill" />
              <AlertTitle>Khusus penyelenggara</AlertTitle>
              <AlertDescription>
                {me ? `Akun ${String(me.username)} login sebagai ${lookup(ROLES, me.role) ?? String(me.role ?? '-')}.` : 'Kamu belum login.'}{' '}
                Login dengan akun penyelenggara untuk membuat dan mengubah event.
              </AlertDescription>
            </Alert>
            <p className="org-actions">
              <a className="btn btn--primary" href="/login">Login{ARROW}</a>
            </p>
          </div>
        </section>
      </main>
    );
  }

  const current = Math.max(1, parseInt(sp.page, 10) || 1);
  const sales = can(me.role, 'event:sales:own');
  const tools = can(me.role, 'tools:use');
  const ok = Object.hasOwn(OK, String(sp.ok)) ? OK[sp.ok] : null;
  const error = sp.error ? String(sp.error) : '';

  // Own events only (bound params), newest first so a just-created event is on top, with sales per event.
  const [{ rows }, { rows: [sum] }] = await Promise.all([
    pool.query(
      `SELECT e.id, e.title, e.category, e.city, e.venue, e.date, e.price,
              COUNT(o.id) AS orders, COALESCE(SUM(o.total) FILTER (WHERE o.status = 'PAID'), 0) AS revenue
         FROM (SELECT * FROM events WHERE organizer_id = $1 ORDER BY id DESC LIMIT $2 OFFSET $3) e
         LEFT JOIN orders o ON o.event_id = e.id
        GROUP BY e.id, e.title, e.category, e.city, e.venue, e.date, e.price
        ORDER BY e.id DESC`,
      [me.id, PER_PAGE, (current - 1) * PER_PAGE]
    ),
    pool.query(
      `SELECT (SELECT COUNT(*) FROM events WHERE organizer_id = $1) AS events,
              COUNT(o.id) AS orders, COALESCE(SUM(o.total) FILTER (WHERE o.status = 'PAID'), 0) AS revenue
         FROM orders o JOIN events e ON e.id = o.event_id WHERE e.organizer_id = $1`,
      [me.id]
    ),
  ]);
  const total = Number(sum.events);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const pageHref = (n) => `/organizer?page=${n}#event-saya`;
  const num = (v) => Number(v).toLocaleString('id-ID');
  const money = (v) => 'Rp' + num(v); // rupiah() prints 0 as "Gratis", wrong for revenue

  const table = (list) => (
    <div className="org-table-wrap">
      <table className="org-table">
        <thead>
          <tr>
            <th scope="col">Event</th>
            <th scope="col">Kategori</th>
            <th scope="col">Tanggal</th>
            <th scope="col">Kota</th>
            <th scope="col" className="num">Harga</th>
            {sales && <th scope="col" className="num">Pesanan</th>}
            {sales && <th scope="col" className="num">Lunas</th>}
            <th scope="col"><span className="sr-only">Aksi</span></th>
          </tr>
        </thead>
        <tbody>
          {list.map((e) => (
            <tr key={e.id}>
              <td>
                <div className="org-table__title">
                  <a href={`/events/${e.id}`}>{String(e.title)}</a>
                  <span className="t-small muted">#{e.id} · {String(e.venue)}</span>
                </div>
              </td>
              <td><Badge variant="info" className="cat-badge">{String(e.category)}</Badge></td>
              <td className="nowrap">{tanggal(e.date)}</td>
              <td>{String(e.city)}</td>
              <td className="num">{rupiah(e.price)}</td>
              {sales && <td className="num">{num(e.orders)}</td>}
              {sales && <td className="num org-money">{money(e.revenue)}</td>}
              <td className="num"><a className="link" href={`/organizer/events/${e.id}`}>Ubah</a></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <main id="top">
      <style>{ORG_CSS}</style>

      {/* ---- 1. Ringkasan + Buat event (1 screen): the create form is the page's one primary action ---- */}
      <section className="section" style={{ '--h': 1 }} data-enter aria-labelledby="org-h">
        <div className="wrap">
          <div className="section-head">
            <h1 id="org-h">Dashboard penyelenggara</h1>
            <p>Event milik {String(me.full_name ?? me.username)}, penjualannya, dan form untuk event baru.</p>
          </div>

          <div className="grid org-top">
            <div className="span-4 org-side">
              {ok && (
                <Alert>
                  <CheckCircleIcon weight="fill" />
                  <AlertTitle>{ok[0]}</AlertTitle>
                  <AlertDescription>{ok[1]}</AlertDescription>
                </Alert>
              )}
              {error && (
                <Alert variant="destructive">
                  <WarningCircleIcon weight="fill" />
                  <AlertTitle>Event tidak tersimpan</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <ul className="rows org-stats">
                <li><span className="rows__name">Event saya</span><span className="rows__value">{num(total)}</span></li>
                {sales && <li><span className="rows__name">Pesanan masuk</span><span className="rows__value">{num(sum.orders)}</span></li>}
                {sales && <li><span className="rows__name">Pendapatan lunas</span><span className="rows__value org-money">{money(sum.revenue)}</span></li>}
              </ul>
              <Text as="p" variant="secondary">
                Event baru dapat dua kelas tiket: Reguler seharga harga dasar (kuota 500) dan VIP 2,5 kali harga dasar (kuota 50).
              </Text>
            </div>

            <Card className="span-8 org-card">
              <CardHeader>
                <CardTitle className="org-card__title"><CalendarPlusIcon weight="fill" /> Buat event</CardTitle>
                <CardDescription>Event langsung tampil di halaman depan setelah disimpan.</CardDescription>
              </CardHeader>
              <CardContent>
                <form method="POST" action="/api/organizer/events" className="org-form">
                  <div className="org-field org-field--wide">
                    <label htmlFor="title">Judul event</label>
                    <Input id="title" aria-label="Judul event" name="title" required placeholder="Contoh: Malam Akustik Balai Pemuda" />
                  </div>
                  <div className="org-field">
                    <label htmlFor="category">Kategori</label>
                    <select id="category" name="category" className="org-select" defaultValue="Konser">
                      {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="org-field">
                    <label htmlFor="date">Tanggal</label>
                    <Input id="date" aria-label="Tanggal" name="date" type="date" required />
                  </div>
                  <div className="org-field">
                    <label htmlFor="city">Kota</label>
                    <Input id="city" aria-label="Kota" name="city" placeholder="Surabaya" />
                  </div>
                  <div className="org-field">
                    <label htmlFor="venue">Venue</label>
                    <Input id="venue" aria-label="Venue" name="venue" placeholder="Balai Pemuda" />
                  </div>
                  <div className="org-field">
                    <label htmlFor="price">Harga dasar (Rp)</label>
                    <Input id="price" aria-label="Harga dasar (Rp)" name="price" type="number" min="0" placeholder="150000" />
                  </div>
                  <div className="org-field org-field--wide">
                    <label htmlFor="description">Deskripsi</label>
                    <textarea id="description" name="description" rows={2} className="org-textarea" placeholder="Line-up, jam buka gerbang, fasilitas." />
                  </div>
                  <div className="org-field--wide">
                    <button type="submit" className="btn btn--primary">Buat event{ARROW}</button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* ---- 2. Event saya (2 screens: 7 rows, then 9 and the pager) ---- */}
      <section className="section g2" id="event-saya" aria-labelledby="mine-h">
        <div className="wrap">
          <div className="group">
            <div className="section-head">
              <h2 id="mine-h">Event saya</h2>
              <p>Event terbaru di atas, {PER_PAGE} per halaman, dengan pesanan dan pendapatan lunasnya.</p>
            </div>
            {rows.length === 0 ? (
              <Empty
                icon={<TicketIcon size={32} />}
                title="Belum ada event di akun ini"
                description="Event yang kamu buat lewat form di atas muncul di sini."
              />
            ) : table(rows.slice(0, FIRST))}
          </div>

          <div className="group">
            {rows.length > FIRST && table(rows.slice(FIRST))}
            {total > 0 && (
              <nav aria-label="Halaman" className="org-pager">
                <Text variant="secondary" as="span">
                  {num((current - 1) * PER_PAGE + 1)}–{num(Math.min(current * PER_PAGE, total))} dari {num(total)} event
                </Text>
                <span className="org-pager__links">
                  {current > 1 && <a href={pageHref(current - 1)} className="btn btn--secondary">Sebelumnya</a>}
                  {current < pages && <a href={pageHref(current + 1)} className="btn btn--secondary">Berikutnya</a>}
                </span>
              </nav>
            )}
          </div>
        </div>
      </section>

      {/* ---- 3. Alat hari H (1 screen): the two native GET tools, kept as they were ---- */}
      {tools && (
        <section className="section" id="alat" style={{ '--h': 1 }} aria-labelledby="alat-h">
          {/* A03:2025 Software Supply Chain Failures — vendored, outdated jQuery 1.12.4 with known CVEs */}
          <script src="/vendor/jquery-1.12.4.min.js"></script>
          <script dangerouslySetInnerHTML={{ __html: HOST_EXAMPLE_JS }} />

          <div className="wrap">
            <div className="section-head">
              <h2 id="alat-h">Alat buat hari H</h2>
              <p>Pratinjau halaman promosi event dan cek koneksi server di venue.</p>
            </div>

            <div className="grid org-tools">
              {/* Pratinjau halaman event — native GET form, must work without JS.
                  A01:2025 Broken Access Control — SSRF lives in /api/fetch: any URL is fetched server-side. */}
              <Card className="org-card span-6">
                <CardHeader>
                  <CardTitle>Pratinjau halaman event</CardTitle>
                  <CardDescription>
                    Tempel URL halaman promosi atau poster event. Server KarcisUrang mengambil halaman itu dan menampilkan isinya.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form action="/api/fetch" method="GET" className="org-inline">
                    <div className="org-field">
                      <label htmlFor="url">URL halaman</label>
                      <Input id="url" aria-label="URL halaman" name="url" type="url" placeholder="https://" defaultValue="https://" />
                    </div>
                    <Button type="submit" variant="secondary" icon={<GlobeIcon />}>Ambil pratinjau</Button>
                  </form>
                </CardContent>
              </Card>

              {/* Cek koneksi server venue — native GET form, must work without JS.
                  A05:2025 Injection — OS command injection lives in /api/ping: host goes into exec(). */}
              <Card className="org-card span-6">
                <CardHeader>
                  <CardTitle>Cek koneksi server venue</CardTitle>
                  <CardDescription>
                    Masukkan nama host atau alamat IP scanner tiket di venue. Hasil ping tampil apa adanya.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form action="/api/ping" method="GET" className="org-inline">
                    <div className="org-field">
                      <label htmlFor="host">Host</label>
                      <Input id="host" aria-label="Host" name="host" placeholder="scanner-gerbang-1" defaultValue="127.0.0.1" />
                    </div>
                    <Button type="submit" variant="secondary" icon={<MagnifyingGlassIcon />}>Jalankan ping</Button>
                  </form>
                  <div className="org-example">
                    <button id="host-example-toggle" type="button" className="link">Lihat contoh host</button>
                    {/* inline display:none, not [hidden]: the kit and Tailwind force [hidden] to display:none !important, which jQuery cannot slide open */}
                    <p id="host-example" className="t-small muted" style={{ display: 'none' }}>
                      Nama host seperti scanner-gerbang-1, atau alamat IP lokal seperti 192.168.1.20.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Separator className="org-sep" />
            <Text as="p" variant="secondary">
              Butuh bantuan publikasi event? <a className="link" href="mailto:mitra@karcisurang.example">Email tim mitra</a>
            </Text>
          </div>
        </section>
      )}
    </main>
  );
}

const ORG_CSS = `
.org-actions { margin-top: var(--s-6); }
.org-top { align-items: start; }
.org-side { display: grid; gap: var(--s-5); }
.org-stats li { align-items: baseline; }
.org-stats .rows__value { font-size: var(--t-card); font-weight: 600; }
.org-money { color: var(--brand-link); }
.org-card { height: 100%; display: flex; flex-direction: column; }
.org-card__title { display: flex; align-items: center; gap: 8px; }
.org-card__title svg { color: var(--brand-link); }
.org-form { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--s-3) var(--s-4); }
.org-field { display: grid; gap: 6px; min-width: 0; align-content: start; }
.org-field--wide { grid-column: 1 / -1; }
.org-field label { font-size: 13px; font-weight: 500; color: var(--muted); }
.org-field input { height: 40px; background: var(--p-surface); }
.org-select, .org-textarea { width: 100%; border-radius: var(--r-sm); border: 1px solid var(--line-strong); background: var(--p-surface); color: var(--ink); font: inherit; font-size: 15px; }
.org-select { height: 40px; padding: 0 12px; }
.org-textarea { padding: 8px 12px; resize: vertical; min-height: 64px; }
.org-inline { display: grid; grid-template-columns: 1fr auto; gap: var(--s-3); align-items: end; }
.org-example { margin-top: var(--s-4); }
.org-example .link { background: none; border: 0; padding: 0; cursor: pointer; font: inherit; }
.org-example p { margin: var(--s-2) 0 0; }
.org-tools { align-items: stretch; }
.org-sep { margin: var(--s-6) 0 var(--s-4); }

.org-table-wrap { overflow-x: auto; background: var(--p-surface); border-radius: var(--r-md); }
.org-table { width: 100%; border-collapse: collapse; font-size: 14px; }
.org-table th { text-align: left; font-size: 12px; font-weight: 500; color: var(--muted); padding: 12px 14px; border-bottom: 1px solid var(--line); white-space: nowrap; }
.org-table td { padding: 10px 14px; border-bottom: 1px solid var(--line); vertical-align: middle; }
.org-table tr:last-child td { border-bottom: 0; }
.org-table .num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
.org-table .nowrap { white-space: nowrap; }
.org-table__title { display: grid; gap: 2px; min-width: 220px; }
.org-table__title a { color: var(--ink); font-weight: 500; text-decoration: none; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 360px; }
.org-table__title a:hover { text-decoration: underline; }
.org-table__title .t-small { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 320px; }
.org-pager { display: flex; align-items: center; justify-content: space-between; gap: var(--s-4); margin-top: var(--s-6); }
.org-pager__links { display: flex; gap: var(--s-3); }

@media (max-width: 1023px) { .org-form { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 639px) {
  .org-form, .org-inline { grid-template-columns: 1fr; }
  .org-inline > button, .org-form .btn { width: 100%; justify-content: center; }
  .org-pager { flex-direction: column; align-items: stretch; }
  .org-pager__links .btn { flex: 1; }
}
`;
