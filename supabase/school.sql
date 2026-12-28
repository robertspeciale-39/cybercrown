-- Apply once in a dedicated Supabase project.
create table public.cc_classes (
 code text primary key, period int not null check (period between 1 and 8),
 title text not null, archived boolean not null default false, practice boolean not null default false,
 rev int not null default 0, tasks jsonb not null default '[]', audit jsonb not null default '[]'
);
create table public.cc_players (
 id uuid primary key default gen_random_uuid(), room text not null references public.cc_classes(code),
 alias text not null, credential text not null, rev int not null default 0,
 quest jsonb, history jsonb not null default '[]', audit jsonb not null default '[]',
 seen timestamptz, unique(room,alias)
);
alter table public.cc_classes enable row level security;
alter table public.cc_players enable row level security;
revoke all on public.cc_classes, public.cc_players from anon, authenticated, public;
grant select, insert, update on public.cc_classes, public.cc_players to service_role;
