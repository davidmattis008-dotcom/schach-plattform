alter table public.profiles
  add column if not exists online_elo integer;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'profiles_online_elo_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_online_elo_check
      check (online_elo is null or online_elo between 0 and 4000);
  end if;
end;
$$;

drop function if exists public.get_my_social_profile();
create function public.get_my_social_profile()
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
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then raise exception 'Anmeldung erforderlich'; end if;

  return query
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
  where p.id = auth.uid();
end;
$$;

drop function if exists public.get_public_profile(text);
create function public.get_public_profile(p_username text)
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
set search_path = public, pg_temp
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
  limit 1;
$$;

drop function if exists public.update_my_social_profile(text, text, text, text, text, text, integer, integer);
create function public.update_my_social_profile(
  p_username text,
  p_bio text,
  p_avatar_url text,
  p_first_name text,
  p_last_name text,
  p_country_code text,
  p_dwz integer,
  p_fide_elo integer,
  p_online_elo integer
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_username text := trim(coalesce(p_username, ''));
  v_first_name text := trim(coalesce(p_first_name, ''));
  v_last_name text := trim(coalesce(p_last_name, ''));
  v_country_code text := nullif(upper(trim(coalesce(p_country_code, ''))), '');
begin
  if auth.uid() is null then raise exception 'Anmeldung erforderlich'; end if;
  if v_username !~ '^[a-zA-Z0-9_]{3,20}$' then
    raise exception 'Der Benutzername muss 3 bis 20 Zeichen haben und darf nur Buchstaben, Zahlen und Unterstriche enthalten';
  end if;
  if char_length(coalesce(p_bio, '')) > 500 then raise exception 'Die Biografie darf höchstens 500 Zeichen haben'; end if;
  if p_avatar_url is not null and (char_length(p_avatar_url) > 1000 or p_avatar_url !~ '^https://') then
    raise exception 'Ungültige Bildadresse';
  end if;
  if char_length(v_first_name) > 50 or char_length(v_last_name) > 50 then
    raise exception 'Vor- und Nachname dürfen höchstens 50 Zeichen haben';
  end if;
  if v_country_code is not null and v_country_code !~ '^[A-Z]{2}$' then
    raise exception 'Bitte wähle ein gültiges Land aus';
  end if;
  if p_dwz is not null and p_dwz not between 0 and 4000 then
    raise exception 'Die DWZ muss zwischen 0 und 4000 liegen';
  end if;
  if p_fide_elo is not null and p_fide_elo not between 0 and 4000 then
    raise exception 'Die FIDE-Elo muss zwischen 0 und 4000 liegen';
  end if;
  if p_online_elo is not null and p_online_elo not between 0 and 4000 then
    raise exception 'Die Online-Elo muss zwischen 0 und 4000 liegen';
  end if;
  if exists (
    select 1
    from public.profiles p
    where lower(p.username) = lower(v_username)
      and p.id <> auth.uid()
  ) then
    raise exception 'Dieser Benutzername ist bereits vergeben';
  end if;

  update public.profiles
  set username = v_username,
      bio = coalesce(p_bio, ''),
      avatar_url = p_avatar_url,
      first_name = v_first_name,
      last_name = v_last_name,
      country_code = v_country_code,
      dwz = p_dwz,
      fide_elo = p_fide_elo,
      online_elo = p_online_elo
  where id = auth.uid();
  if not found then raise exception 'Profil nicht gefunden'; end if;
exception
  when unique_violation then
    raise exception 'Dieser Benutzername ist bereits vergeben';
end;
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

revoke all on function public.get_my_social_profile() from public, anon;
revoke all on function public.get_public_profile(text) from public, anon;
revoke all on function public.update_my_social_profile(text, text, text, text, text, text, integer, integer, integer) from public, anon;
revoke all on function public.get_my_friends() from public, anon;
grant execute on function public.get_my_social_profile() to authenticated;
grant execute on function public.get_public_profile(text) to authenticated;
grant execute on function public.update_my_social_profile(text, text, text, text, text, text, integer, integer, integer) to authenticated;
grant execute on function public.get_my_friends() to authenticated;

notify pgrst, 'reload schema';
