import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { COUNTRIES, isCountryCode } from './lib/countries';

const country = z
  .string()
  .refine(isCountryCode, { message: `나라 코드는 src/lib/countries.ts 에 있어야 합니다: ${Object.keys(COUNTRIES).join(', ')}` });

const score = z.number().int().min(1).max(5);

/** 브랜드: src/data/brands/<id>.yaml — 파일 이름이 곧 id(주소)입니다. */
const brands = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/data/brands' }),
  schema: z.object({
    record_no: z.number().int().positive(),
    name: z.string().min(1),
    name_ko: z.string().min(1),
    founded: z.number().int(),
    origin: country,
    city: z.string(),
    tier: z.enum(['heritage', 'proven', 'value']),
    categories: z.array(z.string()).min(1),
    owner: z.string(),
    summary: z.string(),
    lines: z
      .array(z.object({ name: z.string(), made_in: country, note: z.string() }))
      .min(1),
    ownership_history: z.array(
      z.object({ year: z.union([z.number().int(), z.literal('현재')]), event: z.string() }),
    ),
    good: z.array(z.string()),
    caution: z.array(z.string()),
    korea: z
      .object({
        official_importer: z.string().optional(),
        as_center: z.string().optional(),
        authenticity: z.string().optional(),
        community: z.string().optional(),
      })
      .nullish()
      .transform((v) => v ?? {}),
    scores: z.object({ history: score, transparency: score, durability: score, service: score }),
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
    last_verified: z.coerce.date(),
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
