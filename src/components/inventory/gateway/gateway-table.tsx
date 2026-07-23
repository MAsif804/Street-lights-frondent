import { Checkbox } from "@/components/ui/checkbox";
import { DataTable, type ColumnDef } from "@/components/ui/data-table";
import type { InventoryData } from "@/data/inventory-data";
import { useRealGateways } from "@/lib/use-real-inventory";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
    Pagination,
    PaginationContent,
    PaginationItem,
} from "@/components/ui/pagination";

type GatewayData = InventoryData["gateway"][0];

interface InventoryContent {
    selectedUsers: string[];
    handleCheckboxChange: (id: string) => void;
    onSelectAll: (ids: string[]) => void;
    searchQuery: string;
    statusFilter: string;
}

export default function GatewayTable(
    {
        selectedUsers,
        handleCheckboxChange,
        onSelectAll,
        searchQuery = "",
        statusFilter = "All",
    }: InventoryContent) {
    const navigate = useNavigate();
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(7);

    // Real gateways from Supabase
    const allLights = useRealGateways();

    const filteredGateways = allLights.filter((gateway) => {
        // Apply status filter first
        if(statusFilter !== "All" && gateway.status !== statusFilter) return false;
        // Apply search filter
        if(!searchQuery.trim()) return true;
        const query = searchQuery.toLowerCase();
        return(
            gateway.sensorid.toLowerCase().includes(query) ||
            gateway.status.toLowerCase().includes(query) ||
            gateway.deviceconnected.toLowerCase().includes(query) ||
            gateway.lastactive.toLowerCase().includes(query) ||
            gateway.region.toLowerCase().includes(query) ||
            gateway.cluster.toLowerCase().includes(query) ||
            gateway.street.toLowerCase().includes(query) ||
            gateway.gatewaybutton.toLowerCase().includes(query) ||
            gateway.installationdate.toLowerCase().includes(query) ||
            gateway.lastmaintenance.toLowerCase().includes(query) ||
            gateway.linkeddevice.node.join(" ").toLowerCase().includes(query) 
        );
    });

    // Pagination logic
    const totalPages = Math.ceil(filteredGateways.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentData = filteredGateways.slice(startIndex, endIndex);

    const inventoryId = currentData.map((gateway) => gateway.sensorid);
    const isAllSelected = inventoryId.length > 0 && inventoryId.every((gatewayid) => selectedUsers.includes(gatewayid));

    const columns: ColumnDef<GatewayData>[] = [
        {
            key: "id",
            header: (
                <div className="flex items-center gap-2">
                    <Checkbox
                        className="flex size-[14px] items-center justify-center rounded-[4px] border border-[#D4D4D8] bg-white p-[2.1px] shadow-none data-[state=checked]:border-[#0E92AE] data-[state=checked]:bg-[#0E92AE] data-[state=checked]:text-white [&>span>svg]:h-2.5 [&>span>svg]:w-2.5 [&>span>svg]:stroke-[3]"
                        checked={isAllSelected}
                        onCheckedChange={(checked) => {
                            if (checked) {
                                onSelectAll(inventoryId);
                            } else {
                                onSelectAll([]);
                            }
                        }}
                    />
                </div>
            ),
            cell: (item) => {
                return (
                    <div className="flex items-center gap-2">
                        <Checkbox
                            className="flex size-[14px] items-center justify-center rounded-[4px] border border-[#D4D4D8] bg-white p-[2.1px] shadow-none data-[state=checked]:border-[#0E92AE] data-[state=checked]:bg-[#0E92AE] data-[state=checked]:text-white [&>span>svg]:h-2.5 [&>span>svg]:w-2.5 [&>span>svg]:stroke-[3]"
                            checked={selectedUsers.includes(item.sensorid)}
                            onCheckedChange={() => handleCheckboxChange(item.sensorid)}
                        />
                    </div>
                );
            },
        },
        {
            key: "sensorid",
            header: "Sensor ID",
            cell: (item) => (
                <div className={cn("flex items-center gap-1 cursor-pointer px-2 py-1 rounded-[33px] w-fit ", item.status === "ON" ? "bg-[#ECFCFF]" : "bg-[#F4F4F5]")} onClick={() => navigate(`/inventory/device/${item.sensorid}`)}>
                    <img src={item.gatewaybutton} alt={item.status} className="w-4 h-4" />
                    <span className={cn(
                        "text-[14px] font-medium",
                        item.status === "ON" ? "text-[#0E92AE]" : "text-[#71717A]"
                    )}>{item.sensorid}</span>
                </div>
            ),
        },
        {
            key: "status",
            header: "Status",
            cell: (item) => {
                const isOnline = item.status === "ON";
                return (
                    <span className={cn(
                        "inline-flex flex-row justify-center items-center px-3 py-1 rounded-full text-[12px] font-semibold",
                        isOnline ? "bg-[#ECFCFF] text-[#0E92AE]" : "bg-[#F4F4F5] text-[#71717A]"
                    )}>
                        {item.status}
                    </span>
                );
            }
        },
        {
            key: "deviceconnected",
            header: "Devices Connected",
            cell: (item) => <span className="text-[#52616D] text-[14px]">{item.deviceconnected}</span>,
        },
        {
            key: "location",
            header: "Location",
            cell: (item) => <span className="text-[#52616D] text-[14px]">{`${item.cluster}, ${item.region}`}</span>,
        },
        {
            key: "lastactive",
            header: <span className="text-[#111827] font-semibold">Last Activity</span>,
            cell: (item) => <span className="text-[#52616D] text-[14px]">{item.lastactive}</span>,
        },
    ];

    return (
        <div className="flex flex-col w-full  bg-white">
            <DataTable<GatewayData>
                data={currentData}
                columns={columns}
                containerClassName=""
            />
            {/* Pagination Controls */}
            <div className="flex items-center justify-end px-4 py-4 border-t border-[#E5EAEE]">
                <div className="flex items-center space-x-6">
                    <div className="flex items-center space-x-2">
                        <p className="text-[12px] font-medium text-[#52616D]">Rows per page:</p>
                        <Select
                            value={`${itemsPerPage}`}
                            onValueChange={(value) => {
                                setItemsPerPage(Number(value));
                                setCurrentPage(1);
                            }}
                        >
                            <SelectTrigger className="h-8 w-fit gap-1 border-none shadow-none text-[12px] font-medium text-[#52616D] hover:bg-transparent focus:ring-0 px-1">
                                <SelectValue placeholder={itemsPerPage} />
                            </SelectTrigger>
                            <SelectContent side="top">
                                {[7, 10, 20, 30].map((pageSize) => (
                                    <SelectItem key={pageSize} value={`${pageSize}`}>
                                        {pageSize}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex items-center justify-center text-[12px] font-medium text-[#52616D]">
                        {allLights.length > 0 ? startIndex + 1 : 0}-{Math.min(endIndex, allLights.length)} of {allLights.length}
                    </div>
                    <Pagination className="mx-0 w-auto">
                        <PaginationContent className="gap-0">
                            <PaginationItem>
                                <Button
                                    variant="ghost"
                                    className="h-8 w-8 p-0 text-[#52616D] hover:bg-transparent hover:text-black"
                                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                                    disabled={currentPage === 1}
                                >
                                    <span className="sr-only">Go to previous page</span>
                                    <ChevronLeft className="h-4 w-4" />
                                </Button>
                            </PaginationItem>
                            <PaginationItem>
                                <Button
                                    variant="ghost"
                                    className="h-8 w-8 p-0 text-[#52616D] hover:bg-transparent hover:text-black"
                                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                                    disabled={currentPage === totalPages || totalPages === 0}
                                >
                                    <span className="sr-only">Go to next page</span>
                                    <ChevronRight className="h-4 w-4" />
                                </Button>
                            </PaginationItem>
                        </PaginationContent>
                    </Pagination>
                </div>
            </div>
        </div>
    );
}
