/* Grille #design : les 4 derniers posts Instagram de @beinterior.art, via le flux Behold (behold.so).
   Lien du flux dans la variable BEHOLD_FEED_URL (Vercel). Sans flux ou en cas d'erreur, la grille reste vide
   et lib/artdeco-engine.js y met les 4 photos d'inspiration habituelles. Le flux est relu au plus toutes les 10 minutes. */

type Size = { mediaUrl?: string };
type Post = {
  id: string; permalink?: string; mediaType?: string; mediaUrl?: string; thumbnailUrl?: string;
  sizes?: { small?: Size; medium?: Size; large?: Size }; prunedCaption?: string; caption?: string;
};

async function lirePosts(): Promise<Post[]> {
  const url = process.env.BEHOLD_FEED_URL;
  if (!url) return [];
  try {
    // FLUX_VERSION : changer ce numéro force le site à relire tout de suite les posts (vide le cache)
    const FLUX_VERSION = 2;
    const r = await fetch(`${url}${url.includes('?') ? '&' : '?'}v=${FLUX_VERSION}`, { next: { revalidate: 600 } });
    if (!r.ok) return [];
    const j = await r.json();
    const posts: Post[] = Array.isArray(j) ? j : Array.isArray(j?.posts) ? j.posts : [];
    // Vidéos (reels) d'abord, puis photos et galeries, chaque groupe du plus récent au plus ancien
    const videos = posts.filter(p => p.mediaType === 'VIDEO');
    const autres = posts.filter(p => p.mediaType !== 'VIDEO');
    return [...videos, ...autres].slice(0, 4);
  } catch {
    return [];
  }
}

export default async function InstaGrid({ label }: { label: string }) {
  const posts = await lirePosts();
  if (!posts.length) return <div className="grid4" id="insp-grid"></div>;
  return (
    <div className="grid4" id="insp-grid" data-insta="1">
      {posts.map(p => {
        const src = p.sizes?.medium?.mediaUrl || (p.mediaType === 'VIDEO' ? p.thumbnailUrl : p.mediaUrl) || p.thumbnailUrl || '';
        const alt = (p.prunedCaption || p.caption || label).slice(0, 120);
        return (
          <a key={p.id} className="insp-card reveal" href={p.permalink || 'https://www.instagram.com/beinterior.art/'} target="_blank" rel="noopener" aria-label={`${label} : ${alt}`}>
            <div className="im"><img src={src} alt={alt} loading="lazy" decoding="async" />
              {p.mediaType === 'VIDEO' && <span className="insp-play" aria-hidden="true"><i className="ph ph-play"></i></span>}
              {p.mediaType === 'CAROUSEL_ALBUM' && <span className="insp-play" aria-hidden="true"><i className="ph ph-copy"></i></span>}
            </div>
          </a>
        );
      })}
    </div>
  );
}
