import { Badge, Input, Text } from '@cloudflare/kumo';
import { LockIcon, PencilSimpleIcon, TicketIcon } from '@phosphor-icons/react/ssr';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { pool, toId } from '@/lib/db';
import { can, currentUser, ROLES } from '@/lib/rbac';
import { lookup, rupiah, tanggal } from '@/lib/utils';

export const metadata = { title: 'Ubah event · KarcisUrang' };

const CATEGORIES = ['Konser', 'Festival', 'Seminar', 'Workshop', 'Olahraga'];
const ARROW = (
  <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
    <path className="m-arrow__stem" d="M1 6h8" />
    <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
  </svg>
);

// One-screen shell shared by the deny / not-found states.
const Notice = ({ h, sub, icon, title, body, href, cta }) => (
  <main id="top">
    <style>{EDIT_CSS}</style>
    <section className="section" style={{ '--h': 1 }} aria-labelledby="edit-h">
      <div className="wrap edit-narrow">
        <div className="section-head"><h1 id="edit-h">{h}</h1><p>{sub}</p></div>
        <Alert variant="destructive">{icon}<AlertTitle>{title}</AlertTitle><AlertDescription>{body}</AlertDescription></Alert>
        <p className="edit-actions"><a className="btn btn--primary" href={href}>{cta}{ARROW}</a></p>
      </div>
    </section>
  </main>
);

