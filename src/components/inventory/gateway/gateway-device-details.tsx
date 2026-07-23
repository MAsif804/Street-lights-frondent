import { ArrowLeft, X, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import DateInput from "@/components/ui/date-input";
import NodeDialog from "@/components/common/node-dialog";
import { toast } from "sonner";
import { useLiveStore } from "@/store/liveStore";
import type { RealNode } from "@/lib/use-real-nodes";


const cluster = [
    { value: "Red Zone", label: "Red Zone" },
    { value: "G-10 Sector", label: "G-10 Sector" },
    { value: "G-11 Sector", label: "G-11 Sector" },
];
const street = [
    { value: "Constitution Ave", label: "Constitution Avenue" },
    { value: "Jinnah Avenue", label: "Jinnah Avenue" },
    { value: "Islamabad Expressway", label: "Islamabad Expressway" },
];

const statusOptions = [
    { value: "ON", label: "ON" },
    { value: "OFF", label: "OFF" },
];


interface LightsDeviceDetailsProps {
    unitData: any;
    getUnitId: () => string;
}

const GatewayDeviceDetails = ({ unitData, getUnitId }: LightsDeviceDetailsProps) => {
    const navigate = useNavigate();
    const [isEditing, setIsEditing] = useState(false);
    const [isTerminalOpen, setIsTerminalOpen] = useState(true);
    const [city, setCity] = useState(unitData.region);
    const [selectedCluster, setSelectedCluster] = useState(unitData.cluster);
    const [selectedStreet, setSelectedStreet] = useState(unitData.street);
    const [operationHours, setOperationHours] = useState(unitData.operationhours);
    const [installationDate, setInstallationDate] = useState(unitData.installationdate);
    const [lastMaintenance, setLastMaintenance] = useState(unitData.lastmaintenance);
    const [status, setStatus] = useState(unitData.status);
    const [isNodeDialogOpen, setIsNodeDialogOpen] = useState(false);
    const setNodeGateway = useLiveStore((s) => s.setNodeGateway);
    const gatewayId = getUnitId();

    // Link the transformers picked in the dialog to this gateway (persists
    // nodes.gateway_id). The live store then refreshes the linked list.
    const handleLinkNodes = async (selectedNodes: RealNode[]) => {
        if (selectedNodes.length === 0) return;
        const results = await Promise.all(
            selectedNodes.map((n) => setNodeGateway(n.nodeid, gatewayId))
        );
        const ok = results.filter(Boolean).length;
        if (ok === 0) {
            toast.error("Failed to link transformer(s).");
        } else {
            toast.success(`Linked ${ok} transformer${ok > 1 ? "s" : ""} to ${gatewayId}.`);
        }
    };

    // Unlink a single transformer from this gateway (clears nodes.gateway_id).
    const handleUnlinkNode = async (nodeId: string) => {
        const ok = await setNodeGateway(nodeId, null);
        if (ok) {
            toast.success(`Removed ${nodeId} from ${gatewayId}.`);
        } else {
            toast.error("Failed to remove transformer.");
        }
    };

    // Demo/sample data — the backend has no gateway log/telemetry stream yet.
    // Surfaced behind a "Demo Data" badge so it isn't mistaken for live output.
    const mockTerminalLogs = [
        { time: "11:20:26", level: "INFO", source: "[SYSTEM]", message: "Terminal session started" },
        { time: "11:20:27", level: "INFO", source: "[GATEWAY]", message: "Connecting to ND1CNST gateway..." },
        { time: "11:20:27", level: "OK", source: "[GATEWAY]", message: "Connected • 4 nodes online" },
        { time: "11:20:27", level: "INFO", source: "[GATEWAY]", message: "Streaming live telemetry..." },
        { time: "11:20:28", level: "INFO", source: "[ND1CNST]", message: "Dimming level set to 80%" },
        { time: "11:21:07", level: "OK", source: "[ND1CNST]", message: "Reconnected after brief dropout" },
        { time: "11:21:09", level: "INFO", source: "[GATEWAY]", message: "Polling nodes... 4/4 online" },
        { time: "11:21:10", level: "INFO", source: "[ND1CNST]", message: "Schedule sync complete" },
        { time: "11:21:12", level: "INFO", source: "[ND1CNST]", message: "Temperature: 42°C Humidity: 61%" },
        { time: "11:21:14", level: "OK", source: "[ND1CNST]", message: "OTA update downloaded — v2.4.1" },
        { time: "11:21:16", level: "INFO", source: "[GATEWAY]", message: "Polling nodes... 4/4 online" },
        { time: "11:21:18", level: "OK", source: "[GATEWAY]", message: "All nodes acknowledged config update" },
        { time: "11:21:19", level: "OK", source: "[GATEWAY]", message: "All nodes acknowledged config update" },
        { time: "11:21:21", level: "INFO", source: "[ND1CNST]", message: "Heartbeat received" },
        { time: "11:21:23", level: "WARN", source: "[GATEWAY]", message: "Transformer ND1CNST-02 response delayed 320ms" },
        { time: "11:21:25", level: "INFO", source: "[GATEWAY]", message: "Polling nodes... 4/4 online" },
        { time: "11:21:27", level: "OK", source: "[ND1CNST]", message: "Reconnected after brief dropout" },
        { time: "11:21:28", level: "OK", source: "[ND1CNST]", message: "Reconnected after brief dropout" },
        { time: "11:21:30", level: "INFO", source: "[ND1CNST]", message: "Dimming level set to 80%" },
        { time: "11:21:32", level: "INFO", source: "[ND1CNST]", message: "Heartbeat received" },
        { time: "11:21:34", level: "INFO", source: "[ND1CNST]", message: "Temperature: 42°C Humidity: 61%" },
        { time: "11:21:44", level: "INFO", source: "[GATEWAY]", message: "MQTT broker connected" },
        { time: "11:22:09", level: "INFO", source: "[ND1CNST]", message: "Temperature: 42°C Humidity: 61%" },
        { time: "11:22:09", level: "INFO", source: "[ND1CNST]", message: "Temperature: 42°C Humidity: 61%" },
        { time: "11:22:11", level: "INFO", source: "[ND1CNST]", message: "Schedule sync complete" },
        { time: "11:22:13", level: "OK", source: "[ND1CNST]", message: "Reconnected after brief dropout" },
    ];

    const mockEvents = [
        { type: "Light Turned ON", desc: "Automatic sunset activation", time: "Today, 6:30 PM", color: "bg-[#22C55E]" },
        { type: "Maintenance Check", desc: "Routine inspection completed - All systems normal", time: "Yesterday, 2:00 PM", color: "bg-[#E08301]" },
        { type: "Light Turned OFF", desc: "Automatic sunrise deactivation", time: "Yesterday, 6:30 PM", color: "bg-[#F10606]" },
        { type: "Light Turned ON", desc: "Automatic sunset activation", time: "Today, 6:30 PM", color: "bg-[#22C55E]" },
        { type: "Light Turned ON", desc: "Automatic sunset activation", time: "Today, 6:30 PM", color: "bg-[#22C55E]" }
    ];

    return (
        <div className="flex w-full flex-col gap-[32px]">
            {/* Header */}
            <div className="flex w-full justify-between items-center">
                <div className="flex items-center gap-[16px]">
                    <ArrowLeft
                        onClick={() => navigate(-1)}
                        className="size-[24px] aspect-square cursor-pointer text-[#000000]"
                    />
                    <div className="flex items-center gap-[12px]">
                        <div className="flex items-center gap-[15px] p-[10px] rounded-[10px] border border-[#D2DAE1]">
                            <span className="text-[12px] font-Roboto font-normal text-[#3F4A53]">Gateway</span>
                            <div className="h-[28px] w-px bg-[#D2DAE1]" />
                            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EAF7FA] text-[#0587A2] text-[12px] font-medium border border-[#E1F3F7]">
                                <img src={unitData.gatewaybutton} alt="gateway" />
                                <span className="font-bold">{getUnitId()}</span>
                            </div>
                            <div className="h-[28px] w-px bg-[#D2DAE1]" />
                            <div className="px-[12px] py-1 rounded-[33px] bg-[#E6FFEC] text-[#149A36] text-[12px] font-medium border border-[#D2FFDD]">
                                {unitData.status}
                            </div>
                        </div>
                        <div className="flex items-center gap-1.5 px-3 py-[6px] rounded-[50px] bg-[#EAF7FA] border border-[#E1F3F7]">
                            <div className="size-1.5 rounded-full bg-[#0E92AE]" />
                            <span className="text-[#3F4A53] font-Roboto text-[12px] font-normal">
                                Last Activity: {unitData.lastactive}
                            </span>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    {isEditing ? (
                        <Button
                            onClick={() => setIsEditing(false)}
                            variant="none"
                            className="h-[40px] px-6 bg-[#0587A2] border-[#0587A2] text-[#fff] text-[14px] font-semibold  rounded-[8px]">
                            Save
                        </Button>
                    ) : (
                        <>
                            <Button
                                onClick={() => setIsEditing(true)}
                                variant="none"
                                className="h-[40px] px-6 border-[#0587A2] text-[#0587A2] text-[14px] font-semibold hover:bg-[#EAF7FA] rounded-[8px]">
                                Edit
                            </Button>
                            <Button
                                onClick={() => setIsTerminalOpen(!isTerminalOpen)}
                                variant="outline"
                                className="h-[40px] px-4 gap-2 border-[#1A8CA3] text-[#1A8CA3] text-[14px] font-semibold bg-transparent rounded-[8px]">
                                <span className="text-[14px]">{isTerminalOpen ? "<_ Close Terminal" : "<_ Open Terminal"}</span>
                            </Button>
                        </>
                    )}
                </div>
            </div>

            {/* Layout Grid */}
            <div className={cn(
                "grid gap-[20px] items-start transition-all duration-300",
                isTerminalOpen ? "grid-cols-[1fr_1.1fr_1.4fr]" : "grid-cols-[1fr_1.1fr]"
            )}>

                {/* Left Column (Details Sections) */}
                {isEditing ?
                    (
                        <div className="flex flex-col gap-[20px]">
                            {/* infromation */}
                            <div className="grid grid-cols-2 gap-x-[16px] gap-y-[24px] rounded-[10px] border border-[#D2DAE1] px-[15px] py-[20px]">
                                {/* City */}
                                <div className="flex flex-col w-full items-start justify-center gap-1">
                                    <h3 className="text-[12px] font-Inter font-semibold leading-[16px] text-[#3F4A53]">
                                        City
                                    </h3>
                                    <Input
                                        type="text"
                                        placeholder="Type..."
                                        className="flex h-[36px] w-full items-center gap-[8px] self-stretch rounded-[8px] border border-[#D2DAE1] bg-transparent px-[16px] py-[10px] text-[13px] placeholder:text-[13px] placeholder:font-normal placeholder:leading-[20px] placeholder:text-[#2D3236] text-[#2D3236] focus:outline-none focus-visible:ring-0"
                                        value={city}
                                        onChange={(e) => setCity(e.target.value)}
                                    />
                                </div>
                                {/* Cluster */}
                                <div className="flex flex-col w-full items-start justify-center gap-1">
                                    <h3 className="text-[12px] font-Roboto font-normal leading-[16px] text-[#3F4A53]"> Type</h3>
                                    <Select
                                        value={selectedCluster}
                                        onValueChange={(value) => setSelectedCluster(value)}
                                    >
                                        <SelectTrigger className="min-w-[146px] rounded-[8px] border p-[10px] font-Roboto text-[12px]/[20px] font-normal not-italic text-[#52616D]">
                                            <span>
                                                <SelectValue className="" placeholder="Select" />
                                            </span>
                                        </SelectTrigger>
                                        <SelectContent>
                                            {cluster?.map((item) => (
                                                <SelectItem key={item.value} value={item.value}>
                                                    {item.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                {/* street */}
                                <div className="flex flex-col w-full items-start justify-center gap-1">
                                    <h3 className="text-[12px] font-Roboto font-normal leading-[16px] text-[#3F4A53]"> Street</h3>
                                    <Select
                                        value={selectedStreet}
                                        onValueChange={(value) => setSelectedStreet(value)}
                                    >
                                        <SelectTrigger className="min-w-[146px] rounded-[8px] border p-[10px] font-Roboto text-[12px]/[20px] font-normal not-italic text-[#52616D]">
                                            <span>
                                                <SelectValue className="" placeholder="Select" />
                                            </span>
                                        </SelectTrigger>
                                        <SelectContent>
                                            {street?.map((item) => (
                                                <SelectItem key={item.value} value={item.value}>
                                                    {item.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                {/*  operational Hours*/}
                                <div className="flex flex-col w-full items-start justify-center gap-1">
                                    <h3 className="text-[12px] font-Inter font-semibold leading-[16px] text-[#3F4A53]">
                                        Operational Hours
                                    </h3>
                                    <Input
                                        type="text"
                                        placeholder="Type..."
                                        className="flex h-[36px] w-full items-center gap-[8px] self-stretch rounded-[8px] border border-[#D2DAE1] bg-transparent px-[16px] py-[10px] text-[13px] placeholder:text-[13px] placeholder:font-normal placeholder:leading-[20px] placeholder:text-[#2D3236] text-[#2D3236] focus:outline-none focus-visible:ring-0"
                                        value={operationHours}
                                        onChange={(e) => setOperationHours(e.target.value)}
                                    />
                                </div>
                                {/* Installation Date */}
                                <div className="flex flex-col w-full items-start justify-center gap-1">
                                    <h3 className="text-[12px] font-Inter font-semibold leading-[16px] text-[#3F4A53]">
                                        Installation Date
                                    </h3>
                                    <DateInput
                                        value={installationDate}
                                        onChange={(date) => setInstallationDate(date)}
                                        format="MM/dd/yyyy"
                                    />
                                </div>
                                {/* Last Maintenance */}
                                <div className="flex flex-col w-full items-start justify-center gap-1">
                                    <h3 className="text-[12px] font-Inter font-semibold leading-[16px] text-[#3F4A53]">
                                        Last Maintenance
                                    </h3>
                                    <DateInput
                                        value={lastMaintenance}
                                        onChange={(date) => setLastMaintenance(date)}
                                        format="MM/dd/yyyy"
                                    />
                                </div>
                                {/* Status */}
                                <div className="flex flex-col w-full items-start justify-center gap-1">
                                    <h3 className="text-[12px] font-Inter font-semibold leading-[16px] text-[#3F4A53]">
                                        Status
                                    </h3>
                                    <Select
                                        value={status}
                                        onValueChange={(value) => setStatus(value)}
                                    >
                                        <SelectTrigger className="min-w-[146px] rounded-[8px] border p-[10px] font-Roboto text-[12px]/[20px] font-normal not-italic text-[#52616D]">
                                            <span>
                                                <SelectValue className="" placeholder="Select" />
                                            </span>
                                        </SelectTrigger>
                                        <SelectContent>
                                            {statusOptions?.map((item) => (
                                                <SelectItem key={item.value} value={item.value}>
                                                    {item.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            {/* Linked Devices */}
                            <div className="flex flex-col gap-4 rounded-[10px] border border-[#D2DAE1] px-[15px] py-[20px]">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-[12px] font-Inter font-semibold leading-[16px] text-[#3F4A53]">
                                        Linked Devices
                                    </h3>
                                    <Button
                                        onClick={() => setIsNodeDialogOpen(true)}
                                        variant="outline"
                                        className="h-[32px] px-3 gap-1.5 text-[#1A8CA3] border-[#1A8CA3] hover:bg-[#E8F3F5] rounded-[8px] flex items-center bg-white shadow-none font-medium text-[12px]"
                                    >
                                        <Plus className="size-4" /> Add Node
                                    </Button>
                                </div>
                                <div className="flex flex-col gap-4">
                                    <h4 className="text-[14px] font-medium text-[#3F4A53]">Transformers</h4>
                                    <div className="flex flex-col gap-5">
                                        {(unitData.linkeddevice?.node?.length ?? 0) > 0 ? (
                                            unitData.linkeddevice.node.map((nodeId: string, idx: number) => (
                                            <div key={idx} className="flex items-center gap-[10px] w-full">
                                                <div className="flex flex-1 items-center justify-between px-[16px] py-[12px] border border-[#D2DAE1] rounded-[8px] bg-white relative">
                                                    <span className="absolute -top-2.5 left-3 bg-white px-1.5 text-[12px] font-medium text-[#52616D] border border-[#D2DAE1] rounded-[3px]">Transformer</span>
                                                    <div className="flex items-center gap-2 mt-2">
                                                        <div className="flex items-center gap-1.5 px-[10px] py-[4px] rounded-full bg-[#E6FFEC] border border-[#D2FFDD]">
                                                            <img src="/node-button.svg" alt="node" />
                                                            <span className="text-[13px] font-bold text-[#16A34A]">{nodeId}</span>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        {/* Simple toggle switch implementation */}
                                                        <div className="relative inline-flex h-6 w-11 items-center rounded-full bg-[#0E92AE] cursor-pointer">
                                                            <div className="translate-x-6 inline-block h-4 w-4 transform rounded-full bg-white transition" />
                                                        </div>
                                                    </div>
                                                </div>
                                                <div
                                                    onClick={() => void handleUnlinkNode(nodeId)}
                                                    className="size-[28px] flex items-center justify-center rounded-full bg-[#F5F5F5] cursor-pointer hover:bg-[#FEE2E2] group transition-colors">
                                                    <X className="size-4 text-[#9CA3AF] group-hover:text-[#EF4444]" />
                                                </div>
                                            </div>
                                            ))
                                        ) : (
                                            <span className="text-[13px] text-[#989FA4] font-Inter">No transformers linked yet</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-[20px]">
                            {/* Identification */}
                            <div className="flex flex-col rounded-[5px] border border-[#D2DAE1] bg-white relative p-[10px]">
                                <span className="absolute -top-2.5 left-4 rounded-[3px] border border-[#D2DAE1] bg-white px-2 text-[12px] font-medium text-[#52616D]">
                                    Identification
                                </span>
                                <div className="grid grid-cols-2 gap-y-6 gap-x-12 mt-2">
                                    <div className="flex flex-col gap-1.5">
                                        <p className="text-[12px] font-Inter font-semibold text-[#3F4A53]">
                                            Gateway ID
                                        </p>
                                        <div className="flex w-fit items-center gap-1 pl-1 pr-2.5 py-0.5 rounded-[33px] bg-[#ECFCFF] text-[#0E92AE] text-[12px] font-medium border border-[#D2FFDD]">
                                            <img src={unitData.gatewaybutton} alt="light" />
                                            {getUnitId()}
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <p className="text-[12px] font-Inter font-semibold text-[#3F4A53]">
                                            Region
                                        </p>
                                        <p className="text-[14px] text-[#3F4A53] font-Inter font-normal">
                                            {unitData.region}
                                        </p>
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <p className="text-[12px] font-Inter font-semibold text-[#3F4A53]">
                                            Cluster
                                        </p>
                                        <p className="text-[14px] text-[#3F4A53] font-Inter font-normal">
                                            {unitData.cluster}
                                        </p>
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <p className="text-[12px] font-Inter font-semibold text-[#3F4A53]">
                                            Street
                                        </p>
                                        <p className="text-[14px] text-[#3F4A53] font-Inter font-normal">
                                            {unitData.street}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Operational Data */}
                            <div className="flex flex-col rounded-[5px] border border-[#D2DAE1] bg-white relative p-[10px]">
                                <span className="absolute -top-2.5 left-4 rounded-[3px] border border-[#D2DAE1] bg-white px-2 text-[12px] font-medium text-[#52616D]">
                                    Operational Data
                                </span>
                                <div className="grid grid-cols-2 gap-y-6 gap-x-12 mt-2">
                                    <div className="flex flex-col gap-1.5">
                                        <p className="text-[12px] font-Inter font-semibold text-[#3F4A53]">
                                            Operating Hours
                                        </p>
                                        <p className="text-[14px] text-[#3F4A53] font-Inter font-normal">
                                            {unitData.operationhours}
                                        </p>
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <p className="text-[12px] font-Inter font-semibold text-[#3F4A53]">
                                            Installation Date
                                        </p>
                                        <p className="text-[14px] text-[#3F4A53] font-Inter font-normal">
                                            {unitData.installationdate}
                                        </p>
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <p className="text-[12px] font-Inter font-semibold text-[#3F4A53]">
                                            Last Maintenance
                                        </p>
                                        <p className="text-[14px] text-[#3F4A53] font-Inter font-normal">
                                            {unitData.lastmaintenance}
                                        </p>
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <p className="text-[12px] font-Inter font-semibold text-[#3F4A53]">
                                            Connected Devices
                                        </p>
                                        <p className="text-[14px] text-[#3F4A53] font-Inter font-normal">
                                            {unitData.deviceconnected}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Technical Specifications */}
                            <div className="flex flex-col rounded-[5px] border border-[#D2DAE1] bg-white relative p-[10px]">
                                <span className="absolute -top-2.5 left-4 rounded-[3px] border border-[#D2DAE1] bg-white px-2 text-[12px] font-medium text-[#52616D]">
                                    Technical Specifications
                                </span>
                                <div className="grid grid-cols-2 gap-y-6 gap-x-12 mt-2">
                                    <div className="flex flex-col gap-1.5">
                                        <p className="text-[12px] font-Inter font-semibold text-[#3F4A53]">
                                            Name
                                        </p>
                                        <p className="text-[14px] text-[#3F4A53] font-Inter font-normal">
                                            {unitData.name}
                                        </p>
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <p className="text-[12px] font-Inter font-semibold text-[#3F4A53]">
                                            Voltage
                                        </p>
                                        <p className="text-[14px] text-[#3F4A53] font-Inter font-normal">
                                            {unitData.voltage}
                                        </p>
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <p className="text-[12px] font-Inter font-semibold text-[#3F4A53]">
                                            Power Rating
                                        </p>
                                        <p className="text-[14px] text-[#3F4A53] font-Inter font-normal">
                                            {unitData.loadcapacity}
                                        </p>
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <p className="text-[12px] font-Inter font-semibold text-[#3F4A53]">
                                            IP Rating
                                        </p>
                                        <p className="text-[14px] text-[#3F4A53] font-Inter font-normal">
                                            {unitData.iprating}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Linked Devices */}
                            <div className="flex flex-col rounded-[5px] border border-[#D2DAE1] bg-white relative px-[10px] py-[15px]">
                                <span className="absolute -top-2.5 left-4 rounded-[3px] border border-[#D2DAE1] bg-white px-2 text-[12px] font-medium text-[#52616D]">
                                    Linked Devices
                                </span>
                                <div className="flex flex-col gap-3 mt-4">
                                    {(unitData.linkeddevice?.node?.length ?? 0) > 0 ? (
                                        unitData.linkeddevice.node.map((nodeId: string, idx: number) => (
                                            <div key={idx} className="flex gap-[20px] px-3 py-2 items-center rounded-[50px] border border-[#D2DAE1] w-fit">
                                                <div className="flex items-center gap-1.5 ">
                                                    <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-[#E6FFEC] border border-[#D2FFDD]">
                                                        <img src='/node-button.svg' alt="transformer" />
                                                        <span className="text-[12px] font-bold text-[#149A36]">{nodeId}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <span className="text-[13px] text-[#989FA4] font-Inter">No transformers linked to this gateway</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    )
                }

                {/* Middle Column: Recent Events */}
                <div className="flex p-4 flex-col gap-4 rounded-[12px] border border-[#E4E4E5] bg-white h-fit shadow-sm overflow-hidden">
                    <h3 className="text-[16px] font-medium font-Inter text-[#2E2E2E]">Recent Events</h3>
                    <div className="flex flex-col gap-[10px]">
                        {mockEvents.map((ev, i) => (
                            <div key={i} className="flex items-start flex-col gap-[5px] p-[15px] rounded-[12px] bg-[#F9FCFE] border border-[#E5EAEE] hover:border-[#0E92AE] transition-colors shadow-sm">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-[5px]">
                                        <div className={cn("size-[12px]  rounded-full shadow-sm", ev.color)} />
                                        <h4 className="font-medium font-Inter text-[14px] text-[#000000]">
                                            {ev.type}
                                        </h4>
                                    </div>
                                </div>
                                <div className="flex w-full items-center justify-between ">
                                    <p className="text-[12px] font-Inter font-normal text-[#6E777E] line-clamp-1">{ev.desc}</p>
                                    <span className="text-[12px] font-Inter font-normal text-[#6E777E] whitespace-nowrap ml-4">{ev.time}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right Column: Gateway Terminal */}
                {isTerminalOpen && (
                    <div className="flex flex-col gap-0 rounded-[12px] border border-[#E4E4E5] bg-white h-[650px] shadow-sm overflow-hidden animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="flex items-center justify-between px-4 py-3 border-b border-[#E4E4E5]">
                            <div className="flex items-center gap-2">
                                <span className="text-[14px] font-bold text-[#111827]">{`<_ Gateway Terminal - ${getUnitId()}`}</span>
                                <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-[10px] font-semibold uppercase tracking-wide border border-[#FDE68A]">Demo Data</span>
                            </div>
                            <X
                                onClick={() => setIsTerminalOpen(false)}
                                className="size-4 cursor-pointer text-[#9CA3AF] hover:text-[#111827]"
                            />
                        </div>
                        <div className="flex-1 p-4 font-mono text-[12px] leading-[22px] overflow-y-auto bg-white">
                            <div className="flex flex-col gap-2">
                                {mockTerminalLogs.map((log, idx) => (
                                    <div key={idx} className="flex gap-2">
                                        <span className="text-[#111827] font-bold whitespace-nowrap">{log.time}</span>
                                        <span className={cn(
                                            "font-bold px-1",
                                            log.level === "INFO" ? "text-blue-500" :
                                                log.level === "OK" ? "text-green-600" :
                                                    log.level === "WARN" ? "text-orange-500" : "text-gray-500"
                                        )}>
                                            {log.level}
                                        </span>
                                        <span className="text-[#111827] font-bold whitespace-nowrap">{log.source}</span>
                                        <span className="text-[#111827] font-medium">{log.message}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
            <NodeDialog
                open={isNodeDialogOpen}
                onOpenChange={setIsNodeDialogOpen}
                onSave={handleLinkNodes}
            />
        </div>
    );
};

export default GatewayDeviceDetails;