-- ---------------------------------------------------------------------------
-- 0003 — content expansion (2026-12-26)
--   * flagship 《해고당한 날, 백수 남편의 속마음이 들렸다》: EP.04~06 정식 본편 교체·추가 (총 6화, 1~3화 무료 → 4~6화 잠금)
--   * original #2 《10년 전으로 돌아온 날, 남편의 비밀 장부를 열었다》 (secret-ledger):
--       EP.01~03 무료 + EP.04 예고 잠금(30 coins / series pass / VIP), editor_rank 2
--   * ranks shift: shining-record 3 · first-snow 4 · one-more-bowl 5 · halmeoni 6 · blank 7
-- Idempotent: safe to run after 0001/0002 (or repeatedly).
-- ---------------------------------------------------------------------------

-- 1) flagship: replace EP.04 teaser with the full episode, add EP.05~06
update public.drama_series
   set total_episodes = 6,
       free_episodes = 3,
       synopsis = '해고 통지서를 손에 쥔 날, 이혼 서류에 도장을 찍으려는 순간 한서린은 남편 강도윤의 속마음을 듣기 시작한다. “내일, 나랑 회사 가줄래?” 태산그룹 신임 회장이 3년간 백수로 위장해 온 남편이었다. 팀장 윤채원의 해고 통보, 할머니 회장의 조건, 그리고 빨간 코트의 낯선 여인과 아이까지 — 《해고당한 날, 백수 남편의 속마음이 들렸다》는 해고·이혼·속마음 청취로 시작해 ‘회장님의 아내’로 뒤집히는 세로형 숏드라마. 1~3화 무료, 4~6화는 코인·전편 패스·VIP로 유료 공개.',
       updated_at = now()
 where id = 'fired-today';

insert into public.drama_episodes
  (series_id, episode_number, title, duration_seconds, video_url, subtitle_urls)
values
  ('fired-today', 4, '5살 아들이 찾아왔다', 58.3, '/videos/fired-today-ep04.mp4',
   '[{"lang":"ko","label":"한국어","src":"/subs/fired-today/ep04.vtt"}]'::jsonb),
  ('fired-today', 5, '유전자 검사서의 비밀', 58.2, '/videos/fired-today-ep05.mp4',
   '[{"lang":"ko","label":"한국어","src":"/subs/fired-today/ep05.vtt"}]'::jsonb),
  ('fired-today', 6, '기억이 돌아온 날', 59.5, '/videos/fired-today-ep06.mp4',
   '[{"lang":"ko","label":"한국어","src":"/subs/fired-today/ep06.vtt"}]'::jsonb)
on conflict (series_id, episode_number) do update
  set title = excluded.title,
      duration_seconds = excluded.duration_seconds,
      video_url = excluded.video_url,
      subtitle_urls = excluded.subtitle_urls;

-- 2) original #2 — time-slip revenge family drama
insert into public.drama_series
  (id, title, title_en, tagline, short_synopsis, synopsis, genres, cover, poster,
   total_episodes, free_episodes, unlock_cost, editor_rank, is_new, badge)
values
  ('secret-ledger', '10년 전으로 돌아온 날, 남편의 비밀 장부를 열었다',
   'THE DAY I RETURNED TEN YEARS, I OPENED MY HUSBAND''S SECRET LEDGER',
   '이번엔, 내가 먼저 연다',
   '죽기 직전 10년 전 아침으로 돌아온 아내 — 남편의 비밀 장부를 세상에서 가장 먼저 펼쳤다.',
   '죽기 직전으로 돌아간 그날이 아니라, 10년 전 신혼집 아침. 윤하린은 시어머니와 남편이 돌려가며 빼앗아 간 회사 지분과 32억의 행방을, 서재 책상 서랍 속 ‘비밀 장부’에서 먼저 발견한다. 수취인은 시어머니 고영숙, 뒷장에는 남편의 내연녀 차유진의 이름까지. 전생에 끝까지 넘기지 못했던 페이지를 이번엔 가장 먼저 연 하린은 이혼 소송과 횡령·보험사기 고소를 동시에 걸고, 배신한 몫을 전부 찾아 나선다. 《10년 전으로 돌아온 날, 남편의 비밀 장부를 열었다》는 회귀·복수·가족 서사의 세로형 숏드라마. 1~3화 무료, 4화부터 유료 공개.',
   array['타임슬립','복수','가족'], '/covers/secret-ledger.jpg', '/covers/secret-ledger-poster.jpg',
   4, 3, 30, 2, true, '신작')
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
  ('secret-ledger', 1, '10년 전, 그 아침', 54.2, '/videos/secret-ledger-ep01.mp4',
   '[{"lang":"ko","label":"한국어","src":"/subs/secret-ledger/ep01.vtt"}]'::jsonb),
  ('secret-ledger', 2, '장부의 첫 페이지', 52.4, '/videos/secret-ledger-ep02.mp4',
   '[{"lang":"ko","label":"한국어","src":"/subs/secret-ledger/ep02.vtt"}]'::jsonb),
  ('secret-ledger', 3, '내 몫을 찾는 방법', 54.5, '/videos/secret-ledger-ep03.mp4',
   '[{"lang":"ko","label":"한국어","src":"/subs/secret-ledger/ep03.vtt"}]'::jsonb),
  ('secret-ledger', 4, '그날, 당신은 알고 있었다 · 4화 예고', 7.8, '/videos/secret-ledger-ep04-teaser.mp4',
   '[{"lang":"ko","label":"한국어","src":"/subs/secret-ledger/ep04.vtt"}]'::jsonb)
on conflict (series_id, episode_number) do update
  set title = excluded.title,
      duration_seconds = excluded.duration_seconds,
      video_url = excluded.video_url,
      subtitle_urls = excluded.subtitle_urls;

-- 3) shift the previous ranks down one step (new original takes #2)
update public.drama_series set editor_rank = 3, updated_at = now() where id = 'shining-record';
update public.drama_series set editor_rank = 4, updated_at = now() where id = 'first-snow';
update public.drama_series set editor_rank = 5, updated_at = now() where id = 'one-more-bowl';
update public.drama_series set editor_rank = 6, updated_at = now() where id = 'halmeoni';
update public.drama_series set editor_rank = 7, updated_at = now() where id = 'blank';
update public.drama_series set editor_rank = 1, updated_at = now() where id = 'fired-today';
