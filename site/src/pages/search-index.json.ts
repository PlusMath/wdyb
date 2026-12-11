import type { APIRoute } from 'astro';
import { TIER_NAME, TIERS } from '../lib/site';
import { countryName } from '../lib/countries';
import { brandsIn, getActiveCategories, getBrands, productsOf } from '../lib/data';

/** 헤더 검색용 색인. 빌드 때 /search-index.json 으로 만들어집니다. */
export const GET: APIRoute = async () => {
  const [brands, cats] = await Promise.all([getBrands(), getActiveCategories()]);
  const catName = (id: string) => cats.find((c) => c.id === id)?.name ?? id;
  const body = {
    categories: cats.map((c) => ({ id: c.id, name: c.name, en: c.en ?? '', count: brandsIn(brands, c.id).length })),
    brands: brands.map((b) => ({
      id: b.id,
      name: b.name,
      ko: b.name_ko,
      founded: b.founded,
      origin: b.origin,
      country: countryName(b.origin),
      city: b.city,
      cats: b.categories.map(catName),
      tier: b.tier,
      tierName: TIER_NAME,
      tierLabel: TIERS[b.tier].label,
      models: productsOf(b).filter((p) => p.isModel).map((p) => `${p.name} ${p.code ?? ''}`).join(' '),
      review: b.review,
      summary: b.summary,
    })),
  };
  return new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
