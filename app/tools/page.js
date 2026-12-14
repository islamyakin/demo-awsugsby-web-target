import { Button, Input, Text } from '@cloudflare/kumo';
import { GlobeIcon, PulseIcon } from '@phosphor-icons/react/ssr';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function Tools() {
  return (
    <main className="space-y-4">
      <Text variant="heading" size="lg" as="h1">Network Tools</Text>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Ping host</CardTitle>
            <CardDescription>Cek koneksi ke server.</CardDescription>
          </CardHeader>
          <CardContent>
            <form action="/api/ping" className="flex items-end gap-2">
              <div className="flex-1"><Input label="Host" name="host" defaultValue="127.0.0.1" /></div>
              <Button type="submit" variant="primary" icon={<PulseIcon />}>Ping</Button>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Preview URL</CardTitle>
            <CardDescription>Ambil isi halaman dari URL.</CardDescription>
          </CardHeader>
          <CardContent>
            <form action="/api/fetch" className="flex items-end gap-2">
              <div className="flex-1"><Input label="URL" name="url" defaultValue="https://example.com" /></div>
              <Button type="submit" variant="primary" icon={<GlobeIcon />}>Fetch</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
