-- Optional private persistence for the educational application.
create table if not exists public.lr14_state (
 id integer primary key check (id=1), version bigint not null default 0, data jsonb not null
);
alter table public.lr14_state enable row level security;
revoke all on public.lr14_state from anon, authenticated;
grant select, update, insert on public.lr14_state to service_role;
insert into public.lr14_state(id,data) values (1,'{"guests":[],"sessions":[],"bookings":[]}'::jsonb) on conflict (id) do nothing;
