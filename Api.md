# InLights Street Lighting Management — API Documentation

**Base URL:** `https://api.inlights.ai/v1`  
**Auth:** Bearer token in `Authorization` header  
**Content-Type:** `application/json`

---

## Table of Contents

1. [Authentication](#1-authentication)
2. [Dashboard](#2-dashboard)
3. [Inventory — Lights](#3-inventory--lights)
4. [Inventory — Nodes](#4-inventory--nodes)
5. [Inventory — Gateways](#5-inventory--gateways)
6. [Inventory — Extenders](#6-inventory--extenders)
7. [Scheduler](#7-scheduler)
8. [User Management](#8-user-management)

---

## 1. Authentication

### POST `/auth/login`

Authenticate a user and receive an access token.

**Request Body**
```json
{
  "email": "admin@inlights.ai",
  "password": "InLights@321"
}
```

**Response `200 OK`**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "usr_001",
    "name": "Admin User",
    "email": "admin@inlights.ai",
    "role": "admin",
    "avatar": "https://ui-avatars.com/api/?name=Admin+User"
  }
}
```

**Response `401 Unauthorized`**
```json
{
  "error": "Invalid email or password"
}
```

---

### POST `/auth/logout`

Invalidate the current session token.

**Headers:** `Authorization: Bearer <token>`

**Response `200 OK`**
```json
{
  "message": "Logged out successfully"
}
```

---

## 2. Dashboard

### GET `/dashboard/stats`

Returns aggregated statistics for the dashboard stat cards.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters**
| Parameter | Type   | Description                              |
|-----------|--------|------------------------------------------|
| region    | string | Filter by region (e.g., `Islamabad`)     |
| cluster   | string | Filter by cluster (e.g., `Red Zone`)     |

**Response `200 OK`**
```json
{
  "lights": {
    "total": 120,
    "on": 98,
    "off": 22,
    "on_percentage": 81.7,
    "off_percentage": 18.3,
    "change_from_last_month": 3.2
  },
  "nodes": {
    "total": 40,
    "active": 37,
    "inactive": 3,
    "active_percentage": 92.5,
    "inactive_percentage": 7.5,
    "change_from_last_week": -1.0
  },
  "system_operational_percentage": 87.1,
  "system_change_from_last_week": 2.5
}
```

---

### GET `/dashboard/devices`

Returns all devices with location data for rendering on the map.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters**
| Parameter | Type   | Description                                       |
|-----------|--------|---------------------------------------------------|
| status    | string | `ON`, `OFF`, or omit for all                     |
| type      | string | `Light`, `Node`, `Gateway`, `Extender`, or omit  |
| cluster   | string | Filter by cluster name                            |
| region    | string | Filter by region name                             |

**Response `200 OK`**
```json
{
  "devices": [
    {
      "id": "L001234",
      "name": "SL-1023",
      "type": "Light",
      "status": "ON",
      "region": "Islamabad",
      "cluster": "Red Zone",
      "street": "Constitution Ave",
      "coordinates": {
        "latitude": 33.7294,
        "longitude": 73.0931
      }
    }
  ],
  "total": 1
}
```

---

### GET `/dashboard/sun-times`

Returns today's sunrise and sunset times for the configured region.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters**
| Parameter | Type   | Description                          |
|-----------|--------|--------------------------------------|
| region    | string | Region name (e.g., `Islamabad`)      |
| date      | string | ISO date, defaults to today          |

**Response `200 OK`**
```json
{
  "date": "2026-05-11",
  "region": "Islamabad",
  "sunrise": "05:14",
  "sunset": "19:32"
}
```

---

## 3. Inventory — Lights

### GET `/inventory/lights`

Returns a paginated list of all lights.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters**
| Parameter | Type    | Description                          |
|-----------|---------|--------------------------------------|
| status    | string  | `ON` or `OFF`                        |
| cluster   | string  | Filter by cluster                    |
| region    | string  | Filter by region                     |
| search    | string  | Search by name or ID                 |
| page      | integer | Page number, default `1`             |
| limit     | integer | Items per page, default `20`         |

**Response `200 OK`**
```json
{
  "data": [
    {
      "lightid": "L001234",
      "name": "SL-1023",
      "status": "ON",
      "region": "Islamabad",
      "cluster": "Red Zone",
      "street": "Constitution Ave",
      "voltage": "220V",
      "power_rating": "150W",
      "ip_rating": "IP65",
      "operation_hours": 1200,
      "installation_date": "2024-01-15",
      "last_maintenance": "2024-01-20",
      "last_active": "2026-05-11T12:45:00Z",
      "coordinates": {
        "latitude": 33.7294,
        "longitude": 73.0931
      },
      "linked_device": {
        "node_id": "ND1CNSTN",
        "gateway_id": "",
        "light_count": 2,
        "current": "5.9A"
      }
    }
  ],
  "pagination": {
    "total": 120,
    "page": 1,
    "limit": 20,
    "total_pages": 6
  }
}
```

---

### GET `/inventory/lights/:lightId`

Returns full details for a single light.

**Headers:** `Authorization: Bearer <token>`

**Response `200 OK`**  
Same shape as a single item in the list above.

**Response `404 Not Found`**
```json
{ "error": "Light not found" }
```

---

### POST `/inventory/lights`

Register a new light device.

**Headers:** `Authorization: Bearer <token>`

**Request Body**
```json
{
  "name": "SL-1023",
  "installation_location": "Constitution Ave, Red Zone",
  "cluster": "Red Zone",
  "region": "Islamabad",
  "street": "Constitution Ave",
  "coordinates": {
    "latitude": 33.7294,
    "longitude": 73.0931
  },
  "installation_date": "2024-01-15",
  "device_model": "SL-1234",
  "linked_node_id": "ND1CNSTN"
}
```

**Response `201 Created`**
```json
{
  "lightid": "L009999",
  "name": "SL-1023",
  "status": "OFF",
  "message": "Light registered successfully"
}
```

---

### POST `/inventory/lights/:lightId/status`

Toggle a light ON or OFF.

**Headers:** `Authorization: Bearer <token>`

**Request Body**
```json
{
  "status": "ON"
}
```

**Response `200 OK`**
```json
{
  "lightid": "L001234",
  "status": "ON",
  "updated_at": "2026-05-11T14:00:00Z"
}
```

---

## 4. Inventory — Nodes

### GET `/inventory/nodes`

Returns a paginated list of all nodes.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters**
| Parameter | Type    | Description                          |
|-----------|---------|--------------------------------------|
| status    | string  | `ON` or `OFF`                        |
| cluster   | string  | Filter by cluster                    |
| region    | string  | Filter by region                     |
| search    | string  | Search by name or ID                 |
| page      | integer | Page number, default `1`             |
| limit     | integer | Items per page, default `20`         |

**Response `200 OK`**
```json
{
  "data": [
    {
      "nodeid": "ND1CNSTN",
      "name": "ND-2045",
      "status": "ON",
      "region": "Islamabad",
      "cluster": "Red Zone",
      "street": "Constitution Ave",
      "voltage": "220V",
      "load_capacity": "50V",
      "ip_rating": "IP65",
      "schedule": "Daily Scheduler",
      "last_action": "None",
      "installation_date": "2024-01-15",
      "last_maintenance": "2024-01-20",
      "last_active": "2026-05-11T12:45:00Z",
      "coordinates": {
        "latitude": 33.7294,
        "longitude": 73.0931
      },
      "linked_device": {
        "parent_node_id": "",
        "gateway_id": "GW1CNST",
        "light_ids": ["L001234", "L001235"],
        "current": "1.9A"
      }
    }
  ],
  "pagination": {
    "total": 40,
    "page": 1,
    "limit": 20,
    "total_pages": 2
  }
}
```

---

### GET `/inventory/nodes/:nodeId`

Returns full details for a single node.

**Headers:** `Authorization: Bearer <token>`

**Response `200 OK`**  
Same shape as a single item in the list above.

---

### POST `/inventory/nodes`

Register a new node device.

**Headers:** `Authorization: Bearer <token>`

**Request Body**
```json
{
  "name": "ND-2045",
  "installation_location": "Constitution Ave, Red Zone",
  "cluster": "Red Zone",
  "region": "Islamabad",
  "street": "Constitution Ave",
  "coordinates": {
    "latitude": 33.7294,
    "longitude": 73.0931
  },
  "installation_date": "2024-01-15",
  "device_model": "ND-2045",
  "linked_gateway_id": "GW1CNST",
  "linked_light_ids": ["L001234", "L001235"],
  "linked_child_node_ids": []
}
```

**Response `201 Created`**
```json
{
  "nodeid": "ND9NEWST",
  "name": "ND-2045",
  "status": "OFF",
  "message": "Node registered successfully"
}
```

---

### POST `/inventory/nodes/:nodeId/status`

Toggle a node ON or OFF.

**Headers:** `Authorization: Bearer <token>`

**Request Body**
```json
{
  "status": "ON"
}
```

**Response `200 OK`**
```json
{
  "nodeid": "ND1CNSTN",
  "status": "ON",
  "updated_at": "2026-05-11T14:00:00Z"
}
```

---

## 5. Inventory — Gateways

### GET `/inventory/gateways`

Returns a paginated list of all gateways.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters**
| Parameter | Type    | Description                          |
|-----------|---------|--------------------------------------|
| status    | string  | `ON` or `OFF`                        |
| cluster   | string  | Filter by cluster                    |
| region    | string  | Filter by region                     |
| search    | string  | Search by name or ID                 |
| page      | integer | Page number, default `1`             |
| limit     | integer | Items per page, default `20`         |

**Response `200 OK`**
```json
{
  "data": [
    {
      "sensorid": "GW1CNST",
      "name": "GW-3001",
      "status": "ON",
      "region": "Islamabad",
      "cluster": "Red Zone",
      "street": "Constitution Ave",
      "voltage": "220V",
      "load_capacity": "100W",
      "ip_rating": "IP65",
      "operation_hours": 1200,
      "device_connected": 4,
      "installation_date": "2024-01-15",
      "last_maintenance": "2024-01-20",
      "last_active": "2026-05-11T12:45:00Z",
      "coordinates": {
        "latitude": 33.7294,
        "longitude": 73.0931
      },
      "linked_device": {
        "node_ids": ["ND1CNST", "ND2CNST"],
        "gateway_label": "Gateway 1",
        "light_label": "Light 2",
        "current": "5.9A"
      }
    }
  ],
  "pagination": {
    "total": 10,
    "page": 1,
    "limit": 20,
    "total_pages": 1
  }
}
```

---

### GET `/inventory/gateways/:gatewayId`

Returns full details for a single gateway.

**Headers:** `Authorization: Bearer <token>`

---

### POST `/inventory/gateways`

Register a new gateway device.

**Headers:** `Authorization: Bearer <token>`

**Request Body**
```json
{
  "name": "GW-3001",
  "installation_location": "Constitution Ave, Red Zone",
  "cluster": "Red Zone",
  "region": "Islamabad",
  "street": "Constitution Ave",
  "coordinates": {
    "latitude": 33.7294,
    "longitude": 73.0931
  },
  "installation_date": "2024-01-15",
  "device_model": "GW-3001",
  "linked_node_ids": ["ND1CNST", "ND2CNST"]
}
```

**Response `201 Created`**
```json
{
  "sensorid": "GW9NEWST",
  "name": "GW-3001",
  "status": "OFF",
  "message": "Gateway registered successfully"
}
```

---

### POST `/inventory/gateways/:gatewayId/status`

Toggle a gateway ON or OFF.

**Headers:** `Authorization: Bearer <token>`

**Request Body**
```json
{
  "status": "ON"
}
```

**Response `200 OK`**
```json
{
  "sensorid": "GW1CNST",
  "status": "ON",
  "updated_at": "2026-05-11T14:00:00Z"
}
```

---

## 6. Inventory — Extenders

### GET `/inventory/extenders`

Returns a paginated list of all extenders.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters**
| Parameter | Type    | Description                          |
|-----------|---------|--------------------------------------|
| status    | string  | `ON` or `OFF`                        |
| cluster   | string  | Filter by cluster                    |
| region    | string  | Filter by region                     |
| search    | string  | Search by name or ID                 |
| page      | integer | Page number, default `1`             |
| limit     | integer | Items per page, default `20`         |

**Response `200 OK`**
```json
{
  "data": [
    {
      "extenderid": "EX001",
      "name": "EXT-4501",
      "status": "ON",
      "region": "Islamabad",
      "cluster": "Red Zone",
      "street": "Constitution Ave",
      "voltage": "220V",
      "load_capacity": "100W",
      "ip_rating": "IP65",
      "operation_hours": 1200,
      "installation_date": "2024-01-15",
      "last_maintenance": "2024-01-20",
      "last_active": "2026-05-11T12:45:00Z",
      "coordinates": {
        "latitude": 33.7294,
        "longitude": 73.0931
      },
      "linked_device": {
        "node_ids": ["ND1CNST"],
        "gateway_label": "Gateway 1",
        "light_label": "Light 2",
        "current": "5.9A"
      }
    }
  ],
  "pagination": {
    "total": 8,
    "page": 1,
    "limit": 20,
    "total_pages": 1
  }
}
```

---

### GET `/inventory/extenders/:extenderId`

Returns full details for a single extender.

**Headers:** `Authorization: Bearer <token>`

---

### POST `/inventory/extenders`

Register a new extender device.

**Headers:** `Authorization: Bearer <token>`

**Request Body**
```json
{
  "name": "EXT-4501",
  "installation_location": "Constitution Ave, Red Zone",
  "cluster": "Red Zone",
  "region": "Islamabad",
  "street": "Constitution Ave",
  "coordinates": {
    "latitude": 33.7294,
    "longitude": 73.0931
  },
  "installation_date": "2024-01-15",
  "device_model": "EX-4501",
  "linked_node_ids": ["ND1CNST"]
}
```

**Response `201 Created`**
```json
{
  "extenderid": "EX009",
  "name": "EXT-4501",
  "status": "OFF",
  "message": "Extender registered successfully"
}
```

---

### POST `/inventory/extenders/:extenderId/status`

Toggle an extender ON or OFF.

**Headers:** `Authorization: Bearer <token>`

**Request Body**
```json
{
  "status": "ON"
}
```

**Response `200 OK`**
```json
{
  "extenderid": "EX001",
  "status": "ON",
  "updated_at": "2026-05-11T14:00:00Z"
}
```

---

## 7. Scheduler

### GET `/scheduler/schedules`

Returns all schedules.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters**
| Parameter | Type   | Description               |
|-----------|--------|---------------------------|
| search    | string | Search by schedule name   |

**Response `200 OK`**
```json
{
  "data": [
    {
      "id": "sch_001",
      "name": "Daily Scheduler",
      "description": "Standard daily on/off schedule",
      "condition": {
        "id": "cond_001",
        "type": "on",
        "duration": {
          "years": 0,
          "months": 1,
          "days": 0,
          "hours": 0,
          "minutes": 0
        },
        "time_pairs": [
          {
            "id": 1,
            "on": { "time": "05:00", "period": "AM" },
            "off": { "time": "07:00", "period": "AM" }
          },
          {
            "id": 2,
            "on": { "time": "06:00", "period": "PM" },
            "off": { "time": "11:00", "period": "PM" }
          }
        ]
      },
      "node_ids": ["ND1CNSTN", "ND2CNSTN"]
    }
  ],
  "total": 1
}
```

---

### GET `/scheduler/schedules/:scheduleId`

Returns details for a single schedule.

**Headers:** `Authorization: Bearer <token>`

**Response `200 OK`**  
Same shape as a single item in the list above.

---

### POST `/scheduler/schedules`

Create a new schedule.

**Headers:** `Authorization: Bearer <token>`

**Request Body**
```json
{
  "name": "Daily Scheduler",
  "description": "Standard daily on/off schedule",
  "condition": {
    "type": "on",
    "duration": {
      "years": 0,
      "months": 1,
      "days": 0,
      "hours": 0,
      "minutes": 0
    },
    "time_pairs": [
      {
        "on": { "time": "05:00", "period": "AM" },
        "off": { "time": "07:00", "period": "AM" }
      }
    ]
  },
  "node_ids": ["ND1CNSTN"]
}
```

**Response `201 Created`**
```json
{
  "id": "sch_002",
  "name": "Daily Scheduler",
  "message": "Schedule created successfully"
}
```

---

### POST `/scheduler/schedules/:scheduleId`

Update an existing schedule (full replace).

**Headers:** `Authorization: Bearer <token>`

**Request Body** — Same shape as POST `/scheduler/schedules`

**Response `200 OK`**
```json
{
  "id": "sch_001",
  "name": "Daily Scheduler",
  "message": "Schedule updated successfully"
}
```

---

### POST `/scheduler/schedules/:scheduleId/delete`

Delete a schedule.

**Headers:** `Authorization: Bearer <token>`

**Response `200 OK`**
```json
{
  "message": "Schedule deleted successfully"
}
```

---

### POST `/scheduler/schedules/:scheduleId/nodes`

Link or unlink nodes from a schedule.

**Headers:** `Authorization: Bearer <token>`

**Request Body**
```json
{
  "node_ids": ["ND1CNSTN", "ND2CNSTN"]
}
```

**Response `200 OK`**
```json
{
  "id": "sch_001",
  "node_ids": ["ND1CNSTN", "ND2CNSTN"],
  "message": "Nodes linked successfully"
}
```

---

## 8. User Management

### GET `/users`

Returns a paginated list of all users.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters**
| Parameter  | Type    | Description                                  |
|------------|---------|----------------------------------------------|
| search     | string  | Search by name or CNIC                       |
| user_type  | string  | `Registered`, `Guest`, or `Blacklist`        |
| from_date  | string  | ISO date filter start                        |
| to_date    | string  | ISO date filter end                          |
| page       | integer | Page number, default `1`                     |
| limit      | integer | Items per page, default `20`                 |

**Response `200 OK`**
```json
{
  "data": [
    {
      "id": "usr_101",
      "name": "Ali Khan",
      "cnic": "42101-1234567-1",
      "email": "ali@example.com",
      "address": "House 5, Street 3, Islamabad",
      "venue": "Main Campus",
      "designation": "Faculty",
      "user_type": "Registered",
      "phone_numbers": ["+92-300-1234567"],
      "avatar": "https://ui-avatars.com/api/?name=Ali+Khan",
      "created_at": "2024-01-15T09:00:00Z"
    }
  ],
  "pagination": {
    "total": 250,
    "page": 1,
    "limit": 20,
    "total_pages": 13
  }
}
```

---

### GET `/users/:userId`

Returns full details for a single user including vehicles, parking, and dependents.

**Headers:** `Authorization: Bearer <token>`

**Response `200 OK`**
```json
{
  "id": "usr_101",
  "name": "Ali Khan",
  "cnic": "42101-1234567-1",
  "email": "ali@example.com",
  "address": "House 5, Street 3, Islamabad",
  "venue": "Main Campus",
  "designation": "Faculty",
  "user_type": "Registered",
  "host_id": null,
  "phone_numbers": ["+92-300-1234567"],
  "avatar": "https://ui-avatars.com/api/?name=Ali+Khan",
  "max_cars_in_facility": 2,
  "vehicles": [
    {
      "id": "veh_001",
      "make": "2022",
      "model": "2022",
      "plate_number": "ABC-123",
      "expiry_date": "2026-12-31",
      "is_primary": true
    }
  ],
  "parking_assignments": [
    {
      "id": "park_001",
      "name": "Primary Spot",
      "parking": "Lot A",
      "block": "Block A",
      "slots": 1,
      "vehicle_id": "veh_001"
    }
  ],
  "dependents": [
    {
      "id": "dep_001",
      "name": "Sara Khan",
      "cnic": "42101-7654321-2",
      "avatar": "https://cdn.example.com/avatars/dep_001.jpg"
    }
  ],
  "comments": "Regular faculty member",
  "attachments": [
    {
      "id": "att_001",
      "filename": "policy_agreement.pdf",
      "url": "https://cdn.example.com/attachments/att_001.pdf"
    }
  ],
  "created_at": "2024-01-15T09:00:00Z"
}
```

---

### POST `/users`

Create a new user.

**Headers:** `Authorization: Bearer <token>`  
**Content-Type:** `multipart/form-data` (due to file uploads)

**Form Fields**
| Field              | Type           | Required | Description                                  |
|--------------------|----------------|----------|----------------------------------------------|
| name               | string         | Yes      | Full name                                    |
| cnic               | string         | Yes      | CNIC / Passport number                       |
| email              | string         | Yes      | Email address                                |
| address            | string         | No       | Physical address                             |
| venue              | string         | No       | Venue / facility location                    |
| designation        | string         | Yes      | `Student`, `Faculty`, or `Staff`             |
| user_type          | string         | Yes      | `Registered`, `Guest`, or `Blacklist`        |
| host_id            | string         | No       | Required if `user_type` is `Guest`           |
| phone_numbers      | string[]       | No       | JSON array of phone numbers                  |
| max_cars           | integer        | No       | Max vehicles allowed in facility             |
| avatar             | file (image)   | No       | Profile photo                                |
| vehicles           | string (JSON)  | No       | JSON array of vehicle objects                |
| parking_assignments| string (JSON)  | No       | JSON array of parking assignment objects     |
| dependents         | string (JSON)  | No       | JSON array of dependent objects              |
| comment            | string         | No       | Free-text comment                            |
| attachments        | file[] (pdf)   | No       | PDF document attachments                     |

**Vehicle Object (JSON)**
```json
{
  "make": "2022",
  "model": "2022",
  "plate_number": "ABC-123",
  "expiry_date": "2026-12-31"
}
```

**Parking Assignment Object (JSON)**
```json
{
  "name": "Primary Spot",
  "parking": "Lot A",
  "block": "Block A",
  "slots": 1,
  "vehicle_plate": "ABC-123"
}
```

**Dependent Object (JSON)**
```json
{
  "name": "Sara Khan",
  "cnic": "42101-7654321-2"
}
```

**Response `201 Created`**
```json
{
  "id": "usr_201",
  "name": "Ali Khan",
  "message": "User created successfully"
}
```

---

### GET `/users/hosts`

Returns a list of users eligible to be assigned as hosts (for Guest user creation).

**Headers:** `Authorization: Bearer <token>`

**Response `200 OK`**
```json
{
  "data": [
    { "id": "usr_101", "name": "Ali Khan" },
    { "id": "usr_102", "name": "Sara Ahmed" },
    { "id": "usr_103", "name": "John Doe" }
  ]
}
```

---

## Error Responses

All endpoints use standard HTTP status codes. Error bodies follow this shape:

```json
{
  "error": "Human-readable error message",
  "code": "MACHINE_READABLE_CODE"
}
```

| Status | Meaning                                             |
|--------|-----------------------------------------------------|
| 400    | Bad Request — invalid or missing fields             |
| 401    | Unauthorized — missing or expired token             |
| 403    | Forbidden — insufficient permissions                |
| 404    | Not Found — resource does not exist                 |
| 422    | Unprocessable Entity — validation failed            |
| 500    | Internal Server Error                               |

---

## Lookup / Reference Data

### GET `/lookup/clusters`

Returns all available cluster names (used to populate dropdowns).

**Response `200 OK`**
```json
{
  "data": ["Red Zone", "Blue Area", "Green Zone"]
}
```

---

### GET `/lookup/regions`

Returns all available region names.

**Response `200 OK`**
```json
{
  "data": ["Islamabad", "Rawalpindi", "Lahore"]
}
```

---

### GET `/lookup/device-models`

Returns catalog of available device models (used in Add Device forms).

**Response `200 OK`**
```json
{
  "data": [
    {
      "model": "SL-1234",
      "type": "Light",
      "ip_rating": "IP65",
      "power_rating": "150W",
      "voltage": "220V",
      "required_current": "0.5A"
    },
    {
      "model": "ND-2045",
      "type": "Node",
      "ip_rating": "IP65",
      "load_capacity": "50V",
      "voltage": "220V"
    },
    {
      "model": "GW-3001",
      "type": "Gateway",
      "ip_rating": "IP65",
      "load_capacity": "100W",
      "voltage": "220V"
    },
    {
      "model": "EX-4501",
      "type": "Extender",
      "ip_rating": "IP65",
      "load_capacity": "100W",
      "voltage": "220V"
    }
  ]
}
```
