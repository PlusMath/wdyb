# 어디꺼 — 오래 쓸 브랜드 아카이브 (Astro)

품목별로 오래 검증된 브랜드를 기록하는 **개인·비상업** 아카이브입니다.
라인별 제조국, 소유 이력, 출처와 최종 확인일을 함께 적습니다.

- 화면 설계 원본: `../prototype/prototype-v3.html` (스타일은 `src/styles/global.css` 로 그대로 옮김)
- 브랜드 12개(`review: verified`)는 **샘플 데이터**이고, 80개(`review: unverified`, ‘검수 전’)는 `../research/brand-candidates.json` 1차 조사에서 옮긴 기록입니다. 모두 게시 전 출처 검수가 필요합니다.

## 실행

Node 22 이상(정확한 최소 버전은 `package.json`의 `engines` 참고)이 필요합니다.

```sh
npm install        # 처음 한 번
npm run dev        # 개발 서버 http://localhost:4321 (저장하면 바로 반영)
npm run build      # 정적 사이트를 dist/ 에 생성
npm run preview    # dist/ 결과물을 로컬에서 확인
```

빌드할 때 YAML 내용이 스키마(`src/content.config.ts`)와 맞지 않거나,
브랜드가 없는 품목·팩트가 없는 브랜드를 가리키면 **빌드가 실패**하고 어느 파일의 어느 칸이 문제인지 알려 줍니다.

## 주소(페이지)

| 주소 | 내용 |
| --- | --- |
| `/` | 홈: 이번 기록, 품목 표지, 팩트체크, 창립 연도 축, 원칙 |
| `/c/<품목 id>/` | 품목: 첫 화면은 **제품(라인) 카드**를 제품 등급별로. 제품 등급·브랜드 전통·검수 필터, 정렬, 제품/브랜드/비교표 전환. 제품 카드는 `/b/<id>/#line-<n>` 으로 연결 |
| `/b/<브랜드 id>/` | 브랜드 기록: 라인별 제조국, 사진(있을 때만), 소유 이력, 국내 구매·AS, 기록 카드 |
| `/criteria/` | 선정 기준 |
| `/search/?q=` | 검색 (헤더 검색창은 어느 페이지에서나 바로 결과를 보여 줌) |
| `/search-index.json` | 검색 색인 (빌드 때 자동 생성) |

## 폴더 구조

```text
site/
├── src/
│   ├── content.config.ts        # 컬렉션 정의 + 스키마(zod)
│   ├── data/
│   │   ├── brands/*.yaml        # 브랜드 1개 = 파일 1개 (파일 이름 = id = 주소)
│   │   ├── brands/_template.yaml.example   # 새 브랜드 템플릿(빌드에 포함 안 됨)
│   │   ├── categories.yaml      # 품목 (active | soon), 색, 고르는 법
│   │   └── facts.yaml           # 홈 '제조국·소유권 팩트체크'
│   ├── lib/
│   │   ├── site.ts              # 사이트 이름(SITE_NAME), 등급·점수 이름, 사진 종류
│   │   ├── countries.ts         # 나라 코드 → 한국어 이름
│   │   └── data.ts              # 컬렉션 읽기·정렬·참조 검사, 공용 계산
│   ├── components/              # Header, Footer, TierTag, CountryChip, MadeInBar, BrandCard,
│   │                            # Legend, ScoreMeters, Todo, PhotoSection, PhotoCredits
│   ├── layouts/Base.astro       # <head>(title·description·OG), 고지 띠, 헤더/푸터
│   ├── pages/                   # index, c/[id], b/[id], criteria, search, search-index.json, 404
│   ├── scripts/search.ts        # 헤더 검색(브라우저 스크립트)
│   └── styles/global.css        # 시안 v3 스타일
├── public/                      # 파비콘 등 정적 파일 (직접 찍은 사진은 public/photos/ 에)
└── docs/screens/                # 확인용 스크린샷
```

프레임워크 아일랜드는 쓰지 않습니다. 품목 필터와 검색만 작은 바닐라 스크립트입니다.

