# Changelog

## 0.5.0 — 2026-12-28 (morning)

### Added
- Original #3 《간호조무사라던 며느리, 알고 보니 병원 원장이었다》 (`nurse-director`) **EP.04 〈수술비 청구서〉 full finale**
  (replaces the 7.5s EP.04 teaser): 58.6s · 1080×1920 · −15.6 LUFS · Korean WebVTT 15 cues — EP.01~03 free,
  EP.04 locked (30 coins / series pass / VIP). Series now complete: EP.01~04 (4화 최종화).
- Updated 600×800 cover + 800×1200 poster for the EP.01~04 complete edition (`/covers/nurse-director.jpg`,
  `/covers/nurse-director-poster.jpg`), new 16:9 thumbnail `art/poster/thumbnail_1280x720.jpg`.
- `supabase/migrations/0005_nurse_director_finale.sql` — updates `nurse-director` synopsis + EP.04 final
  (title 수술비 청구서, 58.6s, `/videos/nurse-director-ep04.mp4`, `/subs/nurse-director/ep04.vtt`).
  Removes the old `nurse-director-ep04-teaser.mp4` asset.

### Changed
- `src/lib/catalog.ts` mirrors the same catalogue (EP.04 finale, updated synopsis); tests updated (nurse-director finale specs).

## 0.4.0 — 2026-12-26 (evening)

### Added
- Original #2 《10년 전으로 돌아온 날, 남편의 비밀 장부를 열었다》 (`secret-ledger`) **EP.04~06 full episodes**
  (replaces the 7.8s EP.04 teaser): EP.04 〈그날, 당신은 알고 있었다〉 (54.1s), EP.05 〈차유진, 세 번째 이름〉 (52.4s),
  EP.06 〈이번엔, 내가 먼저 끝낸다〉 (52.0s, 완결) — EP.01~03 free, EP.04~06 locked (30 coins / series pass / VIP).
  Korean WebVTT for ep04~06.
- New original #3 《간호조무사라던 며느리, 알고 보니 병원 원장이었다》 (`nurse-director`, EN: *The Nurse They Scorned Was the
  Hospital Director*) as hero slide #3 + editor ranking #3 — family / reversal / revenge drama:
  EP.01 〈간호조무사 며느리〉 (54.9s), EP.02 〈수술실에 누운 시어머니〉 (59.3s), EP.03 〈수술 동의서〉 (59.7s) free ·
  EP.04 teaser 〈수술비 청구서 · 4화 예고〉 (7.5s) locked (30 coins / series pass / VIP).
  600×800 cover + 800×1200 poster, Korean WebVTT ep01~04, genres 가족·역전·복수, badge 신작.
- `supabase/migrations/0004_nurse_director.sql` — updates `secret-ledger` (total 6, episodes 4~6), inserts `nurse-director`
  + 4 episodes, shifts editor ranks (shining-record 4, first-snow 5, one-more-bowl 6, halmeoni 7, blank 8).
  Removes the old `secret-ledger-ep04-teaser.mp4` asset.

