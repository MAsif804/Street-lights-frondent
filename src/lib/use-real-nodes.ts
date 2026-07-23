import { useMemo } from "react";
import type { InventoryData } from "@/data/inventory-data";
import { useNow } from "@/lib/use-now";
import { useLiveStore, buildNodeViews, selectGatewayOnline } from "@/store/liveStore";

/**
 * Real hardware transformers from Supabase, shaped like the inventory record the
 * existing tables/dialogs already render — so NodeTable / NodeDialog keep
 * working unchanged, just with live data instead of the mock list.
 *
 * (The type import is erased at build time; no mock data is bundled.)
 * Registry metadata comes from the columns added in 0002_inventory.sql; anything
 * still unset shows as "—".
 */
export type RealNode = InventoryData["node"][0];

const DASH = "—";

export function formatLastSeen(iso: string | null, now: number): string {
  if (!iso) return "Never";
  const diff = Math.floor((now - new Date(iso).getTime()) / 1000);
  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return new Date(iso).toLocaleDateString();
}

export function formatDate(value: string | null): string {
  if (!value) return DASH;
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function useRealNodes(): RealNode[] {
  const now = useNow(5000);
  const nodes = useLiveStore((s) => s.nodes);
  const inventory = useLiveStore((s) => s.inventory);
  const sending = useLiveStore((s) => s.sending);
  const regions = useLiveStore((s) => s.regions);
  const clusters = useLiveStore((s) => s.clusters);
  const demandStartedAt = useLiveStore((s) => s.dataDemandStartedAt);
  const gatewayOnline = selectGatewayOnline(inventory, now, nodes);

  return useMemo(() => {
    return buildNodeViews(nodes, sending, gatewayOnline, now, demandStartedAt).map((v) => {
      const row = nodes[v.id];
      return {
        nodeid: v.id,
        status: v.status === "ON" ? "ON" : "OFF",
        schedule: v.onTime || v.offTime ? "Custom" : "Global",
        region: (row?.region_id && regions[row.region_id]) || DASH,
        lastactive: formatLastSeen(v.lastSeen, now),
        cluster: (row?.cluster_id && clusters[row.cluster_id]) || DASH,
        street: row?.street || DASH,
        nodeconnection: v.online ? "Online" : "Offline",
        nodebutton: "/node-button.svg",
        lastaction: "",
        installationdate: formatDate(row?.installation_date ?? null),
        lastmaintenance: formatDate(row?.last_maintenance ?? null),
        name: row?.name || `Transformer ${v.id}`,
        voltage: row?.voltage || DASH,
        loadcapacity: row?.load_capacity || DASH,
        iprating: row?.ip_rating || DASH,
        linkeddevice: {
          node: row?.parent_node_id || "",
          gateway: row?.gateway_id || "",
          light: [],
          voltage: row?.voltage || "",
        },
      };
    });
  }, [nodes, sending, inventory, regions, clusters, gatewayOnline, now, demandStartedAt]);
}
