# 어디꺼 (wdyb)

오래 쓸 브랜드를 품목별로 기록하는 **개인·비상업** 아카이브 프로젝트입니다.
광고·협찬·사용자 제보 없이 혼자 큐레이션하고, 모든 사실에 출처를 붙입니다.

> 이 저장소는 비공개입니다. `review: unverified`(검수 전) 기록은 출처 원문 대조 전이라 공개하면 안 됩니다.

## 폴더

| 경로 | 내용 |
| --- | --- |
| `site/` | Astro 정적 사이트. 실행·데이터 구조·배포는 [`site/README.md`](site/README.md) |
| `research/` | 1차 조사 결과 (`brand-candidates.md/.json`, 참고 커뮤니티 `communities.md`) |
| `prototype/` | 화면 시안 HTML·스크린샷. 가장 높은 버전(v3)이 디자인 기준 |
| `HANDOFF.md` | 작업 인계 노트. 세션·PC가 바뀌어도 여기서 현재 상태와 다음 할 일을 이어받음 |

## 작업 흐름

```sh
git pull --ff-only            # 시작 전 최신으로
cd site && npm install        # 처음 한 번
npm run build                 # 오류 0으로 끝나야 함
# HANDOFF.md 의 '현재 상태'와 '작업 로그' 갱신
git add -A && git commit -m "feat: ..."
git push origin main
```
