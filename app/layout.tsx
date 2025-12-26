import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Cursor Community - Year in Review 2025',
  description:
    'Celebrating the global Cursor community: 301 events, 28,000+ attendees, 60+ countries. See how the community grew in 2025.',
  keywords: ['Cursor', 'Community', 'Year in Review', '2025', 'AI', 'Coding'],
  openGraph: {
    title: 'Cursor Community - Year in Review 2025',
    description:
      '301 events. 28,000+ attendees. 60+ countries. The Cursor community in 2025.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
