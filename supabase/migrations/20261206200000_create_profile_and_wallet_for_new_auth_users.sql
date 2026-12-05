-- Ensure every Supabase Auth account has an application profile.
-- The existing profiles AFTER INSERT trigger seeds the 50-coin welcome wallet.
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_display_name text;
  v_base_username text;
  v_username text;
begin
  v_display_name := nullif(btrim(coalesce(new.raw_user_meta_data ->> 'display_name', new.raw_user_meta_data ->> 'full_name', '')), '');
  v_base_username := lower(regexp_replace(
    coalesce(
      nullif(new.raw_user_meta_data ->> 'username', ''),
      nullif(v_display_name, ''),
      split_part(coalesce(new.email, 'aram_user'), '@', 1)
    ),
    '[^a-zA-Z0-9_]+', '_', 'g'
  ));
  v_base_username := trim(both '_' from v_base_username);
  if v_base_username = '' then
    v_base_username := 'aram';
  end if;
  v_username := left(v_base_username, 20) || '_' || left(replace(new.id::text, '-', ''), 8);

  insert into public.profiles (id, username, display_name)
  values (new.id, v_username, coalesce(v_display_name, v_base_username))
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_create_profile on auth.users;
create trigger on_auth_user_created_create_profile
after insert on auth.users
for each row execute function private.handle_new_user();

-- Backfill any Auth users created before this trigger was installed.
insert into public.profiles (id, username, display_name)
select
  u.id,
  left(
    trim(both '_' from lower(regexp_replace(
      coalesce(
        nullif(u.raw_user_meta_data ->> 'username', ''),
        nullif(u.raw_user_meta_data ->> 'display_name', ''),
        split_part(coalesce(u.email, 'aram_user'), '@', 1)
      ),
      '[^a-zA-Z0-9_]+', '_', 'g'
    ))),
    20
  ) || '_' || left(replace(u.id::text, '-', ''), 8),
  coalesce(
    nullif(btrim(u.raw_user_meta_data ->> 'display_name'), ''),
    nullif(btrim(u.raw_user_meta_data ->> 'full_name'), ''),
    split_part(coalesce(u.email, 'aram_user'), '@', 1)
  )
from auth.users u
left join public.profiles p on p.id = u.id
where p.id is null
on conflict (id) do nothing;
