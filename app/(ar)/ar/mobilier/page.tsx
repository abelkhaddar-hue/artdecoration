import type { Metadata } from 'next';
import { MOB_TXT, mobHref } from '@/lib/catalogue';
import MobilierPage from '@/components/MobilierPage';

export const metadata: Metadata = {
  title: `${MOB_TXT.ar.titre} · Be Interior`,
  description: MOB_TXT.ar.intro,
  alternates: { canonical: mobHref('ar'), languages: { fr: mobHref('fr'), ar: mobHref('ar') } },
};

export default function Page() { return <MobilierPage lang="ar" />; }
