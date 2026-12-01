import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AutoCommerce AI — Autonomous Social Commerce for Bangladesh',
  description:
    'From Customer Conversation to Successful Delivery — Powered by AI. Bilingual Bangla-English order automation, courier booking, and financial tracking.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased selection:bg-emerald-500/20">{children}</body>
    </html>
  );
}
