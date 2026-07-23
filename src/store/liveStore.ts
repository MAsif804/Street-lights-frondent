import { useEffect } from "react";
import { create } from "zustand";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import type { InventoryRow, NodeRow } from "@/lib/database.types";

/**
 * Live system store for the InLights hardware backend.
 *
 * This is a direct port of the logic proven in
 * `street-lights-main/Web_Dashboard/app.js`:
 *   - realtime subscription to `nodes` + `inventory`
 *   - device control by inserting rows into `commands`
 *   - a 180s "online" window keyed off `last_seen`
 *   - an anti-ghosting lock so an in-flight relay command isn't reverted by a
 *     stale realtime echo before the hardware confirms it.
 *
 * All other pages keep using mock data until their own stage is wired.
 */

export const ONLINE_WINDOW_MS = 180_000; // 3 minutes — matches the gateway firmware
const PENDING_LOCK_MS = 25_000; // how long to trust an optimistic relay value
const POLL_INTERVAL_MS = 15_000; // failsafe refetch if the websocket silently drops

export type ConnStatus = "unconfigured" | "connecting" | "connected" | "error";
export type NodeStatus = "ON" | "OFF" | "OFFLINE" | "SLEEPING" | "WAKING";

/** How long after switching data-demand on we treat silent nodes as "waking",
 *  not "offline" — matches the old dashboard's 120s grace period. */
export const DEMAND_WAKE_MS = 120_000;
const DEMAND_HEARTBEAT_MS = 10_000;

interface PendingRelay {
  relay: number;
  ts: number;
}

/** A node projected into everything the UI needs to render + control it. */
export interface NodeView {
  id: string;
  relay: number;
  fault: number;
  online: boolean;
  status: NodeStatus;
  loading: boolean; // a command is in flight
  /** True only when the node is genuinely reachable and reporting (ON/OFF). */
  controllable: boolean;
  type: string; // "node" | "transformer"
  lastSeen: string | null;
  onTime: string | null;
  offTime: string | null;
}

interface LiveState {
  nodes: Record<string, NodeRow>;
  inventory: Record<string, InventoryRow>;
  /** Anti-ghosting lock (25s, invisible to the user). */
  pending: Record<string, PendingRelay>;
  /** Drives the card spinner — only while the command is actually in flight. */
  sending: Record<string, boolean>;
  /** id -> name lookups for the inventory registry (fetched once). */
  regions: Record<string, string>;
  clusters: Record<string, string>;
  /** Bumped only by the manual Refresh button, so pages can re-pull their own
   *  data (e.g. the scheduler's list) without reacting to the 15s poll. */
  refreshTick: number;
  /** ms epoch when "Show Data" was switched on; null = demand off (nodes sleep). */
  dataDemandStartedAt: number | null;
  status: ConnStatus;
  lastError: string | null;
  lastUpdated: number | null;
  initialized: boolean;

  init: () => void;
  teardown: () => void;
  /** "Show Data" — ask the gateway to start collecting node telemetry. */
  startDataDemand: () => Promise<void>;
  /** "Hide Data" — tell the gateway it can stop. */
  stopDataDemand: () => Promise<void>;
  /** Manual re-fetch (the header's refresh button). */
  refresh: () => Promise<void>;

  sendRelay: (id: string, relay: 0 | 1) => Promise<boolean>;
  sendPower: (id: string, watts: number) => Promise<boolean>;
  broadcastPower: (watts: number) => Promise<boolean>;
  setNodeType: (id: string, type: "node" | "transformer") => Promise<boolean>;
  /** Link (gatewayId) or unlink (null) a transformer to a gateway. */
  setNodeGateway: (id: string, gatewayId: string | null) => Promise<boolean>;
  saveGlobalSchedule: (onTime: string | null, offTime: string | null) => Promise<boolean>;
  saveNodeSchedule: (id: string, onTime: string | null, offTime: string | null) => Promise<boolean>;
  clearNodeSchedule: (id: string) => Promise<boolean>;
  refreshSchedules: () => Promise<void>;
}

// Module-level singletons so React StrictMode's double-mount can't create two
// realtime channels or two poll timers.
let channel: RealtimeChannel | null = null;
let pollTimer: ReturnType<typeof setInterval> | null = null;
let initStarted = false;
let demandTimer: ReturnType<typeof setInterval> | null = null;

