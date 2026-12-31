/* Page Art (FR ou darija) : photo en fond, présentation, galerie des tableaux avec zoom et devis WhatsApp. */
import { type Lang } from '@/lib/i18n';
import { WHATSAPP_NUMBER } from '@/lib/contact';
import { ART, ART_TXT, BOHO, artHref, type Oeuvre } from '@/lib/art';
import SiteNav from '@/components/SiteNav';
import SiteFooter from '@/components/SiteFooter';
import MenuToggle from '@/components/MenuToggle';
import Carousel from '@/components/Carousel';
import ProductZoom from '@/components/ProductZoom';

const wa = (msg: string) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;

export default function ArtPage({ lang }: { lang: Lang }) {
  const T = ART_TXT[lang];
  const other: Lang = lang === 'fr' ? 'ar' : 'fr';
  const cartes = (liste: Oeuvre[]) => liste.map(o => (
    <li key={o.ref} className="art-item">
      <ProductZoom src={o.img} alt={T.piece(o.ref)} ar={lang === 'ar'} className="art-im" w={o.w} h={o.h} />
      <div className="art-meta">
        <span className="caption-4 num"><bdi>{o.ref}</bdi></span>
        <a className="art-ask button-sm" href={wa(T.pieceMsg(o.ref))} target="_blank" rel="noopener" aria-label={`${T.askLong} : ${o.ref}`}><i className="ph ph-whatsapp-logo" aria-hidden="true"></i>{T.ask}</a>
      </div>
    </li>
  ));
  return (
    <>
      <a className="skip" href="#main">{lang === 'fr' ? 'Aller au contenu' : 'دوز للمحتوى'}</a>
      <SiteNav lang={lang} current="art" langHref={artHref(other)} />
      <MenuToggle ar={lang === 'ar'} />

      <main id="main" className="cat-page">
        <section className="cat-hero has-bg">
          <div className="cat-hero-bg" aria-hidden="true"><img src="/services/tableaux-art.jpg" alt="" width="960" height="1280" fetchPriority="high" style={{ objectPosition: 'center 30%' }} /></div>
          <div className="wrap cat-hero-grid no-img">
            <div className="cat-hero-text">
              <p className="box-tag caption-3"><i className="ph ph-frame-corners" aria-hidden="true"></i>{T.eyebrow}</p>
              <h1 className="heading-2">{T.titre}</h1>
              <p className="body-3 muted">{T.intro}</p>
            </div>
            <a className="btn btn-wa button-md cat-cta" href={wa(T.msg)} target="_blank" rel="noopener"><i className="ph ph-whatsapp-logo" aria-hidden="true"></i>{T.cta}</a>
          </div>
        </section>

        <section className="cat-list" id="boho" aria-labelledby="boho-title">
          <div className="wrap">
            <div className="cat-list-head">
              <p className="caption-3 muted">{T.listEyebrow}</p>
              <h2 className="heading-4" id="boho-title">{T.bohoTitle} <span className="cat-count caption-3 num">{BOHO.length}</span></h2>
              <p className="body-6 muted art-note">{T.bohoNote}</p>
            </div>
            <Carousel label={T.bohoTitle} ar={lang === 'ar'}>{cartes(BOHO)}</Carousel>
          </div>
        </section>

        <section className="cat-list" aria-labelledby="art-title">
          <div className="wrap">
            <div className="cat-list-head">
              <p className="caption-3 muted">{T.listEyebrow}</p>
              <h2 className="heading-4" id="art-title">{T.listTitle} <span className="cat-count caption-3 num">{ART.length}</span></h2>
              <p className="body-6 muted art-note">{T.note}</p>
            </div>
            <ul className="art-grid">{cartes(ART)}</ul>
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} />
    </>
  );
}