## 브랜드 추가하는 법

1. `src/data/brands/_template.yaml.example` 를 복사해 `src/data/brands/<id>.yaml` 로 저장합니다.
   `id`는 영문 소문자·숫자·하이픈(예: `red-wing`)이며 그대로 주소 `/b/red-wing/` 가 됩니다.
2. 필수 칸: `record_no`(기존 마지막 + 1), `name`, `name_ko`, `founded`, `origin`, `city`,
   `categories`, `owner`, `summary`, `lines`(1개 이상), `ownership_history`, `good`, `caution`,
   `sources`(1개 이상).
   검수를 마친 기록(`review: verified`, 기본값)은 `scores`(1~5)와 `last_verified` 도 필요합니다.
   선택 칸: `korea`(비우면 '확인 필요'), `photos`.
   `founded` 는 출처로 확인되지 않았으면 `null` 입니다(화면에는 ‘—’, 등급은 ‘판정 보류’).
   **등급·배지는 적지 않습니다. 모두 자동 계산입니다** (`src/lib/site.ts`, `src/lib/data.ts`).
   - 브랜드 **전통 배지**: `founded` 로 계산. 창립 100년+ / 50년+ / 50년 미만(빌드한 해 기준, `tierOf`). 글자는 `TIERS`.
   - **제품(라인) 등급**: 라인의 `made_in` 으로 계산(`lineGrade`). 본국 생산 1등급, 해외·여러 나라 2등급, 생산지 `UNK` 는 판정 보류.
     설계·생산을 모두 외부에 맡긴 라인은 출처가 있을 때만 `oem: true` 를 적습니다 → 3등급. 이름은 `GRADES`.
     설계 국가는 따로 기록하지 않고 본국(본사)으로 봅니다.
3. **제조국은 라인마다** 적습니다. 첫 번째 라인이 주력 라인이며, 품목 페이지의 ‘주력 라인을 본국에서’ 필터가 이 줄을 봅니다.
   나라 코드가 `countries.ts` 에 없으면 먼저 추가하세요. 여러 나라는 `MIX`, 아시아 여러 나라는 `ASIA`, 출처로 확인하지 못했으면 `UNK`(화면에 ‘?’ 칩).
4. `npm run dev` 로 확인 → `npm run build` 가 오류 없이 끝나면 완료.

### 검수 상태 (`review`)
- `unverified` = **검수 전**. 1차 조사 결과를 그대로 옮긴 기록입니다. `researched`(조사일)가 필요하고 `scores`·`last_verified` 는 비워 둡니다.
  화면에는 ‘검수 전’ 표시, 제안 등급 표시, 검수 때 확인할 항목(`to_verify`)과 조사 메모(`research_note`)가 나옵니다.
  1차 조사에서 나온 국내 판매·AS 메모는 `korea.note` 에 둡니다(정식 수입원·AS 칸에 섞어 넣지 않음).
- 출처 원문을 하나씩 맞춰 보고 평판을 조사한 뒤 `review: verified` 로 바꾸고 `last_verified`, `scores`, 필요하면 `good`/`caution` 을 채웁니다. `researched`, `to_verify` 는 정리합니다.
- 홈의 창립 연도 축은 검수를 마친 기록만 그립니다. 품목 페이지에서는 ‘검수 완료만’ 필터로 걸러 볼 수 있습니다.

### 출처 규칙
- 출처가 없는 사실은 싣지 않습니다. 모든 브랜드는 `sources` 가 최소 1개 있어야 빌드됩니다.
- 조사하지 않은 칸은 지어내지 말고 `확인 필요` 라고 적습니다(owner, line note). 화면에 점선 ‘확인 필요’ 표시가 붙습니다.
- 확인한 날을 `last_verified` 에 적습니다. 화면에는 6개월 뒤 날짜가 ‘다음 확인’으로 나옵니다.
- 부정적인 내용은 출처가 있는 사실로만 씁니다. 커뮤니티 평판은 참고 출처와 함께 요약합니다.

