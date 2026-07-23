// Hand-authored types for the live InLights Supabase backend.
// Source of truth: backend/.env.local (schema dump) + street-lights-main firmware.
// The whole real backend is these 4 tables + node_history.
//
// NOTE: the Row types are `type` aliases (not `interface`) on purpose — supabase-js
// constrains table rows to `Record<string, unknown>`, which object-literal type
// aliases satisfy but interfaces do not.

export type NodeRow = {
  id: string; // 4-digit hardware id, e.g. "0001"
  relay: number; // 0 = off, 1 = on
  fault: number; // 0 = none, 1/2 = partial/both, 3+ = other
  last_seen: string | null; // ISO timestamptz
  on_time: string | null; // "HH:MM:SS" — per-node custom schedule (null = follow global)
  off_time: string | null;
  type: string | null; // "node" | "transformer"
  // Registry metadata (migration 0002_inventory.sql) — all nullable.
  name: string | null;
  node_code: string | null;
  region_id: string | null;
  cluster_id: string | null;
  street: string | null;
  device_model_id: string | null;
  gateway_id: string | null;
  parent_node_id: string | null;
  voltage: string | null;
  load_capacity: string | null;
  ip_rating: string | null;
  installation_date: string | null;
  last_maintenance: string | null;
  latitude: number | null;
  longitude: number | null;
  created_at: string | null;
};

export type InventoryRow = {
  id: string;
  // The gateway firmware still upserts 'extender' heartbeats, so this stays.
  type: "gateway" | "extender" | null;
  last_seen: string | null;
  metadata: Record<string, unknown> | null;
  // Registry metadata (migration 0002_inventory.sql) — all nullable.
  name: string | null;
  device_code: string | null;
  region_id: string | null;
  cluster_id: string | null;
  street: string | null;
  device_model_id: string | null;
  node_id: string | null;
  voltage: string | null;
  load_capacity: string | null;
  ip_rating: string | null;
  operation_hours: number | null;
  device_connected: number | null;
  latitude: number | null;
  longitude: number | null;
  installation_date: string | null;
  last_maintenance: string | null;
};

export type CommandRow = {
  id: number;
  target_id: string; // node id | "0000" (broadcast) | "SCHED"
  action: number; // 0/1 relay · 40-1000 watts · 99 schedule-refresh
  executed: boolean | null;
  created_at: string | null;
};

export type SystemSettingsRow = {
  id: number; // always 1
  on_time: string | null;
  off_time: string | null;
  updated_at: string | null;
  /** Heartbeat (ms epoch) telling the gateway a dashboard is actively watching.
   *  0 = stop collecting node telemetry. Kept fresh every 10s while "Show Data"
   *  is on — this is what makes the nodes wake up and report. */
  dashboard_active_epoch: number | null;
};

export type NodeHistoryRow = {
  id: number;
  node_id: string;
  relay: number | null;
  fault: number | null;
  reported_at: string | null;
};

// ── Rich scheduler (migration 0001_scheduler.sql) ────────────────────────────

export type ScheduleRow = {
  id: string;
  name: string;
  description: string | null;
  created_at: string | null;
  updated_at: string | null;
};

export type ConditionRow = {
  id: string;
  schedule_id: string;
  type: string; // 'on' | 'off'
  dur_years: number;
  dur_months: number;
  dur_days: number;
  dur_hours: number;
  dur_minutes: number;
  created_at: string | null;
};

export type TimePairRow = {
  id: string;
  condition_id: string;
  on_time: string; // 24h "HH:MM:SS"
  off_time: string;
  sort_order: number;
};

export type ScheduleNodeRow = {
  schedule_id: string;
  node_id: string;
};

// ── Inventory registry (migration 0002_inventory.sql) ────────────────────────

export type RegionRow = {
  id: string;
  name: string;
  country: string | null;
  latitude: number | null;
  longitude: number | null;
};

export type ClusterRow = {
  id: string;
  name: string;
  region_id: string | null;
};

export type DeviceModelRow = {
  id: string;
  model_code: string;
  type: string;
  ip_rating: string | null;
  voltage: string | null;
  power_rating: string | null;
  load_capacity: string | null;
  req_current: string | null;
};

