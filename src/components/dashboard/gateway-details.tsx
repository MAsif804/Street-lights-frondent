import { useState } from "react";
import {
    DetailTabs,
    DetailField,
    CoordinatesRow,
    StatusBadge,
    CommentsSection,
    LinkedDevicesTab,
    IdBadge,
    type LinkedDeviceItem,
} from "./shared-detail-components";

// ─── Gateway Details Panel ───────────────────────────────────────────────────

export function GatewayDetailsContent({ deviceId, deviceData, linkedDevicesContext, hasFault }: { deviceId: string, deviceData: any, linkedDevicesContext: LinkedDeviceItem[], hasFault: boolean }) {
    const [activeTab, setActiveTab] = useState("Details");

    return (
        <>
            <DetailTabs activeTab={activeTab} onTabChange={setActiveTab} />
            <div className="flex-1 overflow-y-auto px-[24px] py-[24px] flex flex-col gap-[24px]">
                {activeTab === "Details" ? (
                    <>
                        <DetailField label="Description" value="Central communication gateway managing all IoT devices in the Blue Area cluster. Handles data transmission and device coordination." />
                        <div className="flex flex-col gap-[4px]">
                            <span className="font-Inter font-medium text-[#6B7280] text-[14px]">Gateway ID</span>
                            <IdBadge deviceId={deviceId} type="gateway" status={deviceData?.status} hasFault={hasFault} />
                        </div>
                        <DetailField label="Location" value={deviceData?.region || "—"} />
                        <DetailField label="Cluster" value={deviceData?.cluster || "—"} />
                        <CoordinatesRow />
                        <StatusBadge status={hasFault ? "Fault" : deviceData?.status === "ON" ? "Active" : "Off"} />
                        <DetailField label="Connected Devices" value={deviceData?.deviceconnected ? `${deviceData.deviceconnected} devices` : "3 devices"} />
                        <DetailField label="Installation Date" value={deviceData?.installationdate || "—"} />
                        <CommentsSection />
                    </>
                ) : (
                    <LinkedDevicesTab linkedDevices={linkedDevicesContext} deviceType="gateway" />
                )}
            </div>
        </>
    );
}
