-- مكالمات التميمة: عدّاد وحدود يومية بس، من غير تسجيل أي كلام ولا عناوين الأجهزة نفسها
create table counter.calls (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  caller text not null
);
alter table counter.calls enable row level security;
create index calls_at on counter.calls (at);

create function public.live_start(p_caller text, p_per_caller int, p_per_day int)
returns text language plpgsql security definer set search_path = '' as $$
declare since timestamptz := now() - interval '24 hours';
begin
  perform pg_advisory_xact_lock(7302);
  if (select count(*) from counter.calls where at > since) >= p_per_day then return 'day'; end if;
  if (select count(*) from counter.calls where at > since and caller = p_caller) >= p_per_caller then return 'caller'; end if;
  insert into counter.calls (caller) values (p_caller);
  delete from counter.calls where at < now() - interval '90 days';
  return 'ok';
end $$;
revoke all on function public.live_start(text, int, int) from public, anon, authenticated;
grant execute on function public.live_start(text, int, int) to service_role;
