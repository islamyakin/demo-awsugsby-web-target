import { Badge, Button } from '@cloudflare/kumo';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { pool, toId } from '@/lib/db';
import { lookup, rupiah, tanggal } from '@/lib/utils';

const STATUS = { PENDING: 'Menunggu pembayaran', PAID: 'Lunas', CANCELLED: 'Dibatalkan' };
const statusLabel = (s) => lookup(STATUS, s) ?? String(s);
const statusVariant = (s) => (s === 'PAID' ? 'success' : s === 'PENDING' ? 'warning' : 'secondary');

export async function generateMetadata({ params }) {
  const { id } = await params;
  return { title: `Pesanan #${String(id)} · KarcisUrang` };
}

export default async function OrderDetail({ params }) {
  const { id } = await params;
  const oid = toId(id);

  // A01:2025 Broken Access Control — IDOR: any order is shown by id, no check that it belongs to the user_id cookie.
  const order = oid === null ? null : (await pool.query(
    'SELECT o.*, e.title, e.date, e.city, e.venue FROM orders o LEFT JOIN events e ON e.id = o.event_id WHERE o.id = $1',
    [oid],
  )).rows[0];

  if (!order) {
    return (
      <main id="top">
        <style>{DETAIL_CSS}</style>
        <section className="section" aria-labelledby="nf-h">
          <div className="wrap wrap--narrow">
            <div className="section-head">
              <h1 id="nf-h">Pesanan tidak ditemukan</h1>
              <p>Nomor pesanan itu tidak ada. Cek lagi nomornya di Tiket Saya.</p>
            </div>
            <p className="order-actions">
              <a className="btn btn--primary" href="/orders">Lihat Tiket Saya
                <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true"><path className="m-arrow__stem" d="M1 6h8" /><path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" /></svg>
              </a>
            </p>
          </div>
        </section>
      </main>
    );
  }

  const isPending = order.status === 'PENDING';
  const rows = [
    ['Event', order.title ? <a className="link" href={`/events/${encodeURIComponent(String(order.event_id))}`}>{String(order.title)}</a> : `Event #${String(order.event_id)}`],
    ['Tanggal event', order.date ? tanggal(order.date) : '—'],
    ['Venue', order.venue ? `${String(order.venue)}, ${String(order.city)}` : '—'],
    ['Kelas tiket', String(order.tier)],
    ['Jumlah tiket', String(order.qty)],
    ['Harga satuan', rupiah(order.unit_price)],
    ['Kode promo', order.promo ? String(order.promo) : '—'],
    ['Diskon', `${String(order.discount ?? 0)}%`],
    ['Total', <b className="order-total">{rupiah(order.total)}</b>],
    ['Status', <Badge variant={statusVariant(order.status)}>{statusLabel(order.status)}</Badge>],
    ['Dibuat', order.created_at ? tanggal(order.created_at) : '—'],
  ];

  return (
    <main id="top">
      <style>{DETAIL_CSS}</style>
      <section className="section" aria-labelledby="od-h">
        <div className="wrap wrap--narrow">
          <div className="section-head">
            <h1 id="od-h">Pesanan #{String(order.id)}</h1>
            {isPending && <p>Pesanan dibuat. Statusnya Menunggu pembayaran sampai kamu bayar.</p>}
          </div>

          <ul className="rows order-rows">
            {rows.map(([name, value], i) => (
              <li key={i}>
                <span className="rows__name">{name}</span>
                <span className="rows__value">{value}</span>
              </li>
            ))}
          </ul>

          <Card className="pay-card">
            <CardHeader>
              <CardTitle>Pembayaran</CardTitle>
              {isPending ? (
                <CardDescription>Bayar {rupiah(order.total)} supaya status pesanan ini jadi Lunas.</CardDescription>
              ) : order.status === 'PAID' ? (
                <CardDescription>Pembayaran untuk pesanan ini sudah diterima.</CardDescription>
              ) : order.status === 'CANCELLED' ? (
                <CardDescription>Pesanan ini dibatalkan, jadi tidak ada pembayaran yang perlu dilakukan.</CardDescription>
              ) : (
                <CardDescription>Status pembayaran: {statusLabel(order.status)}.</CardDescription>
              )}
            </CardHeader>
            {isPending && (
              <div className="pay-card__body">
                {/* Native form, works without JS: simulates the payment gateway redirect back to KarcisUrang. */}
                <form method="POST" action="/api/payments/callback">
                  <input type="hidden" name="order_id" value={String(order.id)} />
                  <input type="hidden" name="status" value="PAID" />
                  {/* A08:2025 Software or Data Integrity Failures — the "signature" is any opaque string; the callback never verifies it before marking the order PAID. */}
                  <input type="hidden" name="signature" value={`sig_${String(order.id)}`} />
                  <Button type="submit" variant="primary" className="btn btn--primary">Bayar sekarang<svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true"><path className="m-arrow__stem" d="M1 6h8" /><path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" /></svg></Button>
                </form>
              </div>
            )}
          </Card>

          <p className="order-actions">
            <a className="link" href="/orders">Lihat Tiket Saya</a>
          </p>
        </div>
      </section>
    </main>
  );
}

const DETAIL_CSS = `
.wrap--narrow { max-width: 680px; }
.order-actions { margin-top: var(--s-6); }
.order-rows.rows { border: 1px solid var(--line); border-radius: var(--r-md); overflow: hidden; }
.order-rows.rows li { display: flex; justify-content: space-between; align-items: center; gap: var(--s-5); padding: 13px 18px; border-bottom: 1px solid var(--line); }
.order-rows.rows li:last-child { border-bottom: 0; }
.order-rows .rows__name { color: var(--muted); font-size: var(--t-small); }
.order-rows .rows__value { text-align: right; }
.order-total { font-size: var(--t-card); color: var(--ink); }
.pay-card { margin-top: var(--s-6); }
.pay-card__body { padding: 0 var(--s-5) var(--s-5); }
`;
