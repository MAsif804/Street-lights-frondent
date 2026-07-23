import GatewayDialog from "@/components/common/gateway-dialog";
import LightsDialog from "@/components/common/lights-dialog";
import NodeDialog from "@/components/common/node-dialog";
import { Button } from "@/components/ui/button";
import DateInput from "@/components/ui/date-input";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { ArrowLeft, Plus } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";



const AddNode = () => {

    const navigate = useNavigate();
    const [installationLocation, setInstallationLocation] = useState("");
    const [expiryDate, setExpiryDate] = useState<Date | undefined>(undefined);
    const handleClose = () => {
        setInstallationLocation("");
        setExpiryDate(undefined);
        navigate(-1)
    };
    const [isNodeDialogOpen, setIsNodeDialogOpen] = useState(false);
    const [isLightDialogOpen, setIsLightDialogOpen] = useState(false);
    const [isGatewayDialogOpen, setIsGatewayDialogOpen] = useState(false);

    return (
        <div className="flex w-full flex-col gap-6 bg-white p-6 ">
            {/* Header */}
            <div className="flex w-full items-start justify-between">
                <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                        <ArrowLeft
                            onClick={() => navigate(-1)}
                            className="h-5 w-5 text-[#1C1B1F] cursor-pointer" />
                        <h1 className="text-[20px] font-Inter font-medium text-[#06121B] leading-[20px]">
                            Add new Transformer
                        </h1>
                    </div>
                    <p className="text-[14px] font-Inter text-[#515151] font-normal leading-[20px]">
                        Enter Details below to add new Transformer
                    </p>
                </div>
                <Button
                    onClick={handleClose}
                    className="px-4 py-1.5 rounded-[8px] bg-[#0E92AE]  text-[14px] font-medium text-white hover:bg-[#0B7A91] font-Roboto disabled:opacity-50"
                >
                    Save
                </Button>
            </div>

            <div className="flex flex-col gap-8">
                {/* Identification Section */}
                <div className="flex flex-col gap-2">
                    <h2 className="text-[18px] font-Roboto leading-[20px] font-normal text-[#000000]">Identification</h2>
                    <div className="grid grid-cols-2 gap-6">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-[12px] text-[#3F4A53] font-normal leading-[20px] font-Roboto">
                                Installation Location<span className="text-[#EA2222]">*</span>
                            </label>
                            <Input
                                type="text"
                                placeholder="Type..."
                                className="flex h-[36px] w-full items-center gap-[8px] self-stretch rounded-[8px] border border-[#D2DAE1] bg-transparent px-[16px] py-[10px] text-[13px] placeholder:text-[13px] placeholder:font-normal placeholder:leading-[20px] placeholder:text-[#989FA4] focus:outline-none focus-visible:ring-0"
                                value={installationLocation}
                                onChange={(e) => setInstallationLocation(e.target.value)}
                            />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-[12px] text-[#3F4A53] font-normal leading-[20px] font-Roboto">
                                Cluster<span className="text-[#EA2222]">*</span>
                            </label>
                            <Select>
                                <SelectTrigger className="min-w-[146px] rounded-[8px] border p-[10px] font-Roboto text-[12px]/[20px] font-normal not-italic text-[#52616D]">
                                    <SelectValue placeholder="Select Cluster" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="red-zone">Red Zone</SelectItem>
                                    <SelectItem value="blue-area">Blue Area</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <div className="flex flex-col gap-1.5 mt-2">
                        <label className="text-[12px] text-[#3F4A53] font-normal leading-[20px] font-Roboto">
                            GPS Coordinates
                        </label>
                        <div className="grid grid-cols-2 gap-6">
                            <Input
                                type="text"
                                placeholder="Latitude ( e.g, 40.712)"
                                className="flex h-[36px] w-full items-center gap-[8px] self-stretch rounded-[8px] border border-[#D2DAE1] bg-transparent px-[16px] py-[10px] text-[13px] placeholder:text-[13px] placeholder:font-normal placeholder:leading-[20px] placeholder:text-[#989FA4] focus:outline-none focus-visible:ring-0" />
                            <Input
                                type="text"
                                placeholder="Longitude ( e.g, 40.712)"
                                className="flex h-[36px] w-full items-center gap-[8px] self-stretch rounded-[8px] border border-[#D2DAE1] bg-transparent px-[16px] py-[10px] text-[13px] placeholder:text-[13px] placeholder:font-normal placeholder:leading-[20px] placeholder:text-[#989FA4] focus:outline-none focus-visible:ring-0" />
                        </div>
                    </div>
                </div>

                {/* Operational Section */}
                <div className="flex flex-col gap-4">
                    <h2 className="text-[18px] font-Roboto leading-[20px] font-normal text-[#000000]">
                        Operational
                    </h2>
                    <div className="grid grid-cols-2 gap-6">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-[12px] text-[#3F4A53] font-normal leading-[20px] font-Roboto">
                                Installation Date
                            </label>
                            <DateInput
                                value={expiryDate}
                                onChange={(date) => setExpiryDate(date)}
                                format="MM/dd/yyyy"
                            />
                        </div>
                    </div>
                </div>

                {/* Device Section */}
                <div className="flex flex-col gap-4">
                    <h2 className="text-[18px] font-Roboto leading-[20px] font-normal text-[#000000]">
                        Device
                    </h2>
                    <div className="grid grid-cols-2 gap-6">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-[12px] text-[#3F4A53] font-normal leading-[20px] font-Roboto">
                                Select Device
                            </label>
                            <Select defaultValue="nd-2045">
                                <SelectTrigger className="min-w-[146px] rounded-[8px] border p-[10px] font-Roboto text-[12px]/[20px] font-normal not-italic text-[#000] placeholder:text-[#000] placeholder:text-[13px] placeholder:font-medium placeholder:leading-[20px] placeholder:font-Roboto">
                                    <SelectValue placeholder="Select Device" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="nd-2045">ND-2045</SelectItem>
                                    <SelectItem value="sl-1234">SL-1234</SelectItem>
                                    <SelectItem value="gw-3001">GW-3001</SelectItem>
                                    <SelectItem value="ex-4501">EX-4501</SelectItem>
                                    
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Selected Device Details */}
                    <div className="border border-[#D2DAE1] rounded-[10px] px-[15px] py-5 mt-2 grid grid-cols-3 gap-6 bg-white">
                        <div className="flex flex-col gap-2">
                            <span className="text-[14px] font-medium text-[#111827]">Load Capacity</span>
                            <span className="text-[14px] text-[#52616D]">50V</span>
                        </div>
                        <div className="flex flex-col gap-2">
                            <span className="text-[14px] font-medium text-[#111827]">Power Rating</span>
                            <span className="text-[14px] text-[#52616D]">150W</span>
                        </div>
                        <div className="flex flex-col gap-2">
                            <span className="text-[14px] font-medium text-[#111827]">Voltage</span>
                            <span className="text-[14px] text-[#52616D]">220V</span>
                        </div>
                    </div>

                    {/* Linked Devices Section */}
                    <div className="border border-[#E4E4E5] rounded-[8px] flex flex-col mt-4 bg-white p-6 gap-8">
                        <h3 className="text-[14px] font-bold text-[#52616D]">Linked Devices</h3>
                        
                        <div className="flex flex-col gap-4">
                            <div className="flex items-center justify-between">
                                <span className="text-[14px] font-medium text-[#52616D]">Child Transformers</span>
                                <Button
                                    onClick={() => setIsNodeDialogOpen(true)}
                                    variant="outline" className="h-[28px] px-3 gap-1.5 text-[#1A8CA3] border-[#1A8CA3] hover:bg-[#E8F3F5] rounded-[4px] flex items-center bg-white shadow-none font-medium text-[12px]">
                                    <Plus className="h-3.5 w-3.5" />
                                    Add Transformer
                                </Button>
                            </div>
                            <div className="flex justify-center items-center pb-2">
                                <span className="text-[14px] text-[#A0ADB5] font-medium">No Gateways added yet</span>
                            </div>
                        </div>

                        <div className="flex flex-col gap-4">
                            <div className="flex items-center justify-between">
                                <span className="text-[14px] font-medium text-[#52616D]">Lights</span>
                                <Button
                                    onClick={() => setIsLightDialogOpen(true)}
                                    variant="outline" className="h-[28px] px-3 gap-1.5 text-[#1A8CA3] border-[#1A8CA3] hover:bg-[#E8F3F5] rounded-[4px] flex items-center bg-white shadow-none font-medium text-[12px]">
                                    <Plus className="h-3.5 w-3.5" />
                                    Add Light
                                </Button>
                            </div>
                            <div className="flex justify-center items-center pb-2">
                                <span className="text-[14px] text-[#A0ADB5] font-medium">No lights added yet</span>
                            </div>
                        </div>

                        <div className="flex flex-col gap-4">
                            <div className="flex items-center justify-between">
                                <span className="text-[14px] font-medium text-[#52616D]">Gateways</span>
                                <Button
                                    onClick={() => setIsGatewayDialogOpen(true)}
                                    variant="outline" className="h-[28px] px-3 gap-1.5 text-[#1A8CA3] border-[#1A8CA3] hover:bg-[#E8F3F5] rounded-[4px] flex items-center bg-white shadow-none font-medium text-[12px]">
                                    <Plus className="h-3.5 w-3.5" />
                                    Add Gateway
                                </Button>
                            </div>
                            <div className="flex justify-center items-center pb-2">
                                <span className="text-[14px] text-[#A0ADB5] font-medium">No Gateways added yet</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <NodeDialog
                open={isNodeDialogOpen}
                onOpenChange={setIsNodeDialogOpen}
            />
            <LightsDialog
                open={isLightDialogOpen}
                onOpenChange={setIsLightDialogOpen}
            />
            <GatewayDialog
                open={isGatewayDialogOpen}
                onOpenChange={setIsGatewayDialogOpen}
            />
        </div>
    );
};

export default AddNode;
