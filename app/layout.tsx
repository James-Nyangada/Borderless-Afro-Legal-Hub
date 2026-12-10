import type { Metadata } from 'next';
import './globals.css'; // Global styles
import { PostHogProvider } from './posthog-provider';
import { Toaster } from 'react-hot-toast';
import Navbar from '@/components/Navbar';
import ReaderMemory from '@/components/ReaderMemory';
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL, LOGO_PATH } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Page titles read "{Page} | Borderless Afro Legal Hub" (brief P1.1).
  title: {
    template: `%s | ${SITE_NAME}`,
    default: `${SITE_NAME} | ${SITE_TAGLINE}`,
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_GB',
    url: '/',
    title: `${SITE_NAME} | ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    images: [{ url: LOGO_PATH, alt: SITE_NAME }],
  },
  alternates: {
    types: { 'application/rss+xml': [{ url: '/rss.xml', title: SITE_NAME }] },
  },
  twitter: {
    card: 'summary',
    title: `${SITE_NAME} | ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <PostHogProvider>
          <Navbar />
          {children}
          <ReaderMemory />
          <Toaster position="bottom-right" />
        </PostHogProvider>
      </body>
    </html>
  );
}
