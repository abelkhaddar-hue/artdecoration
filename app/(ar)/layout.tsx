import type { Metadata, Viewport } from 'next';
import '@phosphor-icons/web/regular';
import '../globals.css';
import { manrope, geistMono, arabic } from '@/lib/fonts';

// Version darija marocaine : écriture arabe, lecture de droite à gauche
export const metadata: Metadata = {
  title: 'Pieces of Art · تلبيس الحيوط على القياس، اطلب على واتساب',
  description: 'صاوب الحيط ديالك بقطع المرايا والصباغة على القياس. دخل العرض والعلو، شوف النتيجة دغيا، واطلب على واتساب.',
  icons: { icon: '/icon.svg' },
  alternates: { canonical: '/', languages: { ar: '/', fr: '/fr', 'x-default': '/' } },
  openGraph: {
    type: 'website',
    locale: 'ar_MA',
    title: 'Pieces of Art · صاوب الحيط ديالك',
    description: 'تلبيس الحيوط على القياس بقطع المرايا والصباغة. اطلب على واتساب.',
    images: ['/og-artdeco.jpg'],
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function ArabicLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${manrope.variable} ${geistMono.variable} ${arabic.variable}`}>
      <body>{children}</body>
    </html>
  );
}
