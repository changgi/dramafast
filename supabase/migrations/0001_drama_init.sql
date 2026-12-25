-- 0001_drama_init.sql — DramaFast schema (shared shipfast-ai Supabase project)
--
-- Every object is prefixed `drama_` so it can live next to the shipfast-ai
-- tables in project oxmahiukcsptjjrufuaz.
--
-- Tables
--   drama_series        — catalogue (public read, service-role write)
--   drama_episodes      — episodes + video/subtitle URLs (public read)
--   drama_wallets       — one row per user: paid_coins, bonus_coins, vip_expires_at, auto_unlock
--   drama_coin_ledger   — append-only coin movements (paid / bonus)
--   drama_vip_grants    — VIP extensions (idempotent by ref)
--   drama_series_passes — "본작 전편 바로 시청" purchases (idempotent by ref)
--   drama_unlocks       — unlocked episodes (coin / vip / series_pass / free)
--   drama_polar_events  — Polar webhook idempotency (service role only)
--
-- All tables have RLS enabled:
--   * catalogue tables   → SELECT for anon + authenticated, no write policies
--   * user tables        → SELECT own rows only, no write policies
--     (writes happen exclusively through SECURITY DEFINER RPCs granted to service_role)
--   * drama_polar_events → no policies at all (service role only)
--
-- Run after 0001–0003 of shipfast-ai (same project, no dependencies on them).

-- ---------------------------------------------------------------------------
-- Catalogue
-- ---------------------------------------------------------------------------
create table if not exists public.drama_series (
  id text primary key,
  title text not null,
  title_en text not null,
  tagline text not null,
  short_synopsis text not null,
  synopsis text not null,
  genres text[] not null default '{}',
  cover text not null,
  poster text,
  total_episodes integer not null check (total_episodes > 0),
  free_episodes integer not null default 3 check (free_episodes >= 0),
  unlock_cost integer not null default 30 check (unlock_cost > 0),
  editor_rank integer not null,
  is_new boolean not null default false,
  badge text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.drama_episodes (
  series_id text not null references public.drama_series (id) on delete cascade,
  episode_number integer not null check (episode_number > 0),
  title text not null,
  duration_seconds numeric(8, 2) not null default 0,
  video_url text not null,
  subtitle_urls jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  primary key (series_id, episode_number)
);

-- ---------------------------------------------------------------------------
-- User wallets + ledger
-- ---------------------------------------------------------------------------
create table if not exists public.drama_wallets (
  user_id uuid primary key references auth.users (id) on delete cascade,
  paid_coins integer not null default 0 check (paid_coins >= 0),
  bonus_coins integer not null default 0 check (bonus_coins >= 0),
  vip_expires_at timestamptz,
  auto_unlock boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.drama_coin_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  bucket text not null check (bucket in ('paid', 'bonus')),
  amount integer not null check (amount <> 0),
  reason text not null,
  ref text,
  created_at timestamptz not null default now()
);

create index if not exists drama_coin_ledger_user_created_idx
  on public.drama_coin_ledger (user_id, created_at desc);

create unique index if not exists drama_coin_ledger_user_ref_uidx
  on public.drama_coin_ledger (user_id, ref)
  where ref is not null;

create table if not exists public.drama_vip_grants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  days integer not null check (days > 0),
  reason text not null,
  ref text not null,
  created_at timestamptz not null default now()
);

create unique index if not exists drama_vip_grants_user_ref_uidx
  on public.drama_vip_grants (user_id, ref);

create table if not exists public.drama_series_passes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  series_id text not null references public.drama_series (id) on delete cascade,
  reason text not null,
  ref text not null,
  created_at timestamptz not null default now()
);

create unique index if not exists drama_series_passes_user_ref_uidx
  on public.drama_series_passes (user_id, ref);

create table if not exists public.drama_unlocks (
  user_id uuid not null references auth.users (id) on delete cascade,
  series_id text not null references public.drama_series (id) on delete cascade,
  episode_number integer not null,
  unlocked_via text not null check (unlocked_via in ('coin', 'vip', 'series_pass', 'free', 'promo')),
  created_at timestamptz not null default now(),
  primary key (user_id, series_id, episode_number)
);

create index if not exists drama_unlocks_user_series_idx
  on public.drama_unlocks (user_id, series_id);

