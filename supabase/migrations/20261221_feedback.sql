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