export const useLiveStore = create<LiveState>()((set, get) => {
  // Merge a realtime node row, honouring the anti-ghosting lock.
  const mergeNode = (row: Partial<NodeRow> & { id: string | number }) => {
    const id = String(row.id);
    const pending = get().pending[id];
    if (
      pending &&
      row.relay !== undefined &&
      row.relay !== null &&
      row.relay !== pending.relay
    ) {
      // A command is in flight and this echo disagrees with it — ignore, so the
      // UI doesn't flicker back before the hardware confirms.
      return;
    }
    set((s) => ({
      nodes: { ...s.nodes, [id]: { ...s.nodes[id], ...row, id } as NodeRow },
      lastUpdated: Date.now(),
    }));
  };

  const fetchAll = async () => {
    if (!supabase) return;
    const [nodesRes, invRes] = await Promise.all([
      supabase.from("nodes").select("*"),
      supabase.from("inventory").select("*"),
    ]);

    if (nodesRes.error || invRes.error) {
      set({ status: "error", lastError: (nodesRes.error ?? invRes.error)?.message ?? "fetch failed" });
      return;
    }

    if (nodesRes.data) {
      const map: Record<string, NodeRow> = {};
      for (const n of nodesRes.data) map[String(n.id)] = n;
      // Preserve any in-flight optimistic relay values across the refetch.
      set((s) => {
        for (const [id, p] of Object.entries(s.pending)) {
          if (map[id]) map[id] = { ...map[id], relay: p.relay };
        }
        return { nodes: map, lastUpdated: Date.now() };
      });
    }
    if (invRes.data) {
      const map: Record<string, InventoryRow> = {};
      for (const it of invRes.data) map[String(it.id)] = it;
      set({ inventory: map });
    }
    set({ status: "connected", lastError: null });
  };

  const fetchLookups = async () => {
    if (!supabase) return;
    const [regRes, cluRes] = await Promise.all([
      supabase.from("regions").select("id,name"),
      supabase.from("clusters").select("id,name"),
    ]);
    const regions: Record<string, string> = {};
    for (const r of regRes.data ?? []) regions[r.id] = r.name;
    const clusters: Record<string, string> = {};
    for (const c of cluRes.data ?? []) clusters[c.id] = c.name;
    set({ regions, clusters });
  };

  const insertCommand = async (targetId: string, action: number): Promise<boolean> => {
    if (!supabase) return false;
    const { error } = await supabase.from("commands").insert({ target_id: targetId, action });
    return !error;
  };

  return {
    nodes: {},
    inventory: {},
    pending: {},
    sending: {},
    regions: {},
    clusters: {},
    refreshTick: 0,
    dataDemandStartedAt: null,
    status: "connecting",
    lastError: null,
    lastUpdated: null,
    initialized: false,

    init: () => {
      set({ initialized: true });
      if (!isSupabaseConfigured || !supabase) {
        set({ status: "unconfigured" });
        return;
      }
      if (initStarted) return;
      initStarted = true;
      set({ status: "connecting" });

      void fetchAll();
      void fetchLookups();

      channel = supabase.channel("public:inlights");
      channel.on(
        "postgres_changes",
        { event: "*", schema: "public", table: "nodes" },
        (payload) => {
          const row = payload.new as Partial<NodeRow> & { id?: string | number };
          if (row && row.id !== undefined) mergeNode(row as Partial<NodeRow> & { id: string });
        },
      );
      channel.on(
        "postgres_changes",
        { event: "*", schema: "public", table: "inventory" },
        () => {
          // Inventory is tiny; just refetch it on any change (gateway/extender heartbeats).
          void supabase!
            .from("inventory")
            .select("*")
            .then(({ data }) => {
              if (!data) return;
              const map: Record<string, InventoryRow> = {};
              for (const it of data) map[String(it.id)] = it;
              set({ inventory: map });
            });
        },
      );
      channel.subscribe();

      pollTimer = setInterval(() => void fetchAll(), POLL_INTERVAL_MS);
    },

    startDataDemand: async () => {
      if (!supabase) return;
      set({ dataDemandStartedAt: Date.now() });
      const beat = async () => {
        // Defensive: an interval can outlive its owner (hot reload, double init).
        // Re-check the live state each tick so a leaked timer can never keep the
        // gateway awake after the user pressed "Hide Data".
        if (get().dataDemandStartedAt === null) return;
        await supabase!
          .from("system_settings")
          .update({ dashboard_active_epoch: Date.now() })
          .eq("id", 1);
      };
      await beat();
      if (demandTimer) clearInterval(demandTimer);
      demandTimer = setInterval(() => void beat(), DEMAND_HEARTBEAT_MS);
      // Pull fresh data as the nodes start reporting.
      await fetchAll();
    },

    stopDataDemand: async () => {
      if (demandTimer) {
        clearInterval(demandTimer);
        demandTimer = null;
      }
      set({ dataDemandStartedAt: null });
      if (!supabase) return;
      await supabase
        .from("system_settings")
        .update({ dashboard_active_epoch: 0 })
        .eq("id", 1);
    },

    refresh: async () => {
      await fetchAll();
      await fetchLookups();
      set((s) => ({ refreshTick: s.refreshTick + 1 }));
    },

    teardown: () => {
      if (channel) {
        void channel.unsubscribe();
        channel = null;
      }
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
      if (demandTimer) {
        clearInterval(demandTimer);
        demandTimer = null;
      }
      initStarted = false;
      set({ initialized: false, status: "connecting", dataDemandStartedAt: null });
    },

    sendRelay: async (id, relay) => {
      if (!supabase) return false;
      const prev = get().nodes[id]?.relay;
      // Optimistic relay flip + anti-ghosting lock (invisible) + spinner (visible).
      set((s) => ({
        nodes: s.nodes[id] ? { ...s.nodes, [id]: { ...s.nodes[id], relay } } : s.nodes,
        pending: { ...s.pending, [id]: { relay, ts: Date.now() } },
        sending: { ...s.sending, [id]: true },
      }));
      setTimeout(() => {
        set((s) => {
          if (!s.pending[id]) return {} as Partial<LiveState>;
          const pending = { ...s.pending };
          delete pending[id];
          return { pending };
        });
      }, PENDING_LOCK_MS);

      const ok = await insertCommand(id, relay);

      // Stop the spinner as soon as the command row is written (~300ms). The
      // anti-ghosting lock keeps running silently for its full window so a
      // stale echo can't revert the card — that must NOT hold the spinner.
      set((s) => {
        const sending = { ...s.sending };
        delete sending[id];
        return { sending };
      });

      if (!ok) {
        // Roll back optimistic state on failure.
        set((s) => {
          const pending = { ...s.pending };
          delete pending[id];
          const nodes =
            s.nodes[id] && prev !== undefined
              ? { ...s.nodes, [id]: { ...s.nodes[id], relay: prev } }
              : s.nodes;
          return { pending, nodes };
        });
        return false;
      }
      // Persist the optimistic state to the nodes table so other clients see it
      // immediately (matches app.js behaviour).
      void supabase.from("nodes").update({ relay }).eq("id", id);
      return true;
    },

    sendPower: async (id, watts) => insertCommand(id, watts),

    broadcastPower: async (watts) => insertCommand("0000", watts),

    setNodeType: async (id, type) => {
      if (!supabase) return false;
      set((s) => (s.nodes[id] ? { nodes: { ...s.nodes, [id]: { ...s.nodes[id], type } } } : {}));
      const { error } = await supabase.from("nodes").update({ type }).eq("id", id);
      return !error;
    },

    setNodeGateway: async (id, gatewayId) => {
      if (!supabase) return false;
      // Optimistic — so useRealGateways().linkedNodes updates before the echo.
      set((s) => (s.nodes[id] ? { nodes: { ...s.nodes, [id]: { ...s.nodes[id], gateway_id: gatewayId } } } : {}));
      const { error } = await supabase.from("nodes").update({ gateway_id: gatewayId }).eq("id", id);
      return !error;
    },

    saveGlobalSchedule: async (onTime, offTime) => {
      if (!supabase) return false;
      const { error } = await supabase.from("system_settings").upsert({
        id: 1,
        on_time: onTime ? `${onTime}:00` : null,
        off_time: offTime ? `${offTime}:00` : null,
        updated_at: new Date().toISOString(),
      });
      if (error) return false;
      await insertCommand("SCHED", 99);
      return true;
    },

    saveNodeSchedule: async (id, onTime, offTime) => {
      if (!supabase) return false;
      const { error } = await supabase
        .from("nodes")
        .update({
          on_time: onTime ? `${onTime}:00` : null,
          off_time: offTime ? `${offTime}:00` : null,
        })
        .eq("id", id);
      if (error) return false;
      await insertCommand("SCHED", 99);
      return true;
    },

    clearNodeSchedule: async (id) => {
      if (!supabase) return false;
      const { error } = await supabase
        .from("nodes")
        .update({ on_time: null, off_time: null })
        .eq("id", id);
      if (error) return false;
      await insertCommand("SCHED", 99);
      return true;
    },

    refreshSchedules: async () => {
      await insertCommand("SCHED", 99);
    },
  };
});

