-- InLights Database Setup Script
-- Database: PostgreSQL

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Create Lookup Tables
CREATE TABLE regions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL UNIQUE
);

CREATE TABLE clusters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    region_id UUID REFERENCES regions(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    UNIQUE(region_id, name)
);

CREATE TABLE streets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cluster_id UUID REFERENCES clusters(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    UNIQUE(cluster_id, name)
);

CREATE TABLE device_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(50) NOT NULL UNIQUE -- 'Light', 'Node', 'Gateway', 'Extender'
);

-- 3. Core Device Table
CREATE TABLE devices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    device_id VARCHAR(50) NOT NULL UNIQUE,
    type_id UUID REFERENCES device_types(id),
    street_id UUID REFERENCES streets(id),
    name VARCHAR(255),
    status VARCHAR(20) DEFAULT 'OFF',
    last_active TIMESTAMP WITH TIME ZONE,
    installation_date DATE,
    last_maintenance DATE,
    voltage VARCHAR(50),
    ip_rating VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Device-Specific Tables (Extensions)
CREATE TABLE lights (
    device_id UUID PRIMARY KEY REFERENCES devices(id) ON DELETE CASCADE,
    power_rating VARCHAR(50),
    operation_hours VARCHAR(50),
    required_current VARCHAR(50),
    required_current_variation VARCHAR(50)
);

CREATE TABLE nodes (
    device_id UUID PRIMARY KEY REFERENCES devices(id) ON DELETE CASCADE,
    load_capacity VARCHAR(50)
);

CREATE TABLE gateways (
    device_id UUID PRIMARY KEY REFERENCES devices(id) ON DELETE CASCADE,
    operation_hours VARCHAR(50),
    devices_connected INTEGER DEFAULT 0
);

-- 5. Relationships (Parent-Child)
CREATE TABLE device_relationships (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    parent_device_id UUID REFERENCES devices(id) ON DELETE CASCADE,
    child_device_id UUID REFERENCES devices(id) ON DELETE CASCADE,
    relationship_type VARCHAR(50), -- 'Gateway-to-Node', 'Node-to-Light'
    CHECK (parent_device_id <> child_device_id)
);

-- 6. Scheduling System
CREATE TABLE schedules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    config JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE device_schedules (
    device_id UUID REFERENCES devices(id) ON DELETE CASCADE,
    schedule_id UUID REFERENCES schedules(id) ON DELETE CASCADE,
    PRIMARY KEY (device_id, schedule_id)
);

-- 7. Logging
CREATE TABLE activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    device_id UUID REFERENCES devices(id) ON DELETE SET NULL,
    event_type VARCHAR(100) NOT NULL,
    description TEXT,
    severity VARCHAR(20) DEFAULT 'info',
    occurred_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. Seed Initial Data (Optional)
INSERT INTO device_types (name) VALUES ('Light'), ('Node'), ('Gateway'), ('Extender');
