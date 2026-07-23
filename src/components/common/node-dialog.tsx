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
import { useState } from "react";
import { useRealNodes, type RealNode } from "@/lib/use-real-nodes";

interface NodeDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave?: (selectedNodes: RealNode[]) => void;
}

export default function NodeDialog({ open, onOpenChange, onSave }: NodeDialogProps) {
    const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set());

    // Real hardware nodes from Supabase (replaces the mock node list).
    const allNodes = useRealNodes();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-[643px] p-0 overflow-hidden bg-white gap-0 rounded-[12px] border-none shadow-xl">
                <DialogHeader className="p-6 pb-4">
                    <DialogTitle className="text-[18px] font-semibold text-[#52616D]">
                        Transformers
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

                    {/* Table */}
                    <div className="border border-[#E4E4E5] h-[40vh] overflow-y-auto rounded-[4px] bg-[#FAFAFA] flex flex-col">
                        {/* Header */}
                        <div className="flex items-center px-4 py-4 border-b border-[#E4E4E5]">
                            <div className="w-[48px]"></div>
                            <div className="flex-[0.8] text-[15px] font-semibold text-[#111827]">
                                Transformer ID
                            </div>
                            <div className="flex-1 text-[15px] font-semibold text-[#111827]">
                                Location
                            </div>
                        </div>

                        {/* Rows */}
                        {allNodes.map((node, index) => {
                            const isSelected = selectedIndices.has(index);
                            const isOthersSelected = selectedIndices.size > 0 && !isSelected;

                            return (
                                <div
                                    key={index}
                                    onClick={() => {
                                        const newSelected = new Set(selectedIndices);
                                        if (newSelected.has(index)) {
                                            newSelected.delete(index);
                                        } else {
                                            newSelected.add(index);
                                        }
                                        setSelectedIndices(newSelected);
                                    }}
                                    className={`flex items-center px-4 py-[14px] border-b border-[#E4E4E5] cursor-pointer transition-all ${isSelected ? "bg-[#EEF6F8]" : "bg-white"
                                        } ${isOthersSelected ? "opacity-40  pointer-events-none" : "opacity-100"}`}
                                >
                                    <div className="w-[48px]">
                                        <Checkbox
                                            checked={isSelected}
                                            onCheckedChange={() => {
                                                const newSelected = new Set(selectedIndices);
                                                if (newSelected.has(index)) {
                                                    newSelected.delete(index);
                                                } else {
                                                    newSelected.add(index);
                                                }
                                                setSelectedIndices(newSelected);
                                            }}
                                            className="flex size-[14px] items-center justify-center rounded-[4px] border border-[#D4D4D8] bg-white p-[2.1px] shadow-none data-[state=checked]:border-[#0E92AE] data-[state=checked]:bg-[#0E92AE] data-[state=checked]:text-white [&>span>svg]:h-2.5 [&>span>svg]:w-2.5 [&>span>svg]:stroke-[3]"
                                        />
                                    </div>
                                    <div className="flex-[0.8]">
                                        <div className="flex items-center gap-1 cursor-pointer px-2 py-1 rounded-[33px] bg-[#E6FFEC] w-fit">
                                            <img src={node.nodebutton} className="w-[12px] h-[12px] text-[#28A745]" />
                                            <span className="text-[13px] font-medium text-[#28A745] leading-none uppercase tracking-wide">
                                                {node.nodeid}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex-1 text-[15px] text-[#989FA4] font-normal">
                                        <span className={isSelected ? "text-[#111827]" : undefined}>
                                            {node.region === "—" && node.cluster === "—"
                                                ? "—"
                                                : `${node.cluster}, ${node.region}`}
                                        </span>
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
                    <Button
                        onClick={() => {
                            const selectedNodes = Array.from(selectedIndices).map(index => allNodes[index]);
                            onSave?.(selectedNodes);
                            setSelectedIndices(new Set());
                            onOpenChange(false);
                        }}
                        className="h-[40px] px-[32px] bg-[#0E92AE] hover:bg-[#0B7A91] text-white rounded-[8px] font-medium shadow-none text-[15px]"
                    >
                        Save
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
