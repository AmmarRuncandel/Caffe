import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Caffe POS — Sistem Kasir',
  description: 'Sistem kasir modern untuk Caffe',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="h-full">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
