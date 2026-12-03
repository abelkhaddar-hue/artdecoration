/* Contenu de la page d'accueil (rendu côté serveur).
   Les zones dynamiques (configurateur, aperçus, 3D, devis) sont remplies par lib/artdeco-engine.js. */
export default function LandingMarkup() {
  return (
    <>
<a className="skip" href="#main">Aller au contenu</a>

<header className="nav" aria-label="Navigation principale">
  <div className="social">
    {/* TODO : remplacer par les vrais comptes ArtDeco */}
    <a href="https://www.facebook.com/" target="_blank" rel="noopener" aria-label="Facebook"><i className="ph ph-facebook-logo"></i></a>
    <a href="https://www.instagram.com/" target="_blank" rel="noopener" aria-label="Instagram"><i className="ph ph-instagram-logo"></i></a>
    <a href="https://www.linkedin.com/" target="_blank" rel="noopener" aria-label="LinkedIn"><i className="ph ph-linkedin-logo"></i></a>
  </div>
  <a className="brand" href="#top" aria-label="ArtDeco, accueil">ARTDECO</a>
  <button className="menu-btn" aria-expanded="false" aria-controls="menu" aria-label="Ouvrir le menu"><span></span><span></span></button>
</header>

<nav className="menu" id="menu" aria-label="Menu" aria-hidden="true">
  <ul>
    <li><a className="heading-2" href="#top" aria-current="page">Accueil</a></li>
    <li><a className="heading-2" href="#composer">Composer</a></li>
    <li><a className="heading-2" href="#simulateur">Simulateur</a></li>
    <li><a className="heading-2" href="#inspirations">Inspirations</a></li>
  </ul>
  <div className="menu-login"><a className="btn btn-dark button-md" href="/atelier"><i className="ph ph-sign-in" aria-hidden="true"></i>Connexion espace atelier</a></div>
</nav>

<main id="main">

{/* HERO */}
<section className="hero" id="top">
  <h1 className="sr-only">ArtDeco · Habillage mural sur mesure en pièces miroir et teinte</h1>
  <div className="wrap hero-grid">
    <div className="rail">
      <a href="#simulateur" className="caption-5">Contacter nos équipes · <strong>lancer votre commande</strong></a>
      <i className="ph ph-arrow-down" aria-hidden="true"></i>
    </div>
    <div className="hero-visual reveal">
      <img src="/hero.webp" alt="Entrée habillée de pièces en pilule blanches et miroirs bronze, colonnes décalées, éclairage doux" width="1447" height="1087" fetchPriority="high" />
    </div>
    {/* Simulateur rapide pour les clients : dimensions, couleurs, commande WhatsApp */}
    <div className="quick reveal" id="simulateur" aria-labelledby="qs-title">
      <h2 className="heading-5" id="qs-title">Votre mur en 30 secondes</h2>
      <p className="body-6 muted">Indiquez les dimensions, choisissez vos couleurs, puis validez votre commande sur WhatsApp.</p>
      <div className="qs-dims">
        <div className="field"><label className="caption-5" htmlFor="qs-W">Largeur du mur</label><div className="input"><input id="qs-W" type="number" inputMode="numeric" min="20" max="2000" step="1" /><span className="u">cm</span></div></div>
        <div className="field"><label className="caption-5" htmlFor="qs-H">Hauteur du mur</label><div className="input"><input id="qs-H" type="number" inputMode="numeric" min="20" max="2000" step="1" /><span className="u">cm</span></div></div>
      </div>
      <p className="caption-5 qs-err" id="qs-err" role="alert" hidden></p>
      <div className="qs-preview" id="qs-preview" aria-hidden="true"></div>
      <p className="caption-5 muted qs-sum" id="qs-sum"></p>
      <div><span className="title-4">Couleur du mur</span> <span className="caption-5 muted" id="qs-lbl-wall"></span><div className="swatches" id="qs-wall" role="group" aria-label="Couleur du mur"></div></div>
      <div><span className="title-4">Miroir</span> <span className="caption-5 muted" id="qs-lbl-mirror"></span><div className="swatches" id="qs-mirror" role="group" aria-label="Finition miroir"></div></div>
      <button type="button" className="btn btn-wa btn-lg button-md qs-cta" id="qs-order"><i className="ph ph-whatsapp-logo"></i>Commander sur WhatsApp</button>
      <p className="caption-5 muted qs-note">Vous relisez le message avant l&apos;envoi.</p>
    </div>
  </div>
</section>

{/* COMPOSER */}
<section className="composer" id="composer">
  <div className="wrap">
    <div className="composer-head reveal">
      <h2 className="heading-2">Composer votre<br />propre mur</h2>
      <span className="count caption-4 mono muted">(3)</span>
      <p className="body-3 muted">Trois décisions suffisent pour dessiner un mur qui vous ressemble. Chaque réglage met à jour l'aperçu à l'échelle et la liste des pièces à fabriquer.</p>
    </div>
    <div className="cards">
      <article className="card reveal">
        <div className="tile"><svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true"><rect x="22" y="6" width="12" height="32" rx="6" fill="#E2DACB" /><path d="M14 6v32M11 6h6M11 38h6" stroke="#C2A46E" strokeWidth="2" strokeLinecap="round" /><path d="M22 44h12M22 42v4M34 42v4" stroke="#C2A46E" strokeWidth="2" strokeLinecap="round" /></svg></div>
        <h3 className="heading-5">Dimensions</h3>
        <p className="body-6 muted">Saisissez la largeur et la hauteur du mur, puis la taille des pièces. Le nombre de colonnes et la longueur des pièces se calculent seuls, marges comprises.</p>
      </article>
      <article className="card reveal">
        <div className="tile"><svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true"><rect x="10" y="8" width="10" height="32" rx="5" fill="#C2A46E" /><rect x="28" y="8" width="10" height="32" rx="5" fill="#E2DACB" /></svg></div>
        <h3 className="heading-5">Couleurs</h3>
        <p className="body-6 muted">Choisissez un miroir (simple, bronze, doré ou fumé) et la couleur du mur. Les pièces teinte prennent toujours la couleur du mur pour un relief ton sur ton.</p>
      </article>
      <article className="card reveal">
        <div className="tile"><svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true"><g><rect x="7" y="6" width="6" height="16" rx="3" fill="#C2A46E" /><rect x="7" y="26" width="6" height="16" rx="3" fill="#E2DACB" /><rect x="17" y="14" width="6" height="16" rx="3" fill="#E2DACB" /><rect x="17" y="34" width="6" height="10" rx="3" fill="#C2A46E" /><rect x="27" y="6" width="6" height="16" rx="3" fill="#E2DACB" /><rect x="27" y="26" width="6" height="16" rx="3" fill="#C2A46E" /><rect x="37" y="14" width="6" height="16" rx="3" fill="#C2A46E" /><rect x="37" y="34" width="6" height="10" rx="3" fill="#E2DACB" /></g></svg></div>
        <h3 className="heading-5">Compositions</h3>
        <p className="body-6 muted">Parcourez les alternances possibles pour votre mur, une sur deux, sur trois, sur quatre ou libres. Cliquez une pièce pour la retoucher à la main.</p>
      </article>
    </div>
  </div>
</section>

{/* TAGLINE */}

{/* CONFIGURATEUR */}
{/* Configurateur avancé : réservé à l'espace admin (/?admin) */}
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
      <a className="caption-3" href="https://www.instagram.com/" target="_blank" rel="noopener"><i className="ph ph-instagram-logo" style={{fontSize:'18px'}}></i>Suivez nous sur Instagram</a>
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
        <span className="body-5">Prêt à commencer ?</span>
        <a className="btn btn-ghost button-sm" href="#simulateur">Parlons en</a>
      </div>
    </div>
    <div className="foot-bottom">
      <span className="caption-5 muted">© ArtDeco 2026. Tous droits réservés.</span>
      <nav aria-label="Liens légaux"><a className="caption-5" href="/mentions">Mentions légales</a><a className="caption-5" href="/mentions#confidentialite">Confidentialité</a><a className="caption-5 foot-login" href="/atelier"><i className="ph ph-sign-in" aria-hidden="true"></i>Connexion</a></nav>
    </div>
  </div>
</footer>

{/* Quote dialog */}
<dialog id="quote" aria-labelledby="q-title">
  <div className="modal">
    <div id="step-form">
      <div className="modal-head">
        <div><p className="eyebrow">Demande de devis</p><h2 className="heading-5" id="q-title" style={{marginTop:'var(--s50)'}}>Envoyer ma composition</h2></div>
        <button className="close" data-close aria-label="Fermer"><i className="ph ph-x"></i></button>
      </div>
      <div className="recap"><div className="mini" id="q-mini"></div><div><p className="title-3 mono" id="q-code"></p><p className="caption-5 muted" id="q-sum"></p></div></div>
      <form className="form" id="q-form" noValidate>
        <div className="row">
          <div className="field" id="fld-name"><label className="caption-5" htmlFor="q-name">Nom et prénom</label><div className="input"><input id="q-name" autoComplete="name" required /></div><span className="caption-5 err-msg">Indiquez votre nom pour que l'atelier vous réponde.</span></div>
          <div className="field" id="fld-city"><label className="caption-5" htmlFor="q-city">Ville</label><div className="input"><input id="q-city" autoComplete="address-level2" required /></div><span className="caption-5 err-msg">Indiquez la ville du chantier.</span></div>
        </div>
        <div className="field" id="fld-contact"><label className="caption-5" htmlFor="q-contact">Téléphone ou e-mail</label><div className="input"><input id="q-contact" autoComplete="tel" required /></div><span className="caption-5 err-msg">Indiquez un téléphone ou un e-mail pour que l'atelier vous recontacte.</span></div>
        {/* Champ piège à robots : caché (display none) pour que navigateurs et gestionnaires de mots de passe ne le remplissent jamais */}
        <div hidden aria-hidden="true"><label htmlFor="q-hp">Ne pas remplir</label><input type="text" id="q-hp" name="ad_hp_7k" tabIndex={-1} autoComplete="off" data-1p-ignore="true" data-lpignore="true" data-bwignore="true" data-form-type="other" /></div>
        <div className="field"><label className="caption-5" htmlFor="q-note">Précisions (facultatif)</label><div className="input"><textarea id="q-note" placeholder="Pièce, délai souhaité, pose…"></textarea></div></div>
        <div id="q-turnstile" style={{marginTop:'var(--s100)'}}></div>
        <div className="modal-actions">
          <button type="button" className="btn btn-soft button-md" data-close>Annuler</button>
          <button type="submit" className="btn btn-wa button-md"><i className="ph ph-whatsapp-logo"></i>Préparer le message</button>
        </div>
        <p className="caption-5 muted" style={{marginTop:'var(--s100)'}}>Votre demande est transmise à l'atelier pour établir le devis. <a href="/mentions#confidentialite">Confidentialité</a></p>
      </form>
    </div>

    <div id="step-chat" hidden>
      <div className="modal-head">
        <div><p className="eyebrow">Aperçu WhatsApp</p><h2 className="heading-5" style={{marginTop:'var(--s50)'}}>Votre message est prêt</h2></div>
        <button className="close" data-close aria-label="Fermer"><i className="ph ph-x"></i></button>
      </div>
      <div className="chat">
        <div className="chat-top"><span className="av">AD</span><div><p className="title-4">ArtDeco · Atelier</p><p className="caption-5 st" id="chat-status">compte professionnel</p></div></div>
        <div className="chat-body" id="chat-body">
          <div className="bubble me" id="b-me"><span id="b-me-txt"></span><span className="meta"><span id="b-time"></span><i className="ph ph-checks" id="b-ticks"></i></span></div>
          <div className="typing" id="typing" aria-label="L'atelier écrit"><span></span><span></span><span></span></div>
          <div className="bubble them" id="b-them"><span id="b-them-txt"></span><span className="meta"><span id="b-time2"></span></span></div>
        </div>
      </div>
      <p className="sim-note caption-5 muted" id="q-saved"><i className="ph ph-info" style={{fontSize:'16px',flex:'none'}}></i><span id="q-saved-txt">Simulation. Rien n'est envoyé tant que vous n'ouvrez pas WhatsApp et ne validez pas l'envoi.</span></p>
      <div className="modal-actions">
        <button type="button" className="btn btn-soft button-md" id="q-back"><i className="ph ph-arrow-left"></i>Modifier</button>
        <button type="button" className="btn btn-soft button-md" id="q-copy"><i className="ph ph-copy"></i>Copier</button>
        <a className="btn btn-wa button-md" id="q-wa" target="_blank" rel="noopener"><i className="ph ph-whatsapp-logo"></i>Ouvrir WhatsApp</a>
      </div>
    </div>
  </div>
</dialog>

<div className="toast caption-4" id="toast" role="status"></div>
    </>
  );
}