-- ---------------------------------------------------------------------------
-- Polar webhook idempotency
-- ---------------------------------------------------------------------------
create table if not exists public.drama_polar_events (
  event_id text primary key,
  type text not null,
  status text not null default 'received',
  processed_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.drama_series enable row level security;
alter table public.drama_episodes enable row level security;
alter table public.drama_wallets enable row level security;
alter table public.drama_coin_ledger enable row level security;
alter table public.drama_vip_grants enable row level security;
alter table public.drama_series_passes enable row level security;
alter table public.drama_unlocks enable row level security;
alter table public.drama_polar_events enable row level security;

drop policy if exists "drama_series_public_read" on public.drama_series;
create policy "drama_series_public_read"
  on public.drama_series for select
  to anon, authenticated
  using (true);

drop policy if exists "drama_episodes_public_read" on public.drama_episodes;
create policy "drama_episodes_public_read"
  on public.drama_episodes for select
  to anon, authenticated
  using (true);

drop policy if exists "drama_wallets_select_own" on public.drama_wallets;
create policy "drama_wallets_select_own"
  on public.drama_wallets for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "drama_coin_ledger_select_own" on public.drama_coin_ledger;
create policy "drama_coin_ledger_select_own"
  on public.drama_coin_ledger for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "drama_vip_grants_select_own" on public.drama_vip_grants;
create policy "drama_vip_grants_select_own"
  on public.drama_vip_grants for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "drama_series_passes_select_own" on public.drama_series_passes;
create policy "drama_series_passes_select_own"
  on public.drama_series_passes for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "drama_unlocks_select_own" on public.drama_unlocks;
create policy "drama_unlocks_select_own"
  on public.drama_unlocks for select
  to authenticated
  using (auth.uid() = user_id);

-- No write policies anywhere: a signed-in user can never grant themselves
-- coins, VIP days, unlocks or webhook events. Writes go through the
-- SECURITY DEFINER functions below (execute granted to service_role only).

revoke insert, update, delete, truncate on
  public.drama_series,
  public.drama_episodes,
  public.drama_wallets,
  public.drama_coin_ledger,
  public.drama_vip_grants,
  public.drama_series_passes,
  public.drama_unlocks,
  public.drama_polar_events
from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Trigger: every new auth user gets an empty wallet
-- ---------------------------------------------------------------------------
create or replace function public.drama_handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.drama_wallets (user_id)
  values (new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists drama_on_auth_user_created on auth.users;
create trigger drama_on_auth_user_created
  after insert on auth.users
  for each row execute function public.drama_handle_new_user();

-- ---------------------------------------------------------------------------
-- drama_find_user_by_email — resolve a Polar customer email to a user id
-- ---------------------------------------------------------------------------
create or replace function public.drama_find_user_by_email(p_email text)
returns uuid
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select id
    from auth.users
   where lower(email) = lower(p_email)
   order by created_at
   limit 1;
$$;

revoke all on function public.drama_find_user_by_email(text) from public;
revoke all on function public.drama_find_user_by_email(text) from anon;
revoke all on function public.drama_find_user_by_email(text) from authenticated;
grant execute on function public.drama_find_user_by_email(text) to service_role;

-- ---------------------------------------------------------------------------
-- drama_grant_coins — add paid and/or bonus coins (idempotent on p_ref)
-- ---------------------------------------------------------------------------
create or replace function public.drama_grant_coins(
  p_user_id uuid,
  p_paid integer,
  p_bonus integer,
  p_reason text,
  p_ref text
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_paid integer := coalesce(p_paid, 0);
  v_bonus integer := coalesce(p_bonus, 0);
  v_wallet record;
begin
  if p_user_id is null then
    raise exception 'p_user_id is required' using errcode = '22004';
  end if;
  if v_paid < 0 or v_bonus < 0 then
    raise exception 'coin amounts must be >= 0' using errcode = '22023';
  end if;
  if p_ref is null or length(btrim(p_ref)) = 0 then
    raise exception 'p_ref is required' using errcode = '22023';
  end if;
  if v_paid = 0 and v_bonus = 0 then
    return jsonb_build_object('ok', true, 'status', 'noop');
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 7));

  if exists (
    select 1 from public.drama_coin_ledger
     where user_id = p_user_id and ref in (p_ref || ':paid', p_ref || ':bonus')
  ) then
    select paid_coins, bonus_coins, vip_expires_at into v_wallet
      from public.drama_wallets where user_id = p_user_id;
    return jsonb_build_object(
      'ok', true,
      'status', 'duplicate',
      'wallet', jsonb_build_object(
        'paid', coalesce(v_wallet.paid_coins, 0),
        'bonus', coalesce(v_wallet.bonus_coins, 0),
        'vipExpiresAt', v_wallet.vip_expires_at
      )
    );
  end if;

  insert into public.drama_wallets (user_id)
  values (p_user_id)
  on conflict (user_id) do nothing;

  if v_paid > 0 then
    insert into public.drama_coin_ledger (user_id, bucket, amount, reason, ref)
    values (p_user_id, 'paid', v_paid, p_reason, p_ref || ':paid');
  end if;
  if v_bonus > 0 then
    insert into public.drama_coin_ledger (user_id, bucket, amount, reason, ref)
    values (p_user_id, 'bonus', v_bonus, p_reason, p_ref || ':bonus');
  end if;

  update public.drama_wallets
     set paid_coins = paid_coins + v_paid,
         bonus_coins = bonus_coins + v_bonus,
         updated_at = now()
   where user_id = p_user_id
  returning paid_coins, bonus_coins, vip_expires_at into v_wallet;

  return jsonb_build_object(
    'ok', true,
    'status', 'granted',
    'wallet', jsonb_build_object(
      'paid', v_wallet.paid_coins,
      'bonus', v_wallet.bonus_coins,
      'vipExpiresAt', v_wallet.vip_expires_at
    )
  );
end;
$$;

revoke all on function public.drama_grant_coins(uuid, integer, integer, text, text) from public;
revoke all on function public.drama_grant_coins(uuid, integer, integer, text, text) from anon;
revoke all on function public.drama_grant_coins(uuid, integer, integer, text, text) from authenticated;
grant execute on function public.drama_grant_coins(uuid, integer, integer, text, text) to service_role;

-- ---------------------------------------------------------------------------
-- drama_grant_vip — extend VIP expiry by p_days (idempotent on p_ref)
-- ---------------------------------------------------------------------------
create or replace function public.drama_grant_vip(
  p_user_id uuid,
  p_days integer,
  p_reason text,
  p_ref text
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_expires timestamptz;
begin
  if p_user_id is null then
    raise exception 'p_user_id is required' using errcode = '22004';
  end if;
  if p_days is null or p_days <= 0 then
    raise exception 'p_days must be > 0' using errcode = '22023';
  end if;
  if p_ref is null or length(btrim(p_ref)) = 0 then
    raise exception 'p_ref is required' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 7));

  if exists (
    select 1 from public.drama_vip_grants
     where user_id = p_user_id and ref = p_ref
  ) then
    select vip_expires_at into v_expires from public.drama_wallets where user_id = p_user_id;
    return jsonb_build_object('ok', true, 'status', 'duplicate', 'vipExpiresAt', v_expires);
  end if;

  insert into public.drama_wallets (user_id)
  values (p_user_id)
  on conflict (user_id) do nothing;

  update public.drama_wallets
     set vip_expires_at = greatest(coalesce(vip_expires_at, now()), now()) + make_interval(days => p_days),
         updated_at = now()
   where user_id = p_user_id
  returning vip_expires_at into v_expires;

  insert into public.drama_vip_grants (user_id, days, reason, ref)
  values (p_user_id, p_days, p_reason, p_ref);

  return jsonb_build_object('ok', true, 'status', 'granted', 'vipExpiresAt', v_expires);
