# DramaFast — 세로형 숏드라마 스트리밍·수익화 플랫폼

FoxDramas(`https://kr.foxdramas.com`)의 실측 UI/UX·수익화 구조를 그대로 벤치마크해, **쉽패스트(shipfast-ai) 스택**
(Next.js 16 · Tailwind · Supabase Auth/RLS · Polar.sh · Vercel) 위에 만든 세로형(9:16) 숏드라마 플랫폼입니다.

- 라이브: `https://dramafast.vercel.app` (배포 후 실제 주소로 갱신)
- GitHub: `changgi/dramafast`
- Supabase: 기존 shipfast-ai 프로젝트(`oxmahiukcsptjjrufuaz`)를 공유하되 `drama_` 접두 테이블로 격리(RLS 전면 적용)
- Polar.sh: `Korea Archive 43` 조직, 상품 7종(코인 팩 2 · VIP 4 · 본작 전편 패스 1)

## 기능

### 발견(홈) `/`
- 상단 추천 캐러셀(자동 회전 + 점 인디케이터)
- 신작 드라마 가로 스크롤(`N EP` 배지) → 커뮤니티 배너 → **에디터 추천 1~N위**(시놉시스 + 장르 태그)
- 인기 드라마 가로 스크롤 → **VIP 멤버십 배너** → **전체 시리즈 장르 칩 18종**(All · 로맨스 · 가족 · 복수 · 사극 · 미스터리 · 시대물 · 판타지 · 민국시대 · 달콤로맨스 · 시스템 · 타임슬립 · 환생 · 도시 · 재벌 · 역전 · 애증 · 귀여운아기 · 후궁)
- 하단 4탭: **발견 · 추천 · 찜 · 내 정보**

### 추천 `/for-you` — 틱톡형 세로 피드
- 화면 단위 스냅 스크롤, 보이는 슬라이드만 자동 재생, `탭하여 소리 켜기`, 1화 미리보기 → `1화부터 보기`

### 플레이어 `/play/[slug]/[ep]`
- 상단 `< N화`(뒤로 = 이탈 방지 모달), 가운데 작품명, 우상단 `배속(1x/1.5x/2x)`
- `탭하여 소리 켜기` 칩, `자막` 토글(WebVTT, 영상 하단 70% 위치 = bottom 30% 고대비 자막)
- 하단 오버레이: 작품명 · 장르 · 2줄 줄거리 · 회차/길이, 우측 하단 `컬렉션`·`에피소드` 버튼, 진행 바
- 다음 화 자동 이동, 잠금 회차 도달 시 **페이월 모달**(`잔액이 부족합니다. 충전해 주세요`)
- `< N화` 뒤로가기 → **이탈 방지 모달 “가기 전에 한 편 더?”**(추천 슬라이드 + `지금 재생` / `계속 보기` / `그만 보고 나가기`)
- `에피소드 자동 잠금 해제` 토글: 다음 화가 잠겨 있고 코인이 충분하면 자동으로 코인 잠금 해제

### 찜 `/wishlist` · 내 정보 `/me` · 코인 `/coins` · 로그인 `/login`
- 찜(컬렉션)·시청 기록은 localStorage(게스트) — 플레이어의 `컬렉션` 버튼으로 담기
- 내 정보: 이중 지갑(**유료 코인 + 보너스 코인**), VIP 상태, **출석 체크 +5 보너스 코인**, 자동 잠금 해제 토글, 로그아웃, 홈 화면에 추가(PWA) 안내
- 로그인: Supabase **매직 링크**(비밀번호 없음) → `/auth/callback` → `next`로 복귀
- 코인: VIP 4티어 + 코인 팩 2종 Polar 결제(로그인 필요)

## 수익화 모델 (FoxDramas 실측 그대로)

