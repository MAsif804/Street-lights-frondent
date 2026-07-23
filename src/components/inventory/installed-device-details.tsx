import { useParams } from "react-router-dom";
import { useRealNodes } from "@/lib/use-real-nodes";
import { useRealGateways, useRealLights } from "@/lib/use-real-inventory";
import { useLiveStore } from "@/store/liveStore";
import LightsDeviceDetails from "./lights/lights-device-details";
import NodeDeviceDetails from "./node/node-device-details";
import GatewayDeviceDetails from "./gateway/gateway-device-details";


export default function InstalledDeviceDetails() {
    const { id } = useParams<{ id: string }>();

    // Resolve the clicked unit from live Supabase data — the same source the
    // inventory tables render. (The retired static mock used different IDs, so
    // real ids like "0001" never matched and every device showed "not found".)
    const lights = useRealLights();
    const nodes = useRealNodes();
    const gateways = useRealGateways();
    const lastUpdated = useLiveStore((s) => s.lastUpdated);

    // Find the device
    let unitType = "";
    let unitData: any = null;

    const foundLight = lights.find((l) => l.lightid === id);
    if (foundLight) {
        unitData = foundLight;
        unitType = "Light";
    }
    const foundNode = nodes.find((n) => n.nodeid === id);
    if (foundNode) {
        unitData = foundNode;
        unitType = "Node";
    }
    const foundGateway = gateways.find((g) => g.sensorid === id);
    if (foundGateway) {
        unitData = foundGateway;
        unitType = "Gateway";
    }

    if (!unitData) {
        // Distinguish "still fetching" from a genuinely unknown id so a hard
        // refresh on this URL doesn't flash "not found" before data arrives.
        return (
            <div className="p-8 text-center">
                {lastUpdated ? "Device not found" : "Loading…"}
            </div>
        );
    }

    const getUnitId = () => {
        if (unitType === "Light") return unitData.lightid;
        if (unitType === "Node") return unitData.nodeid;
        if (unitType === "Gateway") return unitData.sensorid;
        return "";
    };

    return (
        <div className="flex w-full flex-col p-[24px] gap-[24px]">
            {unitType === "Light" ? (
                <LightsDeviceDetails unitData={unitData} getUnitId={getUnitId} />
            ) : unitType === "Node" ? (
                <NodeDeviceDetails unitData={unitData} getUnitId={getUnitId} />
            ) : unitType === "Gateway" ? (
                <GatewayDeviceDetails unitData={unitData} getUnitId={getUnitId} />
            ) : null}
        </div>
    );
}
