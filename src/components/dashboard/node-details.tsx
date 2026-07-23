import { useState } from "react";
import {
    DetailTabs,
    DetailField,
    CoordinatesRow,
    StatusBadge,
    CommentsSection,
    LinkedDevicesTab,
    type LinkedDeviceItem,
} from "./shared-detail-components";

// ─── Node (Switch) Details Panel ─────────────────────────────────────────────

export function NodeDetailsContent({deviceData, linkedDevicesContext, hasFault }: { deviceId: string, deviceData: any, linkedDevicesContext: LinkedDeviceItem[], hasFault: boolean }) {
    const [activeTab, setActiveTab] = useState("Details");

    return (
        <div className="flex flex-col flex-1 h-full min-h-0 w-full">
            <DetailTabs activeTab={activeTab} onTabChange={setActiveTab} />
            <div className="flex-1 overflow-y-auto px-[24px] py-[24px] flex flex-col w-full">
                {activeTab === "Details" ? (
                    <div className="flex flex-col gap-[12px] w-full">
                        <DetailField label="Name" value={deviceData?.name || "—"} />
                        <DetailField label="Location" value={deviceData?.region || "—"} />
                        <DetailField label="Cluster" value={deviceData?.cluster || "—"} />
                        <CoordinatesRow lng={deviceData?.lng} lat={deviceData?.lat} />
                        <StatusBadge status={hasFault ? "Fault" : deviceData?.status === "ON" ? "Active" : "Off"} />
                        <DetailField label="Installation Date" value={deviceData?.installationdate ? new Date(deviceData.installationdate).toISOString().split('T')[0] : "—"} />
                        <div className="mt-[12px] w-full">
                            <CommentsSection />
                        </div>
                    </div>
                ) : (
                    <div className="w-full">
                        <LinkedDevicesTab linkedDevices={linkedDevicesContext} deviceType="node" />
                    </div>
                )}
            </div>
        </div>
    );
}
