# InLights — PostgreSQL Database Schema

**Database:** `inlights_db`  
**Engine:** PostgreSQL 15+  
**Encoding:** UTF-8  
**All timestamps:** `TIMESTAMPTZ` (UTC)

---

## Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────────────────────┐
│                          InLights Street Lighting — Database ERD                                 │
└─────────────────────────────────────────────────────────────────────────────────────────────────┘

 LOOKUP / REFERENCE                CORE DEVICES                         SCHEDULER
 ───────────────────                ────────────                         ─────────

 ┌──────────────┐                ┌───────────────┐                  ┌──────────────────┐
 │   regions    │                │   gateways    │◄─────────────────│    schedules     │
 │──────────────│                │───────────────│   (via nodes)    │──────────────────│
 │ id (PK)      │                │ id (PK)       │                  │ id (PK)          │
 │ name         │◄──────────────►│ region_id(FK) │                  │ name             │
 │ country      │                │ cluster_id(FK)│                  │ description      │
 │ latitude     │                │ name          │                  │ created_at       │
 │ longitude    │                │ sensor_code   │                  │ updated_at       │
 └──────────────┘                │ status        │                  └────────┬─────────┘
                                 │ voltage       │                           │ 1
 ┌──────────────┐                │ load_capacity │                           │
 │   clusters   │                │ ip_rating     │                  ┌────────▼─────────┐
 │──────────────│                │ operation_hrs │                  │   conditions     │
 │ id (PK)      │◄──────────────►│ device_connected                │──────────────────│
 │ name         │                │ lat / lng     │                  │ id (PK)          │
 │ region_id(FK)│                │ install_date  │                  │ schedule_id (FK) │
 └──────────────┘                │ last_maint    │                  │ type             │
                                 │ last_active   │                  │ dur_years        │
 ┌──────────────┐                │ created_at    │                  │ dur_months       │
 │device_models │                │ updated_at    │                  │ dur_days         │
 │──────────────│                └───────┬───────┘                  │ dur_hours        │
 │ id (PK)      │                        │ 1                        │ dur_minutes      │
 │ model_code   │                        │                          └────────┬─────────┘
 │ type         │                 ┌──────▼───────┐                           │ 1
 │ ip_rating    │                 │    nodes     │                            │
 │ power_rating │                 │──────────────│                  ┌────────▼─────────┐
 │ voltage      │◄────────────────│ id (PK)      │                  │   time_pairs     │
 │ load_capacity│                 │ gateway_id(FK)                  │──────────────────│
 │ req_current  │                 │ parent_node_id                  │ id (PK)          │
 └──────────────┘                 │ region_id(FK)│                  │ condition_id (FK)│
                                  │ cluster_id(FK)                  │ on_time          │
                                  │ device_model_id                 │ on_period        │
                                  │ name         │                  │ off_time         │
                                  │ node_code    │                  │ off_period       │
                                  │ status       │                  │ sort_order       │
                                  │ voltage      │                  └──────────────────┘
                                  │ load_capacity│
                                  │ ip_rating    │         schedule_nodes (junction)
                                  │ last_action  │         ┌──────────────────────────┐
                                  │ lat / lng    │◄────────│ schedule_id (FK)         │
                                  │ install_date │         │ node_id (FK)             │
                                  │ last_maint   │         └──────────────────────────┘
                                  │ last_active  │
                                  │ created_at   │
                                  │ updated_at   │
                                  └──────┬───────┘
                                         │ 1                    1
                              ┌──────────┴──────────┬───────────────────────┐
                              │                     │                       │
                       ┌──────▼───────┐    ┌────────▼──────┐               │
                       │    lights    │    │   extenders   │               │
                       │──────────────│    │───────────────│               │
                       │ id (PK)      │    │ id (PK)       │               │
                       │ node_id (FK) │    │ node_id (FK)  │               │
                       │ region_id(FK)│    │ region_id(FK) │               │
                       │ cluster_id(FK)    │ cluster_id(FK)│               │
                       │ device_model_id   │ device_model_id               │
                       │ name         │    │ name          │               │
                       │ light_code   │    │ extender_code │               │
                       │ status       │    │ status        │               │
                       │ voltage      │    │ voltage       │               │
                       │ power_rating │    │ load_capacity │               │
                       │ ip_rating    │    │ ip_rating     │               │
                       │ operation_hrs│    │ operation_hrs │               │
                       │ lat / lng    │    │ lat / lng     │               │
                       │ install_date │    │ install_date  │               │
                       │ last_maint   │    │ last_maint    │               │
                       │ last_active  │    │ last_active   │               │
                       │ created_at   │    │ created_at    │               │
                       │ updated_at   │    │ updated_at    │               │
                       └──────────────┘    └───────────────┘               │
                                                                            │
 USER MANAGEMENT                                                            │
 ───────────────                                                            │

 ┌────────────────┐   ┌───────────────────┐   ┌───────────────────────┐
 │   app_users    │   │     vehicles      │   │  parking_assignments  │
 │────────────────│1 *│───────────────────│   │───────────────────────│
 │ id (PK)        │──►│ id (PK)           │   │ id (PK)               │
 │ name           │   │ user_id (FK)      │   │ user_id (FK)          │
 │ cnic           │   │ make              │   │ vehicle_id (FK)       │
 │ email          │   │ model             │   │ name                  │
 │ address        │   │ plate_number      │   │ parking_lot           │
 │ venue          │   │ expiry_date       │   │ block                 │
 │ designation    │   │ is_primary        │   │ slots                 │
 │ user_type      │   │ created_at        │   │ created_at            │
 │ host_id (FK)   │   └───────────────────┘   └───────────────────────┘
 │ max_cars       │
 │ avatar_url     │   ┌───────────────────┐   ┌───────────────────────┐
 │ comment        │1 *│   phone_numbers   │   │      dependents       │
 │ is_active      │──►│───────────────────│   │───────────────────────│
 │ created_at     │   │ id (PK)           │   │ id (PK)               │
 │ updated_at     │   │ user_id (FK)      │   │ user_id (FK)          │
 └───────┬────────┘   │ number            │   │ name                  │
         │            │ sort_order        │   │ cnic                  │
         │ self-ref   └───────────────────┘   │ avatar_url            │
         │ (host_id)                          │ created_at            │
         └──────────┐                         └───────────────────────┘
                    │
                    │             ┌───────────────────────┐
                    │             │      attachments      │
                    │             │───────────────────────│
                    └────────────►│ id (PK)               │
                                  │ user_id (FK)          │
                                  │ filename              │
                                  │ file_url              │
                                  │ uploaded_at           │
                                  └───────────────────────┘

 AUTH
 ────

 ┌────────────────────┐     ┌─────────────────────┐
 │   auth_users       │     │   refresh_tokens     │
 │────────────────────│     │─────────────────────│
 │ id (PK)            │1   *│ id (PK)              │
 │ email              │────►│ user_id (FK)         │
 │ password_hash      │     │ token_hash           │
 │ role               │     │ expires_at           │
 │ is_active          │     │ created_at           │
 │ name               │     └─────────────────────┘
 │ avatar_url         │
 │ created_at         │
 │ updated_at         │
 └────────────────────┘
