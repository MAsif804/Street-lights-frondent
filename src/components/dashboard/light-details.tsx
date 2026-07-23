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

// ─── Light Details Panel ─────────────────────────────────────────────────────

export function LightDetailsContent({ deviceData, linkedDevicesContext, hasFault }: { deviceId: string, deviceData: any, linkedDevicesContext: LinkedDeviceItem[], hasFault: boolean }) {
    const [activeTab, setActiveTab] = useState("Details");

    return (
        <div className="flex flex-col flex-1 h-full min-h-0 w-full">
            <DetailTabs activeTab={activeTab} onTabChange={setActiveTab} />
            <div className="flex-1 overflow-y-auto px-[24px] py-[24px] flex flex-col w-full">
                {activeTab === "Details" ? (
                    <div className="flex flex-col gap-[12px] w-full">
                        <DetailField label="Name" value={deviceData?.name || "LDR1234"} />
                        <DetailField label="Location" value={deviceData?.region || "—"} />
                        <DetailField label="Cluster" value={deviceData?.cluster || "—"} />
                        <CoordinatesRow lng={deviceData?.lng} lat={deviceData?.lat} />
                        <DetailField label="Required Current" value={deviceData?.required_current || "0.5 A"} />
                        <StatusBadge status={hasFault ? "Out of order" : deviceData?.status === "ON" ? "Active" : "Off"} />
                        <DetailField label="Operating Hours" value={deviceData?.operationhours || "—"} />
                        <DetailField label="Installation Date" value={deviceData?.installationdate ? new Date(deviceData.installationdate).toISOString().split('T')[0] : "—"} />
                        <div className="mt-[12px] w-full">
                            <CommentsSection />
                        </div>
                    </div>
                ) : (
                    <div className="w-full">
                        <LinkedDevicesTab linkedDevices={linkedDevicesContext} deviceType="light" />
                    </div>
                )}
            </div>
        </div>
    );
}
