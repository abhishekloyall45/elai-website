import './globals.css';
import './globals-extra.css';
import './chat-widget.css';
import { getSettings } from '../lib/db.mjs';
import ChatWidget from '../components/ChatWidget.jsx';
import { headers } from 'next/headers';

export async function generateMetadata() {
  const s = await getSettings();
  const title = s.seo_title || 'ELAI — End-to-End Satellite Crop Intelligence Platform';
  const description = s.seo_description || "ELAI is the world's only end-to-end crop intelligence platform.";
  const keywords = s.seo_keywords || 'crop intelligence, satellite farming, NDVI, yield prediction, precision agriculture';
  const url = process.env.NEXT_PUBLIC_SITE_URL || 'https://elai.app';

  return {
    title,
    description,
    keywords,
    metadataBase: new URL(url),
    openGraph: {
      title, description, type: 'website', url,
      siteName: 'ELAI',
      locale: 'en_US',
    },
    twitter: { card: 'summary_large_image', title, description },
    robots: { index: true, follow: true },
    alternates: { canonical: url },
  };
}

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#060a08' };

export default async function RootLayout({ children }) {
  const h = await headers();
  const pathname = h.get('x-pathname') || h.get('next-url') || '';
  const isAdmin = pathname.startsWith('/admin');
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}{!isAdmin && <ChatWidget />}</body>
    </html>
  );
}