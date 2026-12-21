import type { Metadata, Viewport } from 'next';
import '@phosphor-icons/web/regular';
import '../globals.css';
import { manrope, geistMono } from '@/lib/fonts';

export const metadata: Metadata = {
  title: 'Pieces of Art · Habillage mural sur mesure, devis par WhatsApp',
  description: 'Composez votre mur en pièces miroir et teinte : dimensions, finitions, alternances. Envoyez votre composition par WhatsApp et recevez un devis.',
  icons: { icon: '/icon.svg' },
  alternates: { canonical: '/fr', languages: { ar: '/', fr: '/fr', 'x-default': '/' } },
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    title: 'Pieces of Art · Personnalisez votre mur',
    description: 'Composez votre habillage mural pièce par pièce, puis envoyez la composition sur WhatsApp pour un devis.',
    // TODO : ajouter une vraie image 1200×630 dans public/og-artdeco.jpg
    images: ['/og-artdeco.jpg'],
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${manrope.variable} ${geistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
