'use client';
import { useEffect } from 'react';

// Lance le moteur du configurateur une fois la page affichée dans le navigateur
export default function ArtDecoEngine() {
  useEffect(() => {
    import('@/lib/artdeco-engine').then(m => m.startArtDeco());
  }, []);
  return null;
}
