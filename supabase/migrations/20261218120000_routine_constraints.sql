-- Routines: a name (1–80 chars), at least one exercise, and no two routines of a user with the same name
-- (ignoring case and surrounding spaces). The app checks the same before saving; this is the safety net.
alter table public.routines
  add constraint routines_name_required check (char_length(btrim(data->>'name')) between 1 and 80),
  add constraint routines_not_empty check (
    case when jsonb_typeof(data->'exercises') = 'array' then jsonb_array_length(data->'exercises') > 0 else false end
  );

create unique index routines_unique_name on public.routines (user_id, lower(btrim(data->>'name')));
