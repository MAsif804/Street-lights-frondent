import { ArrowLeft, Zap, Plus, X, Sun } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { ChevronDown } from "lucide-react";
import DateInput from "@/components/ui/date-input";
import LightsDialog from "@/components/common/lights-dialog";
import GatewayDialog from "@/components/common/gateway-dialog";
// import { inventoryData } from "@/data/inventory-data";

const statusOptions = [
    { value: "ON", label: "ON" },
    { value: "OFF", label: "OFF" },
];
const street = [
    { value: "Constitution Ave", label: "Constitution Avenue" },
    { value: "Jinnah Avenue", label: "Jinnah Avenue" },
    { value: "Islamabad Expressway", label: "Islamabad Expressway" },
];

const cluster = [
    { value: "Red Zone", label: "Red Zone" },
    { value: "G-10 Sector", label: "G-10 Sector" },
    { value: "G-11 Sector", label: "G-11 Sector" },
];
const scheduleOptions = [
    { value: "Daily Scheduler", label: "Daily Scheduler" },
    { value: "Weekly Scheduler", label: "Weekly Scheduler" },
    { value: "daily-scheduler-1", label: "Daily Scheduler 1" },
    { value: "daily-scheduler-2", label: "Daily Scheduler 2" },
    { value: "daily-scheduler-3", label: "Daily Scheduler 3" },
    { value: "daily-scheduler-4", label: "Daily Scheduler 4" },
    { value: "weekly-scheduler", label: "Weekly Scheduler" },
];

interface NodeDeviceDetailsProps {
    unitData: any;
    getUnitId: () => string;
}

