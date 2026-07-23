import { useMemo } from "react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { ArrowLeft, X } from "lucide-react";
import type { DeviceType, SelectedDevice } from "./content";
import { DeviceBadge, type LinkedDeviceItem } from "./shared-detail-components";
import { GatewayDetailsContent } from "./gateway-details";
import { LightDetailsContent } from "./light-details";
import { NodeDetailsContent } from "./node-details";
import { useNow } from "@/lib/use-now";
import { useLiveStore, buildNodeViews, selectGatewayOnline, isFresh } from "@/store/liveStore";

interface SwitchDetailsProps {
    device: SelectedDevice | null;
    onClose: () => void;
}

const DASH = "—";

// ─── Main Component ──────────────────────────────────────────────────────────

export default function SwitchDetails({ device, onClose }: SwitchDetailsProps) {
    // Hooks must run unconditionally, so they come before the `!device` bail-out.
    const now = useNow(5000);
    const nodesMap = useLiveStore((s) => s.nodes);
    const inventory = useLiveStore((s) => s.inventory);
    const sending = useLiveStore((s) => s.sending);
    const regions = useLiveStore((s) => s.regions);
    const clusters = useLiveStore((s) => s.clusters);
    const demandStartedAt = useLiveStore((s) => s.dataDemandStartedAt);
    const gatewayOnline = selectGatewayOnline(inventory, now, nodesMap);

    const { deviceData, linkedDevicesContext, hasFault } = useMemo(() => {
        const linked: LinkedDeviceItem[] = [];
        let data: Record<string, unknown> | null = null;

        if (!device) return { deviceData: null, linkedDevicesContext: linked, hasFault: false };

        const regionName = (id: string | null) => (id && regions[id]) || DASH;
        const clusterName = (id: string | null) => (id && clusters[id]) || DASH;

        if (device.type === "node" || device.type === "light") {
            // A "light" is the lamp its transformer drives, so both resolve to a node row.
            const row = nodesMap[device.id];
            const view = buildNodeViews(nodesMap, sending, gatewayOnline, now, demandStartedAt).find(
                (v) => v.id === device.id,
            );

            if (row) {
                const isLight = device.type === "light";
                data = {
                    name: isLight ? `Light ${row.id}` : row.name || `Transformer ${row.id}`,
                    region: regionName(row.region_id),
                    cluster: clusterName(row.cluster_id),
                    street: row.street ?? DASH,
                    lat: row.latitude != null ? String(row.latitude) : undefined,
                    lng: row.longitude != null ? String(row.longitude) : undefined,
                    status: view?.status === "ON" ? "ON" : "OFF",
                    online: view?.online ?? false,
                    installationdate: row.installation_date ?? undefined,
                    voltage: row.voltage ?? DASH,
                    iprating: row.ip_rating ?? DASH,
                    loadcapacity: row.load_capacity ?? DASH,
                    operationhours: DASH,
                };

                // Parent gateway
                if (row.gateway_id) {
                    const gw = inventory[row.gateway_id];
                    linked.push({
                        label: row.gateway_id,
                        type: "gateway",
                        status: gw && isFresh(gw.last_seen, now) ? "Active" : "Off",
                    });
                }
                // The lamp this transformer drives
                if (!isLight) {
                    linked.push({
                        label: `Light ${row.id}`,
                        type: "light",
                        status:
                            view && view.online && view.fault > 0
                                ? "Out of order"
                                : view?.status === "ON"
                                  ? "On"
                                  : "Off",
                    });
                } else {
                    linked.push({
                        label: row.name || `Transformer ${row.id}`,
                        type: "node",
                        status: view?.status === "ON" ? "Active" : "Off",
                    });
                }
            }
        } else if (device.type === "gateway") {
            const g = inventory[device.id];
            if (g) {
                const online = isFresh(g.last_seen, now);
                data = {
                    name: g.name || g.id,
                    region: regionName(g.region_id),
                    cluster: clusterName(g.cluster_id),
                    street: g.street ?? DASH,
                    lat: g.latitude != null ? String(g.latitude) : undefined,
                    lng: g.longitude != null ? String(g.longitude) : undefined,
                    status: online ? "ON" : "OFF",
                    online,
                    installationdate: g.installation_date ?? undefined,
                    voltage: g.voltage ?? DASH,
                    iprating: g.ip_rating ?? DASH,
                    loadcapacity: g.load_capacity ?? DASH,
                    operationhours: g.operation_hours != null ? `${g.operation_hours} hrs` : DASH,
                };

                // Every transformer fed by this gateway
                for (const n of Object.values(nodesMap)) {
                    if (n.gateway_id !== g.id) continue;
                    const v = buildNodeViews(nodesMap, sending, gatewayOnline, now, demandStartedAt).find(
                        (x) => x.id === n.id,
                    );
                    linked.push({
                        label: n.name || `Transformer ${n.id}`,
                        type: "node",
                        status: v?.status === "ON" ? "Active" : "Off",
                    });
                }
            }
        }

        return {
            deviceData: data,
            linkedDevicesContext: linked,
            hasFault: linked.some((d) => d.status === "Out of order"),
        };
    }, [device, nodesMap, inventory, sending, regions, clusters, gatewayOnline, now, demandStartedAt]);

    if (!device) return null;

    const titleMap: Record<DeviceType, string> = {
        node: "Transformer",
        light: "Light",
        gateway: "Gateway",
    };

    return (
        <Sheet open={!!device} onOpenChange={(open) => !open && onClose()}>
            <SheetContent
                side="right"
                className="w-[444px] sm:max-w-[444px] p-0 border-l border-[#E6E6E7] bg-white flex flex-col hide-default-close outline-none shadow-[-10px_0_30px_rgba(0,0,0,0.08)]"
            >
                {/* Header */}
                <div className="flex items-center justify-between px-[24px] pt-[20px] pb-[4px] shrink-0">
                    <div className="flex gap-[8px] items-center cursor-pointer group" onClick={onClose}>
                        <ArrowLeft className="size-[20px] text-[#292929] group-hover:text-[#0E92AE] transition-colors" />
                        <span className="font-Roboto font-bold text-[#292929] text-[20px] group-hover:text-[#0E92AE] transition-colors">
                            {titleMap[device.type]}
                        </span>
                    </div>
                    <button onClick={onClose} className="p-[4px] hover:bg-gray-100 rounded-[6px] transition-colors">
                        <X className="size-[20px] text-[#6B7280]" />
                    </button>
                </div>

                {/* Device Badge */}
                <DeviceBadge deviceId={device.id} type={device.type} deviceData={deviceData} hasFault={hasFault} />

                {/* Type-specific content */}
                {device.type === "node" && <NodeDetailsContent deviceId={device.id} deviceData={deviceData} linkedDevicesContext={linkedDevicesContext} hasFault={hasFault} />}
                {device.type === "light" && <LightDetailsContent deviceId={device.id} deviceData={deviceData} linkedDevicesContext={linkedDevicesContext} hasFault={hasFault} />}
                {device.type === "gateway" && <GatewayDetailsContent deviceId={device.id} deviceData={deviceData} linkedDevicesContext={linkedDevicesContext} hasFault={hasFault} />}
            </SheetContent>
        </Sheet>
    );
}