end;
$$;

revoke all on function public.drama_grant_vip(uuid, integer, text, text) from public;
revoke all on function public.drama_grant_vip(uuid, integer, text, text) from anon;
revoke all on function public.drama_grant_vip(uuid, integer, text, text) from authenticated;
grant execute on function public.drama_grant_vip(uuid, integer, text, text) to service_role;

-- ---------------------------------------------------------------------------
-- drama_grant_series_pass — "본작 전편 바로 시청": unlock every episode
-- ---------------------------------------------------------------------------
create or replace function public.drama_grant_series_pass(
  p_user_id uuid,
  p_series_id text,
  p_reason text,
  p_ref text
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_total integer;
  v_unlocked integer;
begin
  if p_user_id is null then
    raise exception 'p_user_id is required' using errcode = '22004';
  end if;
  if p_series_id is null then
    raise exception 'p_series_id is required' using errcode = '22023';
  end if;
  if p_ref is null or length(btrim(p_ref)) = 0 then
    raise exception 'p_ref is required' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 7));

  select total_episodes into v_total from public.drama_series where id = p_series_id;
  if not found then
    return jsonb_build_object('ok', false, 'status', 'series_not_found');
  end if;

  if exists (
    select 1 from public.drama_series_passes
     where user_id = p_user_id and ref = p_ref
  ) then
    return jsonb_build_object('ok', true, 'status', 'duplicate');
  end if;

  insert into public.drama_series_passes (user_id, series_id, reason, ref)
  values (p_user_id, p_series_id, p_reason, p_ref);

  insert into public.drama_unlocks (user_id, series_id, episode_number, unlocked_via)
  select p_user_id, p_series_id, e.episode_number, 'series_pass'
    from public.drama_episodes e
   where e.series_id = p_series_id
  on conflict (user_id, series_id, episode_number) do nothing;

  select count(*) into v_unlocked
    from public.drama_unlocks
   where user_id = p_user_id and series_id = p_series_id;

  return jsonb_build_object('ok', true, 'status', 'granted', 'unlocked', v_unlocked, 'total', v_total);
