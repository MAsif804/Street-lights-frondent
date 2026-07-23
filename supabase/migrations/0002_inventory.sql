-- ============================================================================
-- InLights — Inventory / device-registry backend
-- ============================================================================
-- Makes the Inventory page real: rich device metadata (region, cluster, street,
-- model, voltage, IP rating, install/maintenance dates, coordinates) and the
-- device relationships the UI shows — none of which exist today.
--
-- RECONCILED WITH THE LIVE HARDWARE TABLES (important):
--   * public.nodes      (live: id/relay/fault/last_seen/…) is EXTENDED in place
--     with nullable registry columns. It stays the single source for a node.
--   * public.inventory  (live: gateway + extender heartbeats) is EXTENDED in
--     place with nullable registry columns (gateways = type 'gateway',
--     extenders = type 'extender').
--   * lights have no live hardware entity (a node drives the lamp) -> new table.
--
-- Every added column is NULLABLE. This is deliberate: the gateway firmware
-- upserts bare rows ({id,relay,fault,last_seen} into nodes; {id,type,last_seen}
-- into inventory). Nullable columns + PostgREST merge-upsert mean those writes
-- never fail and never clobber admin-entered metadata.
--
-- Run AFTER 0001_scheduler.sql, in the Supabase SQL editor.
-- ============================================================================

-- ── Lookup tables (populate the Add-device dropdowns) ────────────────────────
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
  model_code    text not null unique,           -- e.g. "SL-1234"
  type          text not null check (type in ('Light', 'Node', 'Gateway', 'Extender')),
  ip_rating     text,
  voltage       text,
  power_rating  text,                            -- lights
  load_capacity text,                            -- node/gateway/extender
  req_current   text,                            -- lights
  created_at    timestamptz not null default now()
);

-- ── Extend live `nodes` with registry metadata (all NULLABLE) ────────────────
alter table public.nodes
  add column if not exists name              text,
  add column if not exists node_code         text,                  -- human code e.g. "ND1CNSTN"
  add column if not exists region_id         uuid references public.regions(id)       on delete set null,
  add column if not exists cluster_id        uuid references public.clusters(id)      on delete set null,
  add column if not exists street            text,
  add column if not exists device_model_id   uuid references public.device_models(id) on delete set null,
  add column if not exists gateway_id        text,                  -- live inventory.id of its gateway
  add column if not exists parent_node_id    text references public.nodes(id)         on delete set null,
  add column if not exists voltage           text,
  add column if not exists load_capacity     text,
  add column if not exists ip_rating         text,
  add column if not exists installation_date date,
  add column if not exists last_maintenance  date,
  add column if not exists latitude          numeric(10, 7),
  add column if not exists longitude         numeric(10, 7),
  add column if not exists created_at        timestamptz not null default now();

-- ── Extend live `inventory` (gateways + extenders) with registry metadata ────
alter table public.inventory
  add column if not exists name              text,
  add column if not exists device_code       text,                  -- sensor_code / extender_code
  add column if not exists region_id         uuid references public.regions(id)       on delete set null,
  add column if not exists cluster_id        uuid references public.clusters(id)      on delete set null,
  add column if not exists street            text,
  add column if not exists device_model_id   uuid references public.device_models(id) on delete set null,
  add column if not exists node_id           text references public.nodes(id)         on delete set null, -- extender's linked node
  add column if not exists voltage           text,
  add column if not exists load_capacity     text,
  add column if not exists ip_rating         text,
  add column if not exists operation_hours   integer,
  add column if not exists device_connected  integer,               -- gateways: # linked devices
  add column if not exists latitude          numeric(10, 7),
  add column if not exists longitude         numeric(10, 7),
  add column if not exists installation_date date,
  add column if not exists last_maintenance  date;

-- ── Lights registry (no live hardware entity — a node drives the lamp) ────────
create table if not exists public.lights (
  id                uuid primary key default gen_random_uuid(),
  light_code        text unique,                 -- e.g. "L001234"
  name              text,
  node_id           text references public.nodes(id) on delete set null,
  region_id         uuid references public.regions(id)       on delete set null,
  cluster_id        uuid references public.clusters(id)      on delete set null,
  street            text,
  device_model_id   uuid references public.device_models(id) on delete set null,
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

-- ── Indexes ──────────────────────────────────────────────────────────────────
create index if not exists idx_clusters_region   on public.clusters(region_id);
create index if not exists idx_nodes_gateway      on public.nodes(gateway_id);
create index if not exists idx_nodes_region       on public.nodes(region_id);
create index if not exists idx_nodes_cluster      on public.nodes(cluster_id);
create index if not exists idx_inventory_region   on public.inventory(region_id);
create index if not exists idx_inventory_node     on public.inventory(node_id);
create index if not exists idx_lights_node        on public.lights(node_id);
create index if not exists idx_lights_region      on public.lights(region_id);
create index if not exists idx_lights_cluster     on public.lights(cluster_id);

-- ── Convenience views: registry + live status + lookup names in one query ────
-- The frontend can also use PostgREST FK embedding, but these keep it simple.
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

grant select on public.v_gateways, public.v_extenders, public.v_nodes to anon;

-- ── Row-Level Security for the NEW tables (matches existing anon posture) ─────
-- nodes/inventory keep their existing policies; the added columns inherit them.
alter table public.regions       enable row level security;
alter table public.clusters      enable row level security;
alter table public.device_models enable row level security;
alter table public.lights        enable row level security;

do $$
declare t text;
begin
  foreach t in array array['regions','clusters','device_models','lights']
  loop
    execute format('drop policy if exists %I_anon_all on public.%I', t, t);
    execute format(
      'create policy %I_anon_all on public.%I for all to anon using (true) with check (true)',
      t, t
    );
  end loop;
end $$;

-- ── Seed the lookups (so the Add-device dropdowns work immediately) ──────────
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
