-- ============================================================================
-- InLights — Rich Scheduler schema
-- ============================================================================
-- Adds real schedule tables to the live Supabase backend so the frontend's
-- Scheduler (named schedules, multiple daily on/off windows, validity duration,
-- linked to many nodes) can be persisted for real instead of localStorage.
--
-- Mirrors the frontend model in src/components/scheduler/contect.tsx:
--   Schedule ──1:1──> Condition ──1:many──> time_pairs
--        └───────── schedule_nodes (many:many) ─────────> nodes
--
-- Run this in the Supabase SQL Editor for project yncamhrzamyvimjjtodm.
-- Times are stored as 24-hour `time` (the frontend converts AM/PM before saving).
-- ============================================================================

-- ── schedules ───────────────────────────────────────────────────────────────
create table if not exists public.schedules (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  description text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ── conditions (one per schedule) ────────────────────────────────────────────
create table if not exists public.conditions (
  id          uuid primary key default gen_random_uuid(),
  schedule_id uuid not null unique references public.schedules(id) on delete cascade,
  type        text not null default 'on' check (type in ('on', 'off')),
  dur_years   smallint not null default 0,
  dur_months  smallint not null default 0,
  dur_days    smallint not null default 0,
  dur_hours   smallint not null default 0,
  dur_minutes smallint not null default 0,
  created_at  timestamptz not null default now()
);

-- ── time_pairs (many per condition — each is one daily ON window) ─────────────
create table if not exists public.time_pairs (
  id           uuid primary key default gen_random_uuid(),
  condition_id uuid not null references public.conditions(id) on delete cascade,
  on_time      time not null,   -- 24h, e.g. 05:00
  off_time     time not null,   -- 24h, e.g. 19:00
  sort_order   smallint not null default 0
);
create index if not exists idx_time_pairs_condition on public.time_pairs(condition_id);

-- ── schedule_nodes (which nodes a schedule controls) ─────────────────────────
-- node_id is the 4-digit hardware id (text) used in public.nodes.
create table if not exists public.schedule_nodes (
  schedule_id uuid not null references public.schedules(id) on delete cascade,
  node_id     text not null,
  primary key (schedule_id, node_id)
);
create index if not exists idx_schedule_nodes_node on public.schedule_nodes(node_id);

-- ── Flattening view: per-node ON/OFF windows the GATEWAY reads ───────────────
-- The gateway firmware stays simple: instead of learning about named schedules,
-- it queries this view and gets a flat list of {node_id, on_time, off_time} rows
-- (one row per window). Named-schedule complexity never touches firmware.
-- Honors the condition's validity duration (all-zero duration = never expires).
create or replace view public.node_schedule_windows as
select
  sn.node_id,
  tp.on_time,
  tp.off_time,
  tp.sort_order,
  s.id   as schedule_id,
  s.name as schedule_name
from public.schedule_nodes sn
join public.schedules  s  on s.id = sn.schedule_id
join public.conditions c  on c.schedule_id = s.id
join public.time_pairs tp on tp.condition_id = c.id
where
  (c.dur_years = 0 and c.dur_months = 0 and c.dur_days = 0
     and c.dur_hours = 0 and c.dur_minutes = 0)
  or now() < s.created_at + make_interval(
       years => c.dur_years, months => c.dur_months, days => c.dur_days,
       hours => c.dur_hours, mins => c.dur_minutes
     );

-- The gateway uses the anon key, so it must be able to read the view.
grant select on public.node_schedule_windows to anon;

-- ── Realtime (optional: lets multiple open dashboards stay in sync) ───────────
-- Uncomment if you want live cross-client updates for schedules.
-- alter publication supabase_realtime add table public.schedules;
-- alter publication supabase_realtime add table public.conditions;
-- alter publication supabase_realtime add table public.time_pairs;
-- alter publication supabase_realtime add table public.schedule_nodes;

-- ── Row-Level Security ───────────────────────────────────────────────────────
-- IMPORTANT: match this to the policy posture of your EXISTING tables (nodes,
-- commands, system_settings, inventory). The current dashboard uses the anon
-- key to read/write those, which implies permissive anon access. The policies
-- below mirror that. Tighten them (e.g. require an authenticated role) once you
-- add real auth — see the auth note in the integration plan.
alter table public.schedules      enable row level security;
alter table public.conditions     enable row level security;
alter table public.time_pairs     enable row level security;
alter table public.schedule_nodes enable row level security;

do $$
declare t text;
begin
  foreach t in array array['schedules','conditions','time_pairs','schedule_nodes']
  loop
    execute format('drop policy if exists %I_anon_all on public.%I', t, t);
    execute format(
      'create policy %I_anon_all on public.%I for all to anon using (true) with check (true)',
      t, t
    );
  end loop;
end $$;
