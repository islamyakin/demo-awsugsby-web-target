import { cookies } from 'next/headers';
import { Badge, Button, Input, Text } from '@cloudflare/kumo';
import { CalendarBlankIcon, MapPinIcon, TicketIcon } from '@phosphor-icons/react/ssr';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { pool, toId } from '@/lib/db';
import { lookup, rupiah } from '@/lib/utils';

const CAT_PHOTOS = {
  Konser: ['/photos/konser-1.jpg', '/photos/konser-2.jpg', '/photos/konser-3.jpg', '/photos/konser-4.jpg'],
  Festival: ['/photos/festival-1.jpg', '/photos/festival-2.jpg', '/photos/festival-3.jpg', '/photos/festival-4.jpg'],
  Seminar: ['/photos/seminar-1.jpg', '/photos/seminar-2.jpg', '/photos/seminar-3.jpg', '/photos/seminar-4.jpg'],
  Workshop: ['/photos/workshop-1.jpg', '/photos/workshop-2.jpg', '/photos/workshop-3.jpg', '/photos/workshop-4.jpg'],
  Olahraga: ['/photos/olahraga-1.jpg', '/photos/olahraga-2.jpg', '/photos/olahraga-3.jpg', '/photos/olahraga-4.jpg'],
};
const photoFor = (cat, id) => (id === 1 ? '/photos/event-1.jpg' : (lookup(CAT_PHOTOS, cat) ?? CAT_PHOTOS.Konser)[(Number(id) || 0) % 4]);

// Long Indonesian date for the detail header ("Minggu, 20 Desember 2026"); the shared tanggal() is short.
const tanggalPanjang = (v) => {
  const d = new Date(v);
  return typeof v !== 'string' || isNaN(d) ? String(v) : d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
};

async function getEvent(id) {
  if (id === null) return null;
  // Bound parameter: ids from the URL are validated by toId() then passed as $1.
  const ev = (await pool.query('SELECT id, title, category, city, venue, date, price, description FROM events WHERE id = $1', [id])).rows[0];
  if (!ev) return null;
  const tiers = (await pool.query('SELECT id, name, price, quota FROM ticket_tiers WHERE event_id = $1 ORDER BY price, id', [id])).rows;
  return { ev, tiers };
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const ev = (await getEvent(toId(id)))?.ev;
  return { title: ev ? `${ev.title} · KarcisUrang` : 'Event tidak ditemukan · KarcisUrang' };
}

