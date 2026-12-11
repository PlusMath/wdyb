# 어디꺼 작업 인계 노트 (Discord ↔ 데스크탑 공용)

두 세션이 이어서 작업하기 위한 공용 상태 파일입니다. 작업을 시작할 때 읽고, 끝낼 때 맨 위 "현재 상태"와 "작업 로그"를 갱신합니다.

## 세션
- 데스크탑 앱: `local-b56fda055202fe52b40c7d97ab4566d4bfef689b76df28056e673f26dac2f4f3` ("이전 작업 세션 다시 열기")
- Discord: `20261211_090834_afd0ff17` — hermes 서버 #hk 의 "어디꺼" 스레드 (thread 1580738008691253288)
- 원본 기획 세션: "전통 품질 브랜드 소개 웹사이트 기획" (`local-52f4ee74...f2b`) — 현재 state.db 에 없고 12/10 업데이트 백업(`state.db.pre-update-emergency-*.bak`)에만 있음
- 두 세션은 대화 내용을 공유하지 않는다. 이어받을 때는 이 파일 + `git log` 가 기준이다.
  상대 세션 대화가 필요하면 session_search 로 위 ID 를 읽는다.

## 규칙
- 프로젝트 루트: `C:\Users\h24795\claude\heritage-brands\` = git 저장소 루트 (site·research·prototype·이 파일 모두 포함)
- 원격: `origin` = https://github.com/PlusMath/wdyb (비공개), 브랜치 `main`. 커밋 작성자 PlusMath <fbf78900@gmail.com>
- 사이트 코드는 `site/` (npm 명령은 `site/` 안에서)
- 미리보기 사이트: https://plusmath.github.io/wdyb/ — main 에 `site/` 변경을 push 하면 GitHub Actions 가 자동 배포.
  저장소는 비공개지만 이 주소는 누구나 볼 수 있음(검색엔진 수집만 noindex 로 차단). 사이트 안 링크는 `u('/경로')` 로 만든다.
- 절차·콘텐츠 규칙은 스킬 `brand-archive-curation` 을 따른다.
- 작업 전: `git status` / `git fetch` 후 `git pull --ff-only` / `git log --oneline -5` 확인. 커밋 안 된 변경이 있으면 다른 세션이 작업 중일 수 있으니 먼저 물어본다.
- 동시에 같은 파일(특히 `src/data/brands/*.yaml`)을 두 세션이 편집하지 않는다.
- 로컬 작업이 끝나면: `site/` 빌드 통과 확인 → 이 파일 상태·로그 갱신 → 커밋 → `git push origin main` → `git ls-remote origin refs/heads/main` 이 로컬 HEAD 와 같은지 확인.
  force push 금지. push 가 거절되면 `git pull --ff-only` 로 맞춘 뒤 다시 시도하고, 갈라졌으면 사용자에게 묻는다.
- 답변·보고는 한국어.

## 현재 상태
- 브랜드 92개 = 샘플 12개(`review: verified`) + 후보 80개(`review: unverified`, 검수 전) — 커밋 2653b88, 빌드 106페이지
- 후보는 출처 검수 전. 미리보기(Pages)에는 '검수 전' 표시 + noindex 로만 올라가 있고, 정식 공개(검색 허용·자체 도메인)는 검수 후. 점수·good/caution 은 비워 둠.
- 등급은 **제품(라인)마다**: 1등급 본국 설계·생산 / 2등급 본국 설계·해외 생산(여러 나라 포함) / 3등급 OEM(설계·생산 모두 위탁, 출처 있을 때 라인에 `oem: true`) / 생산지 미확인은 판정 보류.
  made_in 으로 자동 계산. 2026-12-11 기준 121개 라인 = 1등급 53 · 2등급 33 · 3등급 0 · 보류 35.
- 브랜드에는 등급 대신 **전통 배지**(창립 100년+ / 50년+ / 50년 미만, 빌드한 해 기준 자동 계산): 53 / 25 / 10 / 연도 미확인 4.
- 이름·문구는 `site/src/lib/site.ts` 의 `GRADES`(제품 등급), `TIERS`(전통 배지) 한 곳. YAML 에 tier·grade 칸 없음.
- 품목 페이지(`/c/<id>/`) 첫 화면 = 제품 카드(`ProductCard.astro`). '제품'은 지금 YAML `lines` 단위(예: 'Grand Seiko 기계식', '전 라인')이고 개별 모델 단위가 아님.
- 다음 할 일: 후보 출처 원문 대조 검수(백그라운드 권장) → `확인 필요` 해소 → `review: verified` 전환
- 사용자 답을 기다리는 것:
  - `founded` 를 회사 창업 연도로 볼지, 브랜드 출시 연도로 볼지 (전통 배지가 바뀜. 슌: KAI 1908 → 100년+ / Shun 출시 2000년대 → 50년 미만, 글로벌: 요시킨 1954 / GLOBAL 1985설)
  - 후보 검수를 백그라운드로 시작할지
  - Sabatier(여러 제조사가 쓰는 공용 명칭)·Griswold(1957 단종, 빈티지) 를 남길지 뺄지
- 남은 TODO: 새 품목 5개(냄비·프라이팬, 우산, 수건·침구, 아웃도어, 시계)의 `guide` 없음 · 도메인 미정 ·
  2차 출처뿐인 중국 생산 표기(All-Clad 논스틱, Knirps, Fulton)는 정식 공개 전에 반드시 검수

## 작업 로그 (최신이 위)
- 2026-12-11 · 데스크탑 · 품목 페이지 첫 화면을 제품(라인) 카드로 바꿈(제품 등급별 묶음, 보기 전환: 제품/브랜드/비교표). 제품 카드 → 브랜드 페이지 `#line-n`
- 2026-12-11 · 데스크탑 · 등급을 제품(라인)별로 옮김(1 본국 설계·생산 / 2 해외 생산 / 3 OEM), 브랜드는 '전통' 배지(100년+/50년+/50년 미만)로 바꿈. 라인 스키마에 `oem` 추가
- 2026-12-11 · 데스크탑 · 브랜드 등급을 창립 연도 기준(100/50년)으로 바꿈. 기존 제안 등급(헤리티지·검증된 강자·합리적 대안)과 YAML tier 칸 삭제
- 2026-12-11 · 데스크탑 · GitHub Pages 배포 추가(`.github/workflows/pages.yml`, Source=GitHub Actions). `/wdyb` 경로 대응(`src/lib/url.ts` 의 `u()`),
  전 페이지 noindex. 92개 전부 '검수 전' 표시 유지한 채 게시(사용자 결정)
- 2026-12-11 · 데스크탑 · git 저장소를 `site/` → 프로젝트 루트로 옮김(기존 커밋은 `site/` 경로·PlusMath 작성자로 재작성: b23300b→2653b88, 6df1db6→5e528ca).
  research·prototype·HANDOFF.md 추가, origin = PlusMath/wdyb(비공개로 전환) 연결, main 첫 push
- 2026-12-11 · 데스크탑 · 인계 노트에 데스크탑 작업 내용·세션 ID 보강
- 2026-12-11 · Discord · 인계 노트 생성
- 2026-12-11 · 데스크탑 · 후보 80개를 검수 전으로 일괄 추가(현 2653b88). 스키마에 `review`/`researched`/`to_verify`/`research_note`,
  `founded: null`, 나라 코드 `UNK`·14개국 추가, 검수 전 표시·'검수 완료만' 필터, 품목 5개 활성화, README·템플릿 갱신
- 2026-12-11 · 데스크탑 · 백업 DB 에서 원본 기획 세션 내용 복원, 이 세션에서 이어 작업 시작
