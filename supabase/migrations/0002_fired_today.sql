-- ---------------------------------------------------------------------------
-- 0002 — flagship original pilot 《해고당한 날, 백수 남편의 속마음이 들렸다》
--   * hero carousel #1 + editor ranking #1
--   * EP.01~03 free, EP.04 teaser locked (30 coins / series pass ₩9,900 / VIP)
--   * existing five titles shift one rank down (2..6)
-- Idempotent: safe to run after 0001 (or repeatedly).
-- ---------------------------------------------------------------------------

insert into public.drama_series
  (id, title, title_en, tagline, short_synopsis, synopsis, genres, cover, poster,
   total_episodes, free_episodes, unlock_cost, editor_rank, is_new, badge)
values
  ('fired-today', '해고당한 날, 백수 남편의 속마음이 들렸다',
   'FIRED TODAY, I HEARD MY UNEMPLOYED HUSBAND''S MIND',
   '회장님인 건… 안 보이네?',
   '해고당한 날, 이혼 서류에 도장을 찍으려는 순간 — 3년 백수 남편의 속마음이 들리기 시작했다.',
   '해고 통지서를 손에 쥔 날, 이혼 서류에 도장을 찍으려는 순간 한서린은 남편 강도윤의 속마음을 듣기 시작한다. “내일, 나랑 회사 가줄래?” 태산그룹 신임 회장이 3년간 백수로 위장해 온 남편이었다. 팀장 윤채원의 해고 통보, 할머니 회장의 조건, 그리고 빨간 코트의 낯선 여인과 아이까지 — 《해고당한 날, 백수 남편의 속마음이 들렸다》는 해고·이혼·속마음 청취로 시작해 ‘회장님의 아내’로 뒤집히는 세로형 숏드라마. 1~3화 무료, 4화부터 유료 공개.',
   array['로맨스','미스터리','역전'], '/covers/fired-today.jpg', '/covers/fired-today-poster.jpg',
   4, 3, 30, 1, true, '신작')
on conflict (id) do update
  set title = excluded.title,
      title_en = excluded.title_en,
      tagline = excluded.tagline,
      short_synopsis = excluded.short_synopsis,
      synopsis = excluded.synopsis,
      genres = excluded.genres,
      cover = excluded.cover,
      poster = excluded.poster,
      total_episodes = excluded.total_episodes,
      free_episodes = excluded.free_episodes,
      unlock_cost = excluded.unlock_cost,
      editor_rank = excluded.editor_rank,
      is_new = excluded.is_new,
      badge = excluded.badge,
      updated_at = now();

insert into public.drama_episodes
  (series_id, episode_number, title, duration_seconds, video_url, subtitle_urls)
values
  ('fired-today', 1, '해고 통지서', 53.2, '/videos/fired-today-ep01.mp4',
   '[{"lang":"ko","label":"한국어","src":"/subs/fired-today/ep01.vtt"}]'::jsonb),
  ('fired-today', 2, '회장님의 아내', 58.0, '/videos/fired-today-ep02.mp4',
   '[{"lang":"ko","label":"한국어","src":"/subs/fired-today/ep02.vtt"}]'::jsonb),
  ('fired-today', 3, '할머니의 조건', 56.5, '/videos/fired-today-ep03.mp4',
   '[{"lang":"ko","label":"한국어","src":"/subs/fired-today/ep03.vtt"}]'::jsonb),
  ('fired-today', 4, '5살 아들이 찾아왔다 · 4화 예고', 7.7, '/videos/fired-today-ep04-teaser.mp4',
   '[{"lang":"ko","label":"한국어","src":"/subs/fired-today/ep04.vtt"}]'::jsonb)
on conflict (series_id, episode_number) do update
  set title = excluded.title,
      duration_seconds = excluded.duration_seconds,
      video_url = excluded.video_url,
      subtitle_urls = excluded.subtitle_urls;

-- Shift the previous ranking down one step (flagship takes #1).
update public.drama_series set editor_rank = 2, updated_at = now() where id = 'shining-record';
update public.drama_series set editor_rank = 3, updated_at = now() where id = 'first-snow';
update public.drama_series set editor_rank = 4, updated_at = now() where id = 'one-more-bowl';
update public.drama_series set editor_rank = 5, updated_at = now() where id = 'halmeoni';
update public.drama_series set editor_rank = 6, updated_at = now() where id = 'blank';
