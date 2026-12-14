import { Banner, Button, Input } from '@cloudflare/kumo';
import { WarningCircleIcon } from '@phosphor-icons/react/ssr';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default async function Login({ searchParams }) {
  const { error } = await searchParams;
  return (
    <main className="mx-auto max-w-sm">
      <Card>
        <CardHeader>
          <CardTitle>Login</CardTitle>
          <CardDescription>Masuk ke akun SBY Cloud Shop kamu.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && <Banner variant="error" icon={<WarningCircleIcon weight="fill" />} title="Login gagal" description={error} />}
          <form method="POST" action="/api/login" className="space-y-4">
            <Input label="Username" name="username" placeholder="username" />
            <Input label="Password" name="password" type="password" placeholder="password" />
            <Button type="submit" variant="primary" className="w-full">Masuk</Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
