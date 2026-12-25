alter table public.profiles
  add column if not exists first_name text not null default '',
  add column if not exists last_name text not null default '',
  add column if not exists country_code text,
  add column if not exists dwz integer,
  add column if not exists fide_elo integer;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_name_length_check' and conrelid = 'public.profiles'::regclass) then
    alter table public.profiles
      add constraint profiles_name_length_check
      check (char_length(first_name) <= 50 and char_length(last_name) <= 50);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'profiles_country_code_check' and conrelid = 'public.profiles'::regclass) then
    alter table public.profiles
      add constraint profiles_country_code_check
      check (country_code is null or country_code ~ '^[A-Z]{2}$');
  end if;
  if not exists (select 1 from pg_constraint where conname = 'profiles_dwz_check' and conrelid = 'public.profiles'::regclass) then
    alter table public.profiles
      add constraint profiles_dwz_check
      check (dwz is null or dwz between 0 and 4000);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'profiles_fide_elo_check' and conrelid = 'public.profiles'::regclass) then
    alter table public.profiles
      add constraint profiles_fide_elo_check
      check (fide_elo is null or fide_elo between 0 and 4000);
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
  fide_elo integer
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
    p.fide_elo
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
  fide_elo integer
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
    p.fide_elo
  from public.profiles p
  where p.username = left(trim(p_username), 20)
  limit 1;
$$;

drop function if exists public.update_my_social_profile(text, text, text);
create function public.update_my_social_profile(
  p_username text,
  p_bio text,
  p_avatar_url text,
  p_first_name text,
  p_last_name text,
  p_country_code text,
  p_dwz integer,
  p_fide_elo integer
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
      fide_elo = p_fide_elo
  where id = auth.uid();
  if not found then raise exception 'Profil nicht gefunden'; end if;
exception
  when unique_violation then
    raise exception 'Dieser Benutzername ist bereits vergeben';
end;
$$;

revoke all on function public.get_my_social_profile() from public, anon;
revoke all on function public.get_public_profile(text) from public, anon;
revoke all on function public.update_my_social_profile(text, text, text, text, text, text, integer, integer) from public, anon;
grant execute on function public.get_my_social_profile() to authenticated;
grant execute on function public.get_public_profile(text) to authenticated;
grant execute on function public.update_my_social_profile(text, text, text, text, text, text, integer, integer) to authenticated;

notify pgrst, 'reload schema';
