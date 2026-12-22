import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { I18nProvider } from '@/engine/i18n/I18nProvider';
import './globals.css';

export const metadata: Metadata = {
  title: 'InvitApp Studio',
  description: 'Interactive digital invitation platform for Weddings and Sweet 15 celebrations.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body className="antialiased">
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  );
}