export type LightRow = {
  id: string;
  light_code: string | null;
  name: string | null;
  node_id: string | null;
  region_id: string | null;
  cluster_id: string | null;
  street: string | null;
  device_model_id: string | null;
  status: string | null;
  voltage: string | null;
  power_rating: string | null;
  ip_rating: string | null;
  operation_hours: number | null;
  latitude: number | null;
  longitude: number | null;
  installation_date: string | null;
  last_maintenance: string | null;
};

type Empty = { [_ in never]: never };

export type Database = {
  public: {
    Tables: {
      nodes: {
        Row: NodeRow;
        Insert: {
          id: string;
          relay?: number;
          fault?: number;
          last_seen?: string | null;
          on_time?: string | null;
          off_time?: string | null;
          type?: string | null;
        };
        Update: Partial<NodeRow>;
        Relationships: [];
      };
      inventory: {
        Row: InventoryRow;
        Insert: {
          id: string;
          type?: "gateway" | "extender" | null;
          last_seen?: string | null;
          metadata?: Record<string, unknown> | null;
        };
        Update: Partial<InventoryRow>;
        Relationships: [];
      };
      commands: {
        Row: CommandRow;
        Insert: {
          target_id: string;
          action: number;
          executed?: boolean | null;
          created_at?: string | null;
        };
        Update: Partial<CommandRow>;
        Relationships: [];
      };
      system_settings: {
        Row: SystemSettingsRow;
        Insert: {
          id: number;
          on_time?: string | null;
          off_time?: string | null;
          updated_at?: string | null;
          dashboard_active_epoch?: number | null;
        };
        Update: Partial<SystemSettingsRow>;
        Relationships: [];
      };
      node_history: {
        Row: NodeHistoryRow;
        Insert: {
          node_id: string;
          relay?: number | null;
          fault?: number | null;
          reported_at?: string | null;
        };
        Update: Partial<NodeHistoryRow>;
        Relationships: [];
      };
      schedules: {
        Row: ScheduleRow;
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          updated_at?: string | null;
        };
        Update: Partial<ScheduleRow>;
        Relationships: [];
      };
      conditions: {
        Row: ConditionRow;
        Insert: {
          id?: string;
          schedule_id: string;
          type?: string;
          dur_years?: number;
          dur_months?: number;
          dur_days?: number;
          dur_hours?: number;
          dur_minutes?: number;
        };
        Update: Partial<ConditionRow>;
        Relationships: [];
      };
      time_pairs: {
        Row: TimePairRow;
        Insert: {
          id?: string;
          condition_id: string;
          on_time: string;
          off_time: string;
          sort_order?: number;
        };
        Update: Partial<TimePairRow>;
        Relationships: [];
      };
      schedule_nodes: {
        Row: ScheduleNodeRow;
        Insert: { schedule_id: string; node_id: string };
        Update: Partial<ScheduleNodeRow>;
        Relationships: [];
      };
      regions: {
        Row: RegionRow;
        Insert: { id?: string; name: string; country?: string | null };
        Update: Partial<RegionRow>;
        Relationships: [];
      };
      clusters: {
        Row: ClusterRow;
        Insert: { id?: string; name: string; region_id?: string | null };
        Update: Partial<ClusterRow>;
        Relationships: [];
      };
      device_models: {
        Row: DeviceModelRow;
        Insert: { id?: string; model_code: string; type: string };
        Update: Partial<DeviceModelRow>;
        Relationships: [];
      };
      lights: {
        Row: LightRow;
        Insert: { id?: string; light_code?: string | null; name?: string | null; node_id?: string | null };
        Update: Partial<LightRow>;
        Relationships: [];
      };
    };
    Views: {
      /** Flattened per-node windows — what the patched gateway firmware reads. */
      node_schedule_windows: {
        Row: {
          node_id: string;
          on_time: string;
          off_time: string;
          sort_order: number;
          schedule_id: string;
          schedule_name: string;
        };
        Relationships: [];
      };
    };
    Functions: Empty;
    Enums: Empty;
    CompositeTypes: Empty;
  };
};