// ─── Selectors / view helpers ────────────────────────────────────────────────

export function isFresh(lastSeen: string | null | undefined, now: number): boolean {
  if (!lastSeen) return false;
  return now - new Date(lastSeen).getTime() < ONLINE_WINDOW_MS;
}

export function selectGatewayOnline(
  inventory: Record<string, InventoryRow>,
  now: number,
  nodes?: Record<string, NodeRow>,
): boolean {
  // 1. Explicit gateway heartbeat (upserted every 40s by the firmware).
  const beating = Object.values(inventory).some(
    (d) => d.type === "gateway" && isFresh(d.last_seen, now),
  );
  if (beating) return true;

  // 2. Fallback, same as the old app.js: node telemetry can ONLY reach Supabase
  //    via the gateway, so a fresh node report proves the gateway is alive even
  //    if its own heartbeat lapsed (it can run late under load). Without this a
  //    late heartbeat wrongly blanks every transformer to OFFLINE.
  if (!nodes) return false;
  return Object.values(nodes).some((n) => isFresh(n.last_seen, now));
}

export function selectGatewayLastSeen(inventory: Record<string, InventoryRow>): string | null {
  let latest: string | null = null;
  for (const d of Object.values(inventory)) {
    if (d.type === "gateway" && d.last_seen) {
      if (!latest || new Date(d.last_seen) > new Date(latest)) latest = d.last_seen;
    }
  }
  return latest;
}

