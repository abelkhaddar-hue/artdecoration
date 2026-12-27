/* Collection Art : tableaux décoratifs (photos en situation). Les fichiers sont dans public/art. */
import { type Lang } from '@/lib/i18n';
import DATA from '@/lib/art-data.json';

export type Oeuvre = { ref: string; img: string; w: number; h: number };
export const ART: Oeuvre[] = DATA as Oeuvre[];
export const artHref = (lang: Lang) => (lang === 'fr' ? '/art' : '/ar/art');

export const ART_TXT = {
  fr: {
    menu: 'Art',
    eyebrow: 'Tableaux décoratifs',
    titre: 'Collection Art',
    intro: 'Toiles florales, abstraites et dorées, imprimées et encadrées sur mesure pour votre salon, votre chambre ou votre entrée.',
    msg: 'Bonjour, je souhaite un devis pour un tableau de la collection Art.',
    cta: 'Demander un devis',
    listEyebrow: 'Collection',
    listTitle: 'Nos tableaux',
    piece: (r: string) => `Tableau ${r}`,
    pieceMsg: (r: string) => `Bonjour, je souhaite un devis pour le tableau ${r} (format et cadre à définir).`,
    ask: 'Ce tableau',
    askLong: 'Demander ce tableau',
    note: 'Chaque tableau est proposé dans le format de votre choix, avec ou sans cadre. Envoyez la référence sur WhatsApp pour recevoir un devis.',
  },
  ar: {
    menu: 'الفن',
    eyebrow: 'لوحات ديال الديكور',
    titre: 'مجموعة الفن',
    intro: 'لوحات ديال الورد، تجريدية ومذهبة، مطبوعة ومإطّرة على القياس للصالون، البيت ديال النعاس ولا المدخل.',
    msg: 'السلام، بغيت عرض الثمن ديال لوحة من مجموعة الفن.',
    cta: 'طلب عرض الثمن',
    listEyebrow: 'المجموعة',
    listTitle: 'اللوحات ديالنا',
    piece: (r: string) => `لوحة ${r}`,
    pieceMsg: (r: string) => `السلام، بغيت عرض الثمن ديال اللوحة ${r} (القياس والإطار نحددوهم).`,
    ask: 'هاد اللوحة',
    askLong: 'طلب هاد اللوحة',
    note: 'كل لوحة كاينة بالقياس لي بغيتي، بإطار ولا بلا إطار. صيفط الرقم ديالها فواتساب باش توصلك عرض الثمن.',
  },
} satisfies Record<Lang, unknown>;
