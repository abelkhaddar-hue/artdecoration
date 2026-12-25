/* Contenu de la page d'accueil (rendu côté serveur).
   Les zones dynamiques (configurateur, aperçus, 3D, devis) sont remplies par lib/artdeco-engine.js. */
import { DICT, type Lang } from '@/lib/i18n';
import { WHATSAPP_NUMBER } from '@/lib/contact';
import InstaGrid from '@/components/InstaGrid';

export default function LandingMarkup({ lang = 'fr' }: { lang?: Lang }) {
  const t = DICT[lang];
  return (
    <>
<a className="skip" href="#main">{t.skip}</a>

<header className="nav" aria-label={t.navAria}>
  <a className="brand" href="#top" aria-label={t.homeAria}><img className="logo-mark" src="/logo-mark.svg" alt="" width="448" height="598" /></a>
  <a className="lang-link caption-3" href={t.langHref} hrefLang={lang === 'fr' ? 'ar' : 'fr'} lang={lang === 'fr' ? 'ar' : 'fr'} aria-label={t.langLabel}>{t.langLink}</a>
  <button className="menu-btn" aria-expanded="false" aria-controls="menu" aria-label={t.menuOpen}><span></span><span></span></button>
</header>

<nav className="menu" id="menu" aria-label="Menu" aria-hidden="true">
  <ul>
    <li><a className="heading-2" href="#top" aria-current="page">{t.mHome}</a></li>
    <li><a className="heading-2" href="#composer">{t.mComposer}</a></li>
    <li><a className="heading-2" href="#simulateur">{t.mSim}</a></li>
    <li><a className="heading-2" href="#inspirations">{t.mInsp}</a></li>
  </ul>
</nav>

<main id="main">

{/* HERO */}
<section className="hero" id="top">
  <h1 className="sr-only">{t.h1}</h1>
  <div className="wrap hero-grid">
    <div className="hero-visual">
      <img src="/hero.webp" alt={t.heroAlt} width="1447" height="1087" fetchPriority="high" />
      {/* Vidéo d'ambiance en boucle, muette ; la photo reste affichée pendant le chargement et si le visiteur réduit les animations */}
      <video className="hero-video" poster="/hero.webp" autoPlay muted loop playsInline preload="auto" aria-hidden="true" tabIndex={-1}>
        <source src="/hero.mp4" type="video/mp4" />
      </video>
    </div>
    {/* Simulateur rapide pour les clients : dimensions, couleurs, commande WhatsApp */}
    {/* Accroche centrée sur la vidéo */}
    <div className="hero-head">
      <h2 className="heading-2" id="qs-title">{t.qsTitle}</h2>
      <p className="body-3">{t.qsDesc}</p>
    </div>
    <div className="quick reveal" id="simulateur" aria-labelledby="qs-title">
      <div className="qs-dims">
        <div className="field"><label className="caption-5" htmlFor="qs-W">{t.qsW}</label><div className="input"><input id="qs-W" type="number" inputMode="numeric" min="20" max="2000" step="1" /><span className="u">{t.cm}</span></div></div>
        <div className="field"><label className="caption-5" htmlFor="qs-H">{t.qsH}</label><div className="input"><input id="qs-H" type="number" inputMode="numeric" min="20" max="2000" step="1" /><span className="u">{t.cm}</span></div></div>
      </div>
      <p className="caption-5 qs-err" id="qs-err" role="alert" hidden></p>
      <div className="qs-preview" id="qs-preview"><div id="qs-wall-svg" aria-hidden="true"></div><button type="button" className="qs-zoom" id="qs-zoom" aria-label={t.zoom} title={t.zoom}><i className="ph ph-arrows-out" aria-hidden="true"></i></button></div>
      <p className="caption-5 muted qs-sum" id="qs-sum"></p>
      {/* Options facultatives, repliées par défaut : couleur, miroir, forme, motif */}
      <details className="qs-more" id="qs-more">
        <summary className="caption-4"><i className="ph ph-sliders-horizontal" aria-hidden="true"></i>{t.moreOpts}<i className="ph ph-caret-down qs-caret" aria-hidden="true"></i></summary>
        <div className="qs-opts">
          <div className="qs-opt"><span className="caption-4">{t.optWall} <span className="muted" id="qs-lbl-wall"></span></span><div className="swatches" id="qs-wall" role="group" aria-label={t.optWall}></div></div>
          <div className="qs-opt"><span className="caption-4">{t.optMirror} <span className="muted" id="qs-lbl-mirror"></span></span><div className="swatches" id="qs-mirror" role="group" aria-label={t.optMirror}></div></div>
          <div className="qs-opt"><span className="caption-4">{t.optShape}</span><div className="qs-shapes" id="qs-shapes" role="group" aria-label={t.optShape}></div></div>
          <div className="qs-opt"><span className="caption-4">{t.optMotif} <span className="muted mono" id="qs-lbl-motif"></span></span><div className="qs-fams" id="qs-fams" role="group" aria-label={t.optMotif}></div><div className="qs-motifs" id="qs-motifs" role="group" aria-label={t.optMotif}></div></div>
        </div>
      </details>
      <button type="button" className="btn btn-wa btn-lg button-md qs-cta" id="qs-order"><i className="ph ph-whatsapp-logo"></i>{t.qsOrder}</button>
    </div>
  </div>
</section>

{/* COMPOSER */}
<section className="composer" id="composer">
  <div className="wrap">
    <div className="composer-head reveal">
      <h2 className="heading-2">{t.compTitle1}<br />{t.compTitle2}</h2>
      <p className="body-3 muted">{t.compDesc}</p>
    </div>
    {/* Matières partagées des icônes isométriques en 3D */}
    <svg width="0" height="0" style={{position:'absolute'}} aria-hidden="true" focusable="false"><defs>
      <linearGradient id="iso-top" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#EFE6DA" /></linearGradient>
      <linearGradient id="iso-left" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#E3D6C6" /><stop offset="1" stopColor="#CDBDA8" /></linearGradient>
      <linearGradient id="iso-right" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#D3C6E2" /><stop offset="1" stopColor="#B9AACB" /></linearGradient>
      <linearGradient id="iso-bronze-l" x1="0" x2="1"><stop offset="0" stopColor="#9C7742" /><stop offset="1" stopColor="#C7A468" /></linearGradient>
      <linearGradient id="iso-bronze-r" x1="0" x2="1"><stop offset="0" stopColor="#E7CB92" /><stop offset="1" stopColor="#F6E4BB" /></linearGradient>
      <radialGradient id="iso-bronze-sphere" cx=".35" cy=".3" r=".75"><stop offset="0" stopColor="#FFF3D6" /><stop offset=".35" stopColor="#E2C287" /><stop offset="1" stopColor="#8A6534" /></radialGradient>
      <radialGradient id="iso-pearl-sphere" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#FFFFFF" /><stop offset=".6" stopColor="#EEE7DC" /><stop offset="1" stopColor="#BDB2A2" /></radialGradient>
      <radialGradient id="iso-shadow" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#3A2A14" stopOpacity=".35" /><stop offset="1" stopColor="#3A2A14" stopOpacity="0" /></radialGradient>
      <filter id="iso-drop" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#5A4426" floodOpacity=".28" /></filter>
    </defs></svg>
    <div className="cards">
      <article className="card reveal">
        <div className="tile iso" aria-hidden="true"><svg viewBox="0 0 120 120" width="120" height="120">
          <g filter="url(#iso-drop)"><path d="M60 50 104 72 60 94 16 72Z" fill="url(#iso-top)" /><path d="M16 72v10l44 22V94Z" fill="url(#iso-left)" /><path d="M104 72v10L60 104V94Z" fill="url(#iso-right)" /></g>
          <g className="ico-pillar"><path d="M52 30v44l8 4V34Z" fill="url(#iso-bronze-l)" /><path d="M60 34v44l8-4V30Z" fill="url(#iso-bronze-r)" /><ellipse cx="60" cy="30" rx="8" ry="4" fill="#F7E6BE" /></g>
          <path className="ico-arrow-v" d="M34 60V24M30 28l4-5 4 5" stroke="#7A5C34" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path className="ico-arrow-h" d="M70 92l22-11M88 78l5 2-2 5" stroke="#7A5C34" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg></div>
        <h3 className="heading-5">{t.c1t}</h3>
        <p className="body-6 muted">{t.c1d}</p>
      </article>
      <article className="card reveal">
        <div className="tile iso" aria-hidden="true"><svg viewBox="0 0 120 120" width="120" height="120">
          <g filter="url(#iso-drop)"><path d="M60 50 104 72 60 94 16 72Z" fill="url(#iso-top)" /><path d="M16 72v10l44 22V94Z" fill="url(#iso-left)" /><path d="M104 72v10L60 104V94Z" fill="url(#iso-right)" /></g>
          <ellipse cx="50" cy="74" rx="16" ry="7" fill="url(#iso-shadow)" /><circle className="ico-ball-a" cx="48" cy="56" r="17" fill="url(#iso-bronze-sphere)" />
          <ellipse cx="74" cy="78" rx="14" ry="6" fill="url(#iso-shadow)" /><circle className="ico-ball-b" cx="72" cy="62" r="15" fill="url(#iso-pearl-sphere)" />
        </svg></div>
        <h3 className="heading-5">{t.c2t}</h3>
        <p className="body-6 muted">{t.c2d}</p>
      </article>
      <article className="card reveal">
        <div className="tile iso" aria-hidden="true"><svg viewBox="0 0 120 120" width="120" height="120">
          <g filter="url(#iso-drop)"><path d="M60 50 104 72 60 94 16 72Z" fill="url(#iso-top)" /><path d="M16 72v10l44 22V94Z" fill="url(#iso-left)" /><path d="M104 72v10L60 104V94Z" fill="url(#iso-right)" /></g>
          <g className="ico-bar ico-bar-1"><path d="M33 46v22l5 3V49Z" fill="url(#iso-bronze-l)" /><path d="M38 49v22l5-3V46Z" fill="url(#iso-bronze-r)" /><ellipse cx="38" cy="46.5" rx="5" ry="2.5" fill="#F7E6BE" /></g>
          <g className="ico-bar ico-bar-2"><path d="M47 44v30l5 3V47Z" fill="#D9CFBF" /><path d="M52 47v30l5-3V44Z" fill="#FFFFFF" /><ellipse cx="52" cy="44.5" rx="5" ry="2.5" fill="#FFFFFF" /></g>
          <g className="ico-bar ico-bar-3"><path d="M61 40v38l5 3V43Z" fill="url(#iso-bronze-l)" /><path d="M66 43v38l5-3V40Z" fill="url(#iso-bronze-r)" /><ellipse cx="66" cy="40.5" rx="5" ry="2.5" fill="#F7E6BE" /></g>
          <g className="ico-bar ico-bar-4"><path d="M75 46v30l5 3V49Z" fill="#D9CFBF" /><path d="M80 49v30l5-3V46Z" fill="#FFFFFF" /><ellipse cx="80" cy="46.5" rx="5" ry="2.5" fill="#FFFFFF" /></g>
        </svg></div>
        <h3 className="heading-5">{t.c3t}</h3>
        <p className="body-6 muted">{t.c3d}</p>
      </article>
    </div>
  </div>
</section>

{/* PUSH SERVICES : tableaux décoratifs et ameublement sur mesure */}
<section className="srv-push" id="services" aria-labelledby="srv-title">
  <div className="wrap">
    <div className="srv-head reveal">
      <p className="box-tag caption-3"><i className="ph ph-sparkle" aria-hidden="true"></i>{t.srvEyebrow}</p>
      <h2 className="heading-3" id="srv-title">{t.srvTitle}</h2>
    </div>
    <div className="srv-grid">
      {[
        { k: 'art', icon: 'ph-frame-corners', img: '/services/tableaux.jpg', pos: 'center 38%', alt: t.srvArtAlt, title: t.srvArtTitle, desc: t.srvArtDesc, p1: t.srvArtP1, p2: t.srvArtP2, msg: t.srvArtMsg },
        { k: 'fur', icon: 'ph-armchair', img: '/services/ameublement.jpg', pos: 'center 65%', alt: t.srvFurAlt, title: t.srvFurTitle, desc: t.srvFurDesc, p1: t.srvFurP1, p2: t.srvFurP2, msg: t.srvFurMsg },
      ].map(x => (
        <article className="srv-card reveal" key={x.k}>
          {/* Photo du service, ou icône provisoire en attendant la photo */}
          {x.img
            ? <div className="srv-visual"><img src={x.img} alt={x.alt} width="1400" height="1400" style={{ objectPosition: x.pos }} loading="lazy" decoding="async" /></div>
            : <div className="srv-visual" aria-hidden="true"><i className={`ph ${x.icon}`}></i></div>}
          <div className="srv-text">
            <h3 className="heading-5">{x.title}</h3>
            <p className="body-6 muted">{x.desc}</p>
            <ul className="box-points body-5">
              <li><i className="ph ph-check-circle" aria-hidden="true"></i>{x.p1}</li>
              <li><i className="ph ph-check-circle" aria-hidden="true"></i>{x.p2}</li>
            </ul>
            <a className="btn btn-wa button-md srv-cta" href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(x.msg)}`} target="_blank" rel="noopener"><i className="ph ph-whatsapp-logo" aria-hidden="true"></i>{t.srvCta}</a>
          </div>
        </article>
      ))}
    </div>
  </div>
</section>

{/* PUSH PRODUIT : box 5 pièces teintées */}
<section className="box-push" id="box" aria-labelledby="box-title">
  <div className="wrap">
    <div className="box-card reveal">
      {/* Neige de fin d'année : flocons décoratifs derrière le contenu */}
      <div className="box-snow" aria-hidden="true">
        {Array.from({ length: 28 }, (_, i) => (
          <span key={i} style={{ left: `${(i * 37) % 100}%`, width: `${4 + (i * 7) % 6}px`, height: `${4 + (i * 7) % 6}px`, animationDuration: `${7 + (i * 13) % 8}s`, animationDelay: `-${(i * 11) % 14}s`, opacity: .5 + ((i * 5) % 5) / 10 }} />
        ))}
      </div>
      <div className="box-visual">
        <img src="/box.jpg" alt={t.boxAlt} width="1200" height="1200" loading="lazy" decoding="async" />
        <span className="box-offer caption-3"><i className="ph ph-seal-percent" aria-hidden="true"></i>{t.boxOffer}</span>
        <span className="box-pricetag"><s className="box-old num" aria-label={t.boxOldLbl}>{t.boxOld}</s><span className="num">{t.boxPrice}</span></span>
      </div>
      <div className="box-text">
        <p className="box-tag caption-3"><i className="ph ph-sparkle" aria-hidden="true"></i>{t.boxOffer}</p>
        <h2 className="heading-3" id="box-title">{t.boxTitle}</h2>
        <p className="body-3 muted">{t.boxDesc}</p>
        <ul className="box-points body-5">
          <li><i className="ph ph-check-circle" aria-hidden="true"></i>{t.boxP1}</li>
          <li><i className="ph ph-check-circle" aria-hidden="true"></i>{t.boxP3}</li>
          <li><i className="ph ph-check-circle" aria-hidden="true"></i>{t.boxP4}</li>
        </ul>
        <a className="btn btn-wa button-md box-cta" href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(t.boxMsg)}`} target="_blank" rel="noopener"><i className="ph ph-whatsapp-logo" aria-hidden="true"></i>{t.boxCta}</a>
      </div>
    </div>
  </div>
</section>

{/* TAGLINE */}

{/* CONFIGURATEUR */}
{/* Configurateur avancé : affiché seulement dans l'atelier (/atelier/simulateur, connexion 2FA) */}
<section className="config" id="configurateur" aria-labelledby="cfg-title" data-admin>
  <div className="wrap">
    <div className="config-head reveal">
      <div>
        <p className="eyebrow">Configurateur</p>
        <h2 className="heading-3" id="cfg-title" style={{marginTop:'var(--s100)'}}>Dessinez votre mur à l'échelle</h2>
      </div>
      <p className="body-6 muted">Le configurateur coupe les pièces au ras du mur et applique l'alternance choisie. Cliquez une pièce dans l'aperçu pour basculer miroir ou teinte.</p>
    </div>

    <div className="admin-bar" role="status">
      <span className="body-5"><i className="ph ph-lock-key" aria-hidden="true"></i> Espace admin · tous les réglages atelier sont visibles. Le client ne les voit pas.</span>
    </div>
    <div className="config-grid">
      <form className="panel" id="cfg" noValidate>
        <fieldset>
          <legend className="caption-3 eyebrow">Mur</legend>
          <div className="row">
            <div className="field"><label className="caption-5" htmlFor="f-W">Largeur</label><div className="input"><input id="f-W" type="number" inputMode="decimal" min="20" step="1" /><span className="u">cm</span></div></div>
            <div className="field"><label className="caption-5" htmlFor="f-H">Hauteur</label><div className="input"><input id="f-H" type="number" inputMode="decimal" min="20" step="1" /><span className="u">cm</span></div></div>
          </div>
          {/* Réglages techniques : calculés automatiquement, masqués au client, envoyés à l'atelier */}
          <div className="row" data-admin>
            <div className="field"><label className="caption-5" htmlFor="f-mx">Marge gauche / droite</label><div className="input"><input id="f-mx" type="number" inputMode="decimal" min="0" step="0.5" /><span className="u">cm</span></div></div>
            <div className="field"><label className="caption-5" htmlFor="f-my">Marge haut / bas</label><div className="input"><input id="f-my" type="number" inputMode="decimal" min="0" step="0.5" /><span className="u">cm</span></div></div>
          </div>
        </fieldset>

        <div className="hint body-6">
          <p>Saisissez la largeur et la hauteur du mur, puis choisissez la forme, les finitions et le motif. Notre atelier calcule le reste à partir de vos mesures.</p>
          <label className="check caption-5" data-admin><input type="checkbox" id="f-manual" />Ajuster les réglages à la main</label>
        </div>

        <fieldset>
          <legend className="caption-3 eyebrow">Pièces</legend>
          <div className="carousel">
            <button type="button" className="car-btn" id="sh-prev" aria-label="Formes précédentes"><i className="ph ph-caret-left"></i></button>
            <div className="shapes track" role="group" aria-label="Forme des pièces" id="shapes"></div>
            <button type="button" className="car-btn" id="sh-next" aria-label="Formes suivantes"><i className="ph ph-caret-right"></i></button>
          </div>
          <div className="row">
            <div className="field"><label className="caption-5" htmlFor="c-cols">Nombre de colonnes</label><div className="input"><input id="c-cols" type="number" inputMode="numeric" min="1" step="1" /><span className="u">col.</span></div></div>
            <div className="field"><label className="caption-5" htmlFor="c-n">Pièces par colonne</label><div className="input"><input id="c-n" type="number" inputMode="numeric" min="1" step="1" /><span className="u">pce</span></div></div>
          </div>
          <p className="caption-5 muted">Calculés d'après votre mur. Modifiez les si vous le souhaitez<span id="c-auto-wrap">, ou <button type="button" className="linkish caption-5" id="c-auto">revenez au calcul automatique</button></span>.</p>
          <p className="caption-5 muted" id="geo-wrap" hidden>Les 3 compositions d'origine, placées au hasard sans répétition côte à côte. <button type="button" className="linkish caption-5" id="geo-shuffle">Mélanger à nouveau</button></p>
          <div data-admin>
          <div className="row">
            <div className="field"><label className="caption-5" htmlFor="f-w">Largeur pièce</label><div className="input"><input id="f-w" type="number" inputMode="decimal" min="3" step="0.5" /><span className="u">cm</span></div></div>
            <div className="field"><label className="caption-5" htmlFor="f-L">Longueur pièce</label><div className="input" id="in-L"><input id="f-L" type="number" inputMode="decimal" min="5" step="0.5" /><span className="u">cm</span></div></div>
          </div>
          <div className="row">
            <div className="field"><label className="caption-5" htmlFor="f-gx">Espace entre colonnes</label><div className="input" id="in-gx"><input id="f-gx" type="number" inputMode="decimal" min="0" step="0.5" /><span className="u">cm</span></div></div>
            <div className="field"><label className="caption-5" htmlFor="f-gy">Espace entre pièces</label><div className="input"><input id="f-gy" type="number" inputMode="decimal" min="0" step="0.5" /><span className="u">cm</span></div></div>
          </div>
          <label className="check caption-5"><input type="checkbox" id="f-auto" />Longueur des pièces automatique (d'après la hauteur du mur)</label>
          <div className="row">
            <div className="field"><label className="caption-5" htmlFor="f-n">Pièces par colonne</label><div className="input"><input id="f-n" type="number" inputMode="numeric" min="1" step="1" /><span className="u">pce</span></div></div>
            <div className="field"><span className="caption-5 muted">Longueur calculée</span><p className="hint caption-5" id="calcL">—</p></div>
          </div>
          <div className="row">
            <div className="field"><label className="caption-5" htmlFor="f-cols">Nombre de colonnes</label><div className="input"><input id="f-cols" type="number" inputMode="numeric" min="0" step="1" placeholder="auto" /><span className="u">col.</span></div></div>
            <div className="field"><label className="caption-5" htmlFor="f-spread">En ajustant</label><div className="input"><select id="f-spread"><option value="gap">l'espace entre colonnes</option><option value="margin">les marges latérales</option></select><span className="u"><i className="ph ph-caret-down"></i></span></div></div>
          </div>
          <p className="caption-5 muted">Laissez le nombre de colonnes vide pour un calcul automatique d'après la largeur et l'espace.</p>
          <div className="row">
            <div className="field"><label className="caption-5" htmlFor="f-offset">Décalage entre colonnes</label><div className="input"><select id="f-offset"><option value="0">Aucun</option><option value="25">25 %</option><option value="50">50 %</option><option value="75">75 %</option></select><span className="u"><i className="ph ph-caret-down"></i></span></div></div>
            <div className="field"><label className="caption-5" htmlFor="f-minCut">Coupe minimale</label><div className="input"><input id="f-minCut" type="number" inputMode="decimal" min="0" step="1" /><span className="u">cm</span></div></div>
          </div>
          <p className="caption-5 muted" id="summary"></p>
          </div>
        </fieldset>
        <fieldset>
          <legend className="caption-3 eyebrow">Couleurs</legend>
          <label className="check body-6"><input type="checkbox" id="f-mirror" defaultChecked />Alterner avec des pièces miroir <span className="muted">(facultatif)</span></label>
          <div className="finishes">
          <div data-mir><span className="title-4">Miroir</span> <span className="caption-5 muted" id="lbl-mirror"></span><div className="swatches" id="sw-mirror" role="group" aria-label="Finition miroir"></div></div>
          <div><span className="title-4">Mur et teinte</span> <span className="caption-5 muted" id="lbl-wall"></span><div className="swatches" id="sw-wall" role="group" aria-label="Couleur du mur et des pièces teinte"></div><p className="caption-5 muted" style={{marginTop:'var(--s75)'}}>Les pièces teinte reprennent toujours la couleur du mur. Références NCS indicatives, à confirmer sur nuancier.</p></div>
        </div>
        </fieldset>

        <fieldset className="alt-set" data-mir>
          <legend className="caption-3 eyebrow">Alternances</legend>
          <div className="alt-head">
          <div className="ttl"><span className="caption-5 muted">Motif</span><span className="caption-5 mono muted" id="alt-pos"></span></div>
          <div className="chips" id="chips" role="group" aria-label="Filtrer les alternances"></div>
        </div>
        <div className="carousel">
          <button type="button" className="car-btn" id="prev" aria-label="Alternances précédentes"><i className="ph ph-caret-left"></i></button>
          <div className="track" id="track" role="group" aria-label="Alternances"></div>
          <button type="button" className="car-btn" id="next" aria-label="Alternances suivantes"><i className="ph ph-caret-right"></i></button>
        </div>
        </fieldset>

        <div className="errors body-6" id="errors" role="alert"><i className="ph ph-warning-circle"></i><div id="errors-txt"></div></div>

        <div className="cta-row">
          <button type="button" className="btn btn-wa btn-lg button-md" id="open-quote"><i className="ph ph-whatsapp-logo"></i>Demander un devis sur WhatsApp</button>
          <p className="caption-5 muted" style={{textAlign:'center'}}>Vous relisez le message avant tout envoi.</p>
        </div>
      </form>

      <div className="stage">
        <div className="stage-top">
          <div hidden><span className="code" id="code">P2-01</span> <span className="caption-5 muted mono" id="notation"></span></div>
          <div className="tools">
            <div className="view-tabs" role="group" aria-label="Type d'aperçu" id="view-tabs" hidden>
              <button type="button" className="button-xsm" data-v="3d" aria-pressed="true"><i className="ph ph-cube"></i>Rendu 3D</button>
              <button type="button" className="button-xsm" data-v="2d" aria-pressed="false"><i className="ph ph-squares-four"></i>Plan</button>
            </div>
            <button type="button" className="btn btn-soft button-xsm" id="t-invert" data-mir><i className="ph ph-swap"></i>Inverser</button>
            <button type="button" className="btn btn-soft button-xsm" id="t-random" data-mir><i className="ph ph-shuffle"></i>Tirage libre</button>
            <button type="button" className="btn btn-soft button-xsm" id="t-undo" data-mir disabled><i className="ph ph-arrow-counter-clockwise"></i>Annuler retouches</button>
            <button type="button" className="btn btn-soft button-xsm" id="t-svg" data-admin><i className="ph ph-download-simple"></i>Plan SVG</button>
            <button type="button" className="btn btn-soft button-xsm" id="t-fiche" data-admin><i className="ph ph-file-pdf"></i>Fiche technique</button>
          </div>
        </div>

        <div className="preview-box">
          <span className="dim-w" id="dim-w"></span>
          <span className="dim-h" id="dim-h"></span>
          <div id="preview" aria-live="polite"></div>
          <div id="preview3d" role="img" aria-label="Rendu 3D du mur composé"><span className="hint3d caption-5"><i className="ph ph-hand-grabbing"></i>Glissez pour tourner<span data-mir> · cliquez une pièce pour la basculer</span></span></div>
        </div>


        {/* Données de production : visibles uniquement dans l'espace admin */}
        <div className="stats" id="stats" data-admin></div>

        <details className="debit" data-admin>
          <summary><span className="title-4">Liste de débit</span><i className="ph ph-caret-down"></i></summary>
          <table><thead><tr><th>Longueur</th><th>Finition</th><th>Quantité</th><th>Type</th></tr></thead><tbody id="debit"></tbody></table>
        </details>
      </div>
    </div>
  </div>
</section>

{/* INSPIRATIONS */}
<section className="insp" id="inspirations" aria-labelledby="insp-title">
  <div className="wrap">
    <div className="insp-head reveal">
      <h2 className="heading-5" id="insp-title">#design</h2>
      <a className="caption-3" href="https://www.instagram.com/beinterior.art/" target="_blank" rel="noopener"><i className="ph ph-instagram-logo" style={{fontSize:'18px'}}></i>{t.insta}</a>
    </div>
    <InstaGrid label={t.instaPost} />
  </div>
</section>

</main>

<footer>
  <div className="wrap">
    <div className="foot">
      <span className="logo"><img className="logo-img" src="/logo-mark.svg" alt="Be Interior" width="448" height="598" /></span>
      <div className="soc">
        <a className="icon-link" href="https://www.instagram.com/beinterior.art/" target="_blank" rel="noopener" aria-label="Instagram"><i className="ph ph-instagram-logo"></i></a>
        <a className="icon-link" href="https://www.facebook.com/" target="_blank" rel="noopener" aria-label="Facebook"><i className="ph ph-facebook-logo"></i></a>
        <a className="icon-link" href="https://www.linkedin.com/" target="_blank" rel="noopener" aria-label="LinkedIn"><i className="ph ph-linkedin-logo"></i></a>
      </div>
      <div className="end">
        <span className="body-5">{t.ready}</span>
        <a className="btn btn-ghost button-sm" href="#simulateur">{t.talk}</a>
      </div>
    </div>
    <div className="foot-bottom">
      <span className="caption-5 muted">{t.rights}</span>
      <nav aria-label={t.legalAria}><a className="caption-5" href="/mentions">{t.legal}</a><a className="caption-5" href="/mentions#confidentialite">{t.privacy}</a><a className="caption-5 foot-login" href="/atelier"><i className="ph ph-sign-in" aria-hidden="true"></i>{t.loginShort}</a></nav>
    </div>
  </div>
</footer>

{/* Mur agrandi */}
<dialog id="wall-zoom" aria-labelledby="wz-title">
  <div className="modal wz-modal">
    <div className="modal-head">
      <h2 className="heading-6" id="wz-title">{t.zoomTitle}</h2>
      <button className="close" data-close aria-label={t.close}><i className="ph ph-x"></i></button>
    </div>
    <p className="caption-5 muted" id="wz-sum"></p>
    <div className="wz-body" id="wz-body"></div>
  </div>
</dialog>

{/* Quote dialog */}
<dialog id="quote" aria-labelledby="q-title">
  <div className="modal">
    <div id="step-form">
      <div className="modal-head">
        <div><p className="eyebrow">{t.qEyebrow}</p><h2 className="heading-5" id="q-title" style={{marginTop:'var(--s50)'}}>{t.qTitle}</h2></div>
        <button className="close" data-close aria-label={t.close}><i className="ph ph-x"></i></button>
      </div>
      <div className="recap"><div className="mini" id="q-mini"></div><div><p className="title-3 mono" id="q-code"></p><p className="caption-5 muted" id="q-sum"></p></div></div>
      <form className="form" id="q-form" noValidate>
        <div className="row">
          <div className="field" id="fld-name"><label className="caption-5" htmlFor="q-name">{t.name}</label><div className="input"><input id="q-name" autoComplete="name" required /></div><span className="caption-5 err-msg">{t.nameErr}</span></div>
          <div className="field" id="fld-city"><label className="caption-5" htmlFor="q-city">{t.city}</label><div className="input"><input id="q-city" autoComplete="address-level2" required /></div><span className="caption-5 err-msg">{t.cityErr}</span></div>
        </div>
        <div className="field" id="fld-contact"><label className="caption-5" htmlFor="q-contact">{t.contact}</label><div className="input"><input id="q-contact" autoComplete="tel" required /></div><span className="caption-5 err-msg">{t.contactErr}</span></div>
        {/* Champ piège à robots : caché (display none) pour que navigateurs et gestionnaires de mots de passe ne le remplissent jamais */}
        <div hidden aria-hidden="true"><label htmlFor="q-hp">Ne pas remplir</label><input type="text" id="q-hp" name="ad_hp_7k" tabIndex={-1} autoComplete="off" data-1p-ignore="true" data-lpignore="true" data-bwignore="true" data-form-type="other" /></div>
        <div className="field"><label className="caption-5" htmlFor="q-note">{t.note}</label><div className="input"><textarea id="q-note" placeholder={t.notePh}></textarea></div></div>
        <div id="q-turnstile" style={{marginTop:'var(--s100)'}}></div>
        <div className="modal-actions">
          <button type="button" className="btn btn-soft button-md" data-close>{t.cancel}</button>
          <button type="submit" className="btn btn-wa button-md"><i className="ph ph-whatsapp-logo"></i>{t.prepare}</button>
        </div>
        <p className="caption-5 muted" style={{marginTop:'var(--s100)'}}>{t.transmit} <a href="/mentions#confidentialite">{t.privacy}</a></p>
      </form>
    </div>

    <div id="step-chat" hidden>
      <div className="modal-head">
        <div><p className="eyebrow">{t.chatEyebrow}</p><h2 className="heading-5" style={{marginTop:'var(--s50)'}}>{t.chatTitle}</h2></div>
        <button className="close" data-close aria-label={t.close}><i className="ph ph-x"></i></button>
      </div>
      <div className="chat">
        <div className="chat-top"><span className="av">AD</span><div><p className="title-4">{t.atelier}</p><p className="caption-5 st" id="chat-status">{t.pro}</p></div></div>
        <div className="chat-body" id="chat-body">
          <div className="bubble me" id="b-me"><span id="b-me-txt"></span><span className="meta"><span id="b-time"></span><i className="ph ph-checks" id="b-ticks"></i></span></div>
          <div className="typing" id="typing" aria-label={t.typing}><span></span><span></span><span></span></div>
          <div className="bubble them" id="b-them"><span id="b-them-txt"></span><span className="meta"><span id="b-time2"></span></span></div>
        </div>
      </div>
      <p className="sim-note caption-5 muted" id="q-saved"><i className="ph ph-info" style={{fontSize:'16px',flex:'none'}}></i><span id="q-saved-txt">{t.simNote}</span></p>
      <div className="modal-actions">
        <button type="button" className="btn btn-soft button-md" id="q-back"><i className="ph ph-arrow-left"></i>{t.edit}</button>
        <button type="button" className="btn btn-soft button-md" id="q-copy"><i className="ph ph-copy"></i>{t.copy}</button>
        <a className="btn btn-wa button-md" id="q-wa" target="_blank" rel="noopener"><i className="ph ph-whatsapp-logo"></i>{t.openWa}</a>
      </div>
    </div>
  </div>
</dialog>

<div className="toast caption-4" id="toast" role="status"></div>
    </>
  );
}