/** Project the raw node map into sorted, render-ready views. */
export function buildNodeViews(
  nodes: Record<string, NodeRow>,
  sending: Record<string, boolean>,
  gatewayOnline: boolean,
  now: number,
  demandStartedAt: number | null = null,
): NodeView[] {
  // Data on Demand: the gateway only tells nodes to transmit while a dashboard
  // keeps `dashboard_active_epoch` fresh. With demand off the nodes are silent
  // BY DESIGN, so they read as SLEEPING rather than OFFLINE.
  const demandActive = demandStartedAt !== null;
  const waking = demandActive && now - demandStartedAt < DEMAND_WAKE_MS;
  return Object.values(nodes)
    .slice()
    .sort((a, b) => String(a.id).localeCompare(String(b.id)))
    .map((n) => {
      const id = String(n.id);
      const relay = n.relay ?? 0;
      const fault = n.fault ?? 0;
      const fresh = isFresh(n.last_seen, now);

      let status: NodeStatus;
      if (!gatewayOnline) status = "OFFLINE";        // nothing can be known
      else if (!demandActive) status = "SLEEPING";   // told to stay silent
      else if (fresh) status = relay === 1 ? "ON" : "OFF";
      else if (waking) status = "WAKING";            // woken, not heard yet
      else status = "OFFLINE";                       // demanded but never answered

      const online = status === "ON" || status === "OFF";
      return {
        id,
        relay,
        fault,
        online,
        status,
        controllable: online,
        loading: Boolean(sending[id]),
        type: n.type ?? "node",
        lastSeen: n.last_seen,
        onTime: n.on_time,
        offTime: n.off_time,
      };
    });
}

/** Ensures the live subscription is running. Call once from a mounted component. */
export function useEnsureLive(): void {
  const init = useLiveStore((s) => s.init);
  const initialized = useLiveStore((s) => s.initialized);
  useEffect(() => {
    if (!initialized) init();
  }, [init, initialized]);
}
