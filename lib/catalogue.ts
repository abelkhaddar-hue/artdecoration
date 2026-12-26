/* Pages mobilier (Salons, Canapés et fauteuils, Chambre, Chaises) : textes FR et darija, et produits.
   Les modèles (Sketch Design, avec leur accord) sont listés dans lib/mobilier-data.json, photos dans public/mobilier/<catégorie>/.
   Tant qu'une catégorie n'a aucun produit, sa page affiche un bloc « modèles bientôt en ligne » avec le bouton devis. */
import type { Lang } from '@/lib/i18n';
import MOB from '@/lib/mobilier-data.json';

export type Produit = {
  ref?: string; type?: string;       // ex. 'SAL-001', 'Salon en L'
  nom: string; nomAr?: string;       // nom du modèle
  img: string;                       // ex. '/mobilier/canape-lina.jpg'
  dims?: string;                     // ex. '240 × 95 cm' (facultatif)
  prix?: string;                     // ex. 'À partir de 6 900 DH' (facultatif, sinon « sur devis »)
};

type Txt = { menu: string; titre: string; intro: string; msg: string };
export type Categorie = { slug: string; icon: string; img?: string; imgPos?: string; fr: Txt; ar: Txt; produits: Produit[] };

export const CATEGORIES: Categorie[] = [
  {
    slug: 'salons', icon: 'ph-couch', img: '/services/salons.jpg', imgPos: 'center 62%',
    fr: { menu: 'Salons', titre: 'Salons sur mesure', intro: 'Salons d’angle, salons en U et salons marocains, dessinés pour la taille exacte de votre pièce.', msg: 'Bonjour, je souhaite un devis pour un salon sur mesure.' },
    ar: { menu: 'صالونات', titre: 'صالونات على القياس', intro: 'صالونات ديال الركنة، على شكل U ولا مغربية، مرسومين على القياس ديال البيت ديالك.', msg: 'السلام، بغيت عرض الثمن ديال صالون على القياس.' },
    produits: MOB['salons'],
  },
  {
    slug: 'canapes-fauteuils', icon: 'ph-armchair', img: '/services/canapes.jpg', imgPos: 'center 62%',
    fr: { menu: 'Canapés et fauteuils', titre: 'Canapés et fauteuils', intro: 'Canapés, fauteuils, poufs et banquettes, dans la matière et la couleur qui vont avec votre décor.', msg: 'Bonjour, je souhaite un devis pour un canapé ou un fauteuil sur mesure.' },
    ar: { menu: 'كنابيات وفوتويات', titre: 'كنابيات وفوتويات', intro: 'كنابيات، فوتويات، بوفات وبنكات، بالثوب واللون لي كيمشيو مع الديكور ديالك.', msg: 'السلام، بغيت عرض الثمن ديال كنبة ولا فوتوي على القياس.' },
    produits: MOB['canapes-fauteuils'],
  },
  {
    slug: 'chambre', icon: 'ph-bed', img: '/services/chambre.jpg', imgPos: 'center 60%',
    fr: { menu: 'Chambre', titre: 'Chambre à coucher', intro: 'Lits, têtes de lit, commodes et tables de chevet fabriqués sur mesure, assortis à votre habillage mural.', msg: 'Bonjour, je souhaite un devis pour une chambre à coucher sur mesure.' },
    ar: { menu: 'بيت النعاس', titre: 'بيت النعاس', intro: 'ناموسيات، رؤوس الناموسية، كومودات وطوابل صغار مصنوعين على القياس، كيمشيو مع تلبيس الحيط.', msg: 'السلام، بغيت عرض الثمن ديال بيت النعاس على القياس.' },
    produits: MOB['chambre'],
  },
  {
    slug: 'chaises', icon: 'ph-chair', img: '/services/chaises.jpg', imgPos: 'center 62%',
    fr: { menu: 'Chaises', titre: 'Chaises', intro: 'Chaises de salle à manger assorties à votre table, en bois, tissu ou velours.', msg: 'Bonjour, je souhaite un devis pour des chaises.' },
    ar: { menu: 'كراسي', titre: 'كراسي', intro: 'كراسي ديال الماكلة كيمشيو مع الطابلة ديالك، بالخشب، الثوب ولا القطيفة.', msg: 'السلام، بغيت عرض الثمن ديال الكراسي.' },
    produits: MOB['chaises'],
  },
];

export const CAT_TXT = {
  fr: {
    eyebrow: 'Mobilier sur mesure', cta: 'Demander un devis', ctaShort: 'Devis', listEyebrow: 'Catalogue', listTitle: 'Nos modèles', menuGroup: 'Mobilier',
    p1: 'Fabriqué à vos dimensions', p2: 'Matières et couleurs au choix', p3: 'Devis direct avec l’atelier sur WhatsApp',
    soonTitle: 'Nos modèles arrivent bientôt',
    soonText: 'En attendant, décrivez votre projet : dimensions, style, couleurs. L’atelier vous répond sur WhatsApp avec un devis.',
    onQuote: 'Prix sur devis', modelMsg: (n: string) => `Bonjour, je souhaite un devis pour le modèle ${n}.`,
    home: 'Accueil',
  },
  ar: {
    eyebrow: 'أثاث على القياس', cta: 'طلب عرض الثمن', ctaShort: 'عرض الثمن', listEyebrow: 'الكاتالوغ', listTitle: 'الموديلات ديالنا', menuGroup: 'الأثاث',
    p1: 'مصنوع على القياس ديالك', p2: 'المواد والألوان على ذوقك', p3: 'عرض الثمن مباشرة مع الورشة على واتساب',
    soonTitle: 'الموديلات ديالنا جايين قريب',
    soonText: 'دابا، وصف لينا المشروع ديالك: القياسات، الستيل والألوان. الورشة كتجاوبك على واتساب بعرض الثمن.',
    onQuote: 'الثمن حسب الطلب', modelMsg: (n: string) => `السلام، بغيت عرض الثمن ديال الموديل ${n}.`,
    home: 'الرئيسية',
  },
} satisfies Record<Lang, unknown>;

export const homeOf = (lang: Lang) => (lang === 'fr' ? '/' : '/ar');
export const catHref = (lang: Lang, slug: string) => (lang === 'fr' ? `/${slug}` : `/ar/${slug}`);
export const getCat = (slug: string) => CATEGORIES.find(c => c.slug === slug);
export const mobHref = (lang: Lang) => (lang === 'fr' ? '/mobilier' : '/ar/mobilier');

// Page d'accueil Mobilier (toutes les catégories, avec filtres)
export const MOB_TXT = {
  fr: {
    titre: 'Mobilier sur mesure',
    intro: 'Salons, canapés, fauteuils, lits et chaises, fabriqués à vos dimensions et dans vos matières.',
    msg: 'Bonjour, je souhaite un devis pour du mobilier sur mesure.',
    filterLabel: 'Filtrer par catégorie', all: 'Tout', see: 'Voir la page', models: 'modèles',
  },
  ar: {
    titre: 'أثاث على القياس',
    intro: 'صالونات، كنابيات، فوتويات، ناموسيات وكراسي، مصنوعين على القياس ديالك وبالمواد لي بغيتي.',
    msg: 'السلام، بغيت عرض الثمن ديال أثاث على القياس.',
    filterLabel: 'فلتر حسب الصنف', all: 'الكل', see: 'شوف الصفحة', models: 'موديل',
  },
} satisfies Record<Lang, unknown>;