end;
$$;

revoke all on function public.drama_grant_series_pass(uuid, text, text, text) from public;
revoke all on function public.drama_grant_series_pass(uuid, text, text, text) from anon;
revoke all on function public.drama_grant_series_pass(uuid, text, text, text) from authenticated;
grant execute on function public.drama_grant_series_pass(uuid, text, text, text) to service_role;

-- ---------------------------------------------------------------------------
-- drama_unlock_episode — spend coins (bonus first, then paid) or VIP to unlock
-- ---------------------------------------------------------------------------
create or replace function public.drama_unlock_episode(
  p_user_id uuid,
  p_series_id text,
  p_episode_number integer
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_series record;
  v_wallet record;
  v_cost integer;
  v_bonus_use integer;
  v_paid_use integer;
  v_vip boolean;
begin
  if p_user_id is null then
    raise exception 'p_user_id is required' using errcode = '22004';
  end if;

  select id, free_episodes, unlock_cost into v_series
    from public.drama_series
   where id = p_series_id;
  if not found then
    return jsonb_build_object('ok', false, 'code', 'series_not_found');
  end if;

  if not exists (
    select 1 from public.drama_episodes
     where series_id = p_series_id and episode_number = p_episode_number
  ) then
    return jsonb_build_object('ok', false, 'code', 'episode_not_found');
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 7));

  insert into public.drama_wallets (user_id)
  values (p_user_id)
  on conflict (user_id) do nothing;

  select paid_coins, bonus_coins, vip_expires_at
    into v_wallet
    from public.drama_wallets
   where user_id = p_user_id
     for update;

  if p_episode_number <= v_series.free_episodes then
    insert into public.drama_unlocks (user_id, series_id, episode_number, unlocked_via)
    values (p_user_id, p_series_id, p_episode_number, 'free')
    on conflict (user_id, series_id, episode_number) do nothing;
    return jsonb_build_object(
      'ok', true, 'status', 'free',
      'wallet', jsonb_build_object('paid', v_wallet.paid_coins, 'bonus', v_wallet.bonus_coins, 'vipExpiresAt', v_wallet.vip_expires_at)
    );
  end if;

  if exists (
    select 1 from public.drama_unlocks
     where user_id = p_user_id and series_id = p_series_id and episode_number = p_episode_number
  ) then
    return jsonb_build_object(
      'ok', true, 'status', 'already',
      'wallet', jsonb_build_object('paid', v_wallet.paid_coins, 'bonus', v_wallet.bonus_coins, 'vipExpiresAt', v_wallet.vip_expires_at)
    );
  end if;

  v_vip := v_wallet.vip_expires_at is not null and v_wallet.vip_expires_at > now();
  if v_vip then
    insert into public.drama_unlocks (user_id, series_id, episode_number, unlocked_via)
    values (p_user_id, p_series_id, p_episode_number, 'vip')
    on conflict (user_id, series_id, episode_number) do nothing;
    return jsonb_build_object(
      'ok', true, 'status', 'vip',
      'wallet', jsonb_build_object('paid', v_wallet.paid_coins, 'bonus', v_wallet.bonus_coins, 'vipExpiresAt', v_wallet.vip_expires_at)
    );
  end if;

  v_cost := greatest(coalesce(v_series.unlock_cost, 30), 1);
  if (v_wallet.paid_coins + v_wallet.bonus_coins) < v_cost then
    return jsonb_build_object(
      'ok', false, 'code', 'insufficient_coins', 'cost', v_cost,
      'wallet', jsonb_build_object('paid', v_wallet.paid_coins, 'bonus', v_wallet.bonus_coins, 'vipExpiresAt', v_wallet.vip_expires_at)
    );
  end if;

  v_bonus_use := least(v_wallet.bonus_coins, v_cost);
  v_paid_use := v_cost - v_bonus_use;

  if v_bonus_use > 0 then
    insert into public.drama_coin_ledger (user_id, bucket, amount, reason, ref)
    values (
      p_user_id, 'bonus', -v_bonus_use,
      'unlock:' || p_series_id || ':' || p_episode_number,
      'unlock:' || p_series_id || ':' || p_episode_number || ':bonus'
    );
  end if;
  if v_paid_use > 0 then
    insert into public.drama_coin_ledger (user_id, bucket, amount, reason, ref)
    values (
      p_user_id, 'paid', -v_paid_use,
      'unlock:' || p_series_id || ':' || p_episode_number,
      'unlock:' || p_series_id || ':' || p_episode_number || ':paid'
    );
  end if;

  update public.drama_wallets
     set bonus_coins = bonus_coins - v_bonus_use,
         paid_coins = paid_coins - v_paid_use,
         updated_at = now()
   where user_id = p_user_id;

  insert into public.drama_unlocks (user_id, series_id, episode_number, unlocked_via)
  values (p_user_id, p_series_id, p_episode_number, 'coin');

  return jsonb_build_object(
    'ok', true, 'status', 'unlocked', 'cost', v_cost,
    'wallet', jsonb_build_object(
      'paid', v_wallet.paid_coins - v_paid_use,
      'bonus', v_wallet.bonus_coins - v_bonus_use,
      'vipExpiresAt', v_wallet.vip_expires_at
    )
  );
