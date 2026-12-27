import type { Metadata } from 'next';
import { ART_TXT, artHref } from '@/lib/art';
import ArtPage from '@/components/ArtPage';

export const metadata: Metadata = {
  title: `${ART_TXT.ar.titre} · Be Interior`,
  description: ART_TXT.ar.intro,
  alternates: { canonical: artHref('ar'), languages: { fr: artHref('fr'), ar: artHref('ar') } },
};

export default function Page() { return <ArtPage lang="ar" />; }
