import { cookies } from 'next/headers';
import { Text } from '@cloudflare/kumo';
import { LockIcon } from '@phosphor-icons/react/ssr';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import UsersTable from '@/components/users-table';
import { db } from '@/lib/db';

export default async function Admin() {
  const c = await cookies();
  // A01: trusts the role cookie. Set role=admin in the browser and you're in.
  if (c.get('role')?.value !== 'admin') {
    return (
      <main className="mx-auto max-w-md">
        <Alert variant="destructive">
          <LockIcon weight="fill" />
          <AlertTitle>403</AlertTitle>
          <AlertDescription>Khusus admin. (role kamu: {c.get('role')?.value ?? 'guest'})</AlertDescription>
        </Alert>
      </main>
    );
  }
  const users = db.prepare('SELECT * FROM users').all();
  return (
    <main className="space-y-4">
      <Text variant="heading" size="lg" as="h1">Admin Panel</Text>
      <Card>
        <CardHeader>
          <CardTitle>Pengguna</CardTitle>
          <CardDescription>{users.length} akun terdaftar</CardDescription>
        </CardHeader>
        <CardContent><UsersTable users={users.map((u) => ({ ...u }))} /></CardContent>
      </Card>
    </main>
  );
}