end;
$$;

revoke all on function public.drama_unlock_episode(uuid, text, integer) from public;
revoke all on function public.drama_unlock_episode(uuid, text, integer) from anon;
revoke all on function public.drama_unlock_episode(uuid, text, integer) from authenticated;
grant execute on function public.drama_unlock_episode(uuid, text, integer) to service_role;

-- ---------------------------------------------------------------------------
-- drama_claim_attendance — daily +5 bonus coins (once per KST day)
-- ---------------------------------------------------------------------------
create or replace function public.drama_claim_attendance(p_user_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_day text := to_char(now() at time zone 'Asia/Seoul', 'YYYY-MM-DD');
  v_ref text;
  v_wallet record;
begin
  if p_user_id is null then
    raise exception 'p_user_id is required' using errcode = '22004';
  end if;

  v_ref := 'attendance:' || v_day || ':bonus';

  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 7));

  if exists (
    select 1 from public.drama_coin_ledger
     where user_id = p_user_id and ref = v_ref
  ) then
    select paid_coins, bonus_coins, vip_expires_at into v_wallet
      from public.drama_wallets where user_id = p_user_id;
    return jsonb_build_object(
      'ok', false, 'code', 'already_claimed',
      'wallet', jsonb_build_object(
        'paid', coalesce(v_wallet.paid_coins, 0),
        'bonus', coalesce(v_wallet.bonus_coins, 0),
        'vipExpiresAt', v_wallet.vip_expires_at
      )
    );
  end if;

  insert into public.drama_wallets (user_id)
  values (p_user_id)
  on conflict (user_id) do nothing;

  insert into public.drama_coin_ledger (user_id, bucket, amount, reason, ref)
  values (p_user_id, 'bonus', 5, 'attendance', v_ref);

  update public.drama_wallets
     set bonus_coins = bonus_coins + 5,
         updated_at = now()
   where user_id = p_user_id
  returning paid_coins, bonus_coins, vip_expires_at into v_wallet;

  return jsonb_build_object(
    'ok', true, 'status', 'granted', 'amount', 5,
    'wallet', jsonb_build_object('paid', v_wallet.paid_coins, 'bonus', v_wallet.bonus_coins, 'vipExpiresAt', v_wallet.vip_expires_at)
  );