### Changed
- `src/lib/catalog.ts` mirrors the same catalogue; tests updated (45 specs: secret-ledger EP.04~06 full, new nurse-director #3).

## 0.3.0 — 2026-12-26

### Added
- Flagship 《해고당한 날, 백수 남편의 속마음이 들렸다》 **EP.04~06 full episodes** (replaces the 7.7s EP.04 teaser):
  EP.04 〈5살 아들이 찾아왔다〉 (58.3s), EP.05 〈유전자 검사서의 비밀〉 (58.2s), EP.06 〈기억이 돌아온 날〉 (59.5s) —
  EP.01~03 free, EP.04~06 locked (30 coins / series pass ₩9,900 / VIP). Korean WebVTT for ep04~06.
- New original #2 《10년 전으로 돌아온 날, 남편의 비밀 장부를 열었다》 (`secret-ledger`, EN: *The Day I Returned Ten Years,
  I Opened My Husband's Secret Ledger*) as hero slide #2 + editor ranking #2 — time-slip revenge family drama:
  EP.01 〈10년 전, 그 아침〉 (54.2s), EP.02 〈장부의 첫 페이지〉 (52.4s), EP.03 〈내 몫을 찾는 방법〉 (54.5s) free ·
  EP.04 teaser 〈그날, 당신은 알고 있었다 · 4화 예고〉 (7.8s) locked (30 coins / series pass / VIP).
  600×800 cover + 800×1200 poster, Korean WebVTT ep01~04, genres 타임슬립·복수·가족.
- `supabase/migrations/0003_expansion.sql` — updates `fired-today` (total 6, episodes 4~6), inserts `secret-ledger`
  + 4 episodes, shifts editor ranks (shining-record 3, first-snow 4, one-more-bowl 5, halmeoni 6, blank 7).

### Changed
- `src/lib/catalog.ts` mirrors the same catalogue; tests updated (44 specs, includes secret-ledger as editor #2).

## 0.2.0 — 2026-12-26

### Added
- Flagship original pilot 《해고당한 날, 백수 남편의 속마음이 들렸다》 (EN: *Fired Today, I Heard My Unemployed Husband's Mind*)
  as hero carousel slide #1 and editor ranking #1: EP.01 해고 통지서 (53.2s), EP.02 회장님의 아내 (58.0s),
  EP.03 할머니의 조건 (56.5s) free · EP.04 teaser “5살 아들이 찾아왔다 · 4화 예고” (7.7s) locked
  (30 coins / full-series pass ₩9,900 / VIP). Korean WebVTT subtitles, 600×800 cover + 800×1200 poster from the official poster.
- `supabase/migrations/0002_fired_today.sql` — upserts the flagship + 4 episodes and shifts the previous ranking down one step.
- English UI chrome (`?lang=en` → `df_lang` cookie): home, bottom tabs, player, paywall, exit-guard modal (i18n.ts + proxy.ts).

### Changed
- Magic-link redirect uses the exact allow-listed URL (`/auth/callback`); `next` travels in a short-lived `df_next` cookie.
- Previous titles re-ranked: shining-record 2, first-snow 3, one-more-bowl 4, halmeoni 5, blank 6.

## 0.1.0 — 2026-12-26

### Added
- Discovery home: hero carousel, 신작 rail, community banner, editor ranking 1~5, 인기 rail, VIP banner,
  18-genre chip filter, 4-tab bottom nav (발견 · 추천 · 찜 · 내 정보).
- TikTok-style vertical feed (`/for-you`) with snap scrolling and active-slide autoplay.
- 9:16 player (`/play/[slug]/[ep]`): `< N화` back, speed 1x/1.5x/2x, 소리 켜기 chip, WebVTT caption toggle
  (bottom 30% = 70% down the video), title·genres·2-line synopsis overlay, 컬렉션·에피소드 buttons,
  auto-next, paywall modal, exit-guard “가기 전에 한 편 더?” modal, auto-unlock switch.
- Paywall & checkout: single-episode coin unlock (bonus → paid), 본작 전편 바로 시청 ₩34,900→₩9,900 ($6.99),
  VIP 4 tiers (1주/2주/1월/1년), coin packs 1099+1099 (+100%) / 1299+1599 (+120%) via Polar.sh.
- Supabase (shared project `oxmahiukcsptjjrufuaz`, `drama_` prefix): 8 tables with RLS, 8 SECURITY DEFINER RPCs,
  new-user wallet trigger, seeded catalogue of 5 vertical series (9 episodes).
- Magic-link auth (`/login` → `/auth/callback`) and wallet/attendance/settings APIs.
- PWA manifest + icons, robots/sitemap, OG metadata.
- Tests: 42 Vitest specs across catalog, plans, access, subtitles, format, webhook signature and grant handler.