| 구분 | 상품 | 가격(표시 KRW) | Polar USD | 지급 |
|---|---|---|---|---|
| 무료 | 1~3화 | ₩0 | — | 로그인 없이 시청 (메인 1번 《해고당한 날, 백수 남편의 속마음이 들렸다》 1~3화 무료 → 4화 예고 잠금, 《그 빛나는 기록》 5화 중 1~3화) |
| 코인 | 편당 잠금 해제 | 30코인 | — | 보너스 코인부터 차감 → 유료 코인 |
| 단건 오퍼 | **본작 전편 바로 시청** | ~~₩34,900~~ → **₩9,900** | $6.99 | 해당 시리즈 전 회차 잠금 해제 |
| VIP | 1주 VIP | ₩34,900 | $24.99 | 7일 |
| VIP | 2주 VIP | ₩56,900 | $39.99 | 14일 |
| VIP | 1월 VIP | ₩73,900 | $49.99 | 30일 |
| VIP | **1년 VIP(최저가)** | ₩349,000 | $249.99 | 365일 |
| 코인 팩 | **1099코인 + 1099 보너스 (+100%)** | ₩38,900 | $27.99 | 유료 1099 + 보너스 1099 |
| 코인 팩 | **1299코인 + 1599 보너스 (+120%)** | ₩46,900 | $32.99 | 유료 1299 + 보너스 1599 |

> 표시 가격은 원화(KRW) 참고 기준이며 실제 청구는 Polar의 USD 금액입니다(체크아웃·영수증은 Polar가 처리).

## 실제 영상 연결 (모두 9:16 · 720×1280 웹 인코딩, `public/videos/`)

| 시리즈 | 회차 | 원본 소스 | 길이 |
|---|---|---|---|
| **《해고당한 날, 백수 남편의 속마음이 들렸다》** (에디터 1위 · 히어로 1번) | 1화 해고 통지서 | `short-drama-pilot/video/ep01_web_720x1280.mp4` | 53.2s |
| | 2화 회장님의 아내 | `short-drama-pilot/video/ep02_web_720x1280.mp4` | 58.0s |
| | 3화 할머니의 조건 | `short-drama-pilot/video/ep03_web_720x1280.mp4` | 56.5s |
| | 4화 5살 아들이 찾아왔다 · **4화 예고**(잠금) | `ep03_web` 마지막 7.72s(EP.04 예고+엔드카드) 컷 | 7.7s |
| 《그 빛나는 기록》 | 1화 바람에 날린 한 장 | `scene-webdrama-20261231/EP01_v3_web.mp4` | 94.4s |
| | 2화 얼음찜질 | `scene-ep02-promptcraft-20261219/EP02_얼음찜질_v2.mp4` → 720p 재인코딩 | 94.2s |
| | 3화 네 개의 손 | `scene-ep03-05-promptcraft-20261220/EP03_네개의손_v1_web.mp4` | 92.5s |
| | 4화 2분 | `.../EP04_2분_v1_web.mp4` | 92.8s |
| | 5화 만년필로 긋는 선 | `.../EP05_만년필로긋는선_v1_web.mp4` | 96.9s |
| 《첫눈의 온도》 | 1화 첫눈이 오는 저녁 | `new-video-contests-20261219` 마스터 v2 → 720p | 62.0s |
| 《한 그릇 더》 | 1화 | `video-promo-series-20261221/teaser/한그릇더_티저_44s_9x16_업로드용.mp4` → 720p | 44.8s |
| 《할머니의 이름》 | 1화 淑夫人李氏 | `video-promo-series-20261221/remake/halmeoni/HALMEONI_remake_upload.mp4` → 720p | 38.6s |
| 《빈칸》 | 1화 | `video-promo-series-20261221/remake/blank/BLANK_remake_upload.mp4` → 720p | 45.0s |

자막: `public/subs/**/*.vtt` (WebVTT). 《해고당한 날…》은 한국어 자막(`subs/fired-today/ep01~04.vtt`, SRT→VTT), 《그 빛나는 기록》은 영문 자막, 《첫눈의 온도》는 한·영, 《할머니의 이름》·《빈칸》은 한국어 자막.

> 메인 1번 포스터: `short-drama-pilot/art/poster/poster_1080x1920.jpg` → `public/covers/fired-today.jpg`(600×800 3:4 크롭)·`fired-today-poster.jpg`(800×1200 2:3 크롭).

## 빠른 시작

```bash
npm install
cp .env.example .env.local   # Supabase · Polar 값 채우기
npm run dev                  # http://localhost:3000
npm test                     # vitest 42개
npm run typecheck
npm run lint
npm run build
```

