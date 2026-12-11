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

export type Tier = 'heritage' | 'proven' | 'value';
export const TIER_KEYS: Tier[] = ['heritage', 'proven', 'value'];
export const TIERS: Record<Tier, { label: string; desc: string }> = {
  heritage: { label: '헤리티지', desc: '오랜 업력과 품질을 함께 지켜 온 브랜드' },
  proven: { label: '검증된 강자', desc: '역사는 짧아도 품질 평판이 확실한 브랜드' },
  value: { label: '합리적 대안', desc: '값은 낮지만 품질 관리가 되는 브랜드' },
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
