# Changelog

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
