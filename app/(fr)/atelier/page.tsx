import type { Metadata } from 'next';
import Atelier from './Atelier';

export const metadata: Metadata = { title: 'Demandes de devis · Pieces of Art', robots: { index: false } };

export default function AtelierPage() {
  return <Atelier />;
}
