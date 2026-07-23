import { inventoryData } from "@/data/inventory-data";
import { useParams } from "react-router-dom";
import LightsDeviceDetails from "./lights/lights-device-details";
import NodeDeviceDetails from "./node/node-device-details";
import GatewayDeviceDetails from "./gateway/gateway-device-details";


export default function InstalledDeviceDetails() {
    const { id } = useParams<{ id: string }>();

    // Find the device
    let unitType = "";
    let unitData: any = null;

    inventoryData.forEach(inv => {
        const foundLight = inv.light?.find(l => l.lightid === id);
        if (foundLight) {
            unitData = foundLight;
            unitType = "Light";
        }
        const foundNode = inv.node?.find(n => n.nodeid === id);
        if (foundNode) {
            unitData = foundNode;
            unitType = "Node";
        }
        const foundGateway = inv.gateway?.find(g => g.sensorid === id);
        if (foundGateway) {
            unitData = foundGateway;
            unitType = "Gateway";
        }
    });

    if (!unitData) {
        return <div className="p-8 text-center">Device not found</div>;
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
