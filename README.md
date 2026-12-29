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

카탈로그(`src/lib/catalog.ts`, 8시리즈 25화)가 참조하는 25개 회차 파일이 모두 `public/videos/`에 있습니다.

| 시리즈 | 회차 · 길이 | 파일 |
|---|---|---|
| **《해고당한 날, 백수 남편의 속마음이 들렸다》** (에디터 1위 · 히어로 1번) | 1~6화 (53.2 · 58.0 · 56.5 · 58.3 · 58.2 · 59.5s) — 1~3화 무료, 4~6화 잠금 | `fired-today-ep01~06.mp4` |
| 《10년 전으로 돌아온 날, 남편의 비밀 장부를 열었다》 (에디터 2위) | 1~6화 (54.2 · 52.4 · 54.5 · 54.1 · 52.4 · 52.0s) — 1~3화 무료, 4~6화 잠금 | `secret-ledger-ep01~06.mp4` |
| 《간호조무사라던 며느리, 알고 보니 병원 원장이었다》 (에디터 3위) | 1~4화 (54.9 · 59.3 · 59.7 · 58.6s) — 1~3화 무료, 4화 잠금(최종화) | `nurse-director-ep01~04.mp4` |
| 《그 빛나는 기록》 | 1~5화 (94.4 · 94.2 · 92.5 · 92.8 · 96.9s) — 1~3화 무료 | `ep01~05.mp4` |
| 《첫눈의 온도》 | 1화 (62.0s) — 무료 | `first-snow.mp4` |
| 《한 그릇 더》 | 1화 (44.8s) — 무료 | `one-more-bowl.mp4` |
| 《할머니의 이름》 | 1화 (38.6s) — 무료 | `halmeoni.mp4` |
| 《빈칸》 | 1화 (45.0s) — 무료 | `blank.mp4` |

자막: `public/subs/**/*.vtt` (WebVTT) — 《해고당한 날…》 한국어, 《그 빛나는 기록》 영문, 《첫눈의 온도》 한·영, 《할머니의 이름》·《빈칸》 한국어, 《10년 전으로 돌아온 날…》·《간호조무사라던 며느리…》 한국어.

> 메인 1번 포스터: `short-drama-pilot/art/poster/poster_1080x1920.jpg` → `public/covers/fired-today.jpg`(600×800 3:4 크롭)·`fired-today-poster.jpg`(800×1200 2:3 크롭).

## 빠른 시작

```bash
npm install
cp .env.example .env.local   # Supabase · Polar 값 채우기
npm run dev                  # http://localhost:3000
npm test                     # vitest 61개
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

`supabase/migrations/0001_drama_init.sql` ~ `0005_nurse_director_finale.sql` (5개) — 공유 프로젝트에 `drama_` 테이블 8종 + RLS + SECURITY DEFINER RPC 8종 + 시드(8시리즈 25화). 0002는 메인 1번 《해고당한 날…》 추가, 0003은 《해고당한 날…》 4~6화와 《10년 전으로 돌아온 날…》 추가, 0004는 《간호조무사라던 며느리…》 추가, 0005는 그 EP.04 최종화 갱신.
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

- `npm test` — Vitest **61/61** (카탈로그 불변식·자막 파서·플랜 금액·접근 판정·웹훅 서명·지급 핸들러)
- `npm run typecheck` · `npm run lint` · `npm run build` 통과
- DB 롤백 스모크: 트리거 지갑 생성 → 코인 지급/멱등 → 4화 30코인 차감(보너스 우선) → 중복 `already` → VIP 7일 →
  5화 VIP 해제 → 전편 패스 → 출석/중복 차단 → 자동 해제 토글 (전부 롤백, 잔여 데이터 0)

## 🛡️ 보안 방어 계층 (Firewall Map+ v5.0.0)

[Firewall Map+](https://changgi.github.io/opnsense-firewall-map-plus/) 전 조직 보안 관제와 짝을 이루는 애플리케이션 방어선입니다. `src/proxy.ts`(Next.js 16 proxy)와 `next.config.ts` 가 `src/lib/security/defense.ts` 를 함께 씁니다.

- **보안 헤더 8종** — `Strict-Transport-Security`(max-age=63072000; includeSubDomains; preload) · `Content-Security-Policy`(frame-ancestors 'none') · `X-Frame-Options: DENY` · `X-Content-Type-Options: nosniff` · `Referrer-Policy` · `Permissions-Policy` · `Cross-Origin-Opener-Policy` · `X-DNS-Prefetch-Control`, `poweredByHeader: false`
- **스캐너·공격 차단 8규칙(FMD-01~FMD-08)** — `/.env`·`/.git`·`/wp-login.php`·`*.php`·경로 순회·SQLi/XSS 프로브·민감 백업 파일·스캐너 User-Agent → `403` JSON, 같은 출처가 60초에 30회를 넘으면 `429` + `Retry-After`
- **상태 엔드포인트** — `GET /api/security/status` (적용 헤더·규칙·차단 집계, 비밀값 없음)
- **회귀 시험** — `src/lib/security/defense.test.ts` (14검사)

## 게이트 (자기시험 · 문서 수치)

`.github/workflows/ci.yml` — push·PR `main` 마다 lint·typecheck·test·build 뒤 두 게이트 단계를 돌립니다(Node 22 · Python 3.12).

- 게이트 자기시험 — `python3 scripts/gate_selftest.py`: 코드에 결함을 넣어 `npm test`(vitest 9파일 61검사)가 실제로 0이 아닌 코드로 멈추는지 5케이스(깨끗한 상태 + Polar 체크아웃 URL 허용 목록 제거 · 무료 회차 경계 확대 · Polar 웹훅 재전송 창 제거 · 전편 패스 가격 변경)
- 문서–코드 수치 동기화 — `python3 scripts/verify_doc_sync.py --gate`: README.md 의 수치를 저장소 실물과 대조 — Vitest **61**검사 · 카탈로그 **8**시리즈 **25**화 · Supabase 마이그레이션 **5**개 · Polar 상품 **7**종 · 장르 **18**종 · 잠금 해제 **30**코인 · 출석 보너스 **5**코인
