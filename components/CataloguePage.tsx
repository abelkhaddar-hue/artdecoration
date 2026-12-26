/* Page d'une catégorie de mobilier (FR ou darija) : en-tête, présentation, produits ou bloc « bientôt », pied de page. */
import { type Lang } from '@/lib/i18n';
import { WHATSAPP_NUMBER } from '@/lib/contact';
import { type Categorie, CAT_TXT, catHref } from '@/lib/catalogue';
import SiteNav from '@/components/SiteNav';
import SiteFooter from '@/components/SiteFooter';
import MenuToggle from '@/components/MenuToggle';

const wa = (msg: string) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;

export default function CataloguePage({ lang, cat }: { lang: Lang; cat: Categorie }) {
  const c = cat[lang];
  const T = CAT_TXT[lang];
  const other: Lang = lang === 'fr' ? 'ar' : 'fr';
  return (
    <>
      <a className="skip" href="#main">{lang === 'fr' ? 'Aller au contenu' : 'دوز للمحتوى'}</a>
      <SiteNav lang={lang} current={cat.slug} langHref={catHref(other, cat.slug)} />
      <MenuToggle ar={lang === 'ar'} />

      <main id="main" className="cat-page">
        <section className={`cat-hero${cat.img ? ' has-bg' : ''}`}>
          {cat.img && <div className="cat-hero-bg" aria-hidden="true"><img src={cat.img} alt="" width="1400" height="1400" fetchPriority="high" style={cat.imgPos ? { objectPosition: cat.imgPos } : undefined} /></div>}
          <div className="wrap cat-hero-grid no-img">
            <div className="cat-hero-text">
              <p className="box-tag caption-3"><i className={`ph ${cat.icon}`} aria-hidden="true"></i>{T.eyebrow}</p>
              <h1 className="heading-2">{c.titre}</h1>
              <p className="body-3 muted">{c.intro}</p>
              <ul className="box-points body-5">
                <li><i className="ph ph-check-circle" aria-hidden="true"></i>{T.p1}</li>
                <li><i className="ph ph-check-circle" aria-hidden="true"></i>{T.p2}</li>
                <li><i className="ph ph-check-circle" aria-hidden="true"></i>{T.p3}</li>
              </ul>
              <a className="btn btn-wa button-md cat-cta" href={wa(c.msg)} target="_blank" rel="noopener"><i className="ph ph-whatsapp-logo" aria-hidden="true"></i>{T.cta}</a>
            </div>
          </div>
        </section>

        <section className="cat-list" aria-label={c.titre}>
          <div className="wrap">
            {cat.produits.length ? (
              <>
              <div className="cat-list-head">
                <p className="eyebrow">{T.listEyebrow}</p>
                <h2 className="heading-4">{T.listTitle} <span className="cat-count caption-3 num">{cat.produits.length}</span></h2>
              </div>
              <div className="cat-grid">
                {cat.produits.map(p => {
                  const nom = lang === 'ar' && p.nomAr ? p.nomAr : p.nom;
                  return (
                    <article className="cat-card" key={p.img}>
                      <div className="cat-card-im"><img src={p.img} alt={nom} loading="lazy" decoding="async" /></div>
                      <div className="cat-card-txt">
                        <h2 className="title-2">{nom}</h2>
                        {p.type && <p className="caption-4"><bdi>{p.type}{p.ref && <> · <span className="num">{p.ref}</span></>}</bdi></p>}
                        {p.dims && <p className="caption-5 muted num"><bdi>{p.dims}</bdi></p>}
                        {p.prix && <p className="body-4">{p.prix}</p>}
                        <a className="btn btn-soft button-sm" href={wa(T.modelMsg(p.ref ? `${p.nom} (${p.ref})` : p.nom))} target="_blank" rel="noopener" aria-label={`${T.cta} : ${nom}`}><i className="ph ph-whatsapp-logo" aria-hidden="true"></i><span className="cta-long">{T.cta}</span><span className="cta-short">{T.ctaShort}</span></a>
                      </div>
                    </article>
                  );
                })}
              </div>
              </>
            ) : (
              <div className="cat-soon">
                <span className="cat-soon-ic" aria-hidden="true"><i className={`ph ${cat.icon}`}></i></span>
                <h2 className="heading-5">{T.soonTitle}</h2>
                <p className="body-6 muted">{T.soonText}</p>
                <a className="btn btn-wa button-md" href={wa(c.msg)} target="_blank" rel="noopener"><i className="ph ph-whatsapp-logo" aria-hidden="true"></i>{T.cta}</a>
              </div>
            )}
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} />
    </>
  );
}
