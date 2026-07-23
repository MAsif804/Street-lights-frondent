import { Power, Send, Wifi, AlertTriangle, ChevronDown, Compass } from "lucide-react";
import { IoPinSharp } from "react-icons/io5";
import { useState } from "react";
import type { DeviceType } from "./content";


export type LinkedDeviceItem = { label: string; type: "gateway" | "light" | "node"; status: string };

// ─── Shared: Comment Section ─────────────────────────────────────────────────

export function CommentsSection() {
    return (
        <div className="flex flex-col w-full h-[550px]">
            <p className="font-Roboto font-medium text-[#6d7479] text-[16px] leading-[24px] mb-[12px]">Comments</p>
            <div className="bg-white border border-[#e4e4e4] rounded-[4px] flex-1 flex flex-col p-[12px] pb-[26px]">
                {/* Chat content area */}
                <div className="flex-1 overflow-y-auto flex flex-col gap-[8px] pb-[12px] pr-[4px]">
                    {[1, 2, 3].map((_, i) => (
                        <div key={i} className="bg-[#fafdff] border border-[var(--s-def-neutral-default,#e5e7eb)] rounded-bl-[16px] rounded-br-[16px] rounded-tl-[16px] rounded-tr-[2px] p-[16px] flex flex-col gap-[12px]">
                            <p className="font-Roboto font-normal text-[#546571] text-[14px] leading-[18px]">
                                Maintenance completed. All sub-Transformers tested and working properly
                            </p>
                            <div className="flex justify-end mt-auto">
                                <p className="font-Roboto font-normal text-[#484848] text-[12px] leading-[20px]">6:40pm, 12/12/2025</p>
                            </div>
                        </div>
                    ))}
                </div>
                {/* Input area */}
                <div className="flex items-end gap-[8px] mt-[14px]">
                    <div className="flex-1 bg-white border border-[#d2dae1] rounded-[8px] h-[46px] px-[16px] flex items-center gap-[8px]">
                        <input
                            type="text"
                            placeholder="Add Comment..."
                            className="flex-1 font-Roboto font-normal text-[14px] text-[#546571] leading-[24px] outline-none bg-transparent h-full"
                        />
                    </div>
                    <button className="bg-[#0e92ae] w-[52px] h-[46px] rounded-[12px] flex items-center justify-center shrink-0 hover:bg-[#0c7a91] transition-colors">
                        <Send className="size-[18px] text-white" />
                    </button>
                </div>
            </div>
        </div>
    );
}

// ─── Shared: Coordinates Row ─────────────────────────────────────────────────