export default async function EditEvent({ params }) {
  const me = await currentUser();

  // Enforced server-side with the same permission the API checks (R1: the role is still the unsigned cookie).
  if (!can(me?.role, 'event:update:own')) {
    return (
      <Notice
        h="Akses ditolak" sub="Halaman ini untuk akun penyelenggara."
        icon={<LockIcon weight="fill" />} title="Khusus penyelenggara"
        body={`${me ? `Akun ${String(me.username)} login sebagai ${lookup(ROLES, me.role) ?? String(me.role ?? '-')}.` : 'Kamu belum login.'} Login dengan akun penyelenggara untuk mengubah event.`}
        href="/login" cta="Login"
      />
    );
  }

  const id = toId((await params).id);
  // A01:2025 Broken Access Control — R3 (page side): any event loads here by id with no organizer_id = me.id check,
  // and POST /api/organizer/events/[id] saves it the same way, so rina can rewrite dodi's events.
  const e = id && (await pool.query(
    `SELECT e.id, e.title, e.category, e.city, e.venue, e.date, e.price, e.description, u.full_name AS owner
       FROM events e LEFT JOIN users u ON u.id = e.organizer_id WHERE e.id = $1`,
    [id]
  )).rows[0];

  if (!e) {
    return (
      <Notice
        h="Event tidak ditemukan" sub="Event dengan nomor itu tidak ada di KarcisUrang."
        icon={<TicketIcon weight="fill" />} title="Tidak ada event untuk diubah"
        body="Pilih event dari daftar Event saya di dashboard."
        href="/organizer#event-saya" cta="Kembali ke dashboard"
      />
    );
  }

  const cats = CATEGORIES.includes(e.category) ? CATEGORIES : [String(e.category), ...CATEGORIES];

  return (
    <main id="top">
      <style>{EDIT_CSS}</style>
      <section className="section" style={{ '--h': 1 }} data-enter aria-labelledby="edit-h">
        <div className="wrap">
          <div className="section-head">
            <h1 id="edit-h">Ubah event</h1>
            <p>Semua kolom ikut tersimpan. Kelas tiket dan kuotanya tidak berubah.</p>
          </div>

          <div className="grid edit-grid">
            <div className="span-4 edit-side">
              <div><Badge variant="info" className="cat-badge">{String(e.category)}</Badge></div>
              <h2 className="edit-side__title">{String(e.title)}</h2>
              <ul className="rows rows--spec">
                <li><span className="rows__name">Nomor event</span><span className="rows__value">#{e.id}</span></li>
                <li><span className="rows__name">Tanggal</span><span className="rows__value">{tanggal(e.date)}</span></li>
                <li><span className="rows__name">Kota</span><span className="rows__value">{String(e.city)}</span></li>
                <li><span className="rows__name">Harga dasar</span><span className="rows__value">{rupiah(e.price)}</span></li>
                <li><span className="rows__name">Penyelenggara</span><span className="rows__value">{String(e.owner ?? '-')}</span></li>
              </ul>
              <Text as="p" variant="secondary">
                <a className="link" href={`/events/${e.id}`}>Lihat halaman event</a>
              </Text>
            </div>

            <Card className="span-8 edit-card">
              <CardHeader>
                <CardTitle className="edit-card__title"><PencilSimpleIcon weight="fill" /> Data event</CardTitle>
                <CardDescription>Perubahan langsung tampil di halaman event setelah disimpan.</CardDescription>
              </CardHeader>
              <CardContent>
                <form method="POST" action={`/api/organizer/events/${e.id}`} className="edit-form">
                  <div className="edit-field edit-field--wide">
                    <label htmlFor="title">Judul event</label>
                    <Input id="title" aria-label="Judul event" name="title" required defaultValue={String(e.title ?? '')} />
                  </div>
                  <div className="edit-field">
                    <label htmlFor="category">Kategori</label>
                    <select id="category" name="category" className="edit-select" defaultValue={String(e.category)}>
                      {cats.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="edit-field">
                    <label htmlFor="date">Tanggal</label>
                    <Input id="date" aria-label="Tanggal" name="date" type="date" required defaultValue={String(e.date ?? '')} />
                  </div>
                  <div className="edit-field">
                    <label htmlFor="city">Kota</label>
                    <Input id="city" aria-label="Kota" name="city" defaultValue={String(e.city ?? '')} />
                  </div>
                  <div className="edit-field">
                    <label htmlFor="venue">Venue</label>
                    <Input id="venue" aria-label="Venue" name="venue" defaultValue={String(e.venue ?? '')} />
                  </div>
                  <div className="edit-field">
                    <label htmlFor="price">Harga dasar (Rp)</label>
                    <Input id="price" aria-label="Harga dasar (Rp)" name="price" type="number" min="0" defaultValue={String(e.price ?? 0)} />
                  </div>
                  <div className="edit-field edit-field--wide">
                    <label htmlFor="description">Deskripsi</label>
                    <textarea id="description" name="description" rows={3} className="edit-textarea" defaultValue={String(e.description ?? '')} />
                  </div>
                  <div className="edit-field--wide edit-buttons">
                    <button type="submit" className="btn btn--primary">Simpan perubahan{ARROW}</button>
                    <a className="btn btn--secondary" href="/organizer#event-saya">Kembali ke dashboard</a>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </main>
  );
}

const EDIT_CSS = `
.edit-narrow { max-width: 720px; }
.edit-actions { margin-top: var(--s-6); }
.edit-grid { align-items: start; }
.edit-side { display: grid; gap: var(--s-4); }
.edit-side__title { margin: 0; font-size: var(--t-card); line-height: 1.3; }
.edit-card { height: 100%; }
.edit-card__title { display: flex; align-items: center; gap: 8px; }
.edit-card__title svg { color: var(--brand-link); }
.edit-form { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--s-3) var(--s-4); }
.edit-field { display: grid; gap: 6px; min-width: 0; align-content: start; }
.edit-field--wide { grid-column: 1 / -1; }
.edit-field label { font-size: 13px; font-weight: 500; color: var(--muted); }
.edit-field input { height: 40px; background: var(--p-surface); }
.edit-select, .edit-textarea { width: 100%; border-radius: var(--r-sm); border: 1px solid var(--line-strong); background: var(--p-surface); color: var(--ink); font: inherit; font-size: 15px; }
.edit-select { height: 40px; padding: 0 12px; }
.edit-textarea { padding: 8px 12px; resize: vertical; min-height: 84px; }
.edit-buttons { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-4); }
@media (max-width: 1023px) { .edit-form { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 639px) {
  .edit-form { grid-template-columns: 1fr; }
  .edit-buttons .btn { width: 100%; justify-content: center; }
}
`;
