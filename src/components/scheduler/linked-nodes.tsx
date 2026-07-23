import React, { useState } from "react";
import { Plus, } from "lucide-react";
import { Button } from "@/components/ui/button";
import NodeDialog from "../common/node-dialog";
import NodeTable from "../inventory/node/node-table";
import { useRealNodes, type RealNode } from "@/lib/use-real-nodes";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import ConfirmUnlink from "./confirm-unlink";
import { Input } from "../ui/input";


type NodeData = RealNode;

interface LinkedNodesProps {
    isEditing: boolean;
    isCreating: boolean;
    nodeIds: string[];
    onNodeIdsChange: (ids: string[]) => void;
}

export const LinkedNodes: React.FC<LinkedNodesProps> = ({
    isEditing,
    isCreating,
    nodeIds,
    onNodeIdsChange
}) => {
    const [isAddNodeOpen, setIsAddNodeOpen] = useState(false);
    const [tableSelectedIds, setTableSelectedIds] = useState<string[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    // Derive linkedNodes objects from nodeIds strings (real hardware nodes)
    const allAvailableNodes = useRealNodes();
    const linkedNodes = nodeIds
        .map(id => allAvailableNodes.find(n => n.nodeid === id))
        .filter((n): n is NodeData => !!n);

    const handleSaveNodes = (selectedNodes: NodeData[]) => {
        const newNodeIds = selectedNodes.map(n => n.nodeid);
        const uniqueNodeIds = Array.from(new Set([...nodeIds, ...newNodeIds]));
        onNodeIdsChange(uniqueNodeIds);
    };

    const handleCheckboxChange = (nodeid: string) => {
        setTableSelectedIds((prev) =>
            prev.includes(nodeid)
                ? prev.filter((id) => id !== nodeid)
                : [...prev, nodeid]
        );
    };

    const handleSelectAll = (ids: string[]) => {
        setTableSelectedIds(ids);
    };

    const handleUnlink = () => {
        const remainingIds = nodeIds.filter(id => !tableSelectedIds.includes(id));
        onNodeIdsChange(remainingIds);
        setTableSelectedIds([]);
    };

    const [isConfirmUnlinkOpen, setIsConfirmUnlinkOpen] = useState(false);

    const handleUnlinkClick = () => {
        if (tableSelectedIds.length > 0) {
            setIsConfirmUnlinkOpen(true);
        }
    };

    const handleConfirmUnlink = () => {
        handleUnlink();
        setIsConfirmUnlinkOpen(false);
    };

    
    if (linkedNodes.length === 0) {
        return (
            <div className="flex items-center justify-center py-[120px]">
                <div className="flex flex-col items-center gap-[12px] text-center">
                    <p className="text-[22px] font-medium text-[#52616d] font-Inter leading-[24px]">
                        No Linked Transformers
                    </p>
                    <p className="text-[16px] font-normal text-[#858c92] font-Inter leading-[22px] w-[453px]">
                        Link transformers to this schedule to control which street lights are affected by your conditions.
                    </p>
                    {(isEditing || isCreating) && (
                        <Button
                            onClick={() => setIsAddNodeOpen(true)}
                            variant="outline"
                            className="bg-[#0e92ae] hover:bg-[#0c7a93] h-[36px] px-[24px] py-[6px] rounded-[8px] gap-[6px]">
                            <Plus className="h-[16px] w-[16px] text-white" />
                            <span className="text-[12px] font-semibold text-white font-Roboto">
                                Link Transformers
                            </span>
                        </Button>
                    )}
                </div>
                {isAddNodeOpen && (
                    <NodeDialog
                        open={isAddNodeOpen}
                        onOpenChange={setIsAddNodeOpen}
                        onSave={handleSaveNodes}
                    />
                )}
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6 py-6 px-8">
            <div className="flex items-center justify-between">
                <h2 className="text-[18px] font-semibold text-[#52616D] font-Inter">
                    Schedule Assignment
                </h2>
                <div className="flex items-center gap-3">
                    <Button
                        variant="none"
                        onClick={handleUnlinkClick}
                        disabled={tableSelectedIds.length === 0 || (!isEditing && !isCreating)}
                        className="h-[36px] px-6 py-[6px] border-[#0E92AE] text-[#0E92AE] hover:bg-[#EEF6F8] rounded-[8px] flex items-center gap-2"
                    >
                        Unlink
                    </Button>
                    <Button
                        onClick={() => setIsAddNodeOpen(true)}
                        disabled={!isEditing && !isCreating}
                        className="bg-[#0e92ae] hover:bg-[#0c7a93] h-[36px] px-6 py-[6px] text-white rounded-[8px] flex items-center gap-2 disabled:opacity-50"
                    >
                        <Plus className="h-[16px] w-[16px]" />
                        Link Transformers
                    </Button>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                    {/* Search */}
                    <div className="relative group">
                        <label className="absolute -top-[6px] left-3 bg-white font-Roboto font-normal leading-[12px] px-1 text-[12px] text-[#000000]/60 z-10 transition-colors">
                            Search
                        </label>
                        <Input
                            placeholder="Search by name"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="h-10 w-[300px] rounded-[4px] border-[#E4E4E5] focus-visible:ring-1 focus-visible:ring-[#0E92AE] focus-visible:border-[#0E92AE] text-[16px] text-[#111827] placeholder:text-[#000000]/87 placeholder:text-[16px] px-[12px] py-[16px]"
                        />
                    </div>
                    {/* Status */}
                    <div className="relative group">
                        <label className="absolute -top-[9px] left-3 bg-white px-1 text-[12px] text-[#A1A1AA] z-10 transition-colors">
                            Status
                        </label>
                        <Select
                            value={statusFilter}
                            onValueChange={(value) => setStatusFilter(value)}
                            defaultValue="All">
                            <SelectTrigger className="h-10 w-[160px] border border-[#E4E4E5] bg-white px-3 py-2 text-[14px] text-[#111827] outline-none focus:border-[#0E92AE] focus:ring-1 focus:ring-[#0E92AE] data-[state=open]:border-[#0E92AE] data-[state=open]:ring-1 data-[state=open]:ring-[#0E92AE]">
                                <SelectValue placeholder="Status.." />
                            </SelectTrigger>
                            <SelectContent className="bg-white">
                                <SelectItem value="All">All</SelectItem>
                                <SelectItem value="ON">ON</SelectItem>
                                <SelectItem value="OFF">OFF</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    {/* Location */}
                    <div className="relative group">
                        <label className="absolute -top-[9px] left-3 bg-white px-1 text-[12px] text-[#A1A1AA] z-10 transition-colors">
                            Location
                        </label>
                        <Select defaultValue="All">
                            <SelectTrigger className="h-10 w-[160px] border border-[#E4E4E5] bg-white px-3 py-2 text-[14px] text-[#111827] outline-none focus:border-[#0E92AE] focus:ring-1 focus:ring-[#0E92AE] data-[state=open]:border-[#0E92AE] data-[state=open]:ring-1 data-[state=open]:ring-[#0E92AE]">
                                <SelectValue placeholder="Location.." />
                            </SelectTrigger>
                            <SelectContent className="bg-white">
                                <SelectItem value="All">All</SelectItem>
                                <SelectItem value="Location1">Location1</SelectItem>
                                <SelectItem value="Location2">Location2</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

            </div>

            <NodeTable
                data={linkedNodes}
                selectedUsers={tableSelectedIds}
                handleCheckboxChange={handleCheckboxChange}
                onSelectAll={handleSelectAll}
                hideColumns={["schedule", "lastactive"]}
                searchQuery={searchQuery}
                statusFilter={statusFilter}
            />

            {isAddNodeOpen && (
                <NodeDialog
                    open={isAddNodeOpen}
                    onOpenChange={setIsAddNodeOpen}
                    onSave={handleSaveNodes}
                />
            )}
            {isConfirmUnlinkOpen && (
                <ConfirmUnlink
                    open={isConfirmUnlinkOpen}
                    onOpenChange={setIsConfirmUnlinkOpen}
                    onConfirm={handleConfirmUnlink}
                />

            )}
        </div>
    );
};
