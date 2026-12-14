import { cookies } from 'next/headers';
import { Badge, Empty, Text } from '@cloudflare/kumo';
import { CheckCircleIcon, ClockCounterClockwiseIcon, LockIcon, ReceiptIcon, TicketIcon, UsersIcon, WarningCircleIcon } from '@phosphor-icons/react/ssr';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import UsersTable from '@/components/users-table';
import { pool } from '@/lib/db';
import { ROLES } from '@/lib/rbac';
import { lookup, rupiah } from '@/lib/utils';

export const metadata = { title: 'Panel admin · KarcisUrang' };

const STATUS = { PENDING: 'Menunggu pembayaran', PAID: 'Lunas', CANCELLED: 'Dibatalkan' };

export default async function Admin({ searchParams }) {
  const c = await cookies();
  // A01:2025 Broken Access Control — trusts the client "role" cookie. Set role=admin in the browser and you're in.
  if (c.get('role')?.value !== 'admin') {
    return (
      <main id="top">
        <style>{ADMIN_CSS}</style>
        <section className="section" aria-labelledby="deny-h">
          <div className="wrap admin-deny">
            <Alert variant="destructive">
              <LockIcon weight="fill" />
              <AlertTitle id="deny-h">Khusus admin</AlertTitle>
              <AlertDescription>
                Halaman ini hanya untuk akun dengan role admin. (role kamu: {c.get('role')?.value ?? 'guest'})
              </AlertDescription>
            </Alert>
            <a className="btn btn--primary" href="/login">
              Login
              <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
                <path className="m-arrow__stem" d="M1 6h8" />
                <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
              </svg>
            </a>
          </div>
        </section>
      </main>
    );
  }

  const sp = await searchParams;
  const ok = sp?.ok === 'role';
  const error = typeof sp?.error === 'string' ? sp.error : '';
  const { rows: users } = await pool.query('SELECT * FROM users ORDER BY id');
  const { n: eventCount } = (await pool.query('SELECT COUNT(*) AS n FROM events')).rows[0];
  // Recent orders across every account — no per-user scoping (this is the admin view).
  const { rows: orders } = await pool.query(
    'SELECT o.*, e.title FROM orders o LEFT JOIN events e ON e.id = o.event_id ORDER BY o.id DESC LIMIT 20'
  );
  // A09:2025 Security Logging and Alerting Failures — the log shows plaintext passwords from successful logins; failed logins never appear, so there is nothing to alert on.
  const { rows: audit } = await pool.query(
    'SELECT id, at::text AS at, event, detail FROM audit_log ORDER BY id DESC LIMIT 50'
  );

  return (
    <main id="top">
      <style>{ADMIN_CSS}</style>

      <section className="section" style={{ '--h': 1 }} data-enter aria-labelledby="admin-h">
        <div className="wrap">
          <div className="section-head">
            <h1 id="admin-h">Panel admin</h1>
            <p>Akun, pesanan terbaru, dan log aktivitas KarcisUrang di satu halaman.</p>
          </div>

          {ok && (
            <Alert className="admin-flash">
              <CheckCircleIcon weight="fill" />
              <AlertTitle>Role pengguna diperbarui.</AlertTitle>
              <AlertDescription>Role baru berlaku saat pengguna itu login lagi.</AlertDescription>
            </Alert>
          )}
          {error && (
            <Alert variant="destructive" className="admin-flash">
              <WarningCircleIcon weight="fill" />
              <AlertTitle>Role tidak diubah.</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="grid admin-stats">
            <Card className="span-6 admin-stat">
              <CardHeader>
                <div className="admin-stat__ico"><TicketIcon weight="fill" /></div>
                <CardTitle>{Number(eventCount).toLocaleString('id-ID')} event</CardTitle>
                <CardDescription>Event yang sedang dijual.</CardDescription>
              </CardHeader>
            </Card>
            <Card className="span-6 start-7 admin-stat">
              <CardHeader>
                <div className="admin-stat__ico"><UsersIcon weight="fill" /></div>
                <CardTitle>{users.length} akun</CardTitle>
                <CardDescription>
                  {Object.entries(ROLES).map(([r, label]) => `${users.filter((u) => u.role === r).length} ${label}`).join(' · ')}
                </CardDescription>
              </CardHeader>
            </Card>
          </div>

          <div className="admin-sub">
            <h2 id="users-h" className="admin-sub__h">Pengguna</h2>
            <Text variant="secondary" as="p">Semua akun terdaftar dengan role-nya. Ubah role lewat kolom terakhir.</Text>
          </div>
          <div className="admin-table fill" role="region" aria-labelledby="users-h" tabIndex={0}>
            {/* Pass a plain-object copy of every row to the client table component. */}
            <UsersTable users={users.map((u) => ({ ...u }))} roles={{ ...ROLES }} />
          </div>
        </div>
      </section>

      <section className="section" style={{ '--h': 1 }} aria-labelledby="orders-h">
        <div className="wrap">
          <div className="section-head">
            <ReceiptIcon className="admin-head__ico" aria-hidden="true" />
            <h2 id="orders-h">Pesanan terbaru</h2>
            <p>Pesanan terakhir dari semua akun, yang terbaru di atas.</p>
          </div>
          {orders.length === 0 ? (
            <Empty icon={<ReceiptIcon size={32} />} title="Belum ada pesanan" description="Pesanan dari semua akun akan muncul di sini." />
          ) : (
            <div className="admin-table fill" role="region" aria-labelledby="orders-h" tabIndex={0}>
              <table className="dtable">
                <thead>
                  <tr>
                    <th>No. pesanan</th><th>Akun</th><th>Event</th><th>Kelas tiket</th>
                    <th className="num">Jumlah</th><th className="num">Total</th><th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td><a className="link" href={`/orders/${o.id}`}>#{String(o.id)}</a></td>
                      <td className="mono">{String(o.user_id)}</td>
                      <td>{o.title ? String(o.title) : <span className="muted">event #{String(o.event_id)}</span>}</td>
                      <td>{String(o.tier)}</td>
                      <td className="num">{String(o.qty)}</td>
                      <td className="num">{rupiah(o.total)}</td>
                      <td><span className={`pill pill--${o.status === 'PAID' ? 'ok' : o.status === 'PENDING' ? 'wait' : 'raw'}`}>{lookup(STATUS, o.status) ?? String(o.status)}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <section className="section" style={{ '--h': 1 }} aria-labelledby="log-h">
        <div className="wrap">
          <div className="section-head">
            <ClockCounterClockwiseIcon className="admin-head__ico" aria-hidden="true" />
            <h2 id="log-h">Log aktivitas</h2>
            <p>Setiap login yang berhasil tercatat di sini dengan waktunya.</p>
          </div>
          {audit.length === 0 ? (
            <Empty icon={<ClockCounterClockwiseIcon size={32} />} title="Log masih kosong" description="Aktivitas login yang berhasil akan tercatat di sini." />
          ) : (
            <div className="admin-table fill" role="region" aria-labelledby="log-h" tabIndex={0}>
              <table className="dtable">
                <thead>
                  <tr><th>ID</th><th>Waktu</th><th>Aktivitas</th><th>Detail</th></tr>
                </thead>
                <tbody>
                  {audit.map((a) => (
                    <tr key={a.id}>
                      <td className="mono">{String(a.id)}</td>
                      <td className="mono">{String(a.at)}</td>
                      <td><Badge variant="secondary">{String(a.event)}</Badge></td>
                      <td className="mono log-detail">{String(a.detail)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Text variant="secondary" as="p" className="admin-note">Menampilkan {audit.length} entri terakhir.</Text>
        </div>
      </section>
    </main>
  );
}

const ADMIN_CSS = `
.admin-deny { max-width: 560px; display: grid; gap: var(--s-5); justify-items: start; }
.admin-stats { row-gap: var(--s-5); }
.admin-stat__ico { display: inline-grid; place-items: center; width: 40px; height: 40px; border-radius: var(--r-sm); border: 1px solid var(--line); color: var(--accent); margin-bottom: var(--s-2); font-size: 20px; }
.admin-head__ico { color: var(--accent); font-size: 22px; margin-bottom: var(--s-2); }
.admin-table { overflow-x: auto; border: 1px solid var(--line); border-radius: var(--r-md); background: var(--surface); }
.dtable { width: 100%; border-collapse: collapse; font-size: var(--t-small); }
.dtable th, .dtable td { text-align: left; padding: 12px 16px; border-bottom: 1px solid var(--line); white-space: nowrap; vertical-align: top; }
.dtable thead th { color: var(--muted); font-weight: 500; font-size: var(--t-label); letter-spacing: .02em; text-transform: uppercase; }
.dtable tbody tr:last-child td { border-bottom: 0; }
.dtable .num { text-align: right; }
.dtable .mono { font-family: var(--font-mono, monospace); color: var(--muted); }
.dtable .muted { color: var(--muted); }
.dtable .log-detail { white-space: pre-wrap; max-width: 520px; color: var(--ink); }
.pill { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 500; border: 1px solid var(--line); }
.pill--ok { background: var(--accent); color: var(--accent-ink); border-color: var(--accent); }
.pill--wait { color: var(--muted); }
.pill--raw { color: var(--ink); }
.admin-note { margin-top: var(--s-3); font-size: var(--t-small); }
.admin-flash { margin-bottom: var(--s-4); }
.admin-stat [data-slot="card-header"] { grid-template-columns: auto 1fr; column-gap: var(--s-3); align-items: center; }
.admin-stat .admin-stat__ico { grid-row: span 2; margin-bottom: 0; }
.admin-sub { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--s-2) var(--s-4); margin: var(--s-6) 0 var(--s-3); }
.admin-sub__h { font-size: var(--t-h3, 24px); }
/* one screen per section: a long table scrolls inside its frame instead of running into the next section */
main .section .wrap > .admin-table.fill { flex: 0 1 auto; min-height: 0; overflow: auto; }
.dtable thead th { position: sticky; top: 0; background: var(--surface); z-index: 1; }
.role-form { display: flex; align-items: center; gap: var(--s-2); }
.role-form__select { height: 36px; padding: 0 10px; border-radius: var(--r-sm); border: 1px solid var(--line-strong); background: var(--p-surface); color: var(--ink); font-size: 14px; }
`;