const NodeDeviceDetails = ({ unitData, getUnitId }: NodeDeviceDetailsProps) => {
    const navigate = useNavigate();
    const [isEditing, setIsEditing] = useState(false);
    const [city, setCity] = useState(unitData.region);
    const [selectedCluster, setSelectedCluster] = useState(unitData.cluster);
    const [selectedStreet, setSelectedStreet] = useState(unitData.street);
    const [operationHours, setOperationHours] = useState(unitData.operationhours || "1200");
    const [installationDate, setInstallationDate] = useState(unitData.installationdate);
    const [lastMaintenance, setLastMaintenance] = useState(unitData.lastmaintenance);
    const [status, setStatus] = useState(unitData.status);
    const [selectedSchedules, setSelectedSchedules] = useState<string[]>(
        unitData.schedule ? [unitData.schedule] : ["Daily Scheduler"]
    );
    const [isLightsDialogOpen, setIsLightsDialogOpen] = useState(false);
    const [isGatewayDialogOpen, setIsGatewayDialogOpen] = useState(false);

    const mockEvents = [
        { type: "Light Turned ON", desc: "Automatic sunset activation", time: "Today, 6:30 PM", color: "bg-[#16A34A]" },
        { type: "Maintenance Check", desc: "Routine inspection completed - All systems normal", time: "Yesterday, 2:00 PM", color: "bg-[#F59E0B]" },
        { type: "Light Turned OFF", desc: "Automatic sunrise deactivation", time: "Yesterday, 6:30 PM", color: "bg-[#EF4444]" },
        { type: "Light Turned ON", desc: "Automatic sunset activation", time: "Today, 6:30 PM", color: "bg-[#16A34A]" },
        { type: "Light Turned ON", desc: "Automatic sunset activation", time: "Today, 6:30 PM", color: "bg-[#16A34A]" }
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
                            <span className="text-[12px] font-Roboto font-normal text-[#3F4A53]">Transformer</span>
                            <div className="h-[28px] w-px bg-[#D2DAE1]" />
                            {/* Transformer ID */}
                            <div className="flex items-center gap-1 pl-1 pr-2.5 py-0.5 rounded-[33px] bg-[#E6FFEC] text-[#149A36] text-[12px] font-medium border border-[#D2FFDD]">
                                <img src={unitData.nodebutton} alt="light" />
                                {getUnitId()}
                            </div>
                            <div className="h-[28px] w-px bg-[#D2DAE1]" />
                            {/* Main Node */}
                            <span className="text-[12px] font-Roboto font-normal text-[#3F4A53]">Main Node</span>
                            <div className="h-[28px] w-px bg-[#D2DAE1]" />
                            {/* Status */}
                            <div className="px-[9px] py-0.5 rounded-[33px] bg-[#E6FFEC] text-[#149A36] text-[12px] font-medium">
                                {unitData.status}
                            </div>
                            <div className="h-[28px] w-px bg-[#D2DAE1]" />
                            {/* Schedule */}
                            <div className="flex w-fit  px-[9px] border border-[#157FD4] rounded-[8px] justify-center items-center gap-[10px] bg-[#F4FAFF]">
                                <span className="text-[#157FD4] text-[11px] font-medium font-Inter leading-5">
                                    {unitData.schedule}
                                </span>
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
            <div className="grid grid-cols-[1fr_1.2fr_1fr] gap-[32px] items-start">

                {/* Left Column (Details Sections) */}
                {isEditing ? (
                    <>
                        {/* Left Column (Details Sections) */}
                        <div className="flex flex-col gap-[32px]">
                            {/* Information Form */}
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

                            {/* Schedule Assignment */}
                            <div className="flex flex-col gap-[16px] rounded-[10px] border border-[#D2DAE1] px-[15px] py-[20px] bg-white">
                                <h3 className="text-[14px] font-Inter font-semibold leading-[20px] text-[#132F45]">Schedule Assignment</h3>
                                <div className="flex flex-col gap-1.5">
                                    <p className="text-[12px] font-Roboto font-medium leading-[16px] text-[#3F4A53]">Schedule</p>
                                    
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <button className="flex h-[40px] w-full items-center justify-between rounded-[8px] border border-[#D2DAE1] bg-white px-3 py-2 text-[14px] text-[#132F45] focus:outline-none focus:ring-1 focus:ring-[#0E92AE] focus:border-[#0E92AE]">
                                                <span className="truncate">
                                                    {selectedSchedules.length > 0 
                                                        ? selectedSchedules.map(val => scheduleOptions.find(opt => opt.value === val)?.label).join(", ")
                                                        : "Select Scheduler"}
                                                </span>
                                                <ChevronDown className="h-4 w-4 text-[#5F5F5F]" />
                                            </button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-1 bg-white border-[#D2DAE1] rounded-[8px] shadow-lg" align="start">
                                            <div className="flex flex-col gap-1 p-1">
                                                {scheduleOptions.map((opt) => (
                                                    <div 
                                                        key={opt.value}
                                                        className="flex items-center gap-3 px-3 py-2.5 rounded-[6px] hover:bg-[#F4FAFF] cursor-pointer transition-colors"
                                                        onClick={() => {
                                                            setSelectedSchedules(prev => 
                                                                prev.includes(opt.value) 
                                                                    ? prev.filter(s => s !== opt.value)
                                                                    : [...prev, opt.value]
                                                            );
                                                        }}
                                                    >
                                                        <Checkbox 
                                                            checked={selectedSchedules.includes(opt.value)}
                                                            onCheckedChange={() => {}} // Handled by div onClick for better UX
                                                            className="size-[16px] rounded-[4px] border-[#D2DAE1] data-[state=checked]:bg-[#157FD4] data-[state=checked]:border-[#157FD4]"
                                                        />
                                                        <span className={`text-[14px] ${selectedSchedules.includes(opt.value) ? "text-[#157FD4] font-medium" : "text-[#132F45]"}`}>
                                                            {opt.label}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </PopoverContent>
                                    </Popover>
                                </div>
                            </div>
                        </div>

                        {/* Middle Column (Linked Devices Edit) */}
                        <div className="flex flex-col gap-[32px]">
                            <div className="flex flex-col gap-2 rounded-[10px] border border-[#D2DAE1] px-[15px] py-[20px]">
                                <h3 className="text-[12px] font-Inter font-semibold leading-[16px] text-[#3F4A53]">Linked Devices</h3>
                                {/* Lights Section */}
                                <div className="flex flex-col gap-4 mb-8">
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-[12px] font-Inter font-semibold leading-[16px] text-[#3F4A53]">Lights</h4>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-[28px] px-3 gap-1.5 text-[#1A8CA3] border-[#1A8CA3] hover:bg-[#E8F3F5] rounded-[8px] flex items-center bg-white shadow-none font-medium text-[12px]"
                                            onClick={() => setIsLightsDialogOpen(true)}
                                        >
                                            <Plus className="size-4" /> Add Light
                                        </Button>
                                    </div>
                                    <div className="flex flex-col gap-5">
                                        {(unitData.linkeddevice?.light || ["L001234", "L001234"]).map((id: string, idx: number) => (
                                            <div key={idx} className="flex items-center gap-[10px] w-full">
                                                <div className="flex flex-1 items-center justify-between px-[16px] py-[12px] border border-[#D2DAE1] rounded-[8px] bg-white relative">
                                                    <span className="absolute -top-2.5 left-3 bg-white px-1.5 text-[12px] font-medium text-[#52616D] border border-[#D2DAE1] rounded-[3px]">Light</span>
                                                    <div className="flex items-center gap-2 mt-2">
                                                        <div className="flex items-center gap-1.5 px-[10px] py-[4px] rounded-full bg-[#E6FFEC] border border-[#D2FFDD]">
                                                            <div className="size-4 rounded-full flex items-center justify-center border border-[#16A34A] bg-white">
                                                                <div className="size-2 rounded-full bg-[#16A34A]" />
                                                            </div>
                                                            <span className="text-[13px] font-bold text-[#16A34A]">{id}</span>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <div className="px-3 py-1 rounded-full bg-[#E6FFEC] text-[#16A34A] text-[12px] font-medium">On</div>
                                                    </div>
                                                </div>
                                                <div className="size-[28px] flex items-center justify-center rounded-full bg-[#F5F5F5] cursor-pointer hover:bg-[#FEE2E2] group transition-colors">
                                                    <X className="size-4 text-[#9CA3AF] group-hover:text-[#EF4444]" />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Gateways Section */}
                                <div className="flex flex-col gap-4">
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-[12px] font-Inter font-semibold leading-[16px] text-[#3F4A53]">Gateways</h4>
                                        <Button
                                            onClick={() => setIsGatewayDialogOpen(true)}
                                            variant="outline"
                                            size="sm"
                                            className="h-[28px] px-3 gap-1.5 text-[#1A8CA3] border-[#1A8CA3] hover:bg-[#E8F3F5] rounded-[8px] flex items-center bg-white shadow-none font-medium text-[12px]"
                                        >
                                            <Plus className="size-4" /> Add Gateway
                                        </Button>
                                    </div>
                                    <div className="flex items-center gap-[10px] w-full">
                                        <div className="flex flex-1 items-center justify-between px-[16px] py-[12px] border border-[#D2DAE1] rounded-[8px] bg-white relative">
                                            <span className="absolute -top-2.5 left-3 bg-white px-1.5 text-[12px] font-medium text-[#52616D] border border-[#D2DAE1] rounded-[3px]">Motion Sensor</span>
                                            <div className="flex items-center gap-2 mt-2">
                                                <div className="flex items-center gap-1.5 px-[10px] py-[4px] rounded-full bg-[#E7FBFF] border border-[#E1F3F7]">
                                                    <img src="/gateway-button.svg" alt="gateway" />
                                                    <span className="text-[13px] font-bold text-[#0587A2]">{unitData.linkeddevice?.gateway || "ND1CNST"}</span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <div className="px-3 py-1 rounded-full bg-[#E6FFEC] text-[#16A34A] text-[12px] font-medium">Active</div>
                                            </div>
                                        </div>
                                        <div className="size-[28px] flex items-center justify-center rounded-full bg-[#F5F5F5] cursor-pointer hover:bg-[#FEE2E2] group transition-colors">
                                            <X className="size-4 text-[#9CA3AF] group-hover:text-[#EF4444]" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                ) : (
                    <>
                        {/* Left Column (View Mode) */}
                        <div className="flex flex-col gap-[32px]">
                            {/* Identification */}
                            <div className="flex flex-col rounded-[5px] border border-[#D2DAE1] bg-white relative p-[10px]">
                                <span className="absolute -top-2.5 left-4 rounded-[3px] border border-[#D2DAE1] bg-white px-2 text-[12px] font-medium text-[#52616D]">
                                    Identification
                                </span>
                                <div className="grid grid-cols-2 gap-y-6 gap-x-12 mt-2">
                                    <div className="flex flex-col gap-1.5">
                                        <p className="text-[12px] font-Inter font-semibold text-[#3F4A53]">
                                            Transformer ID
                                        </p>
                                        <div className="flex w-fit items-center gap-1 pl-1 pr-2.5 py-0.5 rounded-[33px] bg-[#E6FFEC] text-[#149A36] text-[12px] font-medium border border-[#D2FFDD]">
                                            <img src={unitData.nodebutton} alt="node" />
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
                                        <p className="text-[14px] text-[#3F4A53] font-Inter font-normal">{operationHours} Hours</p>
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
                                            Load Capacity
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

                            {/* Assigned Schedules */}
                            <div className="flex flex-col rounded-[10px] border border-[#D2DAE1] bg-white relative px-[15px] py-[20px] gap-4">
                                <h3 className="text-[14px] font-Inter font-semibold leading-[20px] text-[#132F45]">Assigned Schedules</h3>
                                <div className="flex flex-wrap gap-2">
                                    {selectedSchedules.length > 0 ? (
                                        selectedSchedules.map((val) => (
                                            <div key={val} className="flex w-fit px-[12px] py-1 border border-[#157FD4] rounded-[8px] justify-center items-center gap-[10px] bg-[#F4FAFF]">
                                                <span className="text-[#157FD4] text-[12px] font-medium font-Inter leading-5">
                                                    {scheduleOptions.find(opt => opt.value === val)?.label || val}
                                                </span>
                                            </div>
                                        ))
                                    ) : (
                                        <span className="text-[#989FA4] text-[12px]">No schedules assigned</span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Middle Column (Linked Devices View) */}
                        <div className="flex flex-col gap-[32px]">
                            <div className="flex flex-col rounded-[5px] border border-[#D2DAE1] bg-white relative p-[10px]">
                                <span className="absolute -top-2.5 left-4 rounded-[3px] border border-[#D2DAE1] bg-white px-2 text-[12px] font-medium text-[#52616D]">
                                    Linked Devices
                                </span>
                                <div className="flex flex-col gap-4 mt-4">
                                    {/* Gateway */}
                                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EAF7FA] text-[#0587A2] text-[12px] font-medium border border-[#E1F3F7] w-fit">
                                        <img src="/gateway-button.svg" alt="gateway" />
                                        {unitData.linkeddevice?.gateway || "ND1CNST"}
                                    </div>

                                    {/* Lights List */}
                                    <div className="grid grid-cols-2 gap-3">
                                        {(unitData.linkeddevice?.light || ["L001234", "L001234", "L001234", "L001234"]).map((id: string, idx: number) => (
                                            <div key={idx} className="flex gap-[16px] p-2 w-fit items-center rounded-[50px] border border-[#D2DAE1]">
                                                <div className="flex items-center gap-1.5">
                                                    <div className="flex w-fit items-center gap-1 pl-1 pr-2.5 py-0.5 rounded-[33px] bg-[#E6FFEC] text-[#149A36] text-[12px] font-medium border border-[#D2FFDD]">
                                                        <img src="/on-light.svg" alt="node" />
                                                        <span className="text-[13px] font-semibold text-[#16A34A]">{id}</span>
                                                    </div>
                                                </div>
                                                <div className="h-[24px] w-px bg-[#ECECEC]" />
                                                <div className="flex items-center gap-2">
                                                    <div className="flex items-center gap-1.5">
                                                        <Sun className="size-3 text-[#52616D]" />
                                                        <span className="text-[11px] font-Roboto font-medium leading-[23.81px] text-[#6B7280]">33%</span>
                                                    </div>
                                                    <div className="flex items-center gap-0.5">
                                                        <Zap className="size-3 text-[#52616D]" />
                                                        <span className="text-[11px] font-Roboto font-medium leading-[23.81px] text-[#6B7280]">{idx % 2 === 0 ? "1.9 A" : "2.1 A"}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Nodes List */}
                                    <div className="grid grid-cols-3 gap-2">
                                        {["ND1CNST", "ND1CNST", "ND1CNST"].map((id, idx) => (
                                            <div key={idx} className="flex gap-[16px] p-2 w-fit items-center rounded-[50px] border border-[#D2DAE1]">
                                                <div className="flex items-center gap-1">
                                                    <div className="flex w-fit items-center gap-1 pl-1 pr-2.5 py-0.5 rounded-[33px] bg-[#E6FFEC] text-[#149A36] text-[12px] font-medium border border-[#D2FFDD]">
                                                        <img src="/node-button.svg" alt="node" />
                                                        <span className="text-[13px] font-semibold text-[#16A34A]">{id}</span>
                                                    </div>
                                                </div>
                                                <div className="h-[24px] w-px bg-[#ECECEC]" />
                                                <img src={unitData.nodeconnection} alt="node" />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {/* Right Column: Recent Events (Common) */}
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
            <LightsDialog
                open={isLightsDialogOpen}
                onOpenChange={setIsLightsDialogOpen}
            />
            <GatewayDialog
                open={isGatewayDialogOpen}
                onOpenChange={setIsGatewayDialogOpen}
            />
        </div>
    );
};

export default NodeDeviceDetails;