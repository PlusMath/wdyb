import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { COUNTRIES, isCountryCode } from './lib/countries';

const country = z
  .string()
  .refine(isCountryCode, { message: `나라 코드는 src/lib/countries.ts 에 있어야 합니다: ${Object.keys(COUNTRIES).join(', ')}` });

const score = z.number().int().min(1).max(5);

/** 제품 = 정확한 모델(공식 표기). 생산지·OEM 을 적지 않으면 라인 값을 따릅니다.
 *  모델만의 생산지를 적을 때는 sources 에 근거를 붙입니다. */
const model = z.object({
  name: z.string().min(1), // 공식 모델명 (예: 'Classic 셰프나이프 20cm', 'SBGA211')
  code: z.string().optional(), // 품번
  made_in: country.optional(),
  oem: z.boolean().optional(),
  note: z.string().optional(),
  sources: z.array(z.object({ url: z.url(), note: z.string().optional() })).default([]),
});

/** 브랜드: src/data/brands/<id>.yaml — 파일 이름이 곧 id(주소)입니다. */
const brands = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/data/brands' }),
  schema: z.object({
    record_no: z.number().int().positive(),
    name: z.string().min(1),
    name_ko: z.string().min(1),
    founded: z.number().int().nullable(), // 출처로 확인되지 않았으면 null
    origin: country,
    city: z.string(),
    categories: z.array(z.string()).min(1),
    owner: z.string(),
    summary: z.string(),
    lines: z
      // oem: true = 설계·생산을 모두 외부에 맡긴 라인(3등급). 출처가 있을 때만 적습니다.
      .array(z.object({ name: z.string(), made_in: country, note: z.string(), oem: z.boolean().optional(), models: z.array(model).default([]) }))
      .min(1),
    ownership_history: z.array(
      z.object({ year: z.union([z.number().int(), z.literal('현재'), z.literal('연도 미상')]), event: z.string() }),
    ),
    good: z.array(z.string()),
    caution: z.array(z.string()),
    korea: z
      .object({
        official_importer: z.string().optional(),
        as_center: z.string().optional(),
        authenticity: z.string().optional(),
        community: z.string().optional(),
        note: z.string().optional(), // 1차 조사에서 나온 국내 판매·AS 메모(출처 대조 전)
      })
      .nullish()
      .transform((v) => v ?? {}),
    scores: z.object({ history: score, transparency: score, durability: score, service: score }).optional(),
    sources: z.array(z.object({ url: z.url(), note: z.string() })).min(1),
    photos: z
      .array(
        z.object({
          slot: z.enum(['hero', 'mark', 'wear']),
          type: z.enum(['own', 'press', 'cc']),
          src: z.string(),
          caption: z.string(),
          credit: z.string(),
          license: z.string(),
          via: z.string().optional(),
          url: z.url(),
        }),
      )
      .optional(),
    last_verified: z.coerce.date().optional(),
    /** 검수 상태. unverified = 1차 조사 결과(출처 원문 대조 전). 기본값은 verified */
    review: z.enum(['verified', 'unverified']).default('verified'),
    researched: z.coerce.date().optional(), // 1차 조사일 (unverified 에 필수)
    to_verify: z.array(z.string()).default([]), // 검수 때 확인할 항목
    research_note: z.string().optional(), // 조사자 메모
  }).superRefine((b, ctx) => {
    if (b.review === 'verified') {
      if (!b.scores) ctx.addIssue({ code: 'custom', path: ['scores'], message: 'review: verified 기록에는 scores 가 필요합니다' });
      if (!b.last_verified) ctx.addIssue({ code: 'custom', path: ['last_verified'], message: 'review: verified 기록에는 last_verified 가 필요합니다' });
    } else if (!b.researched) {
      ctx.addIssue({ code: 'custom', path: ['researched'], message: 'review: unverified 기록에는 researched(조사일)가 필요합니다' });
    }
  }),
});

const categories = defineCollection({
  loader: file('src/data/categories.yaml'),
  schema: z.object({
    order: z.number(),
    status: z.enum(['active', 'soon']),
    name: z.string(),
    en: z.string().optional(),
    color: z.object({ cc: z.string(), ct: z.string() }).optional(),
    guide: z.object({ how: z.array(z.string()), avoid: z.array(z.string()) }).optional(),
  }),
});

const facts = defineCollection({
  loader: file('src/data/facts.yaml'),
  schema: z.object({
    order: z.number(),
    featured: z.boolean().default(false),
    kind: z.enum(['ownership', 'production']),
    year: z.number().int(),
    brand: z.string(),
    title: z.string(),
    desc: z.string(),
  }),
});

export const collections = { brands, categories, facts };
