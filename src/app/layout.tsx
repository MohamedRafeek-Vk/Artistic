import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';

export const metadata: Metadata = {
  title: 'Artistic - AI Portfolio Generator',
  description: 'Turn your resume into a stunning, responsive portfolio website in seconds with Artistic. Your identity. Your creativity. Your portfolio.',
  icons: {
    icon: [
      { url: '/favicon.svg?v=3', type: 'image/svg+xml' },
      { url: '/favicon.ico?v=3', sizes: '32x32' },
      { url: '/icon.svg?v=3', type: 'image/svg+xml' },
    ],
    shortcut: '/favicon.svg?v=3',
    apple: '/favicon.svg?v=3',
  },
  openGraph: {
    title: 'Artistic - AI Portfolio Generator',
    description: 'Turn your resume into a stunning, responsive portfolio website in seconds with Artistic.',
    siteName: 'Artistic',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <head>
        <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=3" />
        <link rel="alternate icon" href="/favicon.ico?v=3" />
        <link rel="apple-touch-icon" href="/favicon.svg?v=3" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cal+Sans:wght@600;700&family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&family=Playfair+Display:ital,wght@0,600;1,400&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#0A0A0A] text-[#FAFAFA] font-sans antialiased selection:bg-white/20 selection:text-white">
        <Script src="/vendor/pdf.min.js" strategy="beforeInteractive" />
        <Script src="/vendor/mammoth.browser.min.js" strategy="beforeInteractive" />
        {children}
      </body>
    </html>
  );
}
