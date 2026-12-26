alter table public.profiles
  add column if not exists archived_at timestamptz;

alter table public.community_suspensions
  alter column created_by drop not null;
alter table public.community_suspensions
  drop constraint if exists community_suspensions_created_by_fkey;
alter table public.community_suspensions
  add constraint community_suspensions_created_by_fkey
  foreign key (created_by) references auth.users(id) on delete set null;

alter table public.admin_notifications
  alter column created_by drop not null;
alter table public.admin_notifications
  drop constraint if exists admin_notifications_created_by_fkey;
alter table public.admin_notifications
  add constraint admin_notifications_created_by_fkey
  foreign key (created_by) references auth.users(id) on delete set null;

create or replace function public.get_my_account_archived()
returns boolean
language plpgsql
stable
security definer
set search_path = pg_catalog, public
as $$
declare
  v_archived boolean;
begin
  if auth.uid() is null then
    raise exception using errcode = '42501', message = 'Anmeldung erforderlich';
  end if;

  select p.archived_at is not null into v_archived
  from public.profiles p
  where p.id = auth.uid();
  if not found then raise exception 'Profil nicht gefunden'; end if;
  return v_archived;
end;
$$;

create or replace function public.set_my_account_archived(p_archived boolean)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_archived boolean;
begin
  if auth.uid() is null then
    raise exception using errcode = '42501', message = 'Anmeldung erforderlich';
  end if;

  update public.profiles
  set archived_at = case
    when p_archived then coalesce(archived_at, now())
    else null
  end
  where id = auth.uid()
  returning archived_at is not null into v_archived;
  if not found then raise exception 'Profil nicht gefunden'; end if;
  return v_archived;
end;
$$;

create or replace function public.get_public_profile(p_username text)
returns table (
  id uuid,
  username text,
  bio text,
  avatar_url text,
  first_name text,
  last_name text,
  country_code text,
  dwz integer,
  fide_elo integer,
  online_elo integer
)
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select
    p.id,
    p.username,
    coalesce(p.bio, ''),
    p.avatar_url,
    coalesce(p.first_name, ''),
    coalesce(p.last_name, ''),
    p.country_code,
    p.dwz,
    p.fide_elo,
    p.online_elo
  from public.profiles p
  where p.username = left(trim(p_username), 20)
    and p.archived_at is null
  limit 1;
$$;

create or replace function public.request_friend(p_username text)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_target uuid;
  v_request_id uuid;
begin
  if auth.uid() is null then
    raise exception using errcode = '42501', message = 'Anmeldung erforderlich';
  end if;

  select p.id into v_target
  from public.profiles p
  where p.username = left(trim(coalesce(p_username, '')), 20)
    and p.archived_at is null;
  if v_target is null or v_target = auth.uid() then raise exception 'Spieler nicht gefunden'; end if;

  if exists (
    select 1 from public.user_blocks b
    where (b.blocker_id = auth.uid() and b.blocked_id = v_target)
       or (b.blocker_id = v_target and b.blocked_id = auth.uid())
  ) then raise exception 'Für diesen Spieler besteht eine Blockierung'; end if;
  if exists (
    select 1 from public.friend_requests f
    where f.status in ('pending', 'accepted')
      and ((f.requester_id = auth.uid() and f.recipient_id = v_target)
        or (f.requester_id = v_target and f.recipient_id = auth.uid()))
  ) then raise exception 'Für diesen Spieler besteht bereits eine Anfrage oder Freundschaft'; end if;

  insert into public.friend_requests(requester_id, recipient_id, status)
  values (auth.uid(), v_target, 'pending')
  on conflict (requester_id, recipient_id)
  do update set status = 'pending', created_at = now(), responded_at = null
  returning id into v_request_id;
  return v_request_id;
end;
$$;

