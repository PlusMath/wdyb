/** 나라·지역 코드 → 한국어 이름. 새 코드가 필요하면 여기에만 추가하세요. */
export const COUNTRIES: Record<string, string> = {
  DE: '독일',
  FR: '프랑스',
  US: '미국',
  GB: '영국',
  JP: '일본',
  CH: '스위스',
  TH: '태국',
  ASIA: '아시아 복수국',
  MIX: '라인별 상이',
};

export const isCountryCode = (code: string): boolean => code in COUNTRIES;

export const countryName = (code: string): string => COUNTRIES[code] ?? code;

/** 칩에 표시할 짧은 글자 */
export const chipText = (code: string): string => (code === 'MIX' ? '혼합' : code);
