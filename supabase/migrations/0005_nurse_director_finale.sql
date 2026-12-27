-- ---------------------------------------------------------------------------
-- 0005 — content expansion #3 (2026-12-28, morning)
--   * original #3 《간호조무사라던 며느리, 알고 보니 병원 원장이었다》 (nurse-director):
--       EP.04 예고(7.5s) → 정식 최종화 EP.04 〈수술비 청구서〉 (58.6s) 교체·완결
--       total_episodes 4 유지 · free_episodes 3 · EP.04 잠금(30 coins / series pass / VIP)
--       poster / synopsis 갱신 (EP.01~04 완결)
-- Idempotent: safe to run after 0001~0004 (or repeatedly).
-- ---------------------------------------------------------------------------

update public.drama_series
   set total_episodes = 4,
       free_episodes = 3,
       synopsis = '결혼 3년, 시어머니 김정순은 며느리 한지수를 ‘간호조무사’라 무시하며 병원 30주년 행사에도 오지 말라고 한다. 그런데 그날 밤 쓰러진 시어머니를 살릴 집도의는, 하필 그 며느리였다. 한빛종합병원 신임 원장 한지수는 수술 동의서 앞에서 “지금은 환자로만 보겠습니다”라고 말한다. 7년간 시댁에 보낸 원장 월급 18억, 그 돈으로 산 아파트와 병원 지분 100%까지 모두 밝혀지는 순간 — 최종화 〈수술비 청구서〉에서는 3,800만 원의 수술비 청구서와 함께 7년치 월급·아파트·병원 지분이 전부 법원에 접수되고, 한지수는 “용서는 드리겠습니다. 하지만 책임은 지셔야죠”라며 7년의 담당의 역할을 끝낸다. 《간호조무사라던 며느리, 알고 보니 병원 원장이었다》는 가족·역전·복수 서사의 세로형 숏드라마. 1~3화 무료, 4화 최종화는 코인·전편 패스·VIP로 유료 공개.',
       updated_at = now()
 where id = 'nurse-director';

insert into public.drama_episodes
  (series_id, episode_number, title, duration_seconds, video_url, subtitle_urls)
values
  ('nurse-director', 4, '수술비 청구서', 58.6, '/videos/nurse-director-ep04.mp4',
   '[{"lang":"ko","label":"한국어","src":"/subs/nurse-director/ep04.vtt"}]'::jsonb)
on conflict (series_id, episode_number) do update
  set title = excluded.title,
      duration_seconds = excluded.duration_seconds,
      video_url = excluded.video_url,
      subtitle_urls = excluded.subtitle_urls;
