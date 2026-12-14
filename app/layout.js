import './globals.css';
import { LinkButton, Text } from '@cloudflare/kumo';
import { CloudIcon } from '@phosphor-icons/react/ssr';
import { Separator } from '@/components/ui/separator';

export const metadata = { title: 'SBY Cloud Shop' };

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="bg-kumo-canvas text-kumo-default min-h-screen">
        <header className="bg-kumo-base">
          <nav className="mx-auto flex max-w-5xl items-center gap-1 px-6 py-3">
            <a href="/" className="mr-auto flex items-center gap-2">
              <CloudIcon size={24} weight="fill" className="text-kumo-brand" />
              <Text variant="heading" size="lg" as="span">SBY Cloud Shop</Text>
            </a>
            <LinkButton href="/" variant="ghost">Produk</LinkButton>
            <LinkButton href="/tools" variant="ghost">Tools</LinkButton>
            <LinkButton href="/admin" variant="ghost">Admin</LinkButton>
            <LinkButton href="/login" variant="primary">Login</LinkButton>
          </nav>
          <Separator />
        </header>
        <div className="mx-auto max-w-5xl px-6 py-8">{children}</div>
      </body>
    </html>
  );
}
