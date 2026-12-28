-- 청람 워리어즈 v235.1: 최고 캐릭터 트로피 기준 글로벌 랭킹
-- 기존 프로필/캐릭터 기록은 삭제하거나 초기화하지 않습니다.
-- 현재 사용 중인 v235 Supabase 프로젝트의 SQL Editor에서 한 번 실행하세요.

begin;

alter table public.cw_profiles
  add column if not exists top_character_trophies integer not null default 0,
  add column if not exists top_character_index smallint not null default -1;

do $$
begin
  if not exists (
    select 1 from pg_constraint
     where conname = 'cw_profiles_top_character_trophies_nonnegative'
       and conrelid = 'public.cw_profiles'::regclass
  ) then
    alter table public.cw_profiles
      add constraint cw_profiles_top_character_trophies_nonnegative
      check (top_character_trophies >= 0);
  end if;
  if not exists (
    select 1 from pg_constraint
     where conname = 'cw_profiles_top_character_index_valid'
       and conrelid = 'public.cw_profiles'::regclass
  ) then
    alter table public.cw_profiles
      add constraint cw_profiles_top_character_index_valid
      check (top_character_index between -1 and 13);
  end if;
end $$;

-- 캐릭터별 JSON 전체를 공개하지 않고, 최고 현재 트로피와 캐릭터 인덱스만 계산합니다.
create or replace function public.cw_set_top_character_summary()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_entry jsonb;
  v_index integer := 0;
  v_top_index integer := -1;
  v_top_trophies integer := 0;
  v_trophies integer;
begin
  if jsonb_typeof(new.character_trophies) = 'array' then
    for v_entry in
      select value
        from jsonb_array_elements(new.character_trophies) with ordinality as e(value, ordinality)
       order by ordinality
    loop
      v_trophies := greatest(0, coalesce(nullif(v_entry ->> 'trophies', '')::integer, 0));
      if v_top_index = -1 or v_trophies > v_top_trophies then
        v_top_trophies := v_trophies;
        v_top_index := v_index;
      end if;
      v_index := v_index + 1;
    end loop;
  end if;

  new.top_character_trophies := v_top_trophies;
  new.top_character_index := case when v_top_index between 0 and 13 then v_top_index else -1 end;
  return new;
end;
$$;
revoke all on function public.cw_set_top_character_summary() from public, anon, authenticated;

drop trigger if exists cw_profiles_top_character_summary on public.cw_profiles;
create trigger cw_profiles_top_character_summary
  before insert or update of character_trophies
  on public.cw_profiles
  for each row execute function public.cw_set_top_character_summary();

-- 기존 계정들도 현재 저장된 14명 캐릭터 기록에서 최고 캐릭터를 즉시 재계산합니다.
update public.cw_profiles
   set character_trophies = character_trophies
 where top_character_index = -1;

create index if not exists cw_profiles_top_character_leaderboard_idx
  on public.cw_profiles (top_character_trophies desc, created_at asc, player_tag asc);

-- SECURITY INVOKER를 유지하고, 공개 가능한 요약 컬럼만 추가합니다.
grant select (top_character_trophies, top_character_index)
  on table public.cw_profiles to anon, authenticated;

create or replace view public.cw_public_profiles
with (security_invoker = true)
as
select player_tag, nickname, current_trophies, best_trophies,
       ranked_wins, ranked_matches, created_at,
       top_character_trophies, top_character_index
  from public.cw_profiles
 where email_verified = true;

revoke all on table public.cw_public_profiles from public, anon, authenticated;
grant select on table public.cw_public_profiles to anon, authenticated;

-- 로그인한 본인에게는 내 랭킹 패널에 필요한 동일 요약값을 반환합니다.
create or replace function public.cw_get_my_profile()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_profile public.cw_profiles%rowtype;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  select * into v_profile from public.cw_profiles
   where user_id = auth.uid() and email_verified = true;
  if not found then raise exception 'Verified player profile not found'; end if;
  return jsonb_build_object(
    'user_id', v_profile.user_id,
    'player_tag', v_profile.player_tag,
    'nickname', v_profile.nickname,
    'current_trophies', v_profile.current_trophies,
    'best_trophies', v_profile.best_trophies,
    'ranked_wins', v_profile.ranked_wins,
    'ranked_matches', v_profile.ranked_matches,
    'top_character_trophies', v_profile.top_character_trophies,
    'top_character_index', v_profile.top_character_index,
    'created_at', v_profile.created_at,
    'updated_at', v_profile.updated_at
  );
end;
$$;
revoke all on function public.cw_get_my_profile() from public, anon;
grant execute on function public.cw_get_my_profile() to authenticated;

notify pgrst, 'reload schema';
commit;
