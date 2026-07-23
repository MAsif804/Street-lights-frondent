-- ============================================================================
-- InLights — combined migration (scheduler + inventory)  [HARDENED]
-- ============================================================================
-- Rewritten with NO `do $$ ... $$` blocks and no dollar-quoting, so it cannot be
-- mangled by naive statement splitting. Every statement is plain and idempotent
-- (if not exists / on conflict do nothing), so re-running is completely safe.
--
-- Run in: https://supabase.com/dashboard/project/yncamhrzamyvimjjtodm/sql/new
-- TIP: click inside the editor and press Ctrl+A (select all) before hitting Run —
-- the Supabase editor executes ONLY the highlighted text when a selection exists.
-- ============================================================================


-- ############################################################################
-- PART 1 — RICH SCHEDULER
-- ############################################################################

create table if not exists public.schedules (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  description text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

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

create table if not exists public.time_pairs (
  id           uuid primary key default gen_random_uuid(),
  condition_id uuid not null references public.conditions(id) on delete cascade,
  on_time      time not null,
  off_time     time not null,
  sort_order   smallint not null default 0
);

create index if not exists idx_time_pairs_condition on public.time_pairs(condition_id);

create table if not exists public.schedule_nodes (
  schedule_id uuid not null references public.schedules(id) on delete cascade,
  node_id     text not null,
  primary key (schedule_id, node_id)
);

create index if not exists idx_schedule_nodes_node on public.schedule_nodes(node_id);

-- Flattened per-node windows: what the GATEWAY firmware reads.
-- Honors the validity duration (all-zero duration = never expires).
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

grant select on public.node_schedule_windows to anon;

alter table public.schedules      enable row level security;
alter table public.conditions     enable row level security;
alter table public.time_pairs     enable row level security;
alter table public.schedule_nodes enable row level security;

drop policy if exists schedules_anon_all on public.schedules;
create policy schedules_anon_all on public.schedules for all to anon using (true) with check (true);

drop policy if exists conditions_anon_all on public.conditions;
create policy conditions_anon_all on public.conditions for all to anon using (true) with check (true);

drop policy if exists time_pairs_anon_all on public.time_pairs;
create policy time_pairs_anon_all on public.time_pairs for all to anon using (true) with check (true);

drop policy if exists schedule_nodes_anon_all on public.schedule_nodes;
create policy schedule_nodes_anon_all on public.schedule_nodes for all to anon using (true) with check (true);


-- ############################################################################
-- PART 2 — INVENTORY / DEVICE REGISTRY
-- ############################################################################
-- Reconciled with the live hardware tables:
--   nodes     (live) is EXTENDED with nullable registry columns
--   inventory (live) is EXTENDED with nullable registry columns
--   lights    are pure registry (a node drives the lamp)
-- Every added column is NULLABLE so the gateway's bare upserts never fail.

create table if not exists public.regions (
  id         uuid primary key default gen_random_uuid(),
  name       text not null unique,
  country    text not null default 'Pakistan',
  latitude   numeric(10, 7),
  longitude  numeric(10, 7),
  created_at timestamptz not null default now()
);

create table if not exists public.clusters (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  region_id  uuid references public.regions(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (name, region_id)
);

create table if not exists public.device_models (
  id            uuid primary key default gen_random_uuid(),
  model_code    text not null unique,
  type          text not null check (type in ('Light', 'Node', 'Gateway', 'Extender')),
  ip_rating     text,
  voltage       text,
  power_rating  text,
  load_capacity text,
  req_current   text,
  created_at    timestamptz not null default now()
);

alter table public.nodes
  add column if not exists name              text,
  add column if not exists node_code         text,
  add column if not exists region_id         uuid references public.regions(id)       on delete set null,
  add column if not exists cluster_id        uuid references public.clusters(id)      on delete set null,
  add column if not exists street            text,
  add column if not exists device_model_id   uuid references public.device_models(id) on delete set null,
  add column if not exists gateway_id        text,
  add column if not exists parent_node_id    text references public.nodes(id)         on delete set null,
  add column if not exists voltage           text,
  add column if not exists load_capacity     text,
  add column if not exists ip_rating         text,
  add column if not exists installation_date date,
  add column if not exists last_maintenance  date,
  add column if not exists latitude          numeric(10, 7),
  add column if not exists longitude         numeric(10, 7),
  add column if not exists created_at        timestamptz not null default now();

alter table public.inventory
  add column if not exists name              text,
  add column if not exists device_code       text,
  add column if not exists region_id         uuid references public.regions(id)       on delete set null,
  add column if not exists cluster_id        uuid references public.clusters(id)      on delete set null,
  add column if not exists street            text,
  add column if not exists device_model_id   uuid references public.device_models(id) on delete set null,
  add column if not exists node_id           text references public.nodes(id)         on delete set null,
  add column if not exists voltage           text,
  add column if not exists load_capacity     text,
  add column if not exists ip_rating         text,
  add column if not exists operation_hours   integer,
  add column if not exists device_connected  integer,
  add column if not exists latitude          numeric(10, 7),
  add column if not exists longitude         numeric(10, 7),
  add column if not exists installation_date date,
  add column if not exists last_maintenance  date;

create table if not exists public.lights (
  id                uuid primary key default gen_random_uuid(),
  light_code        text unique,
  name              text,
  node_id           text references public.nodes(id)          on delete set null,
  region_id         uuid references public.regions(id)        on delete set null,
  cluster_id        uuid references public.clusters(id)       on delete set null,
  street            text,
  device_model_id   uuid references public.device_models(id)  on delete set null,
  status            text default 'OFF',
  voltage           text,
  power_rating      text,
  ip_rating         text,
  operation_hours   integer default 0,
  latitude          numeric(10, 7),
  longitude         numeric(10, 7),
  installation_date date,
  last_maintenance  date,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index if not exists idx_clusters_region  on public.clusters(region_id);
create index if not exists idx_nodes_gateway    on public.nodes(gateway_id);
create index if not exists idx_nodes_region     on public.nodes(region_id);
create index if not exists idx_nodes_cluster    on public.nodes(cluster_id);
create index if not exists idx_inventory_region on public.inventory(region_id);
create index if not exists idx_inventory_node   on public.inventory(node_id);
create index if not exists idx_lights_node      on public.lights(node_id);
create index if not exists idx_lights_region    on public.lights(region_id);
create index if not exists idx_lights_cluster   on public.lights(cluster_id);

create or replace view public.v_gateways as
select i.*, r.name as region_name, c.name as cluster_name, dm.model_code
from public.inventory i
left join public.regions r        on r.id  = i.region_id
left join public.clusters c       on c.id  = i.cluster_id
left join public.device_models dm on dm.id = i.device_model_id
where i.type = 'gateway';

create or replace view public.v_extenders as
select i.*, r.name as region_name, c.name as cluster_name, dm.model_code
from public.inventory i
left join public.regions r        on r.id  = i.region_id
left join public.clusters c       on c.id  = i.cluster_id
left join public.device_models dm on dm.id = i.device_model_id
where i.type = 'extender';

create or replace view public.v_nodes as
select n.*, r.name as region_name, c.name as cluster_name, dm.model_code
from public.nodes n
left join public.regions r        on r.id  = n.region_id
left join public.clusters c       on c.id  = n.cluster_id
left join public.device_models dm on dm.id = n.device_model_id;

grant select on public.v_gateways  to anon;
grant select on public.v_extenders to anon;
grant select on public.v_nodes     to anon;

alter table public.regions       enable row level security;
alter table public.clusters      enable row level security;
alter table public.device_models enable row level security;
alter table public.lights        enable row level security;

drop policy if exists regions_anon_all on public.regions;
create policy regions_anon_all on public.regions for all to anon using (true) with check (true);

drop policy if exists clusters_anon_all on public.clusters;
create policy clusters_anon_all on public.clusters for all to anon using (true) with check (true);

drop policy if exists device_models_anon_all on public.device_models;
create policy device_models_anon_all on public.device_models for all to anon using (true) with check (true);

drop policy if exists lights_anon_all on public.lights;
create policy lights_anon_all on public.lights for all to anon using (true) with check (true);

insert into public.regions (name, country, latitude, longitude) values
  ('Islamabad',  'Pakistan', 33.6844, 73.0479),
  ('Rawalpindi', 'Pakistan', 33.5651, 73.0169),
  ('Lahore',     'Pakistan', 31.5204, 74.3587)
on conflict (name) do nothing;

insert into public.clusters (name, region_id)
select v.name, r.id
from (values ('Red Zone'), ('Blue Area'), ('Green Zone'), ('F-7 Sector'), ('G-6 Sector')) as v(name)
cross join public.regions r
where r.name = 'Islamabad'
on conflict (name, region_id) do nothing;

insert into public.device_models (model_code, type, ip_rating, voltage, power_rating, req_current) values
  ('SL-1234', 'Light', 'IP65', '220V', '150W', '0.5A')
on conflict (model_code) do nothing;

insert into public.device_models (model_code, type, ip_rating, voltage, load_capacity) values
  ('ND-2045', 'Node',     'IP65', '220V', '50W'),
  ('GW-3001', 'Gateway',  'IP65', '220V', '100W'),
  ('EX-4501', 'Extender', 'IP65', '220V', '100W')
on conflict (model_code) do nothing;
