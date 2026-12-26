/* Carte d'un modèle de mobilier : photo (zoomable), nom, type et référence, dimensions, bouton devis WhatsApp. */
import { type Lang } from '@/lib/i18n';
import { WHATSAPP_NUMBER } from '@/lib/contact';
import { type Produit, CAT_TXT } from '@/lib/catalogue';
import ProductZoom from '@/components/ProductZoom';

const wa = (msg: string) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;

export default function ProductCard({ lang, p, level = 2 }: { lang: Lang; p: Produit; level?: 2 | 3 }) {
  const T = CAT_TXT[lang];
  const nom = lang === 'ar' && p.nomAr ? p.nomAr : p.nom;
  const H = level === 3 ? 'h3' : 'h2';
  return (
    <article className="cat-card">
      <ProductZoom src={p.img} alt={nom} ar={lang === 'ar'} />
      <div className="cat-card-txt">
        <H className="title-2">{nom}</H>
        {p.type && <p className="caption-4"><bdi>{p.type}{p.ref && <> · <span className="num">{p.ref}</span></>}</bdi></p>}
        {p.dims && <p className="caption-5 muted num"><bdi>{p.dims}</bdi></p>}
        {p.prix && <p className="body-4">{p.prix}</p>}
        <a className="btn btn-soft button-sm" href={wa(T.modelMsg(p.ref ? `${p.nom} (${p.ref})` : p.nom))} target="_blank" rel="noopener" aria-label={`${T.cta} : ${nom}`}><i className="ph ph-whatsapp-logo" aria-hidden="true"></i><span className="cta-long">{T.cta}</span><span className="cta-short">{T.ctaShort}</span></a>
      </div>
    </article>
  );
}
