# Common SQL Queries for InLights

This file contains common SQL queries based on the InLights database schema defined in `DB.md`.

## 1. Fetching All Devices with Details
Get a list of all devices including their type, region, cluster, and street.

```sql
SELECT 
    d.device_id, 
    d.name, 
    dt.name AS type, 
    r.name AS region, 
    c.name AS cluster, 
    s.name AS street, 
    d.status
FROM devices d
JOIN device_types dt ON d.type_id = dt.id
JOIN streets s ON d.street_id = s.id
JOIN clusters c ON s.cluster_id = c.id
JOIN regions r ON c.region_id = r.id;
```

## 2. Get All Lights Linked to a Specific Node
Replace `'ND1CNSTN'` with the target Node ID.

```sql
SELECT 
    l.device_id AS light_uuid,
    d_light.device_id AS light_id,
    d_light.status,
    l.power_rating
FROM devices d_node
JOIN device_relationships dr ON d_node.id = dr.parent_device_id
JOIN devices d_light ON dr.child_device_id = d_light.id
JOIN lights l ON d_light.id = l.device_id
WHERE d_node.device_id = 'ND1CNSTN' 
  AND dr.relationship_type = 'Node-to-Light';
```

## 3. Get Assigned Schedules for a Device
Find all schedules assigned to a specific device.

```sql
SELECT 
    d.device_id, 
    sch.name AS schedule_name, 
    sch.config
FROM devices d
JOIN device_schedules ds ON d.id = ds.device_id
JOIN schedules sch ON ds.schedule_id = sch.id
WHERE d.device_id = 'ND1CNSTN';
```

## 4. Get Recent Activity Logs for a Gateway
Fetch the last 10 events for a specific gateway.

```sql
SELECT 
    al.event_type, 
    al.description, 
    al.severity, 
    al.occurred_at
FROM activity_logs al
JOIN devices d ON al.device_id = d.id
WHERE d.device_id = 'GW1CNST'
ORDER BY al.occurred_at DESC
LIMIT 10;
```

## 5. Insert a New Light and Link to a Node
Example of adding a new light and creating the relationship in one transaction.

```sql
BEGIN;

-- 1. Insert into base devices table
INSERT INTO devices (device_id, type_id, street_id, name, status, installation_date)
VALUES (
    'L009999', 
    (SELECT id FROM device_types WHERE name = 'Light'),
    (SELECT id FROM streets WHERE name = 'Constitution Ave' LIMIT 1),
    'SL-9999', 
    'OFF', 
    CURRENT_DATE
) RETURNING id INTO new_light_id;

-- 2. Insert into lights-specific table
INSERT INTO lights (device_id, power_rating, operation_hours)
VALUES (new_light_id, '150W', '0 hrs');

-- 3. Link to existing Node
INSERT INTO device_relationships (parent_device_id, child_device_id, relationship_type)
VALUES (
    (SELECT id FROM devices WHERE device_id = 'ND1CNSTN'),
    new_light_id,
    'Node-to-Light'
);

COMMIT;
```

## 6. Count Devices per Status in a Region
Summary report for a specific region.

```sql
SELECT 
    d.status, 
    COUNT(*) as count
FROM devices d
JOIN streets s ON d.street_id = s.id
JOIN clusters c ON s.cluster_id = c.id
JOIN regions r ON c.region_id = r.id
WHERE r.name = 'Islamabad'
GROUP BY d.status;
```
