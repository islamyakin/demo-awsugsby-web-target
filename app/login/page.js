import { Button, Input, Text } from '@cloudflare/kumo';
import { TicketIcon, WarningCircleIcon } from '@phosphor-icons/react/ssr';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export const metadata = {
  title: 'Login · KarcisUrang',
  description: 'Masuk ke akun KarcisUrang untuk melihat Tiket Saya dan memesan event.',
};

export default async function Login({ searchParams }) {
  // A07:2025 Authentication Failures — login posts to /api/login, which sets an unsigned user_id cookie.
  const { error = '' } = await searchParams;
  return (
    <main id="top">
      <style>{LOGIN_CSS}</style>
      <section className="section login" aria-labelledby="login-h">
        <div className="wrap">
          <div className="login__col">
            <div className="section-head login__head">
              <p className="t-label">Akun KarcisUrang</p>
              <h1 id="login-h">Login ke KarcisUrang</h1>
              <p>Pakai username dan password akun KarcisUrang kamu.</p>
            </div>

            <Card className="login__card">
              <CardHeader className="login__card-head">
                <CardTitle className="login__card-title">
                  <TicketIcon weight="fill" className="login__mark" /> Masuk
                </CardTitle>
                <CardDescription>Lihat Tiket Saya dan pesan event lebih cepat.</CardDescription>
              </CardHeader>
              <CardContent>
                {/* ?error= display: whatever /api/login redirected with, shown as-is */}
                {error && (
                  <Alert variant="destructive" className="login__alert">
                    <WarningCircleIcon weight="fill" />
                    <AlertTitle>Login gagal</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                <form method="POST" action="/api/login" className="login__form">
                  <div className="login__field">
                    <label htmlFor="username">Username</label>
                    <Input id="username" aria-label="Username" name="username" placeholder="username" autoComplete="username" />
                  </div>
                  <div className="login__field">
                    <label htmlFor="password">Password</label>
                    <Input id="password" aria-label="Password" name="password" type="password" placeholder="password" autoComplete="current-password" />
                  </div>
                  <Button type="submit" variant="primary" className="btn btn--primary login__submit">Login<svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true"><path className="m-arrow__stem" d="M1 6h8" /><path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" /></svg></Button>
                </form>
              </CardContent>
            </Card>

            <p className="login__foot">
              <Text variant="secondary" as="span">Belum punya pesanan?</Text>
              <a className="link" href="/#event">Cari tiket dulu</a>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

const LOGIN_CSS = `
.login { min-height: 72vh; display: grid; align-items: center; }
.login__col { max-width: 440px; margin: 0 auto; width: 100%; }
.login__head { text-align: center; margin-bottom: var(--s-6); }
.login__head h1 { font-size: var(--t-h2); }
.login__card { padding-top: var(--s-5); }
.login__card-head { align-items: center; text-align: center; }
.login__card-title { display: flex; align-items: center; justify-content: center; gap: 8px; font-size: var(--t-card); }
.login__mark { color: var(--accent); }
.login__alert { margin-bottom: var(--s-4); }
.login__form { display: grid; gap: var(--s-4); }
.login__field { display: grid; gap: 6px; }
.login__field label { font-size: 13px; font-weight: 500; color: var(--muted); }
.login__submit { width: 100%; margin-top: var(--s-1); }
.login__foot { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 0 var(--s-2); margin-top: var(--s-5); font-size: var(--t-small); }
`;