## 환경 변수

| 변수 | 설명 |
|---|---|
| `NEXT_PUBLIC_APP_URL` | 배포 도메인 (예: `https://dramafast.vercel.app`) |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 공유 프로젝트 `oxmahiukcsptjjrufuaz` |
| `SUPABASE_SERVICE_ROLE_KEY` | 서버 전용 (RPC·웹훅) |
| `POLAR_ACCESS_TOKEN` | Korea Archive 43 org 토큰 (checkouts:write) |
| `POLAR_WEBHOOK_SECRET` | DramaFast 웹훅 엔드포인트 시크릿 |
| `POLAR_PRODUCT_ID_COINS_1099` · `_COINS_1299` | 코인 팩 |
| `POLAR_PRODUCT_ID_VIP_1W` · `_VIP_2W` · `_VIP_1M` · `_VIP_1Y` | VIP 4티어 |
| `POLAR_PRODUCT_ID_SERIES_PASS` | 본작 전편 바로 시청 |

## DB 마이그레이션

`supabase/migrations/0001_drama_init.sql` + `0002_fired_today.sql` — 공유 프로젝트에 `drama_` 테이블 8종 + RLS + SECURITY DEFINER RPC 8종 + 시드(6시리즈 13화; 0002는 메인 1번 《해고당한 날…》 추가 + 기존 순위 한 칸씩 하락).
Supabase Management API(`POST /v1/projects/oxmahiukcsptjjrufuaz/database/query`)로 적용했습니다.

| 테이블 | 용도 | RLS |
|---|---|---|
| `drama_series`, `drama_episodes` | 카탈로그(시드) | SELECT: anon·authenticated / 쓰기 정책 없음 |
| `drama_wallets` | 유료·보너스 코인, VIP 만료, 자동 잠금 해제 | SELECT: 본인만 |
| `drama_coin_ledger` | 코인 원장(멱등 ref 유니크) | SELECT: 본인만 |
| `drama_vip_grants`, `drama_series_passes` | VIP·전편 패스 지급 이력(멱등 ref) | SELECT: 본인만 |
| `drama_unlocks` | 잠금 해제 회차(coin·vip·series_pass·free) | SELECT: 본인만 |
| `drama_polar_events` | Polar 웹훅 멱등 | 정책 없음(서비스 롤 전용) |

RPC(모두 `service_role`에만 execute): `drama_unlock_episode`, `drama_grant_coins`, `drama_grant_vip`,
`drama_grant_series_pass`, `drama_claim_attendance`, `drama_set_auto_unlock`, `drama_find_user_by_email`, `drama_handle_new_user`(트리거).

## API

| 라우트 | 설명 |
|---|---|
| `GET /api/health` | 상태 확인 |
| `GET /api/wallet` | 로그인 사용자의 지갑·VIP·해제 회차 (게스트 `authenticated:false`) |
| `POST /api/unlock` | `{seriesId, episode}` → 코인/VIP 잠금 해제 (402 `insufficient_coins`) |
| `POST /api/attendance` | 출석 체크 +5 보너스 코인 (409 `already_claimed`) |
| `POST /api/settings` | `{autoUnlock}` 저장 |
| `POST /api/checkout` | `{kind, seriesId?}` → Polar 체크아웃 URL (로그인 필요) |
| `POST /api/webhook/polar` | Polar 웹훅(Standard Webhooks 서명·`webhook-id` 멱등·`order.paid` 지급) |
| `GET /auth/callback` | 매직 링크 콜백 → 세션 교환 |

## 검증

- `npm test` — Vitest **42/42** (카탈로그 불변식·자막 파서·플랜 금액·접근 판정·웹훅 서명·지급 핸들러)
- `npm run typecheck` · `npm run lint` · `npm run build` 통과
- DB 롤백 스모크: 트리거 지갑 생성 → 코인 지급/멱등 → 4화 30코인 차감(보너스 우선) → 중복 `already` → VIP 7일 →
  5화 VIP 해제 → 전편 패스 → 출석/중복 차단 → 자동 해제 토글 (전부 롤백, 잔여 데이터 0)
