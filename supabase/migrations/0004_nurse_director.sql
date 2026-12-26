-- ---------------------------------------------------------------------------
-- 0004 — content expansion #2 (2026-12-26, evening)
--   * original #2 《10년 전으로 돌아온 날, 남편의 비밀 장부를 열었다》 (secret-ledger):
--       EP.04 예고 → 정식 본편 EP.04~06 교체·추가 (총 6화, 1~3화 무료 → 4~6화 잠금)
--   * original #3 《간호조무사라던 며느리, 알고 보니 병원 원장이었다》 (nurse-director):
--       EP.01~03 무료 + EP.04 예고 잠금(30 coins / series pass / VIP), editor_rank 3, 신작
--   * ranks shift: shining-record 4 · first-snow 5 · one-more-bowl 6 · halmeoni 7 · blank 8
-- Idempotent: safe to run after 0001/0002/0003 (or repeatedly).
-- ---------------------------------------------------------------------------

-- 1) secret-ledger: replace EP.04 teaser with the full episode, add EP.05~06
update public.drama_series
   set total_episodes = 6,
       free_episodes = 3,
       synopsis = '죽기 직전으로 돌아간 그날이 아니라, 10년 전 신혼집 아침. 윤하린은 시어머니와 남편이 돌려가며 빼앗아 간 회사 지분과 32억의 행방을, 서재 책상 서랍 속 ‘비밀 장부’에서 먼저 발견한다. 수취인은 시어머니 고영숙, 뒷장에는 남편의 내연녀 차유진의 이름까지. 전생에 끝까지 넘기지 못했던 페이지를 이번엔 가장 먼저 연 하린은 이혼 소송과 횡령·보험사기 고소를 동시에 걸고, 배신한 몫을 전부 찾아 나선다. EP.04~06 완결편에서는 사망 보험금 15억과 ‘그날’의 브레이크 공작이 드러나고, 차유진의 녹음과 함께 남편 서재혁은 살인예비·횡령·보험사기 혐의로 체포된다. 《10년 전으로 돌아온 날, 남편의 비밀 장부를 열었다》는 회귀·복수·가족 서사의 세로형 숏드라마. 1~3화 무료, 4~6화는 코인·전편 패스·VIP로 유료 공개.',
       updated_at = now()
 where id = 'secret-ledger';

insert into public.drama_episodes
  (series_id, episode_number, title, duration_seconds, video_url, subtitle_urls)
values
  ('secret-ledger', 4, '그날, 당신은 알고 있었다', 54.1, '/videos/secret-ledger-ep04.mp4',
   '[{"lang":"ko","label":"한국어","src":"/subs/secret-ledger/ep04.vtt"}]'::jsonb),
  ('secret-ledger', 5, '차유진, 세 번째 이름', 52.4, '/videos/secret-ledger-ep05.mp4',
   '[{"lang":"ko","label":"한국어","src":"/subs/secret-ledger/ep05.vtt"}]'::jsonb),
  ('secret-ledger', 6, '이번엔, 내가 먼저 끝낸다', 52.0, '/videos/secret-ledger-ep06.mp4',
   '[{"lang":"ko","label":"한국어","src":"/subs/secret-ledger/ep06.vtt"}]'::jsonb)
on conflict (series_id, episode_number) do update
  set title = excluded.title,
      duration_seconds = excluded.duration_seconds,
      video_url = excluded.video_url,
      subtitle_urls = excluded.subtitle_urls;

-- 2) original #3 — family / reversal / revenge medical drama
insert into public.drama_series
  (id, title, title_en, tagline, short_synopsis, synopsis, genres, cover, poster,
   total_episodes, free_episodes, unlock_cost, editor_rank, is_new, badge)
values
  ('nurse-director', '간호조무사라던 며느리, 알고 보니 병원 원장이었다',
   'THE NURSE THEY SCORNED WAS THE HOSPITAL DIRECTOR',
   '메스는, 제가 들게요',
   '의사 집안에 간호조무사 며느리라던 그녀 — 7년 만에 밝혀진 정체는 한빛병원 신임 원장이었다.',
   '결혼 3년, 시어머니 김정순은 며느리 한지수를 ‘간호조무사’라 무시하며 병원 30주년 행사에도 오지 말라고 한다. 그런데 그날 밤 쓰러진 시어머니를 살릴 집도의는, 하필 그 며느리였다. 한빛종합병원 신임 원장 한지수는 수술 동의서 앞에서 “지금은 환자로만 보겠습니다”라고 말한다. 7년간 시댁에 보낸 원장 월급 18억, 그 돈으로 산 아파트와 병원 지분 100%까지 모두 밝혀지는 순간 — 《간호조무사라던 며느리, 알고 보니 병원 원장이었다》는 가족·역전·복수 서사의 세로형 숏드라마. 1~3화 무료, 4화부터 유료 공개.',
   array['가족','역전','복수'], '/covers/nurse-director.jpg', '/covers/nurse-director-poster.jpg',
   4, 3, 30, 3, true, '신작')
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
  ('nurse-director', 1, '간호조무사 며느리', 54.9, '/videos/nurse-director-ep01.mp4',
   '[{"lang":"ko","label":"한국어","src":"/subs/nurse-director/ep01.vtt"}]'::jsonb),
  ('nurse-director', 2, '수술실에 누운 시어머니', 59.3, '/videos/nurse-director-ep02.mp4',
   '[{"lang":"ko","label":"한국어","src":"/subs/nurse-director/ep02.vtt"}]'::jsonb),
  ('nurse-director', 3, '수술 동의서', 59.7, '/videos/nurse-director-ep03.mp4',
   '[{"lang":"ko","label":"한국어","src":"/subs/nurse-director/ep03.vtt"}]'::jsonb),
  ('nurse-director', 4, '수술비 청구서 · 4화 예고', 7.5, '/videos/nurse-director-ep04-teaser.mp4',
   '[{"lang":"ko","label":"한국어","src":"/subs/nurse-director/ep04.vtt"}]'::jsonb)
on conflict (series_id, episode_number) do update
  set title = excluded.title,
      duration_seconds = excluded.duration_seconds,
      video_url = excluded.video_url,
      subtitle_urls = excluded.subtitle_urls;

-- 3) shift the previous ranks (new original takes #3)
update public.drama_series set editor_rank = 1, updated_at = now() where id = 'fired-today';
update public.drama_series set editor_rank = 2, updated_at = now() where id = 'secret-ledger';
update public.drama_series set editor_rank = 4, updated_at = now() where id = 'shining-record';
update public.drama_series set editor_rank = 5, updated_at = now() where id = 'first-snow';
update public.drama_series set editor_rank = 6, updated_at = now() where id = 'one-more-bowl';
update public.drama_series set editor_rank = 7, updated_at = now() where id = 'halmeoni';
update public.drama_series set editor_rank = 8, updated_at = now() where id = 'blank';
