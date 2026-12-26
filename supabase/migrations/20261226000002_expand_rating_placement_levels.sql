alter table public.player_rating_placements
  drop constraint if exists player_rating_placements_skill_level_check;

alter table public.player_rating_placements
  add constraint player_rating_placements_skill_level_check
  check (skill_level in (
    'novice',
    'beginner',
    'casual',
    'intermediate',
    'advanced',
    'expert',
    'master',
    'elite'
  ));

create or replace function public.set_online_rating_placement(p_skill_level text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_initial_rating integer;
  v_saved public.player_rating_placements%rowtype;
begin
  if v_user_id is null then raise exception 'Anmeldung erforderlich'; end if;

  v_initial_rating := case p_skill_level
    when 'novice' then 300
    when 'beginner' then 800
    when 'casual' then 1000
    when 'intermediate' then 1300
    when 'advanced' then 1600
    when 'expert' then 1900
    when 'master' then 2100
    when 'elite' then 2500
    else null
  end;
  if v_initial_rating is null then raise exception 'Ungültige Selbsteinstufung'; end if;

  insert into public.player_rating_placements(user_id, skill_level, initial_rating)
  values (v_user_id, p_skill_level, v_initial_rating)
  on conflict (user_id) do nothing;

  select * into v_saved
  from public.player_rating_placements
  where user_id = v_user_id;

  insert into public.player_ratings(user_id, game_mode, rating)
  select v_user_id, mode, v_saved.initial_rating
  from (values ('bullet'), ('blitz'), ('rapid'), ('classical')) as modes(mode)
  on conflict (user_id, game_mode) do nothing;

  return jsonb_build_object(
    'skillLevel', v_saved.skill_level,
    'initialRating', v_saved.initial_rating
  );
end;
$$;

revoke all on function public.set_online_rating_placement(text) from public;
grant execute on function public.set_online_rating_placement(text) to authenticated;
