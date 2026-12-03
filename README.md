# ArtDeco

Configurateur d'habillage mural (Next.js + API Node.js + Supabase).

## Lancer en local

```bash
npm install
cp .env.example .env.local   # puis remplir les valeurs
npm run dev                  # http://localhost:3000
```

## Organisation

| Dossier | Rôle |
|---|---|
| `app/page.tsx` | Page d'accueil et configurateur |
| `components/LandingMarkup.tsx` | Contenu de la page d'accueil |
| `lib/artdeco-engine.js` | Moteur du configurateur : calculs, plan SVG, rendu 3D (three.js), devis |
| `app/atelier/` | Espace atelier : connexion et demandes de devis |
| `app/api/devis/` | API Node.js : enregistrer, lister, changer le statut, supprimer une demande |
| `app/api/auth/` | API Node.js : connexion et déconnexion de l'atelier (cookie httpOnly) |
| `lib/supabase.ts` | Accès à Supabase côté serveur |
| `supabase.sql` | Table et règles de sécurité de la base |

Réglages admin du configurateur : `/?admin` ou `/admin`.
