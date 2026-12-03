'use client';
import { useEffect } from 'react';
import Script from 'next/script';

const TURNSTILE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

// Lance le moteur du configurateur une fois la page affichée dans le navigateur
export default function ArtDecoEngine() {
  useEffect(() => {
    import('@/lib/artdeco-engine').then(m => m.startArtDeco());
  }, []);
  // Anti-robot du formulaire de devis, chargé seulement s'il est configuré
  return TURNSTILE_KEY ? <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" /> : null;
}
