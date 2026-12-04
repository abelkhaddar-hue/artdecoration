import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Mentions légales · ArtDeco', robots: { index: false } };

const p = { fontSize: 16, lineHeight: '24px', color: 'var(--muted)', margin: '0 0 12px', textWrap: 'pretty' as const };
const h2 = { fontSize: 20, lineHeight: '28px', fontWeight: 600, margin: '48px 0 12px' };

export default function Mentions() {
  return (
    <main style={{ maxWidth: 680, margin: '0 auto', padding: '96px 16px' }}>
      <p style={p}><Link href="/fr" style={{ color: 'inherit' }}>← Retour à l&apos;accueil</Link></p>
      <h1 style={{ fontSize: 36, lineHeight: '40px', fontWeight: 600, margin: '0 0 32px' }}>Mentions légales</h1>
      <h2 style={h2}>Éditeur</h2>
      <p style={p}>{'{{raison_sociale}}'}, {'{{adresse}}'}. {'{{numero_immatriculation}}'}. Contact : {'{{email_contact}}'}.</p>
      <h2 style={h2}>Hébergement</h2>
      <p style={p}>{'{{hebergeur}}'}.</p>
      <h2 style={h2} id="confidentialite">Confidentialité</h2>
      <p style={p}>Le configurateur fonctionne dans votre navigateur. Quand vous préparez une demande de devis, votre nom, votre ville, votre téléphone ou e-mail, vos précisions et votre composition sont enregistrés pour que l&apos;atelier vous recontacte, même si vous n&apos;envoyez pas le message WhatsApp. Ces informations servent uniquement à établir votre devis et ne sont ni vendues ni partagées. Pour les faire supprimer, écrivez à {'{{email_contact}}'}.</p>
    </main>
  );
}
