import type { Metadata } from 'next';
import Atelier from './Atelier';

export const metadata: Metadata = { title: 'Demandes de devis · Be Interior', robots: { index: false } };

export default function AtelierPage() {
  return <Atelier />;
}
