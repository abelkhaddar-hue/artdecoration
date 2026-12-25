/* Pages mobilier (Canapé, Fauteuil, Salon, Chambre à coucher) : textes FR et darija, et produits.
   Pour ajouter un produit : mettre la photo dans public/mobilier/ puis l'ajouter dans « produits » de la catégorie.
   Tant qu'une catégorie n'a aucun produit, sa page affiche un bloc « modèles bientôt en ligne » avec le bouton devis. */
import type { Lang } from '@/lib/i18n';

export type Produit = {
  nom: string; nomAr?: string;       // nom du modèle
  img: string;                       // ex. '/mobilier/canape-lina.jpg'
  dims?: string;                     // ex. '240 × 95 cm' (facultatif)
  prix?: string;                     // ex. 'À partir de 6 900 DH' (facultatif, sinon « sur devis »)
};

type Txt = { menu: string; titre: string; intro: string; msg: string };
export type Categorie = { slug: string; icon: string; img?: string; fr: Txt; ar: Txt; produits: Produit[] };

export const CATEGORIES: Categorie[] = [
  {
    slug: 'canape', icon: 'ph-couch', img: '/services/ameublement.jpg',
    fr: { menu: 'Canapé', titre: 'Canapés sur mesure', intro: 'Canapés droits, d’angle ou arrondis, fabriqués à vos dimensions dans la matière et la couleur de votre choix.', msg: 'Bonjour, je souhaite un devis pour un canapé sur mesure.' },
    ar: { menu: 'كنابيات', titre: 'كنابيات على القياس', intro: 'كنابيات مستقيمة، ديال الركنة ولا مدورة، مصنوعة على القياس ديالك بالثوب واللون لي بغيتي.', msg: 'السلام، بغيت عرض الثمن ديال كنبة على القياس.' },
    produits: [],
  },
  {
    slug: 'fauteuil', icon: 'ph-armchair',
    fr: { menu: 'Fauteuil', titre: 'Fauteuils sur mesure', intro: 'Fauteuils d’appoint, bergères ou fauteuils club, assortis à votre canapé et à votre décor.', msg: 'Bonjour, je souhaite un devis pour un fauteuil sur mesure.' },
    ar: { menu: 'فوتويات', titre: 'فوتويات على القياس', intro: 'فوتويات صغار، بيرجير ولا كلوب، كيمشيو مع الكنبة والديكور ديالك.', msg: 'السلام، بغيت عرض الثمن ديال فوتوي على القياس.' },
    produits: [],
  },
  {
    slug: 'salon', icon: 'ph-lamp', img: '/services/tableaux.jpg',
    fr: { menu: 'Salon', titre: 'Salons sur mesure', intro: 'Salons marocains et salons modernes, pensés pour la taille de votre pièce, des banquettes aux coussins.', msg: 'Bonjour, je souhaite un devis pour un salon sur mesure.' },
    ar: { menu: 'صالونات', titre: 'صالونات على القياس', intro: 'صالونات مغربية وعصرية، على قد البيت ديالك، من السداري حتى للمخدات.', msg: 'السلام، بغيت عرض الثمن ديال صالون على القياس.' },
    produits: [],
  },
  {
    slug: 'chambre-a-coucher', icon: 'ph-bed',
    fr: { menu: 'Chambre à coucher', titre: 'Chambres à coucher', intro: 'Lits, têtes de lit, tables de chevet et rangements fabriqués sur mesure, assortis à votre habillage mural.', msg: 'Bonjour, je souhaite un devis pour une chambre à coucher sur mesure.' },
    ar: { menu: 'بيوت النعاس', titre: 'بيوت النعاس', intro: 'ناموسيات، رؤوس الناموسية، طوابل صغار وخزاين مصنوعين على القياس، كيمشيو مع تلبيس الحيط.', msg: 'السلام، بغيت عرض الثمن ديال بيت النعاس على القياس.' },
    produits: [],
  },
];

export const CAT_TXT = {
  fr: {
    eyebrow: 'Mobilier sur mesure', cta: 'Demander un devis', menuGroup: 'Mobilier',
    p1: 'Fabriqué à vos dimensions', p2: 'Matières et couleurs au choix', p3: 'Devis direct avec l’atelier sur WhatsApp',
    soonTitle: 'Nos modèles arrivent bientôt',
    soonText: 'En attendant, décrivez votre projet : dimensions, style, couleurs. L’atelier vous répond sur WhatsApp avec un devis.',
    onQuote: 'Prix sur devis', modelMsg: (n: string) => `Bonjour, je souhaite un devis pour le modèle « ${n} ».`,
    home: 'Accueil',
  },
  ar: {
    eyebrow: 'أثاث على القياس', cta: 'طلب عرض الثمن', menuGroup: 'الأثاث',
    p1: 'مصنوع على القياس ديالك', p2: 'المواد والألوان على ذوقك', p3: 'عرض الثمن مباشرة مع الورشة على واتساب',
    soonTitle: 'الموديلات ديالنا جايين قريب',
    soonText: 'دابا، وصف لينا المشروع ديالك: القياسات، الستيل والألوان. الورشة كتجاوبك على واتساب بعرض الثمن.',
    onQuote: 'الثمن حسب الطلب', modelMsg: (n: string) => `السلام، بغيت عرض الثمن ديال الموديل « ${n} ».`,
    home: 'الرئيسية',
  },
} satisfies Record<Lang, unknown>;

export const homeOf = (lang: Lang) => (lang === 'fr' ? '/' : '/ar');
export const catHref = (lang: Lang, slug: string) => (lang === 'fr' ? `/${slug}` : `/ar/${slug}`);
export const getCat = (slug: string) => CATEGORIES.find(c => c.slug === slug);
