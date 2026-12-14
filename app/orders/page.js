import { Badge, Empty, Text } from '@cloudflare/kumo';
import { SignInIcon, TicketIcon } from '@phosphor-icons/react/ssr';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { pool } from '@/lib/db';
import { currentUser } from '@/lib/rbac';
import { lookup, rupiah } from '@/lib/utils';

export const metadata = { title: 'Tiket Saya · KarcisUrang' };

const STATUS = { PENDING: 'Menunggu pembayaran', PAID: 'Lunas', CANCELLED: 'Dibatalkan' };
const statusLabel = (s) => lookup(STATUS, s) ?? String(s);
const statusVariant = (s) => (s === 'PAID' ? 'success' : s === 'PENDING' ? 'warning' : 'secondary');

export default async function Orders() {
  // A07:2025 Authentication Failures — identity from the unsigned user_id cookie (set client-side, never verified; see currentUser()).
  const me = await currentUser();

  if (!me) {
    return (
      <main id="top">
        <style>{ORDERS_CSS}</style>
        <section className="section" aria-labelledby="ms-h">
          <div className="wrap state-view">
            <div className="section-head"><h1 id="ms-h">Tiket Saya</h1></div>
            <Alert>
              <SignInIcon weight="fill" />
              <AlertTitle>Login dulu untuk melihat pesananmu.</AlertTitle>
              <AlertDescription>Pesanan tersimpan per akun KarcisUrang.</AlertDescription>
            </Alert>
            <p className="order-actions">
              <a className="btn btn--primary" href="/login">Login
                <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true"><path className="m-arrow__stem" d="M1 6h8" /><path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" /></svg>
              </a>
            </p>
          </div>
        </section>
      </main>
    );
  }

  const { rows } = await pool.query(
    'SELECT o.*, e.title FROM orders o LEFT JOIN events e ON e.id = o.event_id WHERE o.user_id = $1 ORDER BY o.id DESC',
    [me.id],
  );

  return (
    <main id="top">
      <style>{ORDERS_CSS}</style>
      <section className="section" aria-labelledby="ms-h">
        <div className="wrap">
          <div className="section-head">
            <h1 id="ms-h">Tiket Saya</h1>
            <p>Semua pesanan dari akun {String(me.username)}, yang terbaru di atas. Pesanan yang belum dibayar bisa dibayar dari halaman pesanannya.</p>
          </div>

          {rows.length === 0 ? (
            <>
              <Empty icon={<TicketIcon size={32} />} title="Belum ada pesanan di akun ini" description="Tiket yang kamu pesan muncul di sini." />
              <p className="order-actions">
                <a className="btn btn--primary" href="/#event">Cari tiket
                  <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true"><path className="m-arrow__stem" d="M1 6h8" /><path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" /></svg>
                </a>
              </p>
            </>
          ) : (
            <div className="otable-wrap">
              <table className="otable">
                <thead>
                  <tr>
                    <th>No. pesanan</th><th>Event</th><th>Kelas tiket</th>
                    <th className="num">Jumlah tiket</th><th className="num">Total</th><th>Status</th><th />
                  </tr>
                </thead>
                <tbody>
                  {rows.map((o) => (
                    <tr key={o.id}>
                      <td className="otable__id">#{String(o.id)}</td>
                      <td>{o.title ?? <Text variant="secondary" as="span">Event #{String(o.event_id)}</Text>}</td>
                      <td>{String(o.tier)}</td>
                      <td className="num">{String(o.qty)}</td>
                      <td className="num">{rupiah(o.total)}</td>
                      <td><Badge variant={statusVariant(o.status)}>{statusLabel(o.status)}</Badge></td>
                      <td className="num"><a className="link" href={`/orders/${encodeURIComponent(String(o.id))}`}>Lihat pesanan</a></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

const ORDERS_CSS = `
.order-actions { margin-top: var(--s-6); }
.otable-wrap { overflow-x: auto; border: 1px solid var(--line); border-radius: var(--r-md); }
.otable { width: 100%; border-collapse: collapse; font-size: var(--t-body); }
.otable th, .otable td { padding: 14px 18px; text-align: left; border-bottom: 1px solid var(--line); white-space: nowrap; }
.otable thead th { font-size: var(--t-label); font-weight: 500; color: var(--muted); letter-spacing: .02em; background: var(--surface); }
.otable tbody tr:last-child td { border-bottom: 0; }
.otable tbody tr:hover td { background: var(--surface); }
.otable .num { text-align: right; }
.otable__id { font-family: var(--font-mono, monospace); color: var(--muted); }
`;
