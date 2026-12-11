// @ts-check
import { defineConfig } from 'astro/config';

// 배포 주소는 환경 변수로 받습니다.
// - GitHub Pages: 워크플로(.github/workflows/pages.yml)가 SITE_URL=https://plusmath.github.io, BASE_PATH=/wdyb 를 넣습니다.
// - 로컬(npm run dev/build/preview)·자체 도메인: 비워 두면 루트('/')로 빌드됩니다.
// 사이트 안 링크는 src/lib/url.ts 의 u('/경로') 로 만들어야 BASE_PATH 가 붙습니다.
// https://astro.build/config
export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base: process.env.BASE_PATH || undefined,
});