// NOTE: Islamabad is lat 33.68, lng 73.05 — the previous defaults had these the
// wrong way round, so the panel showed "LNG 33.6844 / LAT 73.0479".
export function CoordinatesRow({ lat = "33.6844", lng = "73.0479" }) {
    return (
        <div className="flex flex-col w-full whitespace-nowrap">
            <span className="font-Roboto font-normal text-[#6D7479] text-[14px] leading-[24px]">Coordinates</span>
            <div className="border border-[#60BED2] rounded-[3px] p-[4px] flex items-center gap-[8px] w-fit">
                <div className="flex items-center gap-[4px]">
                    <div className="w-[18px] h-[18px] flex items-center justify-center">
                        {/* Custom Map/Compass Icon (placeholder) */}
                        <Compass className="size-[18px] text-[#60BED2]" />
                    </div>
                    <div className="flex items-center gap-[4px]">
                        <span className="font-Roboto font-normal text-[#1A8CA3] text-[12px] leading-[24px]">LNG</span>
                        <span className="font-Roboto font-normal text-[#1A8CA3] text-[12px] leading-[24px] text-center ml-1">{lng}</span>
                    </div>
                </div>
                <div className="border-l border-[#A0E1EF] pl-[5px] flex items-center gap-[5px]">
                    <div className="w-[16px] h-[16px] flex items-center justify-center">
                        <IoPinSharp className="size-[16px] text-[#1A8CA3] shrink-0" />
                    </div>
                    <div className="flex items-center gap-[4px] ml-1">
                        <span className="font-Roboto font-normal text-[#1A8CA3] text-[12px] leading-[24px]">LAT</span>
                        <span className="font-Roboto font-normal text-[#1A8CA3] text-[12px] leading-[24px] text-center ml-1">{lat}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ─── Shared: Detail Field ────────────────────────────────────────────────────

export function DetailField({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex flex-col w-full whitespace-nowrap overflow-hidden">
            <span className="font-Roboto font-normal text-[#6D7479] text-[14px] leading-[24px] truncate">{label}</span>
            <span className="font-Roboto font-normal text-[#06121B] text-[14px] leading-[24px] truncate">{value}</span>
        </div>
    );
}

// ─── Shared: Status Badge ────────────────────────────────────────────────────

export function StatusBadge({ status = "Active" }: { status?: string }) {
    const isActive = status === "Active" || status === "On";
    return (
        <div className="flex flex-col w-full whitespace-nowrap">
            <span className="font-Roboto font-normal text-[#6D7479] text-[14px] leading-[24px]">Status</span>
            <div className={`${isActive ? "bg-[#E3F5E7]" : "bg-[#FEE9E9]"} rounded-[12px] px-[9px] h-[24px] flex items-center justify-center w-fit`}>
                <span className={`font-Inter font-medium ${isActive ? "text-[#009124]" : "text-[#EF4444]"} text-[11px] leading-[20px]`}>
                    {status}
                </span>
            </div>
        </div>
    );
}


// ─── Shared: Tabs ────────────────────────────────────────────────────────────

export function DetailTabs({
    activeTab,
    onTabChange,
    tabs = ["Details", "Linked Devices"],
}: {
    activeTab: string;
    onTabChange: (tab: string) => void;
    tabs?: string[];
}) {
    return (
        <div className="flex h-[32px] items-start w-full border-b border-[#E4E4E4] shrink-0 mt-[16px] px-[24px]">
            {tabs.map((tab) => (
                <button
                    key={tab}
                    onClick={() => onTabChange(tab)}
                    className={`flex-1 h-full flex items-center justify-center border-b-[2px] ${activeTab === tab
                            ? "border-[#0E92AE] font-bold text-[#0E92AE]"
                            : "border-transparent font-normal text-[#52616D]"
                        } transition-colors`}
                >
                    <span className="text-[14px] font-Roboto whitespace-nowrap">{tab}</span>
                </button>
            ))}
        </div>
    );
}

// ─── Linked Devices Row ──────────────────────────────────────────────────────

export function LinkedDevicesRow({ label, type, status, hideStatus, hasDropdown, hasToggle, children }: LinkedDeviceItem & { hideStatus?: boolean, hasDropdown?: boolean, hasToggle?: boolean, children?: React.ReactNode }) {
    const [isExpanded, setIsExpanded] = useState(false);

    const iconBg =
        type === "gateway"
            ? "bg-[#0E92AE]"
            : status === "Out of order"
                ? "bg-[#C40000]"
                : status === "Off"
                    ? "bg-[#737373]"
                    : "bg-[#149A36]";

    const labelColor =
        type === "gateway"
            ? "text-[#0E92AE]"
            : status === "Out of order"
                ? "text-[#C40000]"
                : status === "Off"
                    ? "text-[#737373]"
                    : "text-[#149A36]";

    const bgOpacityColor =
        type === "gateway"
            ? "bg-[#ecfcff]"
            : status === "Out of order"
                ? "bg-[#ffebeb]"
                : status === "Off"
                    ? "bg-[#efefef]"
                    : "bg-[#e6ffec]";

    const statusConfig =
        status === "Active" || status === "On"
            ? { bg: "bg-[#E3F5E7]", text: "text-[#009124]" }
            : status === "Out of order"
                ? { bg: "bg-[#ffebeb]", text: "text-[#C40000]" }
                : { bg: "bg-[#efefef]", text: "text-[#737373]" };

    const topBadgeLabel = type === "gateway" ? "Gateway" : type === "node" ? "Transformer" : "Light";

    return (
        <div className="flex flex-col gap-[8px] w-full">
            <div 
                className={`relative border border-[#b9b9b9] rounded-[5px] p-[10px] w-full flex items-center justify-between ${hasDropdown ? "cursor-pointer hover:bg-gray-50 transition-colors" : ""}`}
                onClick={() => hasDropdown && setIsExpanded(!isExpanded)}
            >
                <div className="absolute top-[-8px] left-[12px] bg-white border border-[#b9b9b9] rounded-[3px] px-[6px] py-[3px] flex items-center justify-center overflow-clip leading-[0]">
                    <span className="font-Roboto font-normal text-[#535252] text-[9px] leading-[8px]">
                        {topBadgeLabel}
                    </span>
                </div>

                <div className="flex items-center gap-[6px]">
                    <div className={`${bgOpacityColor} flex gap-[4px] items-center justify-center pl-[4px] pr-[10px] rounded-[33px]`}>
                        <div className={`${iconBg} flex items-center justify-center rounded-full size-[14px]`}>
                            {type === "gateway" ? (
                                <Wifi className="size-[8px] text-white" />
                            ) : (
                                <div className={`size-[8px] rounded-full text-white bg-transparent border border-white`} />
                            )}
                        </div>
                        <span className={`font-Roboto font-medium text-[11px] leading-[23.81px] ${labelColor}`}>{label}</span>
                    </div>
                </div>

                <div className="flex items-center gap-[12px]">
                    {!hideStatus && (
                        <div className={`${statusConfig.bg} rounded-[12px] px-[9px] flex items-center justify-center`}>
                            <span className={`font-Inter font-medium text-[11px] leading-[20px] not-italic ${statusConfig.text}`}>{status}</span>
                        </div>
                    )}
                    {(hasDropdown || hasToggle) && (
                        <div className="flex items-center gap-[7px]">
                            {hasDropdown && (
                                <ChevronDown className={`size-[16px] text-[#535252] transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                            )}
                            {hasToggle && (
                                <div className="w-[32px] h-[16px] bg-[#0E92AE] rounded-[10px] relative cursor-pointer shadow-inner flex items-center px-[2px]">
                                    <div className="w-[12px] h-[12px] bg-white rounded-full shadow-sm translate-x-[16px]"></div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
            {isExpanded && children && (
                <div className="pl-[24px] pr-[8px] flex flex-col gap-[8px] border-l-[2px] border-[#0E92AE] ml-[8px]">
                    {children}
                </div>
            )}
        </div>
    );
}

// ─── Linked Devices Tab ──────────────────────────────────────────────────────

export function LinkedDevicesTab({ linkedDevices, deviceType }: { linkedDevices: LinkedDeviceItem[], deviceType: DeviceType }) {
    const [subTab, setSubTab] = useState("All");
    const subTabs = ["All", "Lights", "Gateways"];

    if (deviceType === "light" || deviceType === "gateway") {
        const headerPillRaw = deviceType === "light" ? "Transformers" : "Switches";
        return (
            <div className="flex flex-col gap-[24px] w-full">
                {/* Header Pill */}
                <div className="border border-[#e4e4e4] rounded-[15px] h-[32px] flex w-full relative shrink-0">
                    <div className="bg-[#ecf9fc] border border-[#1a8ca3] flex flex-[1_0_0] h-[32px] items-center justify-center px-[10px] py-[8px] rounded-[15px]">
                        <span className="font-Roboto font-normal text-[#0e92ae] leading-[normal] text-[14px] whitespace-nowrap">{headerPillRaw}</span>
                    </div>
                </div>
                <div className="flex flex-col gap-[25px] w-full">
                    {linkedDevices.filter((d) => d.type === "node").map((d, i) => (
                        <LinkedDevicesRow key={i} {...d} hideStatus={true} hasDropdown={true} hasToggle={deviceType === "gateway"}>
                            <LinkedDevicesRow label={`LT-for-${d.label}-1`} type="light" status="Active" hideStatus={true} />
                            <LinkedDevicesRow label={`LT-for-${d.label}-2`} type="light" status="Active" hideStatus={true} />
                        </LinkedDevicesRow>
                    ))}
                </div>
            </div>
        );
    }

    const filtered =
        subTab === "All"
            ? linkedDevices
            : subTab === "Lights"
                ? linkedDevices.filter((d) => d.type === "light")
                : subTab === "Gateways"
                    ? linkedDevices.filter((d) => d.type === "gateway")

                        : [];

    return (
        <div className="flex flex-col gap-[24px] w-full">
            <div className="border border-[#e4e4e4] rounded-[15px] h-[32px] flex w-full relative shrink-0">
                {subTabs.map((tab) => {
                    const isActive = subTab === tab;
                    return (
                        <button
                            key={tab}
                            onClick={() => setSubTab(tab)}
                            className={`flex flex-[1_0_0] h-full items-center justify-center px-[10px] py-[8px] min-w-px transition-colors ${
                                isActive 
                                    ? "bg-[#ecf9fc] border border-[#1a8ca3] rounded-[15px]" 
                                    : "border-transparent"
                            }`}
                        >
                            <span className={`font-Roboto leading-[normal] text-[14px] whitespace-nowrap ${
                                isActive 
                                    ? "font-normal text-[#1a8ca3]" 
                                    : "font-normal text-[#52616D]"
                            }`}>
                                {tab}
                            </span>
                        </button>
                    );
                })}
            </div>

            <div className="flex flex-col gap-[25px] w-full">
                {filtered.map((d, i) => (
                    <LinkedDevicesRow key={i} {...d} />
                ))}
                {filtered.length === 0 && (
                    <span className="text-center text-[#858C92] font-Roboto text-[13px] py-4">
                        No devices found
                    </span>
                )}
            </div>
        </div>
    );
}

// ─── Device Badge (Header Card) ──────────────────────────────────────────────

export function IdBadge({ deviceId, type, status, hasFault }: { deviceId: string; type: DeviceType; status?: string; hasFault?: boolean }) {
    const isFault = hasFault || status === "Out of order" || status === "Fault";
    const isOff = status === "OFF" || status === "Off" || status === "Inactive";
    const normalizedType = type.toLowerCase() as "node" | "light" | "gateway";

    const config = {
        node: {
            bg: isFault ? "bg-[#FEE9E9]" : isOff ? "bg-[#F3F4F6]" : "bg-[#E9FEEF]",
            iconBg: isFault ? "bg-[#C0392B]" : isOff ? "bg-[#9CA3AF]" : "bg-[#018823]",
            textColor: isFault ? "text-[#C0392B]" : isOff ? "text-[#4B5563]" : "text-[#018823]",
            icon: <Power className="size-[8px] text-white" strokeWidth={3} />,
        },
        light: {
            bg: isFault ? "bg-[#FEE9E9]" : isOff ? "bg-[#F3F4F6]" : "bg-[#E9FEEF]",
            iconBg: isFault ? "bg-[#C40000]" : isOff ? "bg-[#9CA3AF]" : "bg-[#22C55E]",
            textColor: isFault ? "text-[#C40000]" : isOff ? "text-[#4B5563]" : "text-[#018823]",
            icon: <div className="size-[8px] bg-white rounded-full" />,
        },
        gateway: {
            bg: isOff ? "bg-[#F3F4F6]" : "bg-[#EBF8FB]",
            iconBg: isOff ? "bg-[#9CA3AF]" : "bg-[#0E92AE]",
            textColor: isOff ? "text-[#6B7280]" : "text-[#0E92AE]",
            icon: <Wifi className="size-[8px] text-white" />,
        },
    }[normalizedType];

    return (
        <div className="flex items-center gap-[4px]">
            <div className={`${config.bg} px-[10px] py-[3px] pl-[4px] rounded-[33px] flex items-center justify-center gap-[4px] `}>
                <div className={`${config.iconBg} flex items-center justify-center w-[14px] h-[14px] rounded-[37px]`}>
                    {config.icon}
                </div>
                <span className={`font-Roboto font-medium ${config.textColor} text-[11px] leading-[24px]`}>
                    {deviceId}
                </span>
            </div>
            {isFault && type === "node" && (
                <AlertTriangle className="size-[14px] text-[#C0392B]" />
            )}
        </div>
    );
}

export function DeviceBadge({ deviceId, type, deviceData, hasFault }: { deviceId: string; type: DeviceType; deviceData: any; hasFault?: boolean }) {
    const locationStr = deviceData ? `${deviceData.cluster}, ${deviceData.region}` : "Red Zone, Islamabad";
    return (
        <div className="px-[24px] mt-[16px] shrink-0">
            <div className="bg-[#f3feff] border border-[#f7f8f8] rounded-[15px] px-[10px] py-[5px] flex flex-col gap-[7px]">
                <IdBadge deviceId={deviceId} type={type} status={deviceData?.status} hasFault={hasFault} />
                <span className="font-Inter font-normal text-[#464747] text-[14px] leading-[24px]">
                    {locationStr}
                </span>
            </div>
        </div>
    );
}