end;
$$;

revoke all on function public.drama_claim_attendance(uuid) from public;
revoke all on function public.drama_claim_attendance(uuid) from anon;
revoke all on function public.drama_claim_attendance(uuid) from authenticated;
grant execute on function public.drama_claim_attendance(uuid) to service_role;

-- ---------------------------------------------------------------------------
-- drama_set_auto_unlock — the player's "에피소드 자동 잠금 해제" toggle
-- ---------------------------------------------------------------------------
create or replace function public.drama_set_auto_unlock(p_user_id uuid, p_enabled boolean)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if p_user_id is null then
    raise exception 'p_user_id is required' using errcode = '22004';
  end if;

  insert into public.drama_wallets (user_id, auto_unlock)
  values (p_user_id, coalesce(p_enabled, true))
  on conflict (user_id) do update
     set auto_unlock = excluded.auto_unlock,
         updated_at = now();

  return jsonb_build_object('ok', true, 'autoUnlock', coalesce(p_enabled, true));
end;
$$;

revoke all on function public.drama_set_auto_unlock(uuid, boolean) from public;
revoke all on function public.drama_set_auto_unlock(uuid, boolean) from anon;
revoke all on function public.drama_set_auto_unlock(uuid, boolean) from authenticated;
grant execute on function public.drama_set_auto_unlock(uuid, boolean) to service_role;