create or replace function public.get_my_friend_requests()
returns table (
  request_id uuid,
  user_id uuid,
  username text,
  avatar_url text,
  status text,
  direction text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select
    f.id,
    p.id,
    p.username,
    p.avatar_url,
    f.status,
    case when f.recipient_id = auth.uid() then 'incoming' else 'outgoing' end,
    f.created_at
  from public.friend_requests f
  join public.profiles p on p.id = case
    when f.recipient_id = auth.uid() then f.requester_id
    else f.recipient_id
  end
  where auth.uid() is not null
    and f.status = 'pending'
    and (f.requester_id = auth.uid() or f.recipient_id = auth.uid())
    and p.archived_at is null
  order by f.created_at desc;
$$;

drop function if exists public.get_my_friends();
create function public.get_my_friends()
returns table (
  id uuid,
  username text,
  bio text,
  avatar_url text,
  last_seen_at timestamptz,
  country_code text,
  dwz integer,
  fide_elo integer,
  online_elo integer
)
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select
    p.id,
    p.username,
    coalesce(p.bio, ''),
    p.avatar_url,
    p.last_seen_at,
    p.country_code,
    p.dwz,
    p.fide_elo,
    p.online_elo
  from public.friend_requests f
  join public.profiles p on p.id = case
    when f.requester_id = auth.uid() then f.recipient_id
    else f.requester_id
  end
  where auth.uid() is not null
    and f.status = 'accepted'
    and (f.requester_id = auth.uid() or f.recipient_id = auth.uid())
    and p.archived_at is null
    and not exists (
      select 1 from public.user_blocks b
      where (b.blocker_id = auth.uid() and b.blocked_id = p.id)
         or (b.blocker_id = p.id and b.blocked_id = auth.uid())
    )
  order by p.username;
$$;

create or replace function public.get_public_player_ratings(p_username text)
returns table (
  username text,
  game_mode text,
  rating integer,
  rated_games integer,
  wins integer,
  draws integer,
  losses integer
)
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  with target_profile as (
    select p.id, p.username
    from public.profiles p
    join public.player_rating_placements x on x.user_id = p.id
    where p.username = p_username
      and p.archived_at is null
    limit 1
  ),
  modes(game_mode) as (values ('bullet'), ('blitz'), ('rapid'), ('classical'))
  select
    target_profile.username,
    modes.game_mode,
    coalesce(r.rating, 1200),
    coalesce(r.rated_games, 0),
    coalesce(r.wins, 0),
    coalesce(r.draws, 0),
    coalesce(r.losses, 0)
  from target_profile
  cross join modes
  left join public.player_ratings r
    on r.user_id = target_profile.id
    and r.game_mode = modes.game_mode;
$$;

create or replace function public.get_global_leaderboard(p_game_mode text)
returns table (
  "position" bigint,
  user_id uuid,
  username text,
  avatar_url text,
  rating integer,
  rated_games integer
)
language plpgsql
stable
security definer
set search_path = pg_catalog, public
as $$
begin
  if p_game_mode is null or p_game_mode not in ('bullet', 'blitz', 'rapid', 'classical') then
    raise exception 'Ungültiger Spielmodus';
  end if;

  return query
  select ranked.position, ranked.user_id, ranked.username, ranked.avatar_url, ranked.rating, ranked.rated_games
  from (
    select
      row_number() over (order by r.rating desc, p.username, p.id) as position,
      p.id as user_id,
      p.username,
      p.avatar_url,
      r.rating,
      r.rated_games
    from public.player_ratings r
    join public.profiles p on p.id = r.user_id
    where r.game_mode = p_game_mode
      and r.rated_games > 0
      and p.archived_at is null
  ) ranked
  where ranked.position <= 100
  order by ranked.position;
end;
$$;

create or replace function public.get_friends_leaderboard(p_game_mode text)
returns table (
  "position" bigint,
  user_id uuid,
  username text,
  avatar_url text,
  rating integer,
  rated_games integer
)
language plpgsql
stable
security definer
set search_path = pg_catalog, public
as $$
begin
  if auth.uid() is null then raise exception 'Anmeldung erforderlich'; end if;
  if p_game_mode is null or p_game_mode not in ('bullet', 'blitz', 'rapid', 'classical') then
    raise exception 'Ungültiger Spielmodus';
  end if;

  return query
  select
    row_number() over (order by r.rating desc, p.username, p.id) as position,
    p.id as user_id,
    p.username,
    p.avatar_url,
    r.rating,
    r.rated_games
  from (
    select auth.uid() as user_id
    union
    select case when f.requester_id = auth.uid() then f.recipient_id else f.requester_id end
    from public.friend_requests f
    where f.status = 'accepted'
      and (f.requester_id = auth.uid() or f.recipient_id = auth.uid())
  ) community
  join public.player_ratings r on r.user_id = community.user_id and r.game_mode = p_game_mode
  join public.profiles p on p.id = community.user_id
  where r.rated_games > 0
    and p.archived_at is null
  order by r.rating desc, p.username, p.id;
end;
$$;

create or replace function public.list_public_profile_games(p_username text)
returns table (record jsonb)
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select jsonb_strip_nulls(jsonb_build_object(
    'id', left(a.record->>'id', 200),
    'playedAt', left(a.record->>'playedAt', 40),
    'timeControl', left(a.record->>'timeControl', 20),
    'whiteName', left(a.record->>'whiteName', 20),
    'blackName', left(a.record->>'blackName', 20),
    'color', left(a.record->>'color', 1),
    'result', a.record->'result',
    'resultText', left(a.record->>'resultText', 30),
    'reason', left(a.record->>'reason', 200),
    'moves', (
      select coalesce(
        jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
          'san', left(move.value->>'san', 16),
          'color', left(move.value->>'color', 1),
          'from', left(move.value->>'from', 2),
          'to', left(move.value->>'to', 2),
          'promotion', left(move.value->>'promotion', 1)
        )) order by move.ordinality),
        '[]'::jsonb
      )
      from jsonb_array_elements(a.record->'moves') with ordinality as move(value, ordinality)
    )
  ))
  from public.online_game_archive a
  join public.profiles p on p.id = a.user_id
  where p.username = left(trim(coalesce(p_username, '')), 20)
    and p.archived_at is null
    and jsonb_typeof(a.record->'moves') = 'array'
    and jsonb_array_length(a.record->'moves') <= 500
  order by a.saved_at desc
  limit 5;
