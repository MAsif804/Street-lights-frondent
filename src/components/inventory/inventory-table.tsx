import { Checkbox } from "@/components/ui/checkbox";
import { DataTable, type ColumnDef } from "@/components/ui/data-table";
import type { InventoryData } from "@/data/inventory-data";
import { useRealInventory } from "@/lib/use-real-inventory";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

interface InventoryContent {
    selectedUsers: string[];
    handleCheckboxChange: (id: string) => void;
    onSelectAll: (ids: string[]) => void;
    searchQuery?: string;
    filterType?: string;
}
const getTypeStyles = (type: string) => {
    switch (type) {
        case "Light":
            return "bg-[#FFF8DD] text-[#F59E0B]";
        case "Node":
            return "bg-[#E0F7FA] text-[#06B6D4]";
        case "Gateway":
            return "bg-[#EBF4FF] text-[#3B82F6]";
        default:
            return "bg-gray-100 text-gray-800";
    }

};

export default function InventoryTable(
    {
        selectedUsers,
        handleCheckboxChange,
        onSelectAll,
        searchQuery = "",
        filterType = "All",
    }: InventoryContent) {
    const navigate = useNavigate();
    const inventory = useRealInventory();

    // Filter data based on search query across all fields
    const filteredData = inventory.filter((item) => {
        // Apply type filter first
        if (filterType !== "All" && item.type !== filterType) {
            return false;
        }
        
        // Apply search filter
        if (!searchQuery.trim()) return true;
        const query = searchQuery.toLowerCase();
        return (
            item.name.toLowerCase().includes(query) ||
            item.type.toLowerCase().includes(query) ||
            item.id.toLowerCase().includes(query) ||
            String(item.inventorycount).includes(query)
        );
    });
    
    const inventoryId = filteredData.map((item) => item.id);
    const isAllSelected = inventoryId.length > 0 && inventoryId.every((id) => selectedUsers.includes(id));

    const columns: ColumnDef<InventoryData>[] = [
        {
            key: "id",
            header: (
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

            ),
            cell: (item) => {
                return (
                    <Checkbox
                        className="flex size-[14px] items-center justify-center rounded-[4px] border border-[#D4D4D8] bg-white p-[2.1px] shadow-none data-[state=checked]:border-[#0E92AE] data-[state=checked]:bg-[#0E92AE] data-[state=checked]:text-white [&>span>svg]:h-2.5 [&>span>svg]:w-2.5 [&>span>svg]:stroke-[3]"
                        checked={selectedUsers.includes(item.id)}
                        onCheckedChange={() => handleCheckboxChange(item.id)}
                    />
                );
            },
        },
        {
            key: "name",
            header: "Name",
            cell: (item) => <span className="cursor-pointer" onClick={() => navigate(`/inventory/${item.id}`)}>{item.name}</span>,
        },
        {
            key: "type",
            header: "Type",
            cell: (item) => {
                return (

                    <span className={cn(
                        "inline-flex flex-row justify-center items-center px-3 py-1 rounded-full text-[13px] font-semibold min-w-[70px]",
                        getTypeStyles(item.type)
                    )}>
                        {item.type === "Node" ? "Transformer" : item.type}
                    </span>

                );
            }
        },
        {
            key: "inventorycount",
            header: <span className="px-4 font-semibold text-[#111827]">Inventory Count</span>,
            cell: (item) => <span className="px-4 text-[#374151]">{item.inventorycount}</span>,
        },
    ];

    return (
        <DataTable<InventoryData>
            data={filteredData}
            columns={columns}
            containerClassName="overflow-y-auto"
        />
    );
}
