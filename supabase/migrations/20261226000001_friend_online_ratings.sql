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
  online_bullet_elo integer,
  online_blitz_elo integer,
  online_rapid_elo integer,
  online_classical_elo integer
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
    case when placement.user_id is null then null else coalesce(bullet.rating, 1200) end,
    case when placement.user_id is null then null else coalesce(blitz.rating, 1200) end,
    case when placement.user_id is null then null else coalesce(rapid.rating, 1200) end,
    case when placement.user_id is null then null else coalesce(classical.rating, 1200) end
  from public.friend_requests f
  join public.profiles p
    on p.id = case when f.requester_id = auth.uid() then f.recipient_id else f.requester_id end
  left join public.player_rating_placements placement on placement.user_id = p.id
  left join public.player_ratings bullet on bullet.user_id = p.id and bullet.game_mode = 'bullet'
  left join public.player_ratings blitz on blitz.user_id = p.id and blitz.game_mode = 'blitz'
  left join public.player_ratings rapid on rapid.user_id = p.id and rapid.game_mode = 'rapid'
  left join public.player_ratings classical on classical.user_id = p.id and classical.game_mode = 'classical'
  where auth.uid() is not null
    and f.status = 'accepted'
    and (f.requester_id = auth.uid() or f.recipient_id = auth.uid())
    and not exists (
      select 1
      from public.user_blocks b
      where (b.blocker_id = auth.uid() and b.blocked_id = p.id)
         or (b.blocker_id = p.id and b.blocked_id = auth.uid())
    )
  order by p.username;
$$;

revoke all on function public.get_my_friends() from public, anon;
grant execute on function public.get_my_friends() to authenticated;

notify pgrst, 'reload schema';
