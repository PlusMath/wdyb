/* 사이트 이름은 여기 한 곳만 바꾸면 됩니다 */
export const SITE_NAME = '어디꺼';
export const SITE_SUB = 'HERITAGE BRAND ARCHIVE';
export const SITE_DESC =
  '싸게 여러 번 사지 않도록, 오래 쓸 브랜드를 품목별로 기록하는 개인 아카이브. 라인별 제조국과 소유권을 출처와 함께 적습니다.';

/** 검색엔진 수집 차단. 검수 전 기록이 남아 있는 동안은 기본값(차단)을 유지합니다.
 *  공개 준비가 끝나면 빌드 환경 변수 PUBLIC_INDEXABLE=true 로 풉니다. */
export const SITE_NOINDEX = import.meta.env.PUBLIC_INDEXABLE !== 'true';

/** 홈 화면 오른쪽 '이번 기록' 브랜드 */
export const FEATURED_BRAND = 'dr-martens';

/** 재확인 주기(개월) */
export const REVERIFY_MONTHS = 6;

/** 브랜드에는 등급 대신 '전통' 배지를 붙입니다 = 창립 후 햇수(빌드한 해 기준). founded 로 계산합니다.
 *  century: 100년 이상 · half: 50년 이상 100년 미만 · young: 50년 미만 · tbd: 창립 연도 미확인
 *  (코드 안 이름은 tier 지만 화면에는 '전통'으로 나옵니다. 등급은 제품 라인에만 붙습니다 → GRADES) */
export type Tier = 'century' | 'half' | 'young' | 'tbd';
export const TIER_KEYS: Tier[] = ['century', 'half', 'young', 'tbd'];
export const TIER_NAME = '전통';
/** 배지 글자는 여기 한 곳만 바꾸면 됩니다 (label: 배지 글자, desc: 설명) */
export const TIERS: Record<Tier, { label: string; desc: string }> = {
  century: { label: '100년+', desc: '창립 100년 이상' },
  half: { label: '50년+', desc: '창립 50년 이상 100년 미만' },
  young: { label: '50년 미만', desc: '창립 50년 미만' },
  tbd: { label: '연도 미확인', desc: '창립 연도를 출처로 아직 확인하지 못한 브랜드' },
};

/** 제품(라인) 등급. 라인의 생산지(made_in)·oem 표시로 계산합니다(data.ts lineGrade).
 *  설계 국가는 출처에 따로 없으면 브랜드 본국(본사)으로 봅니다. */
export type LineGrade = 'g1' | 'g2' | 'g3' | 'tbd';
export const GRADE_KEYS: LineGrade[] = ['g1', 'g2', 'g3', 'tbd'];
export const GRADES: Record<LineGrade, { label: string; short: string; desc: string }> = {
  g1: { label: '1등급', short: '본국 설계·생산', desc: '설계부터 생산까지 브랜드 본국에서' },
  g2: { label: '2등급', short: '해외 생산', desc: '설계·개발은 본국, 생산은 다른 나라(일부 포함)' },
  g3: { label: '3등급', short: 'OEM', desc: '설계와 생산을 모두 외부에 맡긴 제품(출처로 확인된 경우만)' },
  tbd: { label: '판정 보류', short: '생산지 미확인', desc: '생산지를 출처로 아직 확인하지 못한 제품' },
};
export const TIER_AGE = { century: 100, half: 50 } as const;
/** 등급 계산 기준 연도 = 빌드한 해. 해가 바뀌어 다시 배포하면 등급이 저절로 올라갑니다. */
export const BUILD_YEAR = new Date().getUTCFullYear();
export const tierOf = (founded: number | null): Tier => {
  if (founded == null) return 'tbd';
  const age = BUILD_YEAR - founded;
  return age >= TIER_AGE.century ? 'century' : age >= TIER_AGE.half ? 'half' : 'young';
};

export const SCORE_LABELS = {
  history: '업력',
  transparency: '투명성',
  durability: '내구성',
  service: '국내 AS',
} as const;
export type ScoreKey = keyof typeof SCORE_LABELS;

export const PHOTO_SLOTS = [
  { slot: 'hero', label: '대표 사진', hint: '주력 라인 제품의 전체 모습' },
  { slot: 'mark', label: '각인·표기', hint: '“Made in” 각인이나 라벨 클로즈업 — 제조국 증거 사진' },
  { slot: 'wear', label: '사용 흔적', hint: '오래 쓴 뒤의 모습 — 손때, 수선 자국' },
] as const;

export const PHOTO_TYPES = { own: '직접 촬영', press: '공식 프레스킷', cc: 'CC 라이선스' } as const;
