import type { Metadata } from 'next';
import { ART_TXT, artHref } from '@/lib/art';
import ArtPage from '@/components/ArtPage';

export const metadata: Metadata = {
  title: `${ART_TXT.fr.titre} · Be Interior`,
  description: ART_TXT.fr.intro,
  alternates: { canonical: artHref('fr'), languages: { fr: artHref('fr'), ar: artHref('ar') } },
};

export default function Page() { return <ArtPage lang="fr" />; }
