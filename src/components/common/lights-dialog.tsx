import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { X } from "lucide-react";
import { useState } from "react";
import { inventoryData } from "@/data/inventory-data";

interface NodeDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export default function LightsDialog({ open, onOpenChange }: NodeDialogProps) {
    const [selectedIndices, setSelectedIndices] = useState<number[]>([3]);
    const [isPopoverOpen, setIsPopoverOpen] = useState(false);

    const allLights = inventoryData.flatMap((item) => item.light || []);

    const toggleSelection = (index: number) => {
        if (selectedIndices.includes(index)) {
            const newIndices = selectedIndices.filter((i) => i !== index);
            setSelectedIndices(newIndices);
            if (newIndices.length <= 3) {
                setIsPopoverOpen(false);
            }
        } else {
            setSelectedIndices([...selectedIndices, index]);
        }
    };

    const isAllSelected = selectedIndices.length === allLights.length && allLights.length > 0;

    const toggleAll = () => {
        if (isAllSelected) {
            setSelectedIndices([]);
            setIsPopoverOpen(false);
        } else {
            setSelectedIndices(allLights.map((_, idx) => idx));
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-[643px] p-0 overflow-hidden bg-white gap-0 rounded-[12px] border-none shadow-xl">
                <DialogHeader className="p-6 pb-4">
                    <DialogTitle className="text-[18px] font-semibold text-[#52616D]">
                        Lights
                    </DialogTitle>
                </DialogHeader>

                <div className="flex flex-col px-6 pb-6 gap-4">
                    {/* Toolbar */}
                    <div className="flex gap-4">
                        <Input
                            placeholder="Search"
                            className="flex h-[36px] w-full items-center gap-[8px] self-stretch rounded-[8px] border border-[#D2DAE1] bg-transparent px-[16px] py-[10px] text-[13px] placeholder:text-[13px] placeholder:font-normal placeholder:leading-[20px] placeholder:text-[#989FA4] focus:outline-none focus-visible:ring-0" />
                        <Select defaultValue="select">
                            <SelectTrigger className="min-w-[146px] rounded-[8px] border p-[10px] font-Roboto text-[12px]/[20px] font-normal not-italic text-[#000] placeholder:text-[#000] placeholder:text-[13px] placeholder:font-medium placeholder:leading-[20px] placeholder:font-Roboto">
                                <SelectValue placeholder="Select" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="select">Select</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Filter Badges */}
                    <div className="flex items-center gap-2 flex-wrap">
                        {selectedIndices.length > 0 && selectedIndices.slice(0, 3).map((index) => {
                            const light = allLights[index];
                            if (!light) return null;
                            return (
                                <div key={index} className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F8F9FA] rounded-[6px] text-[13px] font-medium text-[#52616D]">
                                    {light.cluster},{light.region}
                                    <X
                                        onClick={() => toggleSelection(index)}
                                        className="w-3.5 h-3.5 cursor-pointer text-[#52616D]"
                                    />
                                </div>
                            );
                        })}
                        {selectedIndices.length > 3 && (
                            <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
                                <PopoverTrigger asChild>
                                    <span className="text-[13px] font-medium text-[#52616D] ml-1 cursor-pointer hover:underline">
                                        +{selectedIndices.length - 3} more
                                    </span>
                                </PopoverTrigger>
                                <PopoverContent className="w-fit p-3 bg-white border border-[#E4E4E5] rounded-[8px] shadow-lg flex flex-wrap gap-2 max-w-[400px]" align="start">
                                    {selectedIndices.slice(3).map((index) => {
                                        const light = allLights[index];
                                        if (!light) return null;
                                        return (
                                            <div key={index} className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F8F9FA] rounded-[6px] text-[13px] font-medium text-[#52616D]">
                                                {light.cluster}
                                                <X
                                                    onClick={() => toggleSelection(index)}
                                                    className="w-3.5 h-3.5 cursor-pointer text-[#52616D]"
                                                />
                                            </div>
                                        );
                                    })}
                                </PopoverContent>
                            </Popover>
                        )}
                    </div>

                    {/* Table */}
                    <div className="border border-[#E4E4E5] h-[40vh] overflow-y-auto rounded-[4px] bg-[#FAFAFA] flex flex-col">
                        {/* Header */}
                        <div className="flex items-center px-4 py-4 border-b border-[#E4E4E5]">
                            <div className="w-[48px]">
                                <Checkbox
                                    checked={isAllSelected}
                                    onCheckedChange={toggleAll}
                                    className={`flex size-[14px] items-center justify-center rounded-[2px] border-[#A0ADB5] bg-white p-[2.1px] shadow-none data-[state=checked]:border-[#1A8CA3] data-[state=checked]:bg-[#1A8CA3] data-[state=checked]:text-white [&>span>svg]:h-2.5 [&>span>svg]:w-2.5 [&>span>svg]:stroke-[3]`}
                                />
                            </div>
                            <div className="flex-[0.8] text-[15px] font-semibold text-[#111827]">
                                Light ID
                            </div>
                            <div className="flex-1 text-[15px] font-semibold text-[#111827]">
                                Location
                            </div>
                        </div>

                        {/* Rows */}
                        {allLights.map((light, index) => {
                            const isSelected = selectedIndices.includes(index);
                            return (
                                <div
                                    key={index}
                                    onClick={() => toggleSelection(index)}
                                    className={`flex items-center px-4 py-[14px] border-b border-[#E4E4E5] cursor-pointer ${isSelected ? "bg-[#EEF6F8]" : "bg-white"
                                        }`}
                                >
                                    <div className="w-[48px]">
                                        <Checkbox
                                            checked={isSelected}
                                            onCheckedChange={() => toggleSelection(index)}
                                            className="flex size-[14px] items-center justify-center rounded-[2px] border-[#A0ADB5] bg-white p-[2.1px] shadow-none data-[state=checked]:border-[#1A8CA3] data-[state=checked]:bg-[#1A8CA3] data-[state=checked]:text-white [&>span>svg]:h-2.5 [&>span>svg]:w-2.5 [&>span>svg]:stroke-[3]"
                                        />
                                    </div>
                                    <div className="flex-[0.8]">
                                        <div className="flex items-center gap-1 cursor-pointer px-2 py-1 rounded-[33px] bg-[#E6FFEC] w-fit">
                                            <img src={light.onbutton} className="w-[16px] h-[16px] text-[#28A745]" />
                                            <span className="text-[13px] font-medium text-[#28A745] leading-none uppercase tracking-wide">
                                                {light.lightid || "L001234"}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex-1 text-[15px] text-[#52616D] font-normal">
                                        {isSelected ? (
                                            <span className="text-[#111827]">{light.region}, {light.cluster}</span>
                                        ) : (
                                            `${light.region}, ${light.cluster}`
                                        )}
                                    </div>
                                </div>
                            );
                        })}


                    </div>
                </div>

                <DialogFooter className="px-6 py-[12px]  flex flex-row items-center justify-end gap-3 bg-white w-full sm:justify-end sm:space-x-0 rounded-b-[12px]">
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        className="h-[40px] px-[28px] text-[#1A8CA3] border-[#1A8CA3] hover:text-[#1A8CA3] hover:bg-[#E8F3F5] rounded-[8px] font-medium shadow-none text-[15px] bg-transparent hover:bg-transparent"
                    >
                        Cancel
                    </Button>
                    <Button className="h-[40px] px-[32px] bg-[#0E92AE] hover:bg-[#0B7A91] text-white rounded-[8px] font-medium shadow-none text-[15px]">
                        Save
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
