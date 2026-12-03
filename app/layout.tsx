import type { Metadata, Viewport } from 'next';
import { Manrope, Geist_Mono } from 'next/font/google';
import '@phosphor-icons/web/regular';
import './globals.css';

const manrope = Manrope({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-manrope' });
const geistMono = Geist_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-geist-mono' });

export const metadata: Metadata = {
  title: 'ArtDeco · Habillage mural sur mesure, devis par WhatsApp',
  description: 'Composez votre mur en pièces miroir et teinte : dimensions, finitions, alternances. Envoyez votre composition par WhatsApp et recevez un devis.',
  icons: { icon: '/icon.svg' },
  openGraph: {
    type: 'website',
    title: 'ArtDeco · Personnalisez votre mur',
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
