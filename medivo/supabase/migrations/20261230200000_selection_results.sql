-- Results of the free practice for the medicine selection (capacity test and education days).
-- Only the server writes (service role), after recalculating the score itself, so a standing among other
-- practisers cannot be made up. Practice rounds are kept for the student's own progress and are never compared. The study-skills questionnaire is never stored: it stays on the device.

create table public.selection_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind ~ '^(proeftoets|halve-proeftoets|(level|onderdeel|dag):[a-z]+)$'),
  correct integer not null check (correct >= 0),
  answered integer not null check (answered >= 0),
  total integer not null check (total > 0),
  seconds integer not null check (seconds >= 0),
  -- Only for practice rounds ('level:<part>'): the step and the round within it.
  level smallint check (level between 1 and 10),
  round smallint check (round between 1 and 999),
  created_at timestamptz not null default now(),
  check (correct <= answered and answered <= total),
  check ((kind like 'level:%') = (level is not null and round is not null))
);
create index selection_results_kind_idx on public.selection_results (kind, user_id, created_at desc);
create index selection_results_user_idx on public.selection_results (user_id, created_at desc);

alter table public.selection_results enable row level security;
revoke all on public.selection_results from anon, authenticated;
grant select on public.selection_results to authenticated;
create policy "own selection results" on public.selection_results for select using (user_id = auth.uid());

-- How the caller's latest test compares with everyone else's latest test of the same kind: only two
-- numbers per kind, and only from 30 other practisers up, so nobody can be recognised.
create or replace function public.selection_standing(p_kinds text[])
returns table (kind text, others integer, better_than integer)
language sql stable security definer set search_path = '' as $$
  with latest as (
    select distinct on (r.kind, r.user_id) r.kind, r.user_id, r.correct::numeric / r.total as share
    from public.selection_results r where r.kind = any(p_kinds) and r.kind not like 'level:%'
    order by r.kind, r.user_id, r.created_at desc
  ), me as (select l.kind, l.share from latest l where l.user_id = (select auth.uid()))
  select
    me.kind,
    count(o.user_id)::int,
    case when count(o.user_id) >= 30 then
      round(100 * (count(*) filter (where o.share < me.share) + 0.5 * count(*) filter (where o.share = me.share)) / count(o.user_id))::int
    end
  from me left join latest o on o.kind = me.kind and o.user_id <> (select auth.uid())
  group by me.kind;
$$;
revoke execute on function public.selection_standing(text[]) from public, anon;
grant execute on function public.selection_standing(text[]) to authenticated;
