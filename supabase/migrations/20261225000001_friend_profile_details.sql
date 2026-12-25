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
  fide_elo integer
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
    p.fide_elo
  from public.friend_requests f
  join public.profiles p on p.id = case when f.requester_id = auth.uid() then f.recipient_id else f.requester_id end
  where auth.uid() is not null
    and f.status = 'accepted'
    and (f.requester_id = auth.uid() or f.recipient_id = auth.uid())
    and not exists (
      select 1 from public.user_blocks b
      where (b.blocker_id = auth.uid() and b.blocked_id = p.id)
         or (b.blocker_id = p.id and b.blocked_id = auth.uid())
    )
  order by p.username;
$$;

revoke all on function public.get_my_friends() from public, anon;
grant execute on function public.get_my_friends() to authenticated;

notify pgrst, 'reload schema';
