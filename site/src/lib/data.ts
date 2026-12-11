import { getCollection, type CollectionEntry } from 'astro:content';
import { GRADE_KEYS, GRADES, REVERIFY_MONTHS, tierOf, type LineGrade, type Tier } from './site';

export type BrandData = CollectionEntry<'brands'>['data'];
export type Brand = BrandData & { id: string; tier: Tier }; // tier 는 founded 로 계산(site.ts tierOf)
export type Category = CollectionEntry<'categories'>['data'] & { id: string };
export type Fact = CollectionEntry<'facts'>['data'] & { id: string };
export type MadeInKind = 'home' | 'away' | 'oem' | 'mix';
export type Line = BrandData['lines'][number];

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
/** 나라 칩 색: 본국 / 본국 외(여러 나라 포함) / 미확인 */
export const kind = (m: string, origin: string): MadeInKind => (m === origin ? 'home' : m === 'UNK' ? 'mix' : 'away');

/** 제품 등급: OEM 표시 → 3등급, 생산지 미확인 → 판정 보류, 본국 생산 → 1등급, 그 밖(해외·여러 나라) → 2등급 */
export const gradeOf = (madeIn: string, oem: boolean | undefined, origin: string): LineGrade =>
  oem ? 'g3' : madeIn === 'UNK' ? 'tbd' : madeIn === origin ? 'g1' : 'g2';
export const lineGrade = (l: Line, origin: string): LineGrade => gradeOf(l.made_in, l.oem, origin);

export type Model = Line['models'][number];
/** 화면의 '제품' 하나. 모델을 정리한 라인은 모델마다, 아직 안 한 라인은 라인 하나가 제품 하나입니다. */
export type Product = {
  b: Brand; line: Line; li: number; mi: number;
  isModel: boolean; name: string; code?: string; made_in: string; grade: LineGrade; note: string;
  anchor: string; ord: number;
};
export const productsOf = (b: Brand): Product[] =>
  b.lines.flatMap((line, li) =>
    line.models.length
      ? line.models.map((m, mi) => {
          const made = m.made_in ?? line.made_in;
          return {
            b, line, li, mi, isModel: true, name: m.name, code: m.code, made_in: made,
            grade: gradeOf(made, m.oem ?? line.oem, b.origin), note: m.note ?? '',
            anchor: `m-${li + 1}-${mi + 1}`, ord: li * 100 + mi,
          };
        })
      : [{
          b, line, li, mi: 0, isModel: false, name: line.name, made_in: line.made_in,
          grade: lineGrade(line, b.origin), note: line.note, anchor: `line-${li + 1}`, ord: li * 100,
        }],
  );
/** 등급별 화면 색(class) */
export const GRADE_CLASS: Record<LineGrade, MadeInKind> = { g1: 'home', g2: 'away', g3: 'oem', tbd: 'mix' };
export const gradeCounts = (b: Brand) => {
  const ps = productsOf(b);
  return GRADE_KEYS.map((g) => [g, ps.filter((p) => p.grade === g).length] as const).filter(([, n]) => n > 0);
};
/** '1등급 2 · 2등급 1' 같은 요약 */
export const gradeSummary = (b: Brand) => gradeCounts(b).map(([g, n]) => `${GRADES[g].label} ${n}`).join(' · ');
export const homeCount = (b: Brand) => b.lines.filter((l) => lineGrade(l, b.origin) === 'g1').length;
/** 첫 번째(주력) 라인이 1등급(본국 설계·생산)인가 */
export const keepsHome = (b: Brand) => !!b.lines[0] && lineGrade(b.lines[0], b.origin) === 'g1';
export const isTodo = (s: string | undefined) => !s || /확인 필요/.test(s);

/** 검수 상태: verified = 출처 대조를 마친 기록, unverified = 1차 조사 결과('검수 전') */
export const isVerified = (b: Pick<Brand, 'review'>) => b.review === 'verified';
/** 창립 연도 표시. 출처로 확인되지 않았으면 '—' */
export const foundedText = (y: number | null) => (y == null ? '—' : String(y));
/** 정렬용 창립 연도. 미확인은 맨 뒤 */
export const foundedSort = (y: number | null) => y ?? 9999;
/** 주력(첫 번째) 라인의 생산국이 확인됐는가 */
export const mainKnown = (b: Brand) => !!b.lines[0] && lineGrade(b.lines[0], b.origin) !== 'tbd';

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
