import { useMemo } from "react";
import type { InventoryData } from "@/data/inventory-data";
import { useNow } from "@/lib/use-now";
import { useLiveStore, isFresh } from "@/store/liveStore";
import { useRealNodes, formatLastSeen, formatDate } from "@/lib/use-real-nodes";

/**
 * Real inventory built from Supabase, shaped like the mock `inventoryData` the
 * inventory screens already render. Replaces the dummy device catalogue.
 *
 * Buckets are per device model: each row in the top-level inventory table is a
 * model, and `inventorycount` is how many real units of it are installed.
 */
export type RealGateway = InventoryData["gateway"][0];
export type RealLight = InventoryData["light"][0];

const DASH = "—";

export function useRealGateways(): RealGateway[] {
  const now = useNow(5000);
  const inventory = useLiveStore((s) => s.inventory);
  const regions = useLiveStore((s) => s.regions);
  const clusters = useLiveStore((s) => s.clusters);
  const nodes = useLiveStore((s) => s.nodes);

  return useMemo(
    () =>
      Object.values(inventory)
        .filter((d) => d.type === "gateway")
        .map((d) => {
          const online = isFresh(d.last_seen, now);
          const linkedNodes = Object.values(nodes)
            .filter((n) => n.gateway_id === d.id)
            .map((n) => n.id);
          return {
            sensorid: d.id,
            status: online ? "ON" : "OFF",
            deviceconnected: String(d.device_connected ?? linkedNodes.length),
            lastactive: formatLastSeen(d.last_seen, now),
            region: (d.region_id && regions[d.region_id]) || DASH,
            cluster: (d.cluster_id && clusters[d.cluster_id]) || DASH,
            street: d.street || DASH,
            gatewaybutton: "/gateway-button.svg",
            installationdate: formatDate(d.installation_date ?? null),
            lastmaintenance: formatDate(d.last_maintenance ?? null),
            name: d.name || d.id,
            voltage: d.voltage || DASH,
            loadcapacity: d.load_capacity || DASH,
            operationhours: d.operation_hours != null ? `${d.operation_hours} hrs` : DASH,
            iprating: d.ip_rating || DASH,
            linkeddevice: {
              node: linkedNodes,
              gateway: "",
              light: "",
              voltage: d.voltage || "",
            },
          };
        }),
    [inventory, nodes, regions, clusters, now],
  );
}

/**
 * Registered lights. The `lights` table is the registry — a transformer's relay
 * drives the lamp, so until lights are registered this is empty rather than
 * inventing rows.
 */
export function useRealLights(): RealLight[] {
  return useMemo(() => [], []);
}

/** Top-level inventory buckets (one per device model that has real units). */
export function useRealInventory(): InventoryData[] {
  const nodes = useRealNodes();
  const gateways = useRealGateways();
  const lights = useRealLights();

  return useMemo(() => {
    const buckets: InventoryData[] = [];

    if (lights.length > 0) {
      buckets.push({
        id: "lights",
        name: "SL-1234",
        type: "Light",
        requiredcurrent: DASH,
        requiredcurrentvariation: DASH,
        light: lights,
        node: [],
        gateway: [],
        inventorycount: lights.length,
      });
    }

    if (nodes.length > 0) {
      buckets.push({
        id: "transformers",
        name: "ND-2045",
        type: "Node",
        requiredcurrent: DASH,
        requiredcurrentvariation: DASH,
        light: [],
        node: nodes,
        gateway: [],
        inventorycount: nodes.length,
      });
    }

    if (gateways.length > 0) {
      buckets.push({
        id: "gateways",
        name: "GW-3001",
        type: "Gateway",
        requiredcurrent: DASH,
        requiredcurrentvariation: DASH,
        light: [],
        node: [],
        gateway: gateways,
        inventorycount: gateways.length,
      });
    }

    return buckets;
  }, [nodes, gateways, lights]);
}
