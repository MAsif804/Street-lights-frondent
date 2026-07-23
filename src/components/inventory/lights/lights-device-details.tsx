import { ArrowLeft, Sun, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import DateInput from "@/components/ui/date-input";
import NodeDialog from "@/components/common/node-dialog";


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

const LightsDeviceDetails = ({ unitData, getUnitId }: LightsDeviceDetailsProps) => {
    const navigate = useNavigate();
    const [isEditing, setIsEditing] = useState(false);
    const [city, setCity] = useState(unitData.region);
    const [selectedCluster, setSelectedCluster] = useState(unitData.cluster);
    const [selectedStreet, setSelectedStreet] = useState(unitData.street);
    const [operationHours, setOperationHours] = useState(unitData.operationhours);
    const [installationDate, setInstallationDate] = useState(unitData.installationdate);
    const [lastMaintenance, setLastMaintenance] = useState(unitData.lastmaintenance);
    const [status, setStatus] = useState(unitData.status);
    const [isNodeDialogOpen, setIsNodeDialogOpen] = useState(false);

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
                            <span className="text-[12px] font-Roboto font-normal text-[#3F4A53]">Light</span>
                            <div className="h-[28px] w-px bg-[#D2DAE1]" />
                            <div className="flex items-center gap-1 pl-1 pr-2.5 py-0.5 rounded-[33px] bg-[#E6FFEC] text-[#149A36] text-[12px] font-medium border border-[#D2FFDD]">
                                <img src={unitData.onbutton} alt="light" />
                                {getUnitId()}
                            </div>
                            <div className="h-[28px] w-px bg-[#D2DAE1]" />
                            <div className="px-[9px] py-0.5 rounded-[33px] bg-[#E6FFEC] text-[#149A36] text-[12px] font-medium">
                                {unitData.status}
                            </div>
                        </div>
                        <div className="flex items-center gap-1.5 px-2.5 py-[3px] rounded-[50px] bg-[#E7FBFF] border border-[#E1F3F7]">
                            <div className="size-1.5 rounded-full bg-[#0E92AE]" />
                            <span className="text-[#3F4A53] font-Roboto text-[12px] font-normal leading-[23.81px]">
                                Last Activity:{unitData.lastactive}
                            </span>
                        </div>
                    </div>
                </div>
                {isEditing ? (
                    <Button
                        onClick={() => setIsEditing(false)}
                        variant="none"
                        className="h-[40px] px-6 bg-[#0587A2] border-[#0587A2] text-[#fff] text-[14px] font-semibold  rounded-[8px]">
                        Save
                    </Button>
                ) : (
                    <Button
                        onClick={() => setIsEditing(true)}
                        variant="none"
                        className="h-[40px] px-6 border-[#0587A2] text-[#0587A2] text-[14px] font-semibold hover:bg-[#EAF7FA] rounded-[8px]">
                        Edit
                    </Button>
                )}
            </div>

            {/* Layout Grid */}
            <div className="grid grid-cols-2 gap-[20px] items-start">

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
                            {/* Node Assignment */}
                            <div className="flex flex-col gap-2 rounded-[10px] border border-[#D2DAE1] px-[15px] py-[20px]">
                                <h3 className="text-[12px] font-Inter font-semibold leading-[16px] text-[#3F4A53]">
                                    Node Assignment
                                </h3>
                                <div className="flex flex-col w-full items-start justify-center gap-1">
                                    <p className="text-[12px] font-Inter font-semibold text-[#3F4A53]">
                                        Assigned Node
                                    </p>
                                    <div className="flex w-full justify-between items-center">
                                        <div className="flex w-fit items-center gap-1 pl-1 pr-2.5 py-0.5 rounded-[33px] bg-[#E6FFEC] text-[#149A36] text-[12px] font-medium border border-[#D2FFDD]">
                                            <img src="/node-button.svg" alt="node" />
                                            <span className="text-[13px] font-semibold text-[#16A34A]">{unitData.linkeddevice?.node}</span>
                                        </div>
                                        <Button
                                            onClick={() => setIsNodeDialogOpen(true)}
                                            variant="outline" className="h-[28px] px-3 gap-1.5 text-[#1A8CA3] border-[#1A8CA3] hover:bg-[#E8F3F5] rounded-[8px] flex items-center bg-white shadow-none font-medium text-[12px]">
                                            Change Node
                                        </Button>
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
                                            Light ID
                                        </p>
                                        <div className="flex w-fit items-center gap-1 pl-1 pr-2.5 py-0.5 rounded-[33px] bg-[#E6FFEC] text-[#149A36] text-[12px] font-medium border border-[#D2FFDD]">
                                            <img src={unitData.onbutton} alt="light" />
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
                                            {unitData.powerrating}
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
                                <div className="flex gap-[24px] mt-4 p-2 w-fit items-center rounded-[50px] border border-[#D2DAE1]">
                                    <div className="flex w-fit items-center gap-1 pl-1 pr-2.5 py-0.5 rounded-[33px] bg-[#E6FFEC] text-[#149A36] text-[12px] font-medium border border-[#D2FFDD]">
                                        <img src="/node-button.svg" alt="node" />
                                        <span className="text-[13px] font-semibold text-[#16A34A]">{unitData.linkeddevice?.node}</span>
                                    </div>
                                    <div className="h-[24px] w-px bg-[#ECECEC]" />
                                    <div className="flex items-center gap-1.5">
                                        <Sun className="size-[14px] aspect-square text-[#6B7280]" />
                                        <span className="text-[11px] font-Roboto font-medium leading-[23.81px] text-[#6B7280]">
                                            {unitData.linkeddevice?.light}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Zap className="size-[14px] aspect-square text-[#6B7280]" />
                                        <span className="text-[11px] font-Roboto font-medium leading-[23.81px] text-[#6B7280]">
                                            {unitData.linkeddevice?.voltage}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )
                }
                {/* Right Column: Recent Events */}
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
            </div>
            <NodeDialog
                open={isNodeDialogOpen}
                onOpenChange={setIsNodeDialogOpen}
            />
        </div>
    );
};

export default LightsDeviceDetails;