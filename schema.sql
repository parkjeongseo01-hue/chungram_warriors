-- ChungRam Warriors v227 online account + public leaderboard
-- Run this entire file once in Supabase SQL Editor.
-- This table contains public player identity/statistics only; never email/password.

create table if not exists public.cw_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  player_tag text not null unique,
  nickname text not null check (char_length(btrim(nickname)) between 2 and 12),
  current_trophies integer not null default 0 check (current_trophies >= 0),
  best_trophies integer not null default 0 check (best_trophies >= current_trophies),
  ranked_wins integer not null default 0 check (ranked_wins >= 0),
  ranked_matches integer not null default 0 check (ranked_matches >= ranked_wins),
  character_trophies jsonb not null default '[]'::jsonb check (jsonb_typeof(character_trophies) = 'array'),
  email_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists cw_profiles_nickname_ci_uidx
  on public.cw_profiles (lower(nickname));
drop index if exists public.cw_profiles_leaderboard_idx;
create index cw_profiles_leaderboard_idx
  on public.cw_profiles (best_trophies desc, current_trophies desc, created_at asc, player_tag asc);

alter table public.cw_profiles enable row level security;
revoke all on table public.cw_profiles from public, anon, authenticated;
grant select (player_tag, nickname, current_trophies, best_trophies, ranked_wins, ranked_matches, created_at)
  on table public.cw_profiles to anon;
grant select (user_id, player_tag, nickname, current_trophies, best_trophies, ranked_wins, ranked_matches, created_at, updated_at)
  on table public.cw_profiles to authenticated;
grant update (nickname) on table public.cw_profiles to authenticated;

drop policy if exists "Anyone can read verified CW leaderboard" on public.cw_profiles;
create policy "Anyone can read verified CW leaderboard"
  on public.cw_profiles for select
  to anon, authenticated
  using (email_verified = true);

drop policy if exists "Verified players can update their own nickname" on public.cw_profiles;
create policy "Verified players can update their own nickname"
  on public.cw_profiles for update
  to authenticated
  using (user_id = (select auth.uid()) and email_verified = true)
  with check (user_id = (select auth.uid()) and email_verified = true);

-- Keep updated_at current even though clients may update only the nickname column.
create or replace function public.cw_touch_profile_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function public.cw_touch_profile_updated_at() from public;

drop trigger if exists cw_profiles_touch_updated_at on public.cw_profiles;
create trigger cw_profiles_touch_updated_at
  before update on public.cw_profiles
  for each row execute function public.cw_touch_profile_updated_at();

-- Create the public profile automatically when an Auth user is created.
create or replace function public.cw_handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_nickname text;
  v_tag text;
begin
  v_nickname := left(btrim(regexp_replace(coalesce(new.raw_user_meta_data ->> 'nickname', ''), '[<>[:cntrl:]]', '', 'g')), 12);
  if char_length(v_nickname) < 2 then
    v_nickname := '전사' || upper(substr(replace(new.id::text, '-', ''), 1, 4));
  end if;
  v_tag := 'CW-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
  insert into public.cw_profiles (user_id, player_tag, nickname, email_verified)
  values (new.id, v_tag, v_nickname, new.email_confirmed_at is not null)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

revoke all on function public.cw_handle_new_auth_user() from public;
drop trigger if exists cw_on_auth_user_created on auth.users;
create trigger cw_on_auth_user_created
  after insert on auth.users
  for each row execute function public.cw_handle_new_auth_user();

-- Publish a player profile to the public leaderboard only after email confirmation.
create or replace function public.cw_handle_auth_email_confirmation()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.email_confirmed_at is distinct from old.email_confirmed_at then
    update public.cw_profiles
       set email_verified = (new.email_confirmed_at is not null),
           updated_at = now()
     where user_id = new.id;
  end if;
  return new;
end;
$$;

revoke all on function public.cw_handle_auth_email_confirmation() from public;
drop trigger if exists cw_on_auth_email_confirmed on auth.users;
create trigger cw_on_auth_email_confirmed
  after update of email_confirmed_at on auth.users
  for each row execute function public.cw_handle_auth_email_confirmation();

-- Character-by-character records are private to the signed-in player.
-- The public leaderboard can read aggregate profile columns but not this JSON column.
create or replace function public.cw_get_my_ranked_progress()
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_rows jsonb;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;
  select character_trophies into v_rows
    from public.cw_profiles
   where user_id = auth.uid() and email_verified = true;
  if not found then
    raise exception 'Verified player profile not found';
  end if;
  return coalesce(v_rows, '[]'::jsonb);
end;
$$;
revoke all on function public.cw_get_my_ranked_progress() from public, anon;
grant execute on function public.cw_get_my_ranked_progress() to authenticated;

