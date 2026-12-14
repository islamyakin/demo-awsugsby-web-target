import { Badge, Input, Text } from '@cloudflare/kumo';
import { CheckCircleIcon, SignInIcon, UserCircleIcon, WarningCircleIcon } from '@phosphor-icons/react/ssr';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { pool } from '@/lib/db';
import { can, currentUser, ROLES } from '@/lib/rbac';
import { lookup } from '@/lib/utils';

export const metadata = { title: 'Akun · KarcisUrang' };

const ARROW = (
  <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
    <path className="m-arrow__stem" d="M1 6h8" />
    <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
  </svg>
);

export default async function Account({ searchParams }) {
  const sp = await searchParams;
  // /api/account redirects with ?ok=1; ?saved=1 is accepted too.
  const saved = sp.ok === '1' || sp.saved === '1';
  const error = sp.error ? String(sp.error) : '';
  const me = await currentUser();

  if (!me) {
    return (
      <main id="top">
        <style>{ACCOUNT_CSS}</style>
        <section className="section" aria-labelledby="acc-h">
          <div className="wrap state-view">
            <div className="section-head"><h1 id="acc-h">Akun</h1></div>
            <Alert>
              <SignInIcon weight="fill" />
              <AlertTitle>Login dulu untuk melihat akunmu.</AlertTitle>
              <AlertDescription>Nama dan email tersimpan per akun KarcisUrang.</AlertDescription>
            </Alert>
            <p className="acc__actions">
              <a className="btn btn--primary" href="/login">Login{ARROW}</a>
            </p>
          </div>
        </section>
      </main>
    );
  }

  const u = (await pool.query('SELECT id, username, email, full_name, role FROM users WHERE id = $1', [me.id])).rows[0] ?? me;
  const roleLabel = lookup(ROLES, u.role) ?? String(u.role ?? '');

  return (
    <main id="top">
      <style>{ACCOUNT_CSS}</style>
      <section className="section" aria-labelledby="acc-h">
        <div className="wrap">
          <div className="section-head">
            <h1 id="acc-h">Akun</h1>
            <p>Nama lengkap dan email bisa kamu ubah di sini. Username dan role tetap.</p>
          </div>

          {saved && (
            <Alert className="acc__alert">
              <CheckCircleIcon weight="fill" />
              <AlertTitle>Perubahan tersimpan.</AlertTitle>
              <AlertDescription>Data akun di bawah sudah yang terbaru.</AlertDescription>
            </Alert>
          )}
          {error && (
            <Alert variant="destructive" className="acc__alert">
              <WarningCircleIcon weight="fill" />
              <AlertTitle>Perubahan tidak tersimpan</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="grid acc__grid">
            <Card className="span-5 acc__card">
              <CardHeader>
                <CardTitle className="acc__title"><UserCircleIcon weight="fill" className="acc__mark" /> {String(u.full_name ?? u.username)}</CardTitle>
                <CardDescription>Data akun KarcisUrang kamu.</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="rows rows--spec">
                  <li><span className="rows__name">Username</span><span className="rows__value">{String(u.username)}</span></li>
                  <li><span className="rows__name">Role</span><span className="rows__value"><Badge variant="secondary">{roleLabel}</Badge></span></li>
                  <li><span className="rows__name">Email</span><span className="rows__value">{String(u.email ?? '')}</span></li>
                  <li><span className="rows__name">Nama lengkap</span><span className="rows__value">{String(u.full_name ?? '')}</span></li>
                </ul>
              </CardContent>
            </Card>

            <Card className="span-6 start-7 acc__card">
              <CardHeader>
                <CardTitle className="acc__title">Ubah data akun</CardTitle>
                <CardDescription>Dipakai untuk nama dan email di pesananmu.</CardDescription>
              </CardHeader>
              <CardContent>
                {can(me.role, 'account:update') ? (
                  // A01:2025 Broken Access Control — R2: the form shows two fields, but /api/account writes any users
                  // column posted (role=admin, api_key, password...), so adding <input name="role" value="admin"> escalates.
                  <form method="POST" action="/api/account" className="acc__form">
                    <div className="acc__field">
                      <label htmlFor="full_name">Nama lengkap</label>
                      <Input id="full_name" aria-label="Nama lengkap" name="full_name" defaultValue={String(u.full_name ?? '')} autoComplete="name" />
                    </div>
                    <div className="acc__field">
                      <label htmlFor="email">Email</label>
                      <Input id="email" aria-label="Email" name="email" type="email" defaultValue={String(u.email ?? '')} autoComplete="email" />
                    </div>
                    <Separator />
                    <div>
                      <button type="submit" className="btn btn--primary">Simpan perubahan{ARROW}</button>
                    </div>
                  </form>
                ) : (
                  <Text as="p" variant="secondary">Akun dengan role ini tidak bisa mengubah data. Login ulang dengan akunmu sendiri.</Text>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </main>
  );
}

const ACCOUNT_CSS = `
.acc__actions { margin-top: var(--s-6); }
.acc__alert { margin-bottom: var(--s-5); }
.acc__grid { align-items: stretch; }
.acc__card { padding-top: var(--s-5); }
.acc__title { display: flex; align-items: center; gap: 8px; font-size: var(--t-card); }
.acc__mark { color: var(--brand-link); }
.acc__card .rows__value { white-space: normal; overflow-wrap: anywhere; }
.acc__form { display: grid; gap: var(--s-4); }
.acc__field { display: grid; gap: 6px; }
.acc__field label { font-size: 13px; font-weight: 500; color: var(--muted); }
`;
