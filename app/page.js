import { Badge, Empty, Text } from '@cloudflare/kumo';
import { CalendarBlankIcon, CreditCardIcon, MagnifyingGlassIcon, MapPinIcon, TagIcon, TicketIcon, WarningCircleIcon } from '@phosphor-icons/react/ssr';
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { lastRows, pool } from '@/lib/db';
import { lookup, rupiah, tanggal } from '@/lib/utils';

const PER_PAGE = 24;
const CATEGORIES = ['Konser', 'Festival', 'Seminar', 'Workshop', 'Olahraga'];
const KATEGORI = {
  Konser: { blurb: 'Satu malam penuh, tata suara dan cahaya kelas festival.', photos: ['/photos/konser-1.jpg', '/photos/konser-2.jpg', '/photos/konser-3.jpg', '/photos/konser-4.jpg'] },
  Festival: { blurb: 'Akhir pekan dengan tenant, panggung musik, dan area keluarga.', photos: ['/photos/festival-1.jpg', '/photos/festival-2.jpg', '/photos/festival-3.jpg', '/photos/festival-4.jpg'] },
  Seminar: { blurb: 'Sesi bareng praktisi, lengkap dengan tanya jawab dan networking.', photos: ['/photos/seminar-1.jpg', '/photos/seminar-2.jpg', '/photos/seminar-3.jpg', '/photos/seminar-4.jpg'] },
  Workshop: { blurb: 'Kelas praktik kelompok kecil. Bahan dan perlengkapan disediakan.', photos: ['/photos/workshop-1.jpg', '/photos/workshop-2.jpg', '/photos/workshop-3.jpg', '/photos/workshop-4.jpg'] },
  Olahraga: { blurb: 'Fun run, half marathon, sampai turnamen futsal. Jersey dan medali finisher termasuk.', photos: ['/photos/olahraga-1.jpg', '/photos/olahraga-2.jpg', '/photos/olahraga-3.jpg', '/photos/olahraga-4.jpg'] },
};
const EVENT_PHOTO = { 1: '/photos/event-1.jpg' };
const KOTA = [
  ['Surabaya', 'Balai Pemuda, Taman Bungkul, Gelora Bung Tomo'],
  ['Jakarta', 'Taman Ismail Marzuki, Hall Kemayoran, Pantai Ancol'],
  ['Bandung', 'Sabuga, Gedung Merdeka, Lapangan Gasibu'],
  ['Yogyakarta', 'Jogja Expo Center, Plaza Ngasem, Alun-Alun Kidul'],
  ['Bali', 'Garuda Wisnu Kencana, Pantai Sanur, Ubud Open Stage'],
  ['Medan', 'Lapangan Merdeka, Tiara Convention Hall'],
  ['Makassar', 'Pantai Losari, Benteng Rotterdam'],
  ['Semarang', 'Lawang Sewu, Simpang Lima'],
  ['Malang', 'Stadion Gajayana, Lapangan Rampal'],
  ['Solo', 'Benteng Vastenburg, Taman Balekambang'],
];
const thumb = (src) => src.replace('/photos/', '/photos/thumb/'); // 480px copies (sips -Z 480) for cards and tickets
// Photos cycle per category in display order, so cards of one category next to each other never share a picture.
// photos[0] belongs to the category card above, so the event cards cycle through the other three.
const photosFor = (list) => {
  const seen = new Map();
  return list.map((r) => {
    const c = String(r.category), n = seen.get(c) ?? 0;
    seen.set(c, n + 1);
    return lookup(EVENT_PHOTO, r.id) ?? (Object.hasOwn(KATEGORI, c) ? KATEGORI[c].photos : KATEGORI.Konser.photos)[1 + (n % 3)];
  });
};

