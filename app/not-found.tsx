import Link from 'next/link';

export default function NotFound() {
  return (
    <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 16, textAlign: 'center' }}>
      <p className="caption-4 muted" style={{ letterSpacing: '.08em' }}>ERREUR 404</p>
      <h1 className="heading-3">Ce mur n&apos;existe pas encore</h1>
      <p className="body-6 muted">La page demandée est introuvable. Revenez à l&apos;accueil pour composer le vôtre.</p>
      <Link className="btn btn-dark button-md" href="/">Retour à l&apos;accueil</Link>
    </main>
  );
}
