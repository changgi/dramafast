# Changelog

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
