import { useRealInventory } from "@/lib/use-real-inventory";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import DeleteDevice from "./delete-device";
import { Input } from "../ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import LightContent from "./lights/content";
import NodeContent from "./node/content";
import GatewayContent from "./gateway/content";


const type = [
    { value: "Light", label: "Light" },
    { value: "Node", label: "Transformer" },
    { value: "Gateway", label: "Gateway" },
];

export default function DeviceDetails() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const inventory = useRealInventory();
    const item = inventory.find((d) => String(d.id) === id || d.name === id);
    const [isEditing, setIsEditing] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [name, setName] = useState(item?.name || "-");
    const [selectedType, setSelectedType] = useState(item?.type || "-");
    const [voltage, setVoltage] = useState(item?.node?.[0]?.voltage || "-");
    const [loadCapacity, setLoadCapacity] = useState(item?.node?.[0]?.loadcapacity || "-");
    const [powerRating, setPowerRating] = useState(item?.light?.[0]?.powerrating || "-");
    const [ipRating, setIpRating] = useState(item?.light?.[0]?.iprating || "-");
    const [requiredCurrent, setRequiredCurrent] = useState(item?.requiredcurrent || "-");
    const [requiredCurrentVariation, setRequiredCurrentVariation] = useState(item?.requiredcurrentvariation || "-");

    // Live data arrives after mount, so seed the form once it first appears.
    // Guarded by a ref so periodic refreshes never clobber in-progress edits.
    const seeded = useRef(false);
    useEffect(() => {
        if (!item || seeded.current) return;
        seeded.current = true;
        setName(item.name || "-");
        setSelectedType(item.type || "-");
        setVoltage(item.node?.[0]?.voltage || item.gateway?.[0]?.voltage || "-");
        setLoadCapacity(item.node?.[0]?.loadcapacity || item.gateway?.[0]?.loadcapacity || "-");
        setPowerRating(item.light?.[0]?.powerrating || "-");
        setIpRating(item.light?.[0]?.iprating || item.node?.[0]?.iprating || item.gateway?.[0]?.iprating || "-");
        setRequiredCurrent(item.requiredcurrent || "-");
        setRequiredCurrentVariation(item.requiredcurrentvariation || "-");
    }, [item]);

    return (
        <div className="flex w-full">
            {/* Main Content Area */}
            <div
                className={`mx-[24px] mt-[16px] flex flex-col items-start gap-[28px] w-full`}
            >
                {/* header && Edit button*/}
                <div className="flex w-full justify-between items-center">
                    <div className="flex items-center gap-[8px]">
                        <ArrowLeft
                            onClick={() => navigate(-1)}
                            className="size-[20px] cursor-pointer text-[#1C1B1F]" />

                        <>
                            <h3 className={cn("text-[20px] font-medium font-Inter leading-[20px] text-[#06121B]")}>
                                Device Details
                            </h3>
                        </>
                    </div>
                    {/* Edit button */}
                    {isEditing ? (
                        <div className="flex items-center gap-[4px]">
                            <Button
                                variant="none" onClick={() => setIsEditing(false)} className="flex h-[40px] py-1.5 px-4 justify-center items-center gap-2 rounded-[8px] border border-[#0587A2] bg-[#1A8CA3]"
                            >
                                <span className="text-[14px] font-semibold text-white font-Roboto leading-[16px]">
                                    Save
                                </span>
                            </Button>
                        </div>
                    ) : (
                        // Buttons for note sheet and edit
                        <div className="flex items-center gap-[8px]">
                            <Button
                                variant="none"
                                className="flex h-[34px]  items-center gap-2 border-none py-1.5  px-3 justify-center rounded-[8px] bg-[#EDEDED]"
                                onClick={() => setIsEditing(true)}
                            >
                                <Pencil className="size-[16px] text-[#52616D]" />
                            </Button>
                            <Button
                                onClick={() => setIsDeleteDialogOpen(true)}
                                variant="none"
                                className="flex h-[34px]  items-center gap-2 border-none py-1.5  px-3 justify-center rounded-[8px] bg-[#FEF2F2]"
                            >
                                <Trash2 className="size-[16px] text-[#C52424]" />
                            </Button>
                        </div>
                    )}
                </div>
                {/* Contact Info Grid */}
                {isEditing ? (
                    <div className="grid grid-cols-4 w-full items-start gap-5">
                        {/* Name */}
                        <div className="flex flex-col w-full items-start justify-center gap-1">
                            <h3 className="text-[12px] font-Roboto font-normal leading-[16px] text-[#3F4A53]">
                                Name
                            </h3>
                            <Input
                                type="text"
                                placeholder="Type..."
                                className="flex h-[36px] w-full items-center gap-[8px] self-stretch rounded-[8px] border border-[#D2DAE1] bg-transparent px-[16px] py-[10px] text-[13px] placeholder:text-[13px] placeholder:font-normal placeholder:leading-[20px] placeholder:text-[#2D3236] text-[#2D3236] focus:outline-none focus-visible:ring-0"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>
                        {/* Type */}
                        <div className="flex flex-col w-full items-start justify-center gap-1">
                            <h3 className="text-[12px] font-Roboto font-normal leading-[16px] text-[#3F4A53]"> Type</h3>
                            <Select
                                value={selectedType}
                                onValueChange={(value) => setSelectedType(value)}
                            >
                                <SelectTrigger className="min-w-[146px] rounded-[8px] border p-[10px] font-Roboto text-[12px]/[20px] font-normal not-italic text-[#52616D]">
                                    <span>
                                        <SelectValue className="" placeholder="Select" />
                                    </span>
                                </SelectTrigger>
                                <SelectContent>
                                    {type?.map((item) => (
                                        <SelectItem key={item.value} value={item.value}>
                                            {item.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        {/* Power rating*/}
                        {item?.type === "Light" && (
                        <div className="flex flex-col w-full items-start justify-center gap-1">
                            <h3 className="text-[12px] font-Roboto font-normal leading-[16px] text-[#3F4A53]"> Power Rating</h3>
                            <Input
                                type="text"
                                placeholder="Type..."
                                className="flex h-[36px] w-full items-center gap-[8px] self-stretch rounded-[8px] border border-[#D2DAE1] bg-transparent px-[16px] py-[10px] text-[13px] placeholder:text-[13px] placeholder:font-normal placeholder:leading-[20px] placeholder:text-[#2D3236] text-[#2D3236] focus:outline-none focus-visible:ring-0"
                                value={powerRating}
                                onChange={(e) => setPowerRating(e.target.value)}
                            />
                        </div>
                        )}
                        {/*  load capacity*/}
                        {item?.type === "Node" && (
                        <div className="flex flex-col w-full items-start justify-center gap-1">
                            <h3 className="text-[12px] font-Roboto font-normal leading-[16px] text-[#3F4A53]"> Load Capacity</h3>
                            <Input
                                type="text"
                                placeholder="Type..."
                                className="flex h-[36px] w-full items-center gap-[8px] self-stretch rounded-[8px] border border-[#D2DAE1] bg-transparent px-[16px] py-[10px] text-[13px] placeholder:text-[13px] placeholder:font-normal placeholder:leading-[20px] placeholder:text-[#2D3236] text-[#2D3236] focus:outline-none focus-visible:ring-0"
                                value={loadCapacity}
                                onChange={(e) => setLoadCapacity(e.target.value)}
                            />
                        </div>
                        )}
                        {/* GatewayIp */}
                        {item?.type === "Gateway" && (
                        <div className="flex flex-col w-full items-start justify-center gap-1">
                            <h3 className="text-[12px] font-Roboto font-normal leading-[16px] text-[#3F4A53]">Power Rating</h3>
                            <Input
                                type="text"
                                placeholder="Type..."
                                className="flex h-[36px] w-full items-center gap-[8px] self-stretch rounded-[8px] border border-[#D2DAE1] bg-transparent px-[16px] py-[10px] text-[13px] placeholder:text-[13px] placeholder:font-normal placeholder:leading-[20px] placeholder:text-[#2D3236] text-[#2D3236] focus:outline-none focus-visible:ring-0"
                                value={powerRating}
                                onChange={(e) => setPowerRating(e.target.value)}
                            />
                        </div>
                        )}
                        {/* Ip Rating */}
                        <div className="flex flex-col w-full items-start justify-center gap-1">
                            <h3 className="text-[12px] font-Roboto font-normal leading-[16px] text-[#3F4A53]"> IP Rating</h3>
                            <Input
                                type="text"
                                placeholder="Type..."
                                className="flex h-[36px] w-full items-center gap-[8px] self-stretch rounded-[8px] border border-[#D2DAE1] bg-transparent px-[16px] py-[10px] text-[13px] placeholder:text-[13px] placeholder:font-normal placeholder:leading-[20px] placeholder:text-[#2D3236] text-[#2D3236] focus:outline-none focus-visible:ring-0"
                                value={ipRating}
                                onChange={(e) => setIpRating(e.target.value)}
                            />
                        </div>
                        {/* Voltage */}
                        <div className="flex flex-col w-full items-start justify-center gap-1">
                            <h3 className="text-[12px] font-Roboto font-normal leading-[16px] text-[#3F4A53]"> Voltage</h3>
                            <Input
                                type="text"
                                placeholder="Type..."
                                className="flex h-[36px] w-full items-center gap-[8px] self-stretch rounded-[8px] border border-[#D2DAE1] bg-transparent px-[16px] py-[10px] text-[13px] placeholder:text-[13px] placeholder:font-normal placeholder:leading-[20px] placeholder:text-[#2D3236] text-[#2D3236] focus:outline-none focus-visible:ring-0"
                                value={voltage}
                                onChange={(e) => setVoltage(e.target.value)}
                            />
                        </div>
                        {item?.type === "Light" && (
                        <>
                        {/* Required Current */}
                         <div className="flex flex-col w-full items-start justify-center gap-1">
                            <h3 className="text-[12px] font-Roboto font-normal leading-[16px] text-[#3F4A53]"> Required Current</h3>
                            <Input
                                type="text"
                                placeholder="Type..."
                                className="flex h-[36px] w-full items-center gap-[8px] self-stretch rounded-[8px] border border-[#D2DAE1] bg-transparent px-[16px] py-[10px] text-[13px] placeholder:text-[13px] placeholder:font-normal placeholder:leading-[20px] placeholder:text-[#2D3236] text-[#2D3236] focus:outline-none focus-visible:ring-0"
                                value={requiredCurrent}
                                onChange={(e) => setRequiredCurrent(e.target.value)}
                            />
                        </div> 
                        {/* Required Current Variation */}
                         <div className="flex flex-col w-full items-start justify-center gap-1">
                            <h3 className="text-[12px] font-Roboto font-normal leading-[16px] text-[#3F4A53]"> Required Current Variation</h3>
                            <Input
                                type="text"
                                placeholder="Type..."
                                className="flex h-[36px] w-full items-center gap-[8px] self-stretch rounded-[8px] border border-[#D2DAE1] bg-transparent px-[16px] py-[10px] text-[13px] placeholder:text-[13px] placeholder:font-normal placeholder:leading-[20px] placeholder:text-[#2D3236] text-[#2D3236] focus:outline-none focus-visible:ring-0"
                                value={requiredCurrentVariation}
                                onChange={(e) => setRequiredCurrentVariation(e.target.value)}
                            />
                        </div>
                        </>
                        )}
                    </div>
                ) : (
                    <div className="flex justify-between w-full gap-4 mt-2 bg-[#F8F9FA] items-center p-3 rounded-[8px]">
                        {/* Name */}
                        <div className="flex items-center gap-2">
                            <p className="font-Roboto text-[12px] text-[#52616D] font-medium leading-[24px]">Name:</p>
                            <span className="text-[14px] font-semibold font-Roboto leading-[24px] text-[#000]">{item?.name}</span>
                        </div>
                        <hr className="h-[32px] w-[1px] bg-[#929CAB]" />
                        {/* Type */}
                        <div className="flex items-center gap-2">
                            <p className="font-Roboto text-[12px] text-[#52616D] font-medium leading-[24px]">Type:</p>
                            <span className="text-[14px] font-semibold font-Roboto leading-[24px] text-[#000]">{item?.type === "Node" ? "Transformer" : item?.type}</span>
                        </div>
                        <hr className="h-[32px] w-[1px] bg-[#929CAB]" />
                        {/* count */}
                        <div className="flex items-center gap-2">
                            <p className="font-Roboto text-[12px] text-[#52616D] font-medium leading-[24px]">Count:</p>
                            <span className="text-[14px] font-semibold font-Roboto leading-[24px] text-[#000]">{item?.inventorycount}</span>
                        </div>
                        <hr className="h-[32px] w-[1px] bg-[#929CAB]" />
                        {/* power rating */}
                        {item?.type === "Light" && (
                           <div className="flex items-center gap-2">
                            <p className="font-Roboto text-[12px] text-[#52616D] font-medium leading-[24px]">Power Rating:</p>
                            <span className="text-[14px] font-semibold font-Roboto leading-[24px] text-[#000]">{item?.light?.[0]?.powerrating}</span>
                        </div> 

                        )}
                        {/* load capacity */}
                         {item?.type === "Node" && (
                        <div className="flex items-center gap-2">
                            <p className="font-Roboto text-[12px] text-[#52616D] font-medium leading-[24px]">Load Capacity:</p>
                            <span className="text-[14px] font-semibold font-Roboto leading-[24px] text-[#000]">{item?.node?.[0]?.loadcapacity}</span>
                        </div>
                        )}
                        {/* power consumption */}
                         {item?.type === "Gateway" && (
                        <div className="flex items-center gap-2">
                            <p className="font-Roboto text-[12px] text-[#52616D] font-medium leading-[24px]">Power Rating:</p>
                            <span className="text-[14px] font-semibold font-Roboto leading-[24px] text-[#000]">{item?.gateway?.[0]?.loadcapacity}</span>
                        </div>
                        )}
                        <hr className="h-[32px] w-[1px] bg-[#929CAB]" />
                        {/* IP rating */}
                        <div className="flex items-center gap-2">
                            <p className="font-Roboto text-[12px] text-[#52616D] font-medium leading-[24px]">IP Rating:</p>
                            <span className="text-[14px] font-semibold font-Roboto leading-[24px] text-[#000]">{item?.light?.[0]?.iprating ?? item?.node?.[0]?.iprating ?? item?.gateway?.[0]?.iprating}</span>
                        </div>
                        <hr className="h-[32px] w-[1px] bg-[#929CAB]" />
                        {/* Voltage */}
                        <div className="flex items-center gap-2">
                            <p className="font-Roboto text-[12px] text-[#52616D] font-medium leading-[24px]">Voltage:</p>
                            <span className="text-[14px] font-semibold font-Roboto leading-[24px] text-[#000]">{item?.light?.[0]?.voltage ?? item?.node?.[0]?.voltage ?? item?.gateway?.[0]?.voltage}</span>
                        </div>
                        <hr className="h-[32px] w-[1px] bg-[#929CAB]" />
                        {item?.type === "Light" && (
                        <>
                        {/*  Required Current*/}
                        <div className="flex items-center gap-2">
                            <p className="font-Roboto text-[12px] text-[#52616D] font-medium leading-[24px]">Required Current:</p>
                            <span className="text-[14px] font-semibold font-Roboto leading-[24px] text-[#000]">{item?.requiredcurrent}</span>
                        </div>
                        <hr className="h-[32px] w-[1px] bg-[#929CAB]" />
                        {/* Required Current Variation */}
                        <div className="flex items-center gap-2">
                            <p className="font-Roboto text-[12px] text-[#52616D] font-medium leading-[24px]">Required Current Variation:</p>
                            <span className="text-[14px] font-semibold font-Roboto leading-[24px] text-[#000]">{item?.requiredcurrentvariation}</span>
                        </div> 
                        </>
                        )}
                    </div>
                )}
                {/* Installed Units about Light , Node and Gateway */}
                {/* Header */}
                <div className="flex w-full items-start justify-between">
                    <div className="flex flex-col gap-3">
                        <h2 className="text-[20px] font-Inter font-medium text-[#000000] leading-[20px]">
                            Installed Units
                        </h2>
                        <p className="text-[14px] font-Inter font-normal text-[#515151] leading-[20px]">
                            Individual devices deployed across all locations
                        </p>
                    </div>
                </div>
               {/* Light content */}
               {item?.type === "Light" && (
                <LightContent
                />
               )}
               {/* Transformer content */}
               {item?.type === "Node" && (
                <NodeContent
                />
               )}
               {/* Gateway content */}
               {item?.type === "Gateway" && (
                <GatewayContent
                />
               )}
            </div>
            <DeleteDevice
                open={isDeleteDialogOpen}
                onOpenChange={setIsDeleteDialogOpen}
            />
        </div>
    )
};