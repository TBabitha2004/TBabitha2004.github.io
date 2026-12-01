-- Run in Supabase SQL editor. Per-account snapshot with optimistic concurrency.
create table public.itera_state (
 user_id uuid primary key references auth.users(id) on delete cascade,
 version bigint not null default 1,
 payload jsonb not null check (jsonb_typeof(payload)='object'),
 updated_at timestamptz not null default now()
);
alter table public.itera_state enable row level security;
create policy own_state on public.itera_state for select to authenticated using(auth.uid()=user_id);
create or replace function public.itera_save(expected bigint, data jsonb)
returns bigint language plpgsql security definer set search_path='' as $$
declare v bigint; u uuid := auth.uid();
begin
 if u is null then raise exception 'Authentication required'; end if;
 if jsonb_typeof(data) <> 'object' or octet_length(data::text)>2000000 then raise exception 'Invalid or oversized snapshot'; end if;
 if expected=0 then
 insert into public.itera_state(user_id,payload) values(u,data) on conflict do nothing returning version into v;
 else
 update public.itera_state set payload=data,version=version+1,updated_at=now() where user_id=u and version=expected returning version into v;
 end if;
 if v is null then raise exception 'Sync conflict' using errcode='40001'; end if;
 return v;
end $$;
revoke all on function public.itera_save(bigint,jsonb) from public;
grant execute on function public.itera_save(bigint,jsonb) to authenticated;
