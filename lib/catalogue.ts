/* Pages mobilier (Salons, Canapés et fauteuils, Tables, Chaises, Chambre, Meubles, Déco, Jardin) : textes FR et darija, et produits.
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
    slug: 'salons', icon: 'ph-couch', img: '/services/tableaux.jpg',
    fr: { menu: 'Salons', titre: 'Salons sur mesure', intro: 'Salons d’angle, salons en U et salons marocains, dessinés pour la taille exacte de votre pièce.', msg: 'Bonjour, je souhaite un devis pour un salon sur mesure.' },
    ar: { menu: 'صالونات', titre: 'صالونات على القياس', intro: 'صالونات ديال الركنة، على شكل U ولا مغربية، مرسومين على القياس ديال البيت ديالك.', msg: 'السلام، بغيت عرض الثمن ديال صالون على القياس.' },
    produits: [],
  },
  {
    slug: 'canapes-fauteuils', icon: 'ph-armchair', img: '/services/ameublement.jpg',
    fr: { menu: 'Canapés et fauteuils', titre: 'Canapés et fauteuils', intro: 'Canapés, fauteuils, poufs et banquettes, dans la matière et la couleur qui vont avec votre décor.', msg: 'Bonjour, je souhaite un devis pour un canapé ou un fauteuil sur mesure.' },
    ar: { menu: 'كنابيات وفوتويات', titre: 'كنابيات وفوتويات', intro: 'كنابيات، فوتويات، بوفات وبنكات، بالثوب واللون لي كيمشيو مع الديكور ديالك.', msg: 'السلام، بغيت عرض الثمن ديال كنبة ولا فوتوي على القياس.' },
    produits: [],
  },
  {
    slug: 'tables', icon: 'ph-fork-knife',
    fr: { menu: 'Tables', titre: 'Tables sur mesure', intro: 'Tables basses, tables de salle à manger et tables d’appoint, aux dimensions de votre espace.', msg: 'Bonjour, je souhaite un devis pour une table sur mesure.' },
    ar: { menu: 'طوابل', titre: 'طوابل على القياس', intro: 'طوابل صغار ديال الصالون، طوابل ديال الماكلة وطوابل جانبية، على قد البلاصة ديالك.', msg: 'السلام، بغيت عرض الثمن ديال طابلة على القياس.' },
    produits: [],
  },
  {
    slug: 'chaises', icon: 'ph-chair',
    fr: { menu: 'Chaises', titre: 'Chaises', intro: 'Chaises de salle à manger assorties à votre table, en bois, tissu ou velours.', msg: 'Bonjour, je souhaite un devis pour des chaises.' },
    ar: { menu: 'كراسي', titre: 'كراسي', intro: 'كراسي ديال الماكلة كيمشيو مع الطابلة ديالك، بالخشب، الثوب ولا القطيفة.', msg: 'السلام، بغيت عرض الثمن ديال الكراسي.' },
    produits: [],
  },
  {
    slug: 'chambre', icon: 'ph-bed',
    fr: { menu: 'Chambre', titre: 'Chambre à coucher', intro: 'Lits, têtes de lit, commodes et tables de chevet fabriqués sur mesure, assortis à votre habillage mural.', msg: 'Bonjour, je souhaite un devis pour une chambre à coucher sur mesure.' },
    ar: { menu: 'بيت النعاس', titre: 'بيت النعاس', intro: 'ناموسيات، رؤوس الناموسية، كومودات وطوابل صغار مصنوعين على القياس، كيمشيو مع تلبيس الحيط.', msg: 'السلام، بغيت عرض الثمن ديال بيت النعاس على القياس.' },
    produits: [],
  },
  {
    slug: 'meubles', icon: 'ph-books',
    fr: { menu: 'Meubles', titre: 'Meubles de rangement', intro: 'Consoles, buffets et bibliothèques qui structurent une pièce et prolongent votre mur décoratif.', msg: 'Bonjour, je souhaite un devis pour un meuble sur mesure.' },
    ar: { menu: 'أثاث', titre: 'أثاث ديال الترتيب', intro: 'كونسولات، بوفيات ومكتبات كيعطيو شكل للبيت وكيكملو الحيط ديالك.', msg: 'السلام، بغيت عرض الثمن ديال أثاث على القياس.' },
    produits: [],
  },
  {
    slug: 'deco', icon: 'ph-flower-tulip',
    fr: { menu: 'Déco', titre: 'Décoration', intro: 'Miroirs, tableaux et objets choisis pour finir votre intérieur.', msg: 'Bonjour, je souhaite un devis pour un objet de décoration.' },
    ar: { menu: 'ديكور', titre: 'ديكور', intro: 'مرايات، لوحات وحوايج مختارين باش تكمل الديكور ديال الدار.', msg: 'السلام، بغيت عرض الثمن ديال حاجة ديال الديكور.' },
    produits: [],
  },
  {
    slug: 'jardin', icon: 'ph-tree',
    fr: { menu: 'Jardin', titre: 'Jardin et terrasse', intro: 'Ensembles d’extérieur, tables et transats pour profiter de votre terrasse ou de votre jardin.', msg: 'Bonjour, je souhaite un devis pour du mobilier de jardin.' },
    ar: { menu: 'جردة', titre: 'الجردة والتراس', intro: 'طقومات برا، طوابل وكراسي ديال الشمس باش تستافد من التراس ولا الجردة ديالك.', msg: 'السلام، بغيت عرض الثمن ديال أثاث الجردة.' },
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
