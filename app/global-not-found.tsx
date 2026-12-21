import type { Metadata } from 'next';
import '@phosphor-icons/web/regular';
import './globals.css';
import { manrope, geistMono } from '@/lib/fonts';

export const metadata: Metadata = { title: 'Page introuvable · Pieces of Art', robots: { index: false } };

export default function GlobalNotFound() {
  return (
    <html lang="fr" className={`${manrope.variable} ${geistMono.variable}`}>
      <body>
        <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 16, textAlign: 'center' }}>
          <p className="caption-4 muted">ERREUR 404</p>
          <h1 className="heading-3">Ce mur n&apos;existe pas encore</h1>
          <p className="body-6 muted">La page demandée est introuvable. Revenez à l&apos;accueil pour composer le vôtre.</p>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a className="btn btn-dark button-md" href="/">Retour à l&apos;accueil</a>
        </main>
      </body>
    </html>
  );
}
