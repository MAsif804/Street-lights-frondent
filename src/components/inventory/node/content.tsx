import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PlusIcon, Trash2, Edit2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import NodeTable from "./node-table";
const NodeContent = () => {
    const navigate = useNavigate();
    const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
    const hasSelectedUsers = selectedUsers.length > 0;
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const handleCheckboxChange = (userId: string) => {
        setSelectedUsers((prev) => {
            const newSelected = [...prev];
            if (newSelected.includes(userId)) {
                newSelected.splice(newSelected.indexOf(userId), 1);
            } else {
                newSelected.push(userId);
            }
            return newSelected;
        });
    };
    return (
        <div className="flex w-full flex-col gap-4 bg-white">
            {/* Filters & Actions */}
            <div className="flex w-full items-start justify-between ">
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
                    {/* Schedule */}
                    <div className="relative group">
                        <label className="absolute -top-[9px] left-3 bg-white px-1 text-[12px] text-[#A1A1AA] z-10 transition-colors">
                            Schedule
                        </label>
                        <Select defaultValue="All">
                            <SelectTrigger className="h-10 w-[160px] border border-[#E4E4E5] bg-white px-3 py-2 text-[14px] text-[#111827] outline-none focus:border-[#0E92AE] focus:ring-1 focus:ring-[#0E92AE] data-[state=open]:border-[#0E92AE] data-[state=open]:ring-1 data-[state=open]:ring-[#0E92AE]">
                                <SelectValue placeholder="Schedule.." />
                            </SelectTrigger>
                            <SelectContent className="bg-white">
                                <SelectItem value="All">All</SelectItem>
                                <SelectItem value="daily-schedule-1">Daily Schedule 1</SelectItem>
                                <SelectItem value="daily-schedule-2">Daily Schedule 2</SelectItem>
                                
                            </SelectContent>
                        </Select>
                    </div>
                    {hasSelectedUsers && (
                        <>
                            <Button
                                variant="outline" className="h-10 border-none bg-[#FEF2F2] text-[#EF4444] hover:bg-[#FEE2E2] hover:text-[#DC2626] font-medium gap-2 px-4 shadow-none">
                                <Trash2 className="h-4 w-4" />
                                <span className="text-[14px]">Delete</span>
                            </Button>

                            <Button variant="outline" className="h-10 border-none bg-[#F4F4F5] text-[#52616D] hover:bg-[#E4E4E5] hover:text-[#3F3F46] font-medium gap-2 px-4 shadow-none">
                                <Edit2 className="h-4 w-4" />
                                <span className="text-[14px]">Edit</span>
                            </Button>
                        </>
                    )}
                </div>
                <Button
                    onClick={() => navigate("/inventory/add-node")}
                    variant="none" className="flex h-[40px] py-1.5 px-4 justify-center items-center gap-2 rounded-[8px] border border-[#0587A2] bg-[#1A8CA3]">
                    <PlusIcon className="h-5 w-5 aspect-square text-white" />
                    <span className="text-[14px] font-semibold text-white font-Roboto leading-[16px]">Add Transformer</span>
                </Button>
            </div>

            <NodeTable
                selectedUsers={selectedUsers}
                handleCheckboxChange={handleCheckboxChange}
                onSelectAll={setSelectedUsers}
                searchQuery={searchQuery}
                statusFilter={statusFilter}
            />
        </div>
    );
};

export default NodeContent;