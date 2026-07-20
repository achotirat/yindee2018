import type { Metadata } from 'next';
import { googleSans } from './fonts';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { MobileContactBar } from '@/components/MobileContactBar';
import { JsonLd } from '@/components/JsonLd';
import { site } from '@/lib/site';
import { keywords, og, localBusinessJsonLd, websiteJsonLd } from '@/lib/seo';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — ${site.tagline}`, template: `%s | ${site.name}` },
  description: site.description,
  keywords,
  openGraph: og({ title: `${site.name} — ${site.tagline}`, description: site.description }),
  twitter: { card: 'summary' },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body className={`${googleSans.className} antialiased pb-16 lg:pb-0`}>
        <JsonLd data={[localBusinessJsonLd(), websiteJsonLd()]} />
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
        <MobileContactBar />
      </body>
    </html>
  );
}
