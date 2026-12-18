import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import './sections.css';
import './pages.css';
import './portal.css';
import './cinematic.css';
import Atmosphere from '@/components/Atmosphere';
import CursorFX from '@/components/ScrollFX';
import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';
import { getRuntimeSite } from '@/lib/content';
import { asset } from '@/lib/assets';

const sans = localFont({
  src: '../public/fonts/hexa-sans.woff2',
  variable: '--font-sans',
  display: 'swap',
  fallback: ['Inter', 'Segoe UI', 'system-ui', 'sans-serif'],
});

const mono = localFont({
  src: '../public/fonts/hexa-mono.woff2',
  variable: '--font-mono',
  display: 'swap',
  fallback: ['JetBrains Mono', 'Consolas', 'monospace'],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://OWNER.github.io/REPO';
const title = 'HexaClouds — Next-Gen Game & Cloud Hosting';
const description =
  'Powered by AMD Ryzen 9 7950X, Gen4 NVMe RAID-10, and 1.2 Tbps Anycast DDoS Protection across India & Global Edge.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: title,
    template: '%s · HexaClouds',
  },
  description,
  applicationName: 'HexaClouds',
  keywords: ['HexaClouds', 'Minecraft hosting', 'VPS hosting India', 'Discord bot hosting', 'Ryzen 9 hosting', 'NVMe hosting', 'DDoS protected hosting'],
  icons: {
    icon: [{ url: asset('/icon.svg'), type: 'image/svg+xml' }, { url: asset('/icon.png'), sizes: '256x256', type: 'image/png' }],
    shortcut: asset('/icon.svg'),
    apple: asset('/icon.png'),
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: siteUrl,
    siteName: 'HexaClouds',
    title,
    description,
    images: [{ url: asset('/images/hexaclouds-logo.png'), width: 256, height: 256, alt: 'HexaClouds' }],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: [asset('/images/hexaclouds-logo.png')],
  },
  robots: { index: true, follow: true },
  alternates: { canonical: '/' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#05070a',
  colorScheme: 'dark',
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const site = await getRuntimeSite();
  const themeCss = `:root{--cyan:${site.theme.accent};--cyan-bright:${site.theme.accentBright};--accent-2:${site.theme.accent2};--bg:${site.theme.bg};--panel:${site.theme.panel};--text:${site.theme.text};}`;
  const assetCss = `:root{--img-server-racks:url('${asset('/images/photos/server-racks.jpg')}');--img-gaming-setup:url('${asset('/images/photos/gaming-setup.jpg')}');--img-logo:url('${asset('/images/hexaclouds-logo.png')}');}`;
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <head>
        <style id="hexa-theme">{themeCss}</style>
        <style id="hexa-assets">{assetCss}</style>
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        <Atmosphere />
        <CursorFX />
        <Navbar discordUrl={site.discordUrl} />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