```

---

## DDL — Full Table Definitions

### Extensions

```sql
CREATE EXTENSION IF NOT EXISTS "pgcrypto";   -- gen_random_uuid(), crypt()
CREATE EXTENSION IF NOT EXISTS "postgis";    -- geographic coordinates (optional)
```

---

### Lookup / Reference Tables

```sql
-- ─────────────────────────────────────────────
-- regions
-- ─────────────────────────────────────────────
CREATE TABLE regions (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name        VARCHAR(100) NOT NULL UNIQUE,
    country     VARCHAR(100) NOT NULL DEFAULT 'Pakistan',
    latitude    DECIMAL(10, 7),
    longitude   DECIMAL(10, 7),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- clusters
-- ─────────────────────────────────────────────
CREATE TABLE clusters (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name        VARCHAR(100) NOT NULL,
    region_id   UUID NOT NULL REFERENCES regions(id) ON DELETE CASCADE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (name, region_id)
);

-- ─────────────────────────────────────────────
-- device_models  (catalogue of hardware models)
-- ─────────────────────────────────────────────
CREATE TYPE device_type AS ENUM ('Light', 'Node', 'Gateway', 'Extender');

CREATE TABLE device_models (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    model_code    VARCHAR(50)  NOT NULL UNIQUE,   -- e.g. "SL-1234"
    type          device_type  NOT NULL,
    ip_rating     VARCHAR(20),                    -- e.g. "IP65"
    voltage       VARCHAR(20),                    -- e.g. "220V"
    power_rating  VARCHAR(20),                    -- e.g. "150W"  (Light only)
    load_capacity VARCHAR(20),                    -- e.g. "100W"  (Node/Gateway/Extender)
    req_current   VARCHAR(20),                    -- e.g. "0.5A"  (Light only)
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

### Auth Tables

```sql
-- ─────────────────────────────────────────────
-- auth_users  (system / admin accounts)
-- ─────────────────────────────────────────────
CREATE TYPE user_role AS ENUM ('admin', 'operator', 'viewer');

CREATE TABLE auth_users (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email          VARCHAR(255) NOT NULL UNIQUE,
    password_hash  TEXT         NOT NULL,
    role           user_role    NOT NULL DEFAULT 'viewer',
    name           VARCHAR(150),
    avatar_url     TEXT,
    is_active      BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- refresh_tokens
-- ─────────────────────────────────────────────
CREATE TABLE refresh_tokens (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID         NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
    token_hash  TEXT         NOT NULL UNIQUE,
    expires_at  TIMESTAMPTZ  NOT NULL,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_refresh_tokens_user    ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_expires ON refresh_tokens(expires_at);
```

---

### Device Tables

```sql
-- ─────────────────────────────────────────────
-- gateways
-- ─────────────────────────────────────────────
CREATE TYPE device_status AS ENUM ('ON', 'OFF', 'FAULT', 'OFFLINE');

CREATE TABLE gateways (
    id                UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    sensor_code       VARCHAR(50)   NOT NULL UNIQUE,   -- e.g. "GW1CNST"
    name              VARCHAR(100)  NOT NULL,            -- e.g. "GW-3001"
    region_id         UUID          NOT NULL REFERENCES regions(id),
    cluster_id        UUID          NOT NULL REFERENCES clusters(id),
    street            VARCHAR(200),
    device_model_id   UUID          REFERENCES device_models(id),
    status            device_status NOT NULL DEFAULT 'OFF',
    voltage           VARCHAR(20),
    load_capacity     VARCHAR(20),
    ip_rating         VARCHAR(20),
    operation_hours   INTEGER       NOT NULL DEFAULT 0,
    device_connected  INTEGER       NOT NULL DEFAULT 0,
    latitude          DECIMAL(10, 7),
    longitude         DECIMAL(10, 7),
    installation_date DATE,
    last_maintenance  DATE,
    last_active       TIMESTAMPTZ,
    created_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_gateways_region  ON gateways(region_id);
CREATE INDEX idx_gateways_cluster ON gateways(cluster_id);
CREATE INDEX idx_gateways_status  ON gateways(status);

-- ─────────────────────────────────────────────
-- nodes
-- ─────────────────────────────────────────────
CREATE TABLE nodes (
    id                UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    node_code         VARCHAR(50)   NOT NULL UNIQUE,   -- e.g. "ND1CNSTN"
    name              VARCHAR(100)  NOT NULL,            -- e.g. "ND-2045"
    gateway_id        UUID          REFERENCES gateways(id) ON DELETE SET NULL,
    parent_node_id    UUID          REFERENCES nodes(id) ON DELETE SET NULL,
    region_id         UUID          NOT NULL REFERENCES regions(id),
    cluster_id        UUID          NOT NULL REFERENCES clusters(id),
    street            VARCHAR(200),
    device_model_id   UUID          REFERENCES device_models(id),
    status            device_status NOT NULL DEFAULT 'OFF',
    voltage           VARCHAR(20),
    load_capacity     VARCHAR(20),
    ip_rating         VARCHAR(20),
    last_action       VARCHAR(100),
    latitude          DECIMAL(10, 7),
    longitude         DECIMAL(10, 7),
    installation_date DATE,
    last_maintenance  DATE,
    last_active       TIMESTAMPTZ,
    created_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_nodes_gateway ON nodes(gateway_id);
CREATE INDEX idx_nodes_parent  ON nodes(parent_node_id);
CREATE INDEX idx_nodes_region  ON nodes(region_id);
CREATE INDEX idx_nodes_cluster ON nodes(cluster_id);
CREATE INDEX idx_nodes_status  ON nodes(status);

-- ─────────────────────────────────────────────
-- lights
-- ─────────────────────────────────────────────
CREATE TABLE lights (
    id                UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    light_code        VARCHAR(50)   NOT NULL UNIQUE,   -- e.g. "L001234"
    name              VARCHAR(100)  NOT NULL,            -- e.g. "SL-1023"
    node_id           UUID          REFERENCES nodes(id) ON DELETE SET NULL,
    region_id         UUID          NOT NULL REFERENCES regions(id),
    cluster_id        UUID          NOT NULL REFERENCES clusters(id),
    street            VARCHAR(200),
    device_model_id   UUID          REFERENCES device_models(id),
    status            device_status NOT NULL DEFAULT 'OFF',
    voltage           VARCHAR(20),
    power_rating      VARCHAR(20),
    ip_rating         VARCHAR(20),
    operation_hours   INTEGER       NOT NULL DEFAULT 0,
    latitude          DECIMAL(10, 7),
    longitude         DECIMAL(10, 7),
    installation_date DATE,
    last_maintenance  DATE,
    last_active       TIMESTAMPTZ,
    created_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_lights_node    ON lights(node_id);
CREATE INDEX idx_lights_region  ON lights(region_id);
CREATE INDEX idx_lights_cluster ON lights(cluster_id);
CREATE INDEX idx_lights_status  ON lights(status);

-- ─────────────────────────────────────────────
-- extenders
-- ─────────────────────────────────────────────
CREATE TABLE extenders (
    id                UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    extender_code     VARCHAR(50)   NOT NULL UNIQUE,   -- e.g. "EX001"
    name              VARCHAR(100)  NOT NULL,            -- e.g. "EXT-4501"
    node_id           UUID          REFERENCES nodes(id) ON DELETE SET NULL,
    region_id         UUID          NOT NULL REFERENCES regions(id),
    cluster_id        UUID          NOT NULL REFERENCES clusters(id),
    street            VARCHAR(200),
    device_model_id   UUID          REFERENCES device_models(id),
    status            device_status NOT NULL DEFAULT 'OFF',
    voltage           VARCHAR(20),
    load_capacity     VARCHAR(20),
    ip_rating         VARCHAR(20),
    operation_hours   INTEGER       NOT NULL DEFAULT 0,
    latitude          DECIMAL(10, 7),
    longitude         DECIMAL(10, 7),
    installation_date DATE,
    last_maintenance  DATE,
    last_active       TIMESTAMPTZ,
    created_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_extenders_node    ON extenders(node_id);
CREATE INDEX idx_extenders_region  ON extenders(region_id);
CREATE INDEX idx_extenders_cluster ON extenders(cluster_id);
CREATE INDEX idx_extenders_status  ON extenders(status);
```

---

### Scheduler Tables

```sql
-- ─────────────────────────────────────────────
-- schedules
-- ─────────────────────────────────────────────
CREATE TABLE schedules (
    id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    name        VARCHAR(150) NOT NULL,
    description TEXT,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- conditions  (one per schedule)
-- ─────────────────────────────────────────────
CREATE TYPE condition_action AS ENUM ('on', 'off');

CREATE TABLE conditions (
    id           UUID             PRIMARY KEY DEFAULT gen_random_uuid(),
    schedule_id  UUID             NOT NULL UNIQUE REFERENCES schedules(id) ON DELETE CASCADE,
    type         condition_action NOT NULL DEFAULT 'on',
    dur_years    SMALLINT         NOT NULL DEFAULT 0,
    dur_months   SMALLINT         NOT NULL DEFAULT 0,
    dur_days     SMALLINT         NOT NULL DEFAULT 0,
    dur_hours    SMALLINT         NOT NULL DEFAULT 0,
    dur_minutes  SMALLINT         NOT NULL DEFAULT 0,
    created_at   TIMESTAMPTZ      NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMPTZ      NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- time_pairs  (many per condition)
-- ─────────────────────────────────────────────
CREATE TYPE time_period AS ENUM ('AM', 'PM');

CREATE TABLE time_pairs (
    id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    condition_id UUID        NOT NULL REFERENCES conditions(id) ON DELETE CASCADE,
    on_time      TIME        NOT NULL,
    on_period    time_period NOT NULL DEFAULT 'AM',
    off_time     TIME        NOT NULL,
    off_period   time_period NOT NULL DEFAULT 'PM',
    sort_order   SMALLINT    NOT NULL DEFAULT 0
);

CREATE INDEX idx_time_pairs_condition ON time_pairs(condition_id);

-- ─────────────────────────────────────────────
-- schedule_nodes  (many-to-many junction)
-- ─────────────────────────────────────────────
CREATE TABLE schedule_nodes (
    schedule_id  UUID NOT NULL REFERENCES schedules(id) ON DELETE CASCADE,
    node_id      UUID NOT NULL REFERENCES nodes(id)     ON DELETE CASCADE,
    PRIMARY KEY (schedule_id, node_id)
);

CREATE INDEX idx_schedule_nodes_node ON schedule_nodes(node_id);
```

---

### User Management Tables

```sql
-- ─────────────────────────────────────────────
-- app_users  (facility / venue users)
-- ─────────────────────────────────────────────
CREATE TYPE app_user_type AS ENUM ('Registered', 'Guest', 'Blacklist');
CREATE TYPE designation   AS ENUM ('Student', 'Faculty', 'Staff');

CREATE TABLE app_users (
    id           UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
    name         VARCHAR(150)   NOT NULL,
    cnic         VARCHAR(20)    NOT NULL UNIQUE,
    email        VARCHAR(255)   NOT NULL UNIQUE,
    address      TEXT,
    venue        VARCHAR(200),
    designation  designation,
    user_type    app_user_type  NOT NULL DEFAULT 'Registered',
    host_id      UUID           REFERENCES app_users(id) ON DELETE SET NULL,
    max_cars     SMALLINT       NOT NULL DEFAULT 1,
    avatar_url   TEXT,
    comment      TEXT,
    is_active    BOOLEAN        NOT NULL DEFAULT TRUE,
    created_at   TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_app_users_type  ON app_users(user_type);
CREATE INDEX idx_app_users_host  ON app_users(host_id);
CREATE INDEX idx_app_users_email ON app_users(email);

-- ─────────────────────────────────────────────
-- phone_numbers
-- ─────────────────────────────────────────────
CREATE TABLE phone_numbers (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID        NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    number      VARCHAR(30) NOT NULL,
    sort_order  SMALLINT    NOT NULL DEFAULT 0
);

CREATE INDEX idx_phone_numbers_user ON phone_numbers(user_id);

-- ─────────────────────────────────────────────
-- vehicles
-- ─────────────────────────────────────────────
CREATE TABLE vehicles (
    id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id      UUID        NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    make         VARCHAR(50) NOT NULL,
    model        VARCHAR(50) NOT NULL,
    plate_number VARCHAR(20) NOT NULL,
    expiry_date  DATE,
    is_primary   BOOLEAN     NOT NULL DEFAULT FALSE,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_vehicles_user ON vehicles(user_id);

-- ─────────────────────────────────────────────
-- parking_assignments
-- ─────────────────────────────────────────────
CREATE TABLE parking_assignments (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID        NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    vehicle_id  UUID        REFERENCES vehicles(id) ON DELETE SET NULL,
    name        VARCHAR(150),
    parking_lot VARCHAR(100),
    block       VARCHAR(50),
    slots       SMALLINT    NOT NULL DEFAULT 1,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_parking_user    ON parking_assignments(user_id);
CREATE INDEX idx_parking_vehicle ON parking_assignments(vehicle_id);

-- ─────────────────────────────────────────────
-- dependents
-- ─────────────────────────────────────────────
CREATE TABLE dependents (
    id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID         NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    name        VARCHAR(150) NOT NULL,
    cnic        VARCHAR(20)  NOT NULL,
    avatar_url  TEXT,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_dependents_user ON dependents(user_id);

-- ─────────────────────────────────────────────
-- attachments  (PDF documents on user records)
-- ─────────────────────────────────────────────
CREATE TABLE attachments (
    id           UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id      UUID         NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    filename     VARCHAR(255) NOT NULL,
    file_url     TEXT         NOT NULL,
    uploaded_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_attachments_user ON attachments(user_id);
```

---

### Automatic `updated_at` Trigger

```sql
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

DO $$
DECLARE t TEXT;
BEGIN
    FOREACH t IN ARRAY ARRAY[
        'auth_users','gateways','nodes','lights','extenders',
        'schedules','conditions','app_users'
    ]
    LOOP
        EXECUTE format(
            'CREATE TRIGGER trg_%I_updated_at
             BEFORE UPDATE ON %I
             FOR EACH ROW EXECUTE FUNCTION set_updated_at()',
            t, t
        );
    END LOOP;
END;
$$;
```

---

## Table Relationship Summary

| Table               | Relates to                                       | Cardinality |
|---------------------|--------------------------------------------------|-------------|
| regions             | clusters, gateways, nodes, lights, extenders     | 1 → many    |
| clusters            | gateways, nodes, lights, extenders               | 1 → many    |
| device_models       | gateways, nodes, lights, extenders               | 1 → many    |
| gateways            | nodes                                            | 1 → many    |
| nodes               | nodes (self / parent)                            | 1 → many    |
| nodes               | lights                                           | 1 → many    |
| nodes               | extenders                                        | 1 → many    |
| schedules           | conditions                                       | 1 → 1       |
| conditions          | time_pairs                                       | 1 → many    |
| schedules ↔ nodes   | schedule_nodes (junction)                        | many → many |
| app_users           | app_users (self / host)                          | 1 → many    |
| app_users           | phone_numbers, vehicles, parking_assignments     | 1 → many    |
| app_users           | dependents, attachments                          | 1 → many    |
| auth_users          | refresh_tokens                                   | 1 → many    |

---

## Enum Reference

| Enum               | Values                            | Used In                              |
|--------------------|-----------------------------------|--------------------------------------|
| `device_type`      | Light, Node, Gateway, Extender    | device_models                        |
| `device_status`    | ON, OFF, FAULT, OFFLINE           | gateways, nodes, lights, extenders   |
| `condition_action` | on, off                           | conditions                           |
| `time_period`      | AM, PM                            | time_pairs                           |
| `user_role`        | admin, operator, viewer           | auth_users                           |
| `app_user_type`    | Registered, Guest, Blacklist      | app_users                            |
| `designation`      | Student, Faculty, Staff           | app_users                            |

---

## Seed Data

```sql
-- Regions
INSERT INTO regions (name, country, latitude, longitude) VALUES
  ('Islamabad',  'Pakistan', 33.6844, 73.0479),
  ('Rawalpindi', 'Pakistan', 33.5651, 73.0169),
  ('Lahore',     'Pakistan', 31.5204, 74.3587);

-- Clusters (Islamabad)
INSERT INTO clusters (name, region_id)
SELECT c.name, r.id
FROM (VALUES ('Red Zone'),('Blue Area'),('Green Zone'),('F-7 Sector'),('G-6 Sector')) AS c(name)
CROSS JOIN regions r WHERE r.name = 'Islamabad';

-- Device Models
INSERT INTO device_models (model_code, type, ip_rating, voltage, power_rating, req_current) VALUES
  ('SL-1234', 'Light',    'IP65', '220V', '150W', '0.5A');

INSERT INTO device_models (model_code, type, ip_rating, voltage, load_capacity) VALUES
  ('ND-2045', 'Node',     'IP65', '220V', '50W'),
  ('GW-3001', 'Gateway',  'IP65', '220V', '100W'),
  ('EX-4501', 'Extender', 'IP65', '220V', '100W');

-- Default admin account
INSERT INTO auth_users (email, password_hash, role, name) VALUES
  ('admin@inlights.ai', crypt('InLights@321', gen_salt('bf')), 'admin', 'Admin User');
```

---

## Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| UUIDs as PKs | Avoids sequential ID enumeration; safe for distributed inserts |
| `device_status` includes FAULT / OFFLINE | Supports future telemetry beyond simple ON/OFF |
| `conditions` is 1-to-1 with `schedules` (UNIQUE FK) | Each schedule has exactly one active condition |
| `schedule_nodes` junction table | One schedule controls many nodes; one node can belong to many schedules |
| `app_users` separate from `auth_users` | System operators are decoupled from facility/venue users |
| `nodes.parent_node_id` self-reference | Supports hierarchical node topologies (child nodes under parent nodes) |
| All timestamps as `TIMESTAMPTZ` | Stores UTC; avoids DST issues when server timezone changes |
| `ON DELETE SET NULL` on device FKs | Deleting a gateway/node does not cascade-delete all child devices |