### 사진 규칙
- **직접 촬영(own) / 공식 프레스킷(press) / CC 라이선스(cc)** 사진만 씁니다.
- 사진마다 `caption`, `credit`, `license`, 원본·라이선스 페이지 `url` 이 필수입니다.
- 사진이 없으면 `photos` 칸을 아예 빼세요. 사진 섹션과 사진 출처 칸이 통째로 숨겨지며, 빈 자리(플레이스홀더)는 만들지 않습니다.
- 슬롯은 `hero`(대표), `mark`(각인·표기 — 제조국 증거), `wear`(사용 흔적) 세 가지입니다.
- 로고는 이미지로 쓰지 않고 글자로 표기합니다.

## 배포 — GitHub Pages (지금 쓰는 방식)

- 주소: https://plusmath.github.io/wdyb/
- `main` 에 `site/` 변경을 push 하면 `.github/workflows/pages.yml` 이 빌드해 올립니다(Actions 탭에서 수동 실행도 가능).
  저장소 Settings → Pages → Source 는 **GitHub Actions** 여야 합니다.
- 올라가는 것은 빌드 결과(`site/dist`)뿐입니다. `research/`·`prototype/`·`HANDOFF.md` 는 올라가지 않습니다.
- 저장소가 비공개여도 **Pages 사이트는 누구나 볼 수 있습니다.** 대신 모든 페이지에 `noindex` 가 붙어 검색엔진에 수집되지 않습니다
  (`src/lib/site.ts` 의 `SITE_NOINDEX`. 공개 준비가 끝나면 빌드 환경 변수 `PUBLIC_INDEXABLE=true` 로 해제).
- 프로젝트 사이트라 주소 앞에 `/wdyb` 가 붙습니다. 워크플로가 `SITE_URL`·`BASE_PATH` 를 넣어 빌드하고, 로컬에서는 비워 두면 `/` 로 빌드됩니다.
  **사이트 안 링크는 반드시 `src/lib/url.ts` 의 `u('/경로')` 로 만드세요.** `href="/b/…"` 처럼 쓰면 Pages 에서 깨집니다.
- 로컬에서 Pages 와 똑같이 확인: `SITE_URL=https://plusmath.github.io BASE_PATH=/wdyb npm run build` 후
  같은 환경 변수로 `npx astro preview` → http://localhost:4321/wdyb/

## 배포 (Cloudflare Pages — 자체 도메인을 쓸 때)

정적 결과물만 올리면 됩니다(서버 어댑터 불필요).

- Framework preset: **Astro**
- Root directory: `site` (저장소 루트는 프로젝트 전체 `heritage-brands/` 입니다)
- Build command: `npm run build`
- Build output directory: `dist`
- 환경 변수: `NODE_VERSION` 을 `package.json` 의 `engines` 이상으로 (예: `24`)
- 실제 도메인이 정해지면 `astro.config.mjs` 에 `site: 'https://<도메인>'` 를 넣으세요.
  그러면 canonical·`og:url` 이 자동으로 붙습니다.
- `404.html` 이 생성되므로 없는 주소는 Pages 가 자동으로 404 페이지를 보여 줍니다.

## TODO

- 검수 전 80개: 출처 원문 대조 → `review: verified` 전환 (브랜드마다 `to_verify` 목록 참고)
- 실제 출처 검수 후 샘플 표시(고지 띠, ‘평가 · 샘플’) 정리
- 새로 활성화한 품목 5개(냄비·프라이팬, 우산, 수건·침구, 아웃도어 의류, 손목시계)에는 `guide`(고를 때 볼 것/피해야 할 신호)가 아직 없음
- 전문 검색이 필요해지면 Pagefind 도입 검토 (`npx pagefind --site dist` 를 build 뒤에 실행). 지금은 빌드 때 만든 JSON 색인으로 이름·품목·나라만 찾습니다.
- OG 이미지(사진 없는 브랜드용 공용 이미지) 만들기
- `astro check`(타입 검사) 도입: `npm i -D @astrojs/check typescript`
