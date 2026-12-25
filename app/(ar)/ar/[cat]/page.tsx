import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CATEGORIES, getCat, catHref } from '@/lib/catalogue';
import CataloguePage from '@/components/CataloguePage';

// Pages mobilier en darija : seules les catégories de lib/catalogue.ts existent
export const dynamicParams = false;
export function generateStaticParams() { return CATEGORIES.map(c => ({ cat: c.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ cat: string }> }): Promise<Metadata> {
  const c = getCat((await params).cat);
  if (!c) return {};
  return {
    title: `${c.ar.titre} · Be Interior`,
    description: c.ar.intro,
    alternates: { canonical: catHref('ar', c.slug), languages: { fr: catHref('fr', c.slug), ar: catHref('ar', c.slug) } },
  };
}

export default async function Page({ params }: { params: Promise<{ cat: string }> }) {
  const c = getCat((await params).cat);
  if (!c) notFound();
  return <CataloguePage lang="ar" cat={c} />;
}