export default async function EventDetail({ params }) {
  const { id } = await params;
  const data = await getEvent(toId(id));

  if (!data) {
    return (
      <main id="top">
        <section className="section" aria-labelledby="nf-h">
          <div className="wrap ev-notfound">
            <TicketIcon size={40} aria-hidden="true" />
            <h1 id="nf-h">Event tidak ditemukan</h1>
            <p>Event dengan nomor itu tidak ada di KarcisUrang. Cari judulnya dari halaman depan.</p>
            <a className="btn btn--primary" href="/#event">Cari tiket
              <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true"><path className="m-arrow__stem" d="M1 6h8" /><path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" /></svg>
            </a>
          </div>
        </section>
      </main>
    );
  }

  const { ev, tiers } = data;
  // A07:2025 Authentication Failures — identity read from the unsigned user_id cookie (only to toggle the login hint).
  const loggedIn = Boolean((await cookies()).get('user_id')?.value);

  return (
    <main id="top">
      <style>{DETAIL_CSS}</style>

      {/* ---- Event header: big photo + info ---- */}
      <section className="section" data-enter aria-labelledby="ev-h">
        <div className="wrap">
          <div className="grid ev-head">
            <div className="span-6 ev-photo"><img src={photoFor(ev.category, ev.id)} alt={`Foto event ${String(ev.title)}`} /></div>
            <div className="span-6 ev-info">
              <Badge variant="info" className="cat-badge">{String(ev.category)}</Badge>
              <h1 id="ev-h">{String(ev.title)}</h1>
              <ul className="ev-meta">
                <li><CalendarBlankIcon aria-hidden="true" /> <span>{tanggalPanjang(ev.date)}</span></li>
                <li><MapPinIcon aria-hidden="true" /> <span>{String(ev.venue)}, {String(ev.city)}</span></li>
                <li><TicketIcon aria-hidden="true" /> <span>Mulai {rupiah(ev.price)}</span></li>
              </ul>
              {/* Tentang event sits in the header column: a two-line description does not fill a screen of its own */}
              <div className="ev-about">
                <h2 id="about-h">Tentang event</h2>
                <p className="ev-desc">{String(ev.description)}</p>
              </div>
              <a className="link" href="/#event">Lihat event lain</a>
            </div>
          </div>
        </div>
      </section>

      {/* ---- Pesan tiket: one native checkout form per tier ---- */}
      <section className="section" aria-labelledby="order-h">
        <div className="wrap">
          <div className="section-head">
            <h2 id="order-h">Pesan tiket</h2>
            <p>Pilih kelas dan jumlah tiket. Total akhir tampil di halaman pesanan.</p>
          </div>

          {!loggedIn && (
            <p className="ev-loginhint">
              <Text variant="secondary" as="span">Login dulu supaya pesananmu tersimpan di Tiket Saya.</Text>
              <a className="link" href="/login">Login</a>
            </p>
          )}

          <div className="tiers">
            {tiers.map((t) => (
              <Card className="tier" key={t.id}>
                <CardHeader>
                  <CardTitle>{String(t.name)}</CardTitle>
                  <CardDescription className="tier__meta">
                    <span className="tier__price">{rupiah(t.price)}</span>
                    <span className="tier__quota">Kuota {Number(t.quota).toLocaleString('id-ID')} tiket</span>
                  </CardDescription>
                </CardHeader>
                {/* Native HTML checkout form: works without JS, server redirects to the new order. */}
                <form className="tier__form" method="POST" action="/api/orders">
                  <input type="hidden" name="event_id" value={ev.id} />
                  <input type="hidden" name="tier" value={String(t.name)} />
                  {/* A06:2025 Insecure Design — unit price travels in a hidden input and the server trusts it (qty unchecked, quota never decremented) */}
                  <input type="hidden" name="price" value={t.price} />
                  <div className="tier__field">
                    <label htmlFor={`qty-${t.id}`}>Jumlah tiket</label>
                    <Input id={`qty-${t.id}`} aria-label="Jumlah tiket" name="qty" type="number" min="1" defaultValue="1" />
                  </div>
                  <div className="tier__field">
                    <label htmlFor={`promo-${t.id}`}>Kode promo (opsional)</label>
                    <Input id={`promo-${t.id}`} aria-label="Kode promo (opsional)" name="promo" placeholder="AKHIRTAHUN" />
                    <span className="tier__hint">Huruf besar atau kecil sama saja.</span>
                  </div>
                  <Button type="submit" variant="primary" className="btn btn--primary">Pesan tiket<svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true"><path className="m-arrow__stem" d="M1 6h8" /><path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" /></svg></Button>
                </form>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

const DETAIL_CSS = `
.ev-head { row-gap: var(--s-6); align-items: center; }
.ev-photo { border-radius: var(--r-lg); overflow: hidden; aspect-ratio: 4 / 3; background: var(--surface); }
/* desktop: a taller photograph so the header fills its screen instead of leaving the bottom third empty */
@media (min-width: 1024px) { .ev-photo { aspect-ratio: 1 / 1; max-height: calc(100svh - 220px); width: 100%; } }
.ev-info > .link { justify-self: start; }
.ev-photo img { width: 100%; height: 100%; object-fit: cover; }
.ev-info { display: grid; gap: var(--s-3); align-content: start; }
/* Category tag: pink is the second accent, used for category badges only (never buttons/grounds). */
.cat-badge { --tag: #ff3d7f; background: var(--tag); color: var(--accent-ink); }
.ev-info h1 { margin: 0; font-size: var(--t-h1); }
.ev-meta { list-style: none; margin: var(--s-2) 0 0; padding: 0; display: grid; gap: var(--s-2); }
.ev-meta li { display: flex; align-items: center; gap: 8px; color: var(--muted); font-size: var(--t-body); }
.ev-meta li svg { color: var(--accent); flex: none; }
.ev-about { margin-top: var(--s-4); padding-top: var(--s-5); border-top: 1px solid var(--line); }
.ev-about h2 { margin: 0 0 var(--s-2); font-size: var(--t-card); }
.ev-desc { max-width: 60ch; margin: 0; color: var(--ink); font-size: var(--t-lead); line-height: 1.6; }

.ev-loginhint { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-2); margin: 0 0 var(--s-5); }

.tiers { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: var(--s-5); }
.tier { height: 100%; }
.tier__meta { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--s-2) var(--s-4); margin-top: 4px; }
.tier__price { font-size: var(--t-card); font-weight: 600; color: var(--ink); }
.tier__quota { color: var(--muted); font-size: var(--t-small); }
.tier__form { display: grid; gap: var(--s-4); padding: 0 var(--card-spacing, var(--s-5)) var(--card-spacing, var(--s-5)); }
.tier__field { display: grid; gap: 6px; }
.tier__field label { font-size: 13px; font-weight: 500; color: var(--muted); }
.tier__hint { font-size: var(--t-small); color: var(--muted); }
.tier__form button[type="submit"], .tier__form .btn { width: 100%; justify-content: center; }

.ev-notfound { display: grid; justify-items: start; gap: var(--s-3); max-width: 56ch; }
.ev-notfound > svg { color: var(--accent); }
.ev-notfound h1 { margin: 0; font-size: var(--t-h2); }
.ev-notfound p { margin: 0; color: var(--muted); }
`;
