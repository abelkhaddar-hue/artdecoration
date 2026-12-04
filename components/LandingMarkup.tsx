/* Contenu de la page d'accueil (rendu côté serveur).
   Les zones dynamiques (configurateur, aperçus, 3D, devis) sont remplies par lib/artdeco-engine.js. */
import { DICT, type Lang } from '@/lib/i18n';

export default function LandingMarkup({ lang = 'fr' }: { lang?: Lang }) {
  const t = DICT[lang];
  return (
    <>
<a className="skip" href="#main">{t.skip}</a>

<header className="nav" aria-label={t.navAria}>
  <div className="social">
    {/* TODO : remplacer par les vrais comptes ArtDeco */}
    <a href="https://www.facebook.com/" target="_blank" rel="noopener" aria-label="Facebook"><i className="ph ph-facebook-logo"></i></a>
    <a href="https://www.instagram.com/" target="_blank" rel="noopener" aria-label="Instagram"><i className="ph ph-instagram-logo"></i></a>
    <a href="https://www.linkedin.com/" target="_blank" rel="noopener" aria-label="LinkedIn"><i className="ph ph-linkedin-logo"></i></a>
  </div>
  <a className="brand" href="#top" aria-label={t.homeAria}>ARTDECO</a>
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
        <source src="/hero-720.mp4" type="video/mp4" media="(max-width: 900px)" />
        <source src="/hero.mp4" type="video/mp4" />
      </video>
    </div>
    {/* Simulateur rapide pour les clients : dimensions, couleurs, commande WhatsApp */}
    <div className="quick reveal" id="simulateur" aria-labelledby="qs-title">
      <span className="qs-badge caption-3"><span className="qs-dot" aria-hidden="true"></span>{t.qsBadge}</span>
      <h2 className="heading-4" id="qs-title">{t.qsTitle}</h2>
      <p className="body-6 muted">{t.qsDesc}</p>
      <div className="qs-dims">
        <div className="field"><label className="caption-5" htmlFor="qs-W">{t.qsW}</label><div className="input"><input id="qs-W" type="number" inputMode="numeric" min="20" max="2000" step="1" /><span className="u">{t.cm}</span></div></div>
        <div className="field"><label className="caption-5" htmlFor="qs-H">{t.qsH}</label><div className="input"><input id="qs-H" type="number" inputMode="numeric" min="20" max="2000" step="1" /><span className="u">{t.cm}</span></div></div>
      </div>
      <p className="caption-5 qs-err" id="qs-err" role="alert" hidden></p>
      <div className="qs-preview" id="qs-preview" aria-hidden="true"></div>
      <p className="caption-5 muted qs-sum" id="qs-sum"></p>
      <button type="button" className="btn btn-wa btn-lg button-md qs-cta" id="qs-order"><i className="ph ph-whatsapp-logo"></i>{t.qsOrder}</button>
      <p className="caption-5 muted qs-note">{t.qsNote}</p>
    </div>
  </div>
</section>

{/* COMPOSER */}
<section className="composer" id="composer">
  <div className="wrap">
    <div className="composer-head reveal">
      <h2 className="heading-2">{t.compTitle1}<br />{t.compTitle2}</h2>
      <span className="count caption-4 mono muted">(3)</span>
      <p className="body-3 muted">{t.compDesc}</p>
    </div>
    <div className="cards">
      <article className="card reveal">
        <div className="tile glass" aria-hidden="true"><span className="orb orb-a"></span><span className="orb orb-b"></span><span className="pane"><svg viewBox="0 0 48 48" width="52" height="52">
          <defs><linearGradient id="g-bronze-1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E9D3A4" /><stop offset="1" stopColor="#B28A52" /></linearGradient></defs>
          <rect x="17" y="9" width="14" height="30" rx="7" fill="url(#g-bronze-1)" />
          <rect x="19" y="11" width="4" height="18" rx="2" fill="#fff" opacity=".45" />
          <path d="M10 9v30M7.5 12 10 9l2.5 3M7.5 36l2.5 3 2.5-3" stroke="#7A5C34" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M17 44h14M20 41.5 17 44l3 2.5M28 41.5 31 44l-3 2.5" stroke="#7A5C34" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg></span></div>
        <h3 className="heading-5">{t.c1t}</h3>
        <p className="body-6 muted">{t.c1d}</p>
      </article>
      <article className="card reveal">
        <div className="tile glass" aria-hidden="true"><span className="orb orb-c"></span><span className="orb orb-d"></span><span className="pane"><svg viewBox="0 0 48 48" width="52" height="52">
          <defs><linearGradient id="g-bronze-2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#EFD9A9" /><stop offset="1" stopColor="#B08850" /></linearGradient>
          <linearGradient id="g-tint-2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#E4DACB" /></linearGradient></defs>
          <circle cx="19" cy="24" r="12" fill="url(#g-bronze-2)" />
          <circle cx="29" cy="24" r="12" fill="url(#g-tint-2)" opacity=".85" stroke="#fff" strokeWidth="1.5" />
          <path d="M13 18a8 8 0 0 1 6-4" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" opacity=".8" />
        </svg></span></div>
        <h3 className="heading-5">{t.c2t}</h3>
        <p className="body-6 muted">{t.c2d}</p>
      </article>
      <article className="card reveal">
        <div className="tile glass" aria-hidden="true"><span className="orb orb-a"></span><span className="orb orb-d"></span><span className="pane"><svg viewBox="0 0 48 48" width="52" height="52">
          <defs><linearGradient id="g-bronze-3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#EAD3A2" /><stop offset="1" stopColor="#B18A53" /></linearGradient></defs>
          <g>
            <rect x="8" y="6" width="6" height="16" rx="3" fill="url(#g-bronze-3)" /><rect x="8" y="26" width="6" height="16" rx="3" fill="#FBF8F2" stroke="#D9CDB9" strokeWidth="1" />
            <rect x="17" y="12" width="6" height="16" rx="3" fill="#FBF8F2" stroke="#D9CDB9" strokeWidth="1" /><rect x="17" y="32" width="6" height="12" rx="3" fill="url(#g-bronze-3)" />
            <rect x="26" y="6" width="6" height="16" rx="3" fill="#FBF8F2" stroke="#D9CDB9" strokeWidth="1" /><rect x="26" y="26" width="6" height="16" rx="3" fill="url(#g-bronze-3)" />
            <rect x="35" y="12" width="6" height="16" rx="3" fill="url(#g-bronze-3)" /><rect x="35" y="32" width="6" height="12" rx="3" fill="#FBF8F2" stroke="#D9CDB9" strokeWidth="1" />
          </g>
        </svg></span></div>
        <h3 className="heading-5">{t.c3t}</h3>
        <p className="body-6 muted">{t.c3d}</p>
      </article>
    </div>
  </div>
</section>

{/* TAGLINE */}

{/* CONFIGURATEUR */}
{/* Configurateur avancé : réservé à l'espace admin (/fr?admin) */}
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
      <span style={{display:'inline-flex',gap:'var(--s300)',flexWrap:'wrap'}}><a className="caption-4" href="/atelier"><i className="ph ph-tray" aria-hidden="true"></i>Demandes de devis</a>
      <a className="caption-4" href="#" id="admin-exit"><i className="ph ph-sign-out" aria-hidden="true"></i>Quitter l'espace admin</a></span>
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
          <div><span className="code" id="code">P2-01</span> <span className="caption-5 muted mono" id="notation"></span></div>
          <div className="tools">
            <div className="view-tabs" role="group" aria-label="Type d'aperçu" id="view-tabs" hidden>
              <button type="button" className="button-xsm" data-v="3d" aria-pressed="true"><i className="ph ph-cube"></i>Rendu 3D</button>
              <button type="button" className="button-xsm" data-v="2d" aria-pressed="false"><i className="ph ph-squares-four"></i>Plan</button>
            </div>
            <button type="button" className="btn btn-soft button-xsm" id="t-invert" data-mir><i className="ph ph-swap"></i>Inverser</button>
            <button type="button" className="btn btn-soft button-xsm" id="t-random" data-mir><i className="ph ph-shuffle"></i>Tirage libre</button>
            <button type="button" className="btn btn-soft button-xsm" id="t-undo" data-mir disabled><i className="ph ph-arrow-counter-clockwise"></i>Annuler retouches</button>
            <button type="button" className="btn btn-soft button-xsm" id="t-svg" data-admin><i className="ph ph-download-simple"></i>Plan SVG</button>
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
      <a className="caption-3" href="https://www.instagram.com/" target="_blank" rel="noopener"><i className="ph ph-instagram-logo" style={{fontSize:'18px'}}></i>{t.insta}</a>
    </div>
    <div className="grid4" id="insp-grid"></div>
  </div>
</section>

</main>

<footer>
  <div className="wrap">
    <div className="foot">
      <span className="logo">ArtDeco</span>
      <div className="soc">
        <a className="icon-link" href="https://www.instagram.com/" target="_blank" rel="noopener" aria-label="Instagram"><i className="ph ph-instagram-logo"></i></a>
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
