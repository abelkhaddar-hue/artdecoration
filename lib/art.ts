/* Collection Art : tableaux décoratifs (photos en situation). Les fichiers sont dans public/art. */
import { type Lang } from '@/lib/i18n';
import DATA from '@/lib/art-data.json';

export type Oeuvre = { ref: string; img: string; w: number; h: number };
export const ART: Oeuvre[] = DATA as Oeuvre[];
/* Collection Boho Art : tableaux et reliefs muraux, photos verticales 9:16. */
export const BOHO: Oeuvre[] = Array.from({ length: 12 }, (_, i) => {
  const ref = `BOHO-${String(i + 1).padStart(3, '0')}`;
  return { ref, img: `/art/${ref}.jpg`, w: 900, h: 1600 };
});
export const artHref = (lang: Lang) => (lang === 'fr' ? '/art' : '/ar/art');

export const ART_TXT = {
  fr: {
    menu: 'Art',
    eyebrow: 'Tableaux décoratifs',
    titre: 'Collection Art',
    intro: 'Toiles florales, abstraites et dorées, imprimées et encadrées sur mesure pour votre salon, votre chambre ou votre entrée.',
    msg: 'Bonjour, je souhaite un devis pour un tableau de la collection Art.',
    cta: 'Demander un devis',
    bohoTitle: 'Collection Boho Art',
    bohoNote: 'Tableaux et reliefs muraux aux formes organiques, dans des tons terre, sauge et sable. Envoyez la référence sur WhatsApp pour recevoir un devis.',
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
    bohoTitle: 'مجموعة Boho Art',
    bohoNote: 'لوحات وديكورات بارزة ديال الحيط بأشكال طبيعية، بألوان التراب والأخضر الهادئ والرملي. صيفط الرقم ديالها فواتساب باش توصلك عرض الثمن.',
    listEyebrow: 'المجموعة',
    listTitle: 'اللوحات ديالنا',
    piece: (r: string) => `لوحة ${r}`,
    pieceMsg: (r: string) => `السلام، بغيت عرض الثمن ديال اللوحة ${r} (القياس والإطار نحددوهم).`,
    ask: 'هاد اللوحة',
    askLong: 'طلب هاد اللوحة',
    note: 'كل لوحة كاينة بالقياس لي بغيتي، بإطار ولا بلا إطار. صيفط الرقم ديالها فواتساب باش توصلك عرض الثمن.',
  },
} satisfies Record<Lang, unknown>;