-- Server-side validation for the current 14-character competitive roster.
-- Trophy columns cannot be updated directly; authenticated clients must call this RPC.
-- It checks per-match trophy deltas and monotonic counters. It is a useful integrity
-- barrier, but not proof of a fair match: this HTML game still resolves battles locally.
drop function if exists public.cw_sync_ranked_progress(jsonb);
create or replace function public.cw_sync_ranked_progress(p_characters jsonb, p_best_trophies integer default null)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_profile public.cw_profiles;
  v_new jsonb;
  v_old jsonb;
  v_i integer;
  v_trophies integer;
  v_best integer;
  v_wins integer;
  v_losses integer;
  v_matches integer;
  v_old_trophies integer;
  v_old_best integer;
  v_old_wins integer;
  v_old_losses integer;
  v_old_matches integer;
  v_added_matches integer;
  v_total_trophies integer := 0;
  v_total_wins integer := 0;
  v_total_matches integer := 0;
  v_added_matches_total integer := 0;
  v_requested_best integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;
  if p_characters is null
     or jsonb_typeof(p_characters) is distinct from 'array' then
    raise exception 'Invalid character roster';
  end if;
  if jsonb_array_length(p_characters) <> 14 then
    raise exception 'Invalid character roster';
  end if;

  select * into v_profile
    from public.cw_profiles
   where user_id = v_user_id
   for update;
  if not found then
    raise exception 'Player profile not found';
  end if;
  if not v_profile.email_verified then
    raise exception 'Email verification required';
  end if;

  for v_i in 0..13 loop
    v_new := p_characters -> v_i;
    v_old := coalesce(v_profile.character_trophies -> v_i, '{}'::jsonb);
    if jsonb_typeof(v_new) is distinct from 'object' then
      raise exception 'Invalid character record';
    end if;

    v_trophies := coalesce((v_new ->> 'trophies')::integer, 0);
    v_best := coalesce((v_new ->> 'best_trophies')::integer, v_trophies);
    v_wins := coalesce((v_new ->> 'wins')::integer, 0);
    v_losses := coalesce((v_new ->> 'losses')::integer, 0);
    v_matches := coalesce((v_new ->> 'matches')::integer, 0);
    v_old_trophies := coalesce((v_old ->> 'trophies')::integer, 0);
    v_old_best := coalesce((v_old ->> 'best_trophies')::integer, 0);
    v_old_wins := coalesce((v_old ->> 'wins')::integer, 0);
    v_old_losses := coalesce((v_old ->> 'losses')::integer, 0);
    v_old_matches := coalesce((v_old ->> 'matches')::integer, 0);
    v_added_matches := v_matches - v_old_matches;

    if v_trophies < 0 or v_trophies > 99999
       or v_best < v_trophies or v_best > 99999
       or v_wins < 0 or v_losses < 0 or v_matches < 0 or v_matches > 1000000
       or v_wins + v_losses <> v_matches then
      raise exception 'Invalid competitive statistics';
    end if;
    if v_added_matches < 0 or v_wins < v_old_wins or v_losses < v_old_losses
       or v_best < v_old_best then
      raise exception 'Stale competitive statistics';
    end if;
    if v_trophies - v_old_trophies > v_added_matches * 8
       or v_trophies - v_old_trophies < -(v_added_matches * 5) then
      raise exception 'Trophy change exceeds ranked match limits';
    end if;
    if v_best - v_old_best > v_added_matches * 8 then
      raise exception 'Best trophy change exceeds ranked match limits';
    end if;

    v_added_matches_total := v_added_matches_total + v_added_matches;
    v_total_trophies := v_total_trophies + v_trophies;
    v_total_wins := v_total_wins + v_wins;
    v_total_matches := v_total_matches + v_matches;
  end loop;

  v_requested_best := coalesce(p_best_trophies, v_total_trophies);
  if v_requested_best < v_total_trophies
     or v_requested_best > greatest(v_profile.best_trophies, v_total_trophies, v_profile.best_trophies + v_added_matches_total * 8) then
    raise exception 'Account best trophy change exceeds ranked match limits';
  end if;

  update public.cw_profiles
     set character_trophies = p_characters,
         current_trophies = v_total_trophies,
         best_trophies = greatest(best_trophies, v_requested_best),
         ranked_wins = v_total_wins,
         ranked_matches = v_total_matches,
         updated_at = now()
   where user_id = v_user_id
   returning * into v_profile;

  return to_jsonb(v_profile);
end;
$$;

revoke all on function public.cw_sync_ranked_progress(jsonb, integer) from public, anon;
grant execute on function public.cw_sync_ranked_progress(jsonb, integer) to authenticated;

-- Security summary:
-- * Public users can read verified profile/ranking fields only.
-- * Authenticated users can update only their own nickname.
-- * Trophy/stat columns are writable only through the bounded RPC above.
-- * Never put a Supabase service_role/secret key in the browser app.