-- ---------------------------------------------------------------------------
-- Seed: the vertical dramas we actually host (/public/videos)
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
   4, 3, 30, 1, true, '신작'),
  ('shining-record', '그 빛나는 기록', 'THE SHINING CHRONICLE',
   '바람이 악보를 뒤집은 날, 내 인생의 조가 바뀌었다',
   '무대에서 잘릴 위기의 첼리스트와 그녀의 손을 붙잡은 프로듀서 — 440Hz의 약속으로 자기 이름의 무대를 되찾는 5부작.',
   '오송역 승강장, 바람에 날린 악보 한 장. 프로듀서 송창기는 그 악보의 주인을 찾아가고, 그녀의 손끝이 이미 굳어 있다는 것을 알아챈다. 3년 전 가장 막막했던 밤, 이 멜로디 하나로 다시 살아볼 마음을 먹었던 사람이 바로 그였으니까. 첼리스트 지망생 서윤아는 빚과 부상, 그리고 회사가 거는 조건 사이에서 자기 소리를 지키려 한다. 《그 빛나는 기록》은 무대에서 밀려나기 직전의 두 사람이 ''440Hz''라는 약속 하나로 서로의 손을 붙잡고, 회사가 아니라 자기 이름으로 서는 무대까지 가는 세로형 숏드라마 전 5화다.',
   array['로맨스','달콤로맨스','음악','성장','역전'], '/covers/shining-record.jpg', '/covers/shining-record-poster.jpg',
   5, 3, 30, 2, true, '신작'),
  ('first-snow', '첫눈의 온도', 'THE TEMPERATURE OF FIRST SNOW',
   '첫눈이 내리면, 그 겨울의 온도가 다시 떠오른다',
   '첫눈이 오는 저녁, 한 겨울의 온도가 집으로 가는 길에 내려앉는다. 기억은 눈처럼 내려앉는 62초 스페셜.',
   '첫눈이 오는 저녁, 집으로 가는 길. 창가에 내려앉은 눈처럼 기억도 조용히 쌓인다. 따뜻한 한 잔의 온도가 지금, 이 순간의 마음을 녹인다. 《첫눈의 온도》는 설담(SEOLDAM)의 겨울을 담은 62초 세로형 스페셜 숏드라마다.',
   array['로맨스','달콤로맨스'], '/covers/first-snow.jpg', '/covers/first-snow-poster.jpg',
   1, 1, 30, 3, true, '신작'),
  ('one-more-bowl', '한 그릇 더', 'ONE MORE BOWL',
   '엄마가 남긴 마지막 질문 — “밥 먹었어요?”',
   '2019년 12월 20일. 엄마를 떠나보낸 딸에게 남은 건 한 통의 편지와 한 그릇의 온기였다.',
   '2019년 12월 20일, 딸은 엄마의 노트를 발견한다. "밥은 먹었니" 묻고 싶었다는 마지막 문장. 엄마를 떠나보낸 뒤에야 읽게 된 한 통의 편지, 그리고 남겨진 한 그릇의 온기. 《한 그릇 더》는 가족의 밥상을 소재로 한 44초 세로형 티저 숏드라마다.',
   array['가족','도시'], '/covers/one-more-bowl.jpg', null,
   1, 1, 30, 4, true, '신작'),
  ('halmeoni', '할머니의 이름', 'MY GRANDMOTHER''S NAME',
   '호적에 없던 이름 — 100년 만에 찾은 한 사람의 기록',
   '“엄마, 할머니 이름이 뭐였지?” 호적에도 기억에도 없던 이름 淑夫人李氏를 3D·VFX로 되살린 38초.',
   '엄마가 조용히 묻는다. "할머니 이름이 뭐였지?" 호적에는 ''故人''이라 적혀 있고, 가족의 기억에도 이름은 남아 있지 않다. 고문서 사이에서 되살아난 한 이름 — 淑夫人李氏. 《할머니의 이름》은 기록 속에서 지워진 사람의 이름을 3D·VFX로 되살린 세로형 숏드라마다.',
   array['가족','미스터리','시대물'], '/covers/halmeoni.jpg', null,
   1, 1, 30, 5, false, null),
  ('blank', '빈칸', 'THE BLANK',
   '1950년, 불에 탄 기록 한 장. 재 사이에서 빈칸을 읽는다.',
   '붓이 재를 쓸어내리고, 돋보기 너머 기록을 읽는 눈 — 무대사 단편 《빈칸》.',
   '1950년, 불에 탄 기록 한 장. 붓이 재를 쓸어내리고, 물 한 방울이 종이 위에 떨어진다. 돋보기 너머, 기록을 읽는 눈. 사라진 글자를 대신해 남은 것은 빈칸 — 《빈칸 THE BLANK》은 대사 없이 기록의 상처와 복원을 그린 45초 세로형 단편이다.',
   array['미스터리','판타지','시대물'], '/covers/blank.jpg', null,
   1, 1, 30, 6, false, null)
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
   '[{"lang":"ko","label":"한국어","src":"/subs/fired-today/ep04.vtt"}]'::jsonb),
  ('shining-record', 1, '바람에 날린 한 장', 94.4, '/videos/ep01.mp4',
   '[{"lang":"en","label":"English","src":"/subs/shining-record/ep01.vtt"}]'::jsonb),
  ('shining-record', 2, '얼음찜질', 94.2, '/videos/ep02.mp4',
   '[{"lang":"en","label":"English","src":"/subs/shining-record/ep02.vtt"}]'::jsonb),
  ('shining-record', 3, '네 개의 손', 92.5, '/videos/ep03.mp4',
   '[{"lang":"en","label":"English","src":"/subs/shining-record/ep03.vtt"}]'::jsonb),
  ('shining-record', 4, '2분', 92.8, '/videos/ep04.mp4',
   '[{"lang":"en","label":"English","src":"/subs/shining-record/ep04.vtt"}]'::jsonb),
  ('shining-record', 5, '만년필로 긋는 선', 96.9, '/videos/ep05.mp4',
   '[{"lang":"en","label":"English","src":"/subs/shining-record/ep05.vtt"}]'::jsonb),
  ('first-snow', 1, '첫눈이 오는 저녁', 62.0, '/videos/first-snow.mp4',
   '[{"lang":"ko","label":"한국어","src":"/subs/first-snow/ko.vtt"},{"lang":"en","label":"English","src":"/subs/first-snow/en.vtt"}]'::jsonb),
  ('one-more-bowl', 1, '한 그릇 더', 44.8, '/videos/one-more-bowl.mp4', '[]'::jsonb),
  ('halmeoni', 1, '淑夫人李氏', 38.6, '/videos/halmeoni.mp4',
   '[{"lang":"ko","label":"한국어","src":"/subs/halmeoni/ko.vtt"}]'::jsonb),
  ('blank', 1, '빈칸', 45.0, '/videos/blank.mp4',
   '[{"lang":"ko","label":"한국어","src":"/subs/blank/ko.vtt"}]'::jsonb)
on conflict (series_id, episode_number) do update
  set title = excluded.title,
      duration_seconds = excluded.duration_seconds,
      video_url = excluded.video_url,
      subtitle_urls = excluded.subtitle_urls;
