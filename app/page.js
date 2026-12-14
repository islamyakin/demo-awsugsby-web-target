import { Badge, Button, Empty, Input, Text } from '@cloudflare/kumo';
import { MagnifyingGlassIcon, PackageIcon, WarningCircleIcon } from '@phosphor-icons/react/ssr';
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { db } from '@/lib/db';

export default async function Home({ searchParams }) {
  const q = (await searchParams).q ?? '';
  let rows = [], error = null;
  try {
    // A03 SQL injection: q concatenated into the query.
    rows = db.prepare(`SELECT name, price, description FROM products WHERE name LIKE '%${q}%'`).all();
  } catch (e) {
    error = e.message; // A05 verbose errors
  }
  return (
    <main className="space-y-6">
      <div>
        <Text variant="heading" size="lg" as="h1">Merchandise Komunitas Cloud</Text>
        <Text variant="secondary" as="p">Kaos, stiker, dan perlengkapan untuk para engineer Surabaya.</Text>
      </div>
      <form className="flex gap-2">
        <div className="flex-1">
          <Input name="q" defaultValue={q} aria-label="Cari" placeholder="Cari produk..." />
        </div>
        <Button type="submit" variant="primary" icon={<MagnifyingGlassIcon />}>Cari</Button>
      </form>
      {/* A03 reflected XSS */}
      {q && <p dangerouslySetInnerHTML={{ __html: `Hasil pencarian untuk: <b>${q}</b>` }} />}
      {error && (
        <Alert variant="destructive">
          <WarningCircleIcon weight="fill" />
          <AlertTitle>SQL error</AlertTitle>
          <AlertDescription><pre className="font-mono whitespace-pre-wrap">SQL error: {error}</pre></AlertDescription>
        </Alert>
      )}
      {rows.length === 0 && !error ? (
        <Empty icon={<PackageIcon size={32} />} title="Produk tidak ditemukan" description="Coba kata kunci lain." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((r, i) => (
            <Card key={i}>
              <CardHeader>
                <CardTitle>{r.name}</CardTitle>
                <CardAction><Badge variant="success">Rp{r.price}</Badge></CardAction>
                <CardDescription>{r.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex h-28 items-center justify-center rounded-md bg-kumo-recessed mx-4">
                <PackageIcon size={40} className="text-kumo-subtle" />
              </CardContent>
              <CardFooter>
                <Button variant="secondary" className="w-full">Tambah ke keranjang</Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
