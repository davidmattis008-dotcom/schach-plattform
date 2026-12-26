create or replace function public.reject_inappropriate_profile_username()
returns trigger
language plpgsql
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_normalized text;
  v_term text;
  v_normalized_term text;
  v_blocked_terms text[] := array[
    'asshole',
    'arsch',
    'bastard',
    'binladen',
    'bitch',
    'blyat',
    'breivik',
    'bullshit',
    'cabron',
    'caralho',
    'cocksucker',
    'connard',
    'cunt',
    'dahmer',
    'dickhead',
    'dummkopf',
    'encule',
    'faggot',
    'fick',
    'fuck',
    'goebbels',
    'himmler',
    'hitler',
    'hurensohn',
    'idiot',
    'ibne',
    'joder',
    'kkk',
    'mierda',
    'moron',
    'mudak',
    'motherfucker',
    'mussolini',
    'nazi',
    'nigger',
    'osamabinladen',
    'pendejo',
    'pidor',
    'polpot',
    'porra',
    'pierdol',
    'orospu',
    'putain',
    'puta',
    'puttana',
    'retard',
    'saddamhussein',
    'salope',
    'scheisse',
    'schlampe',
    'schwuchtel',
    'shit',
    'slut',
    'stalin',
    'stupid',
    'stronzo',
    'suka',
    'siktir',
    'sharmuta',
    'tedbundy',
    'viado',
    'whore',
    'wichser',
    'mutterficker',
    'charlesmanson',
    'kurwa',
    'chuj',
    'kuso',
    'kosomak'
  ];
begin
  if tg_op = 'UPDATE' then
    if new.username is not distinct from old.username then
      return new;
    end if;
  end if;

  if new.username is null then
    return new;
  end if;

  if new.username !~ '^[a-zA-Z0-9_]{3,20}$' then
    raise exception 'Der Benutzername muss 3 bis 20 Zeichen haben und darf nur Buchstaben, Zahlen und Unterstriche enthalten'
      using errcode = '23514';
  end if;

  v_normalized := lower(translate(
    regexp_replace(new.username, '[^a-zA-Z0-9]', '', 'g'),
    '013457',
    'oieast'
  ));
  v_normalized := regexp_replace(v_normalized, '([a-z])\1+', '\1', 'g');

  foreach v_term in array v_blocked_terms loop
    v_normalized_term := regexp_replace(v_term, '([a-z])\1+', '\1', 'g');
    if position(v_normalized_term in v_normalized) > 0 then
      raise exception 'Dieser Benutzername ist nicht erlaubt. Bitte wähle einen anderen.'
        using errcode = '23514';
    end if;
  end loop;

  return new;
end;
$$;

revoke all on function public.reject_inappropriate_profile_username() from public, anon, authenticated;

drop trigger if exists profiles_reject_inappropriate_username on public.profiles;
create trigger profiles_reject_inappropriate_username
before insert or update on public.profiles
for each row
execute function public.reject_inappropriate_profile_username();