export default async function Home({ searchParams }) {
  const { q = '', category = '', page = '1' } = await searchParams;
  const current = Math.max(1, parseInt(page, 10) || 1);
  let rows = [], error = null;
  try {
    // A05:2025 Injection — SQL injection: q is interpolated into the query.
    const sql = `SELECT id, title, category, city, venue, date, price FROM events WHERE title LIKE '%${q}%'`;
    const tail = ` ORDER BY date, id LIMIT ${PER_PAGE} OFFSET ${(current - 1) * PER_PAGE}`;
    // No params without a category: pg uses the simple query protocol, so stacked statements (; ...) run too.
    rows = lastRows(category ? await pool.query(sql + ' AND category = $1' + tail, [category]) : await pool.query(sql + tail));
  } catch (e) {
    error = e.message; // A10:2025 Mishandling of Exceptional Conditions — raw Postgres error text shown to the user
  }
  // Bound parameters on purpose: the count must not break the search query above.
  const total = (await pool.query("SELECT COUNT(*) AS n FROM events WHERE title LIKE $1 AND ($2 = '' OR category = $2)", [`%${q}%`, category])).rows[0].n;
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const pageHref = (n) => '/?' + new URLSearchParams({ ...(q && { q }), ...(category && { category }), page: String(n) }) + '#event';

  // Hero collage: a few real events straight from the DB (title, city, date, price), no caption.
  const collage = (await pool.query('SELECT id, title, category, city, venue, date, price FROM events ORDER BY date, id LIMIT 3')).rows;
  const collagePics = photosFor(collage);

  const cards = (list) => {
    const pics = photosFor(list);
    return (
    <div className="ev-grid">
      {list.map((r, i) => (
        <a key={i} href={`/events/${encodeURIComponent(String(r.id))}`} className="ev-link">
          <Card className="card ev-card">
            <span className="ev-card__frame"><img src={thumb(pics[i])} alt="" width="480" height="360" loading="lazy" decoding="async" /></span>
            <CardHeader className="ev-card__head">
              <div><Badge variant="info" className="cat-badge">{String(r.category)}</Badge></div>
              <CardTitle className="ev-card__title">{String(r.title)}</CardTitle>
              <CardDescription className="ev-card__meta">
                <span className="ev-card__row"><CalendarBlankIcon /> {tanggal(r.date)}</span>
                <span className="ev-card__row"><MapPinIcon /> {String(r.city)}</span>
              </CardDescription>
            </CardHeader>
            <CardFooter className="ev-card__foot">
              <Text variant="secondary" as="span">Mulai&nbsp;</Text>
              <span className="ev-card__price">{rupiah(r.price)}</span>
            </CardFooter>
          </Card>
        </a>
      ))}
    </div>
    );
  };

  return (
    <main id="top">
      <style>{HERO_CSS}</style>

      {/* ---- 1. Hero (collage, 1 screen): the search is the main action ---- */}
      <section className="hero hero--collage" data-enter aria-labelledby="hero-h">
        <div className="wrap"><div className="hero-text grid hero__grid">
          <div className="hero__text span-6">
            <h1 id="hero-h">Tiket konser, festival, dan workshop di 10 kota</h1>
            <p className="hero__lead">20.000 event dari Medan sampai Makassar, di venue seperti Balai Pemuda, Sabuga, dan Lawang Sewu. Ketik judulnya, pilih kelas tiket, lalu bayar di sini.</p>
            <form className="hero-search" action="/" method="GET" role="search">
              <label className="hero-search__q">
                <MagnifyingGlassIcon className="hero-search__icon" aria-hidden="true" />
                <span className="sr-only">Judul event</span>
                <input id="q" name="q" type="search" defaultValue={q} placeholder="Cari judul event" autoComplete="off" />
              </label>
              <label className="hero-search__cat">
                <span className="sr-only">Kategori</span>
                <select id="cat" name="category" defaultValue={category}>
                  <option value="">Semua kategori</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
              <button type="submit" className="btn btn--primary">Cari tiket</button>
            </form>
            <p className="hero__proof"><MagnifyingGlassIcon /> Pencarian cocok ke judul event, lalu urut dari tanggal terdekat.</p>
          </div>
          <div className="hero__art span-6 start-7" data-fx="gradient-mesh" role="img" aria-label="Beberapa event terdekat di KarcisUrang">
            {collage.map((e, i) => (
              <div className={`ku-ticket ku-ticket--${i}`} key={e.id} aria-hidden="true">
                <img className="ku-ticket__pic" src={thumb(collagePics[i])} alt="" width="480" height="360" />
                <div className="ku-ticket__body">
                  <span><span className="ku-ticket__cat">{String(e.category)}</span></span>
                  <b className="ku-ticket__title">{String(e.title)}</b>
                  <span className="ku-ticket__meta">{tanggal(e.date)} · {String(e.city)}</span>
                  <span className="ku-ticket__price">{rupiah(e.price)}</span>
                </div>
              </div>
            ))}
          </div>
        </div></div>
      </section>

      {/* ---- 2. Kategori (1 screen, moment: liquid-type on the h2) ---- */}
      <section className="section" id="kategori" data-moment="liquid-type" style={{ '--h': 1 }} aria-labelledby="kat-h">
        <div className="wrap">
          <div className="section-head">
            <h2 id="kat-h" className="mo-lt__type">Konser sampai lari pagi</h2>
            <p>Lima kategori event. Pilih satu untuk melihat event-nya saja.</p>
          </div>
          <div className="kat-grid">
            {CATEGORIES.map((c, i) => (
              <a className={`card kat-card ${i === 0 ? 'kat-card--big' : i < 3 ? 'kat-card--top' : 'kat-card--side'}`} href={`/?category=${c}#event`} key={c}>
                <span className="kat-card__frame"><img src={i === 0 ? KATEGORI[c].photos[0] : thumb(KATEGORI[c].photos[0])} alt={`Event ${c}`} width={i === 0 ? 800 : 480} height={i === 0 ? 600 : 360} loading="lazy" decoding="async" /></span>
                <div className="kat-card__text">
                  <h3>{c}</h3>
                  <p>{KATEGORI[c].blurb}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ---- 3. Jadwal event (catalogue, 2 screens as two groups: 12 cards each) ---- */}
      <section className="section g2" id="event" aria-labelledby="jadwal-h">
        <div className="wrap">
          <div className="group">
            <div className="section-head section-head--row">
              <div>
                <h2 id="jadwal-h">Jadwal event terdekat</h2>
                <p>Urut dari tanggal paling dekat.</p>
              </div>
              <nav className="chips" aria-label="Kategori">
                <a href="/#event" className="chip" aria-current={!category ? 'page' : undefined}>Semua</a>
                {CATEGORIES.map((c) => (
                  <a key={c} href={`/?category=${c}#event`} className="chip" aria-current={category === c ? 'page' : undefined}>{c}</a>
                ))}
              </nav>
              {/* the same filter on a phone, where six tabs do not fit one line: a plain GET form */}
              <form action="/#event" method="GET" className="chips-form">
                {q && <input type="hidden" name="q" value={q} />}
                <label className="sr-only" htmlFor="cat-m">Kategori</label>
                <select id="cat-m" name="category" defaultValue={category} className="field-select">
                  <option value="">Semua kategori</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <button type="submit" className="btn btn--secondary">Tampilkan</button>
              </form>
            </div>

            {/* A05:2025 Injection — reflected XSS: q echoed via dangerouslySetInnerHTML */}
            {q && <p className="search-echo" dangerouslySetInnerHTML={{ __html: `Hasil pencarian untuk: <b>${q}</b>` }} />}
            {q && !error && <p className="t-small muted search-count">{Number(total).toLocaleString('id-ID')} event ditemukan</p>}

            {error && (
              <Alert variant="destructive">
                <WarningCircleIcon weight="fill" />
                <AlertTitle>SQL error</AlertTitle>
                <AlertDescription><pre className="font-mono whitespace-pre-wrap">SQL error: {error}</pre></AlertDescription>
              </Alert>
            )}

            {rows.length === 0 && !error ? (
              <Empty icon={<TicketIcon size={32} />} title="Belum ada event dengan judul itu" description="Coba kata yang lebih pendek, atau pilih Semua kategori." />
            ) : cards(rows.slice(0, PER_PAGE / 2))}
          </div>

          <div className="group">
            {rows.length > PER_PAGE / 2 && cards(rows.slice(PER_PAGE / 2))}

            {!error && total > 0 && (
              <nav aria-label="Halaman" className="pager">
                <Text variant="secondary" as="span">
                  {((current - 1) * PER_PAGE + 1).toLocaleString('id-ID')}–{Math.min(current * PER_PAGE, total).toLocaleString('id-ID')} dari {Number(total).toLocaleString('id-ID')} event
                </Text>
                <span className="pager__links">
                  {current > 1 && <a href={pageHref(current - 1)} className="btn btn--secondary">Sebelumnya</a>}
                  {current < pages && <a href={pageHref(current + 1)} className="btn btn--secondary">Berikutnya</a>}
                </span>
              </nav>
            )}
          </div>
        </div>
      </section>

      {/* ---- 4. Cara beli (1 screen): four steps beside one photograph ---- */}
      <section className="section" id="cara-beli" style={{ '--h': 1 }} aria-labelledby="cara-h">
        <div className="wrap">
          <div className="section-head">
            <h2 id="cara-h">Cara beli tiket</h2>
            <p>Setiap pesanan langsung tercatat di Tiket Saya, sudah dibayar atau belum.</p>
          </div>
          <div className="grid split-row">
            <ol className="steps span-6">
              {[
                [MagnifyingGlassIcon, 'Cari event dari judulnya', 'Ketik judul event di kolom pencarian, atau pilih kategori.'],
                [TicketIcon, 'Pilih kelas tiket', 'Event berbayar punya kelas Presale, Reguler, dan kadang VIP. Event gratis cukup RSVP.'],
                [TagIcon, 'Isi jumlah dan kode promo', 'Kode promo boleh huruf besar atau kecil. Potongannya dihitung dari total.'],
                [CreditCardIcon, 'Bayar dari halaman pesanan', 'Status berubah dari Menunggu pembayaran jadi Lunas.'],
              ].map(([Icon, t, d], i) => (
                <li className="step" key={i}>
                  <span className="step__icon" aria-hidden="true"><Icon size={22} weight="bold" /></span>
                  <div>
                    <h3>{t}</h3>
                    <p>{d}</p>
                  </div>
                </li>
              ))}
            </ol>
            <figure className="split-photo span-6 start-7">
              <img src="/photos/hero-2.jpg" srcSet="/photos/thumb/hero-2.jpg 480w, /photos/md/hero-2.jpg 960w, /photos/hero-2.jpg 1600w" sizes="(max-width: 1023px) 100vw, 50vw" alt="Panggung festival terbuka penuh penonton saat matahari terbenam" width="1600" height="1122" loading="lazy" decoding="async" />
            </figure>
          </div>
        </div>
      </section>

      {/* ---- 5. Event di 10 kota (1 screen): the cities with their venues beside one photograph ---- */}
      <section className="section" id="kota" style={{ '--h': 1, '--hm': 2 }} aria-labelledby="kota-h">
        <div className="wrap">
          <div className="section-head">
            <h2 id="kota-h">Event di 10 kota</h2>
            <p>Setiap event tercatat dengan venue-nya, jadi kamu tahu tempatnya sebelum pesan.</p>
          </div>
          <div className="grid split-row">
            <ul className="rows kota span-6">
              {KOTA.map(([kota, venues]) => (
                <li key={kota}>
                  <span className="rows__name">{kota}</span>
                  <span className="rows__value">{venues}</span>
                </li>
              ))}
            </ul>
            <figure className="split-photo span-6 start-7">
              <img src="/photos/hero-5.jpg" srcSet="/photos/md/hero-5.jpg 960w, /photos/hero-5.jpg 1600w" sizes="(max-width: 639px) 960px, 1000px" alt="Band tampil di panggung dengan lampu sorot di depan penonton yang padat" width="1600" height="810" loading="lazy" decoding="async" />
            </figure>
          </div>
        </div>
      </section>
    </main>
  );
}

const HERO_CSS = `
/* hero collage: three real event tickets on the brand's peach frame (gradient-mesh ground) */
.hero__art { position: relative; border-radius: var(--r-lg); overflow: hidden; min-height: 460px; }
.ku-ticket { position: absolute; width: min(300px, 62%); background: var(--p-surface); color: var(--p-ink); border-radius: var(--r-md); overflow: hidden; box-shadow: 0 1px 0 rgb(43 29 22 / .06), 0 22px 48px -26px rgb(43 29 22 / .45); }
.ku-ticket__pic { display: block; width: 100%; height: 132px; object-fit: cover; }
.ku-ticket__body { display: grid; gap: 4px; padding: 14px 16px 16px; }
.ku-ticket__cat { display: inline-block; padding: 2px 10px; border-radius: 999px; font-size: 12px; font-weight: 500; background: var(--brand-tag); color: #111; }
.ku-ticket__title { font-size: 15px; line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.ku-ticket__meta { font-size: 13px; color: var(--p-muted); }
.ku-ticket__price { font-size: 15px; font-weight: 600; margin-top: 2px; }
.ku-ticket--0 { top: 32px; left: 32px; z-index: 3; }
.ku-ticket--1 { top: 33%; right: 32px; z-index: 2; }
.ku-ticket--2 { bottom: 32px; left: 18%; z-index: 1; }
@media (max-width: 1023px) { .hero__art { min-height: 380px; } .ku-ticket { width: min(260px, 60%); } .ku-ticket__pic { height: 104px; } }
@media (max-width: 639px) {
  .hero__art { min-height: 190px; }
  .hero__text .hero-search { margin-top: var(--s-5); }
  .ku-ticket__pic { height: 56px; } .ku-ticket__meta { display: none; }
  .ku-ticket__body { padding: 10px 12px 12px; gap: 2px; }
  .ku-ticket--0 { left: 16px; top: 16px; } .ku-ticket--1 { right: 16px; top: 16px; } .ku-ticket--2 { display: none; }
  .ku-ticket { width: calc(50% - 24px); }
}
/* hero search: one bar (search icon + title, category, action), a pill on wide screens, a stacked card on phones */
.hero-search { display: flex; align-items: center; margin-top: var(--s-6); max-width: 600px; padding: 6px; background: var(--p-surface); border: 1px solid var(--line-strong); border-radius: 999px; box-shadow: 0 1px 0 rgb(43 29 22 / .04), 0 18px 40px -28px rgb(43 29 22 / .45); transition: border-color var(--dur) var(--ease), box-shadow var(--dur) var(--ease); }
.hero-search:focus-within { border-color: var(--p-accent); box-shadow: 0 0 0 4px color-mix(in oklab, var(--p-accent) 18%, transparent), 0 18px 40px -28px rgb(43 29 22 / .45); }
.hero-search__q { flex: 1 1 auto; min-width: 0; display: flex; align-items: center; gap: 10px; padding-left: 16px; cursor: text; }
.hero-search__icon { flex: none; width: 20px; height: 20px; color: var(--p-muted); }
.hero-search input, .hero-search select { min-width: 0; height: 48px; border: 0; background: transparent; color: var(--ink); font: 400 16px/1 var(--font-text); outline: none; }
.hero-search input { flex: 1 1 auto; width: 100%; }
.hero-search input::placeholder { color: var(--p-muted); opacity: 1; }
.hero-search input::-webkit-search-cancel-button { -webkit-appearance: none; }
.hero-search__cat { flex: 0 0 auto; position: relative; display: flex; align-items: center; }
.hero-search__cat::before { content: ""; position: absolute; left: 0; top: 12px; bottom: 12px; border-left: 1px solid var(--line); }
.hero-search__cat::after { content: ""; position: absolute; right: 16px; width: 10px; height: 10px; pointer-events: none; background: var(--p-muted); -webkit-mask: var(--caret) center / contain no-repeat; mask: var(--caret) center / contain no-repeat; }
.hero-search select { -webkit-appearance: none; appearance: none; width: 190px; padding: 0 40px 0 18px; cursor: pointer; }
.hero-search .btn { flex: none; height: 48px; padding: 0 var(--s-5); }
.hero-search .btn::after { display: none; }
.hero-search select:focus-visible { text-decoration: underline; text-decoration-color: var(--p-accent); text-underline-offset: 6px; text-decoration-thickness: 2px; }
:root { --caret: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M2.5 4.5 6 8l3.5-3.5' fill='none' stroke='black' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E"); }
.field-select { -webkit-appearance: none; appearance: none; height: 44px; padding: 0 36px 0 14px; border-radius: var(--r-md); border: 1px solid var(--line-strong); color: var(--ink); font-size: 15px; background: var(--p-surface) no-repeat right 14px center / 10px; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M2.5 4.5 6 8l3.5-3.5' fill='none' stroke='%237a6458' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E"); }
@media (max-width: 1023px) { .hero-search { max-width: none; } }
/* too narrow for one row (phones, and the half-width hero column at 1024-1199): wrap into a card, button concentric in it */
@media (max-width: 639px), (min-width: 1024px) and (max-width: 1199px) {
  .hero-search { flex-wrap: wrap; border-radius: var(--r-lg); gap: 4px 0; }
  .hero-search__q { flex: 1 1 100%; border-bottom: 1px solid var(--line); }
  .hero-search__cat { flex: 1 1 0; }
  .hero-search__cat::before { display: none; }
  .hero-search select { width: 100%; padding-left: 16px; }
}
@media (max-width: 639px) {
  .hero-search__q { padding-left: 12px; }
  .hero-search select { padding-left: 12px; }
  .hero-search .btn { padding: 0 var(--s-4); }
}
.hero__proof { display: flex; align-items: center; gap: 6px; font-size: var(--t-small); color: var(--muted); }
.hero__proof svg { flex: none; width: 16px; height: 16px; align-self: flex-start; margin-top: .2em; }

/* categories: a bento. Konser large on the left half, two photo-top cards, two photo-side cards */
#kategori .section-head { max-width: none; }
#kategori .mo-lt__type { font-size: clamp(44px, 6.4vw, 96px); }
.kat-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); grid-template-rows: 236px 150px; gap: var(--card-gap); }
.kat-card { position: relative; display: flex; flex-direction: column; gap: 0; padding: 0; border: 0; min-width: 0; color: inherit; text-decoration: none; background: var(--p-surface); border-radius: var(--r-lg); overflow: hidden; transition: transform .25s var(--ease); }
.kat-card:hover { transform: translateY(-2px); }
.kat-card__frame { display: block; overflow: hidden; flex: 1 1 0; min-height: 0; }
.kat-card__frame img { width: 100%; height: 100%; object-fit: cover; transition: transform .4s var(--ease); }
.kat-card:hover .kat-card__frame img { transform: scale(1.03); }
.kat-card h3 { margin: var(--s-3) var(--s-4) 2px; font-size: var(--t-card); }
.kat-card p { margin: 0 var(--s-4) var(--s-4); color: var(--muted); font-size: var(--t-small); }
.kat-card--big { grid-column: 1 / span 2; grid-row: 1 / span 2; }
.kat-card--big h3 { font-size: calc(var(--t-card) * 1.25); }
.kat-card--side { flex-direction: row; align-items: center; }
.kat-card--side .kat-card__frame { flex: 0 0 42%; align-self: stretch; }
.kat-card--side h3 { margin-top: 0; }
.kat-card__text { min-width: 0; flex: none; }
.kat-card--side .kat-card__text { flex: 1 1 0; }
@media (min-width: 1024px) and (max-width: 1279px) {
  .kat-grid { grid-template-rows: auto auto; }
  .kat-card:not(.kat-card--big) .kat-card__frame { flex: none; aspect-ratio: 16 / 9; }
  .kat-card--side { flex-direction: column; align-items: stretch; }
  .kat-card--side h3 { margin-top: var(--s-3); }
}
@media (max-width: 1023px) {
  .kat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: none; grid-auto-rows: auto; }
  .kat-card--big { grid-column: 1 / -1; grid-row: auto; }
  .kat-card__frame { flex: none; aspect-ratio: 16 / 9; }
  .kat-card--big .kat-card__frame { aspect-ratio: 21 / 9; }
  .kat-card--side { flex-direction: column; align-items: stretch; }
  .kat-card--side .kat-card__frame { flex: none; }
  .kat-card--side h3 { margin-top: var(--s-3); }
}
@media (max-width: 639px) { .kat-card:not(.kat-card--big) .kat-card__frame { aspect-ratio: 2 / 1; } .kat-card:not(.kat-card--big) p { display: none; } .kat-card h3 { margin-bottom: var(--s-3); } .kat-card--big p { margin-bottom: var(--s-4); } }

/* catalogue: 6 across at 1440, two rows a screen */
.chips { display: flex; flex-wrap: wrap; gap: var(--s-2); }
.chips { gap: var(--s-2) var(--s-5); }
.chips-form { display: none; }
.chip { display: inline-flex; align-items: center; min-height: 40px; color: var(--muted); font-size: 15px; text-decoration: none; border-bottom: 2px solid transparent; }
.chip:hover { color: var(--ink); }
.chip[aria-current] { color: var(--ink); font-weight: 600; border-bottom-color: var(--brand-link); }
.search-echo { margin: 0 0 4px; font-size: var(--t-body); }
.search-count { margin: 0 0 var(--s-4); }
.ev-grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: var(--card-gap); }
.ev-link { display: block; color: inherit; text-decoration: none; min-width: 0; }
.ev-card { height: 100%; padding: 0 0 var(--s-3); gap: var(--s-2); overflow: hidden; border: 0; box-shadow: 0 1px 0 rgb(43 29 22 / .06); transition: transform .25s var(--ease), box-shadow .25s var(--ease); }
.ev-link:hover .ev-card { transform: translateY(-2px); box-shadow: 0 18px 36px -24px rgb(43 29 22 / .45); }
.ev-card__frame { display: block; height: 84px; overflow: hidden; }
.ev-card__frame img { width: 100%; height: 100%; object-fit: cover; transition: transform .4s var(--ease); }
.ev-link:hover .ev-card__frame img { transform: scale(1.03); }
.ev-card__head { display: flex; flex-direction: column; align-items: stretch; padding-inline: var(--s-4); gap: 6px; }
.ev-card__title { font-size: 14px; line-height: 1.3; font-weight: 500; overflow-wrap: anywhere; }
.ev-card__meta { display: grid; gap: 2px; font-size: 12px; }
.ev-card__row { display: flex; align-items: center; gap: 5px; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ev-card__foot { margin-top: auto; padding-inline: var(--s-4); padding-top: 0; font-size: 13px; background: transparent; border: 0; }
.ev-card__price { font-weight: 600; color: var(--brand-link); }
.ev-card.card { border: 0; border-radius: var(--r-lg); background: var(--p-surface); }
.group > .ev-grid + .pager, .group > .pager { margin-top: var(--s-6); }
.pager { display: flex; align-items: center; justify-content: space-between; gap: var(--s-4); }
.pager__links { display: flex; gap: var(--s-3); }
@media (max-width: 1023px) { .ev-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
@media (max-width: 639px) {
  /* a phone: the 24 events as a list (title, date and city, price); the first of each screen keeps its photo */
  /* the category filter stays as a select and a button on one line (six tabs do not fit); the intro line goes
     (the h2 already says "terdekat"), so the 24 rows, two photos and the filter still fit the section's two screens */
  #event .section-head--row { flex-direction: column; align-items: stretch; gap: var(--s-3); }
  #event .section-head p, .chips { display: none; }
  .chips-form { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: var(--s-3); }
  .chips-form .field-select { min-width: 0; width: 100%; }
  .ev-grid { grid-template-columns: minmax(0, 1fr); gap: 0; }
  .ev-card.card { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; column-gap: 12px; row-gap: 2px; min-height: 44px; padding: 4px 0; border-radius: 0; background: transparent; box-shadow: none; border-bottom: 1px solid var(--line); }
  .ev-link:hover .ev-card { transform: none; box-shadow: none; }
  .ev-card__frame { display: none; }
  .ev-link:first-child .ev-card__frame { display: block; grid-column: 1 / -1; height: 124px; margin-bottom: 6px; border-radius: var(--r-md); }
  .ev-card__head { display: contents; }
  .ev-card__head > div:first-child { display: none; }
  .ev-card__title { grid-column: 1 / -1; font-size: 13.5px; line-height: 1.2; }
  .ev-card .ev-card__meta { grid-column: 1; display: flex; flex-wrap: wrap; gap: 0 10px; min-width: 0; line-height: 1.2; }
  .ev-card .ev-card__foot { grid-column: 2; margin: 0; padding: 0; font-size: 12.5px; line-height: 1.2; }
  .ev-card__foot > span:first-child { display: none; }
  .pager { flex-wrap: wrap; } .group > .ev-grid + .pager { margin-top: var(--s-4); }
}

/* how to buy and cities: text beside one photograph, both on the grid lines */
.split-row { align-items: stretch; }
.split-photo { margin: 0; border-radius: var(--r-lg); overflow: hidden; min-height: 280px; }
.split-photo img { width: 100%; height: 100%; object-fit: cover; }
.steps { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--s-5); align-content: start; }
.step { display: grid; grid-template-columns: 44px 1fr; gap: var(--s-4); align-items: start; padding: var(--s-5); background: var(--p-surface); border-radius: var(--r-md); }
.step__icon { display: inline-grid; place-items: center; width: 44px; height: 44px; border-radius: 999px; background: var(--action); color: var(--action-ink); }
.step h3 { margin: 0 0 4px; font-size: var(--t-card); }
.step p { margin: 0; color: var(--ink); font-size: var(--t-small); }
.kota.rows { align-self: start; }
.kota.rows li { display: flex; justify-content: space-between; gap: var(--s-5); padding-block: 12px; }
.kota .rows__value { color: var(--muted); text-align: right; }
@media (max-width: 639px) { #kota .split-photo { min-height: 0; max-height: none; height: 470px; } .kota.rows li { flex-direction: column; gap: 2px; } .kota .rows__value { text-align: left; max-width: none; } }
@media (max-width: 1023px) { .split-photo { min-height: 220px; max-height: 300px; } }
@media (max-width: 1279px) { .kota .rows__value { white-space: normal; } }
`;
