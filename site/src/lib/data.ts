import { getCollection, type CollectionEntry } from 'astro:content';
import { REVERIFY_MONTHS, tierOf, type Tier } from './site';

export type BrandData = CollectionEntry<'brands'>['data'];
export type Brand = BrandData & { id: string; tier: Tier }; // tier 는 founded 로 계산(site.ts tierOf)
export type Category = CollectionEntry<'categories'>['data'] & { id: string };
export type Fact = CollectionEntry<'facts'>['data'] & { id: string };
export type MadeInKind = 'home' | 'away' | 'mix';

/** 기록 번호 순(record_no)으로 정렬한 전체 브랜드 */
export async function getBrands(): Promise<Brand[]> {
  const all = await getCollection('brands');
  const list: Brand[] = all.map((e) => ({ id: e.id, ...e.data, tier: tierOf(e.data.founded) }));
  list.sort((a, b) => a.record_no - b.record_no);
  const seen = new Set<number>();
  for (const b of list) {
    if (seen.has(b.record_no)) throw new Error(`record_no ${b.record_no} 가 중복됩니다 (${b.id})`);
    seen.add(b.record_no);
  }
  return list;
}

export async function getCategories(): Promise<Category[]> {
  const all = await getCollection('categories');
  return all.map((e) => ({ id: e.id, ...e.data })).sort((a, b) => a.order - b.order);
}

export async function getActiveCategories(): Promise<Category[]> {
  return (await getCategories()).filter((c) => c.status === 'active');
}

export async function getFacts(): Promise<Fact[]> {
  const all = await getCollection('facts');
  return all.map((e) => ({ id: e.id, ...e.data })).sort((a, b) => a.order - b.order);
}

/** 빌드 시 데이터 간 참조 검사: 브랜드의 품목, 팩트의 브랜드 */
export async function validateRefs(): Promise<void> {
  const [brands, cats, facts] = await Promise.all([getBrands(), getCategories(), getFacts()]);
  const catIds = new Set(cats.filter((c) => c.status === 'active').map((c) => c.id));
  const brandIds = new Set(brands.map((b) => b.id));
  for (const b of brands)
    for (const c of b.categories)
      if (!catIds.has(c)) throw new Error(`브랜드 ${b.id}: 품목 '${c}' 가 categories.yaml 에 없거나 active 가 아닙니다`);
  for (const f of facts)
    if (!brandIds.has(f.brand)) throw new Error(`facts.yaml ${f.id}: 브랜드 '${f.brand}' 가 없습니다`);
}

export const recNo = (b: Pick<Brand, 'record_no'>) => 'HB-' + String(b.record_no).padStart(3, '0');
export const brandsIn = (brands: Brand[], cid: string) => brands.filter((b) => b.categories.includes(cid));
export const kind = (m: string, origin: string): MadeInKind =>
  m === origin ? 'home' : m === 'MIX' || m === 'ASIA' || m === 'UNK' ? 'mix' : 'away';
export const KIND_LABEL: Record<MadeInKind, string> = {
  home: '본국 생산',
  away: '본국 외 생산',
  mix: '복수국·확인 필요',
};
export const homeCount = (b: Brand) => b.lines.filter((l) => l.made_in === b.origin).length;
/** 첫 번째(주력) 라인을 본국에서 만드는가 */
export const keepsHome = (b: Brand) => b.lines[0]?.made_in === b.origin;
export const isTodo = (s: string | undefined) => !s || /확인 필요/.test(s);

/** 검수 상태: verified = 출처 대조를 마친 기록, unverified = 1차 조사 결과('검수 전') */
export const isVerified = (b: Pick<Brand, 'review'>) => b.review === 'verified';
/** 창립 연도 표시. 출처로 확인되지 않았으면 '—' */
export const foundedText = (y: number | null) => (y == null ? '—' : String(y));
/** 정렬용 창립 연도. 미확인은 맨 뒤 */
export const foundedSort = (y: number | null) => y ?? 9999;
/** 주력(첫 번째) 라인의 생산국이 확인됐는가 */
export const mainKnown = (b: Brand) => !!b.lines[0] && b.lines[0].made_in !== 'UNK';

const DEFAULT_COLOR = { cc: '#ccc', ct: '#171614' };
export const colorVars = (c: Category | undefined) => {
  const k = c?.color ?? DEFAULT_COLOR;
  return `--cc:${k.cc};--ct:${k.ct}`;
};

export const isoDate = (d: Date) => d.toISOString().slice(0, 10);
export const nextVerify = (d: Date, months = REVERIFY_MONTHS) => {
  const n = new Date(d.getTime());
  n.setUTCMonth(n.getUTCMonth() + months);
  return isoDate(n);
};
export const pad2 = (n: number) => String(n).padStart(2, '0');
