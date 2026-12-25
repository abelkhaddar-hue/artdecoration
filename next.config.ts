import type { NextConfig } from 'next';

const isDev = process.env.NODE_ENV === 'development';
const turnstile = 'https://challenges.cloudflare.com';

// Politique de sécurité du contenu : seul le code du site (et l'anti-robot Cloudflare) peut s'exécuter
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${turnstile}${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data: https://behold.pictures", // photos des posts Instagram (flux Behold)
  "font-src 'self'",
  `connect-src 'self' ${turnstile}`,
  `frame-src ${turnstile}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ['upgrade-insecure-requests']),
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Frame-Options', value: 'DENY' },                       // pas d'affichage du site dans une autre page
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  ...(isDev ? [] : [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' }]), // HTTPS obligatoire
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: { globalNotFound: true },
  // Le français est la langue par défaut (/), la darija est sur /ar ; l'ancienne adresse /fr renvoie vers l'accueil
  async redirects() {
    return [{ source: '/fr', destination: '/', permanent: false }];
  },
  async headers() {
    return [
      { source: '/(.*)', headers: securityHeaders },
      // Les pages de l'espace atelier et les API ne sont jamais gardées en cache
      { source: '/atelier', headers: [{ key: 'Cache-Control', value: 'no-store' }, { key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      { source: '/api/(.*)', headers: [{ key: 'Cache-Control', value: 'no-store' }, { key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
    ];
  },
};

export default nextConfig;