$$;

create or replace function public.get_profile_avatar_path(p_user_id uuid)
returns text
language plpgsql
stable
security definer
set search_path = pg_catalog, public
as $$
declare
  v_avatar_url text;
  v_marker text := '/storage/v1/object/public/profile-avatars/';
  v_marker_position integer;
  v_object_path text;
begin
  if not public.has_site_access() then
    raise exception using errcode = '42501', message = 'Keine Zugriffsberechtigung';
  end if;

  select p.avatar_url into v_avatar_url
  from public.profiles p
  where p.id = p_user_id
    and p.archived_at is null;
  if v_avatar_url is null then return null; end if;

  v_marker_position := strpos(v_avatar_url, v_marker);
  if v_marker_position > 0 then
    v_object_path := split_part(substr(v_avatar_url, v_marker_position + length(v_marker)), '?', 1);
  elsif v_avatar_url ~ '^[0-9a-fA-F-]{36}/' then
    v_object_path := v_avatar_url;
  else
    return null;
  end if;

  if split_part(v_object_path, '/', 1) <> p_user_id::text then return null; end if;
  return v_object_path;
end;
$$;

revoke all on function public.get_my_account_archived() from public, anon;
revoke all on function public.set_my_account_archived(boolean) from public, anon;
revoke all on function public.get_public_profile(text) from public, anon;
revoke all on function public.get_my_friend_requests() from public, anon;
revoke all on function public.get_my_friends() from public, anon;
revoke all on function public.get_public_player_ratings(text) from public;
revoke all on function public.get_global_leaderboard(text) from public;
revoke all on function public.get_friends_leaderboard(text) from public;
revoke all on function public.list_public_profile_games(text) from public, anon;
revoke all on function public.get_profile_avatar_path(uuid) from public, anon;

grant execute on function public.get_my_account_archived() to authenticated;
grant execute on function public.set_my_account_archived(boolean) to authenticated;
grant execute on function public.get_public_profile(text) to authenticated;
grant execute on function public.get_my_friend_requests() to authenticated;
grant execute on function public.get_my_friends() to authenticated;
grant execute on function public.get_public_player_ratings(text) to anon, authenticated;
grant execute on function public.get_global_leaderboard(text) to anon, authenticated;
grant execute on function public.get_friends_leaderboard(text) to authenticated;
grant execute on function public.list_public_profile_games(text) to anon, authenticated;
grant execute on function public.get_profile_avatar_path(uuid) to authenticated;

notify pgrst, 'reload schema';
