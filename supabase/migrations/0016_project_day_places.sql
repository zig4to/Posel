-- Posel: kraj dela po dnevih projekta.
--   day_places: { "YYYY-MM-DD": "kraj" }
-- Obstoječi kraji iz postavk malice ("Malica D. M. – Kraj") se prenesejo,
-- kadar ima postavka datum ali se dan in mesec ujemata z dnevom dela.
-- Zaženi ta skript v Supabase Dashboard -> SQL Editor.

alter table public.projects
  add column day_places jsonb not null default '{}'::jsonb;

update public.projects p
set day_places = coalesce(m.places, '{}'::jsonb)
from (
  select p2.id, jsonb_object_agg(x.day, x.place) as places
  from public.projects p2
  cross join lateral (
    select distinct on (day) day, place
    from (
      select
        coalesce(
          item->>'date',
          (
            select wd::text
            from unnest(p2.work_dates) wd
            where extract(day from wd) = (regexp_match(item->>'note', '^Malica (\d{1,2})\. (\d{1,2})\. – '))[1]::int
              and extract(month from wd) = (regexp_match(item->>'note', '^Malica (\d{1,2})\. (\d{1,2})\. – '))[2]::int
            limit 1
          )
        ) as day,
        (regexp_match(item->>'note', '^Malica \d{1,2}\. \d{1,2}\. – (.+)$'))[1] as place
      from jsonb_array_elements(p2.cost_items) item
    ) s
    where day is not null and place is not null and place <> ''
  ) x
  group by p2.id
) m
where m.id = p.id;
