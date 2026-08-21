import type { Metadata } from 'next';
import './globals.css';
import { Backdrop } from '@/components/ui/Backdrop';

export const metadata: Metadata = {
  title: 'Musique-Mbeat',
  description: 'Blind test entre amis : devine qui a mis la musique.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="min-h-screen bg-[#0d0b16] antialiased selection:bg-fuchsia-500/30">
        <Backdrop />
        {children}
      </body>
    </html>
  );
}
