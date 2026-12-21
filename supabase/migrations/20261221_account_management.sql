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
