create table if not exists public.study_progress (
 user_id uuid primary key references auth.users(id) on delete cascade,
 data jsonb not null, version bigint not null check(version > 0)
);
alter table public.study_progress enable row level security;
revoke all on public.study_progress from public,anon,authenticated;
grant select,insert,update on public.study_progress to authenticated;
drop policy if exists own_progress on public.study_progress;
create policy own_progress on public.study_progress for all to authenticated
 using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create table if not exists public.mentor_quota (
 user_id uuid primary key references auth.users(id) on delete cascade, minute bigint not null, used integer not null
);
alter table public.mentor_quota enable row level security;
revoke all on public.mentor_quota from public,anon,authenticated;
create or replace function public.allow_mentor() returns boolean language plpgsql security definer set search_path = '' as $$
declare slot bigint := floor(extract(epoch from now())/60); count_used integer;
begin
 insert into public.mentor_quota as q values(auth.uid(),slot,1)
 on conflict(user_id) do update set minute=slot,used=case when q.minute=slot then q.used+1 else 1 end
 where q.minute<>slot or q.used<6 returning used into count_used;
 return count_used is not null;
end $$;
revoke all on function public.allow_mentor() from public,anon;
grant execute on function public.allow_mentor() to authenticated;
