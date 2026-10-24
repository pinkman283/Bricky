import type { Metadata } from 'next';
import Script from 'next/script';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { BrandingRepository } from '@/lib/db/repositories/branding-repository';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const dynamic = 'force-dynamic';

function getFaviconDetails(url?: string | null, updatedAt?: Date) {
  const rawUrl = url || '/favicon.ico';
  const version = updatedAt ? new Date(updatedAt).getTime() : Date.now();
  const faviconUrl = rawUrl.includes('?') ? `${rawUrl}&v=${version}` : `${rawUrl}?v=${version}`;

  const lower = rawUrl.toLowerCase();
  let mimeType = 'image/x-icon';
  if (lower.endsWith('.svg')) mimeType = 'image/svg+xml';
  else if (lower.endsWith('.png')) mimeType = 'image/png';
  else if (lower.endsWith('.jpg') || lower.endsWith('.jpeg') || lower.endsWith('.jfif')) mimeType = 'image/jpeg';
  else if (lower.endsWith('.webp')) mimeType = 'image/webp';
  else if (lower.endsWith('.gif')) mimeType = 'image/gif';

  return { faviconUrl, mimeType };
}

export async function generateMetadata(): Promise<Metadata> {
  try {
    const branding = await BrandingRepository.getSettings();
    const appName = branding?.appName || 'Bricky';
    const appDescription =
      branding?.appDescription ||
      'Production-grade construction accounting software for residential projects with double-entry general ledger, procurement, contractor retention, and multi-provider PostgreSQL.';
    
    const { faviconUrl, mimeType } = getFaviconDetails(
      branding?.faviconUrl || branding?.logoUrl,
      branding?.updatedAt
    );

    return {
      title: `${appName} | Construction Accounting & Financial Management System`,
      description: appDescription,
      icons: {
        icon: [
          { url: faviconUrl, type: mimeType },
        ],
        shortcut: [
          { url: faviconUrl, type: mimeType },
        ],
        apple: [
          { url: faviconUrl, type: mimeType },
        ],
      },
    };
  } catch (_) {
    return {
      title: 'Bricky | Construction Accounting & Financial Management System',
      description:
        'Production-grade construction accounting software for residential projects with double-entry general ledger, procurement, contractor retention, and multi-provider PostgreSQL.',
      icons: {
        icon: '/favicon.ico',
      },
    };
  }
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let faviconUrl = '/favicon.ico';
  let mimeType = 'image/x-icon';
  try {
    const branding = await BrandingRepository.getSettings();
    const details = getFaviconDetails(
      branding?.faviconUrl || branding?.logoUrl,
      branding?.updatedAt
    );
    faviconUrl = details.faviconUrl;
    mimeType = details.mimeType;
  } catch (_) {}

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <link rel="icon" href={faviconUrl} type={mimeType} sizes="any" key="dynamic-favicon" />
        <link rel="shortcut icon" href={faviconUrl} type={mimeType} key="dynamic-shortcut-icon" />
        <link rel="apple-touch-icon" href={faviconUrl} key="dynamic-apple-icon" />
        <Script
          id="theme-initializer"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var stored = localStorage.getItem('bricky_theme');
                var isDark = stored === 'dark' || (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches);
                if (isDark) {
                  document.documentElement.classList.add('dark');
                  document.documentElement.setAttribute('data-theme', 'dark');
                } else {
                  document.documentElement.classList.remove('dark');
                  document.documentElement.setAttribute('data-theme', 'light');
                }
              } catch (_) {}
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)]">
        {children}
      </body>
    </html>
  );
}
