import './globals.css';
import type { ReactNode } from 'react';

export const metadata = { title: 'أثر — لوحة التحكم', robots: { index: false, follow: false } };

export default function Root({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Amiri:wght@700&family=Tajawal:wght@400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
