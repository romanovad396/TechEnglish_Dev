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
-- Apply after schema.sql to an existing TechEnglish database.
-- No user data is deleted; all changes are transactional and safe to rerun.
begin;

-- Protect direct Data API writes too (not just requests through Vercel).
-- NOT VALID preserves existing records; PostgreSQL checks new and changed rows.
do $$
begin
 if not exists (
  select 1 from pg_constraint
  where conrelid='public.study_progress'::regclass and conname='study_progress_payload_limit'
 ) then
  alter table public.study_progress add constraint study_progress_payload_limit
    check (jsonb_typeof(data)='object' and octet_length(data::text)<=800000) not valid;
 end if;
end $$;

alter table public.mentor_quota
 add column if not exists day date not null default ((now() at time zone 'UTC')::date),
 add column if not exists daily_used integer not null default 0;
create table if not exists public.mentor_daily_total (
 singleton boolean primary key default true check(singleton),
 day date not null,
 used integer not null check(used>=0)
);
alter table public.mentor_daily_total enable row level security;
revoke all on public.mentor_daily_total from public,anon,authenticated;
revoke all on public.mentor_quota from public,anon,authenticated;

-- Keep the existing boolean RPC contract so existing production deployments work.
-- A single locked global row serializes reservations across all server instances.
-- Limits: 6/minute and 30/day per account, 100/day across the project (UTC).
-- Reservations count attempts, including upstream failures, to cap abuse.
create or replace function public.allow_mentor() returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  slot bigint := floor(extract(epoch from now())/60);
  today date := (now() at time zone 'UTC')::date;
  global_used integer;
  count_used integer;
begin
 if uid is null then return false; end if;
 insert into public.mentor_daily_total as g(singleton,day,used)
 values(true,today,0)
 on conflict(singleton) do update set
  day=today,used=case when g.day=today then g.used else 0 end
 returning used into global_used;
 if global_used>=100 then return false; end if;
 insert into public.mentor_quota as q(user_id,minute,used,day,daily_used)
 values(uid,slot,1,today,1)
 on conflict(user_id) do update set
  minute=slot,used=case when q.minute=slot then q.used+1 else 1 end,
  day=today,daily_used=case when q.day=today then q.daily_used+1 else 1 end
 where (q.minute<>slot or q.used<6) and (q.day<>today or q.daily_used<30)
 returning used into count_used;
 if count_used is null then return false; end if;
 update public.mentor_daily_total set used=used+1 where singleton=true;
 return true;
end $$;
revoke all on function public.allow_mentor() from public,anon;
grant execute on function public.allow_mentor() to authenticated;

commit;
begin;
create table if not exists public.site_feedback(
 id uuid primary key default gen_random_uuid(),
 author uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 topic text not null check(topic in ('Bug','Idea','Content','Other')),
 message text not null check(char_length(btrim(message)) between 5 and 500)
);
alter table public.site_feedback enable row level security;
revoke all on public.site_feedback from public, anon, authenticated;
create index if not exists site_feedback_author_time on public.site_feedback(author,created_at);
create or replace function public.submit_site_feedback(p_topic text,p_message text)
returns boolean language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();
begin
 if uid is null then return false; end if;
 perform pg_advisory_xact_lock(hashtextextended(uid::text,42));
 if exists(select 1 from public.site_feedback where author=uid and created_at>now()-interval '1 minute') then return false; end if;
 insert into public.site_feedback(author,topic,message) values(uid,p_topic,btrim(p_message));
 return true;
end;
$$;
revoke all on function public.submit_site_feedback(text,text) from public,anon;
grant execute on function public.submit_site_feedback(text,text) to authenticated;
create or replace function public.site_feedback_ready()
returns boolean language sql stable set search_path='' as $$ select true $$;
grant execute on function public.site_feedback_ready() to anon, authenticated;
commit;

begin;
-- No client grants. An operator assigns admin membership in SQL Editor by UUID.
create table if not exists public.te_administrators (
 user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.te_administrators enable row level security;
revoke all on public.te_administrators from public,anon,authenticated;

create or replace function public.te_account_access()
returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object(
  'admin',exists(select 1 from public.te_administrators a where a.user_id=s.user_id),
  'recent',s.created_at >= now()-interval '5 minutes')
 from auth.sessions s
 where s.id=(auth.jwt()->>'session_id')::uuid and s.user_id=auth.uid()
$$;

create or replace function public.te_admin_summary()
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if (public.te_account_access()->>'admin') is distinct from 'true' then
  raise exception 'Forbidden' using errcode='42501';
 end if;
 return jsonb_build_object(
  'users',(select count(*) from auth.users),
  'newWeek',(select count(*) from auth.users where created_at>=now()-interval '7 days'),
  'progress',(select count(*) from public.study_progress),
  'feedbackCount',(select count(*) from public.site_feedback),
  'feedback',coalesce((select jsonb_agg(f order by f.created_at desc) from
   (select created_at,topic,message from public.site_feedback order by created_at desc limit 50) f),'[]'::jsonb));
end;
$$;

create or replace function public.te_delete_self(p_confirmation text)
returns boolean language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();
begin
 if uid is null or p_confirmation is distinct from 'DELETE' then return false; end if;
 -- Lock the user before checking membership to serialize concurrent assignments.
 perform 1 from auth.users where id=uid for update;
 if not found then return false; end if;
 if exists(select 1 from public.te_administrators where user_id=uid) then return false; end if;
 perform 1 from auth.sessions where id=(auth.jwt()->>'session_id')::uuid
  and user_id=uid and created_at>=now()-interval '5 minutes' for update;
 if not found then return false; end if;
 delete from auth.users where id=uid;
 return found;
end;
$$;

revoke all on function public.te_account_access(),public.te_admin_summary(),public.te_delete_self(text) from public,anon;
grant execute on function public.te_account_access(),public.te_admin_summary(),public.te_delete_self(text) to authenticated;
commit;
