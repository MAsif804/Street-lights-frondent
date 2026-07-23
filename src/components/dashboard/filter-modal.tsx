import { useState } from "react";
import { ChevronDown, X } from "lucide-react";

export type FilterStatus = "All" | "ON" | "OFF";
export type FilterType = "All" | "Gateways" | "Transformers" | "Lights";

interface FilterModalProps {
  currentStatus: FilterStatus;
  currentType: FilterType;
  currentCluster: string;
  availableClusters: string[];
  onSave: (status: FilterStatus, type: FilterType, cluster: string) => void;
  onCancel: () => void;
}

export function FilterModal({
  currentStatus,
  currentType,
  currentCluster,
  availableClusters,
  onSave,
  onCancel,
}: FilterModalProps) {
  const [tempStatus, setTempStatus] = useState<FilterStatus>(currentStatus);
  const [tempType, setTempType] = useState<FilterType>(currentType);
  const [tempCluster, setTempCluster] = useState<string>(currentCluster);
  const [openSelect, setOpenSelect] = useState<"Status" | "Type" | "Cluster" | null>(null);

  const statusOptions: FilterStatus[] = ["All", "ON", "OFF"];
  const typeOptions: FilterType[] = ["All", "Gateways", "Transformers", "Lights"];

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/20">
      <div className="bg-white flex flex-col gap-[24px] p-[24px] rounded-[8px] shadow-[0px_4px_20px_0px_rgba(0,0,0,0.15)] w-[362px]">
        {/* Header */}
        <div className="flex items-center justify-between w-full">
          <h2 className="font-Roboto font-medium text-[20px] text-[#06121B] leading-[20px]">
            Filters
          </h2>
          <button onClick={onCancel} className="text-[#858C92] hover:text-[#06121B]">
            <X className="size-[24px]" />
          </button>
        </div>

        {/* Content */}
        <div className="flex flex-col gap-[9px] w-full">
          {/* Types Select */}
          <div className="flex flex-col gap-[8px] w-full relative">
            <span className="font-Roboto font-normal text-[12px] text-[#3F4A53] opacity-90 leading-[16px]">Types</span>
            <button 
              onClick={() => setOpenSelect(openSelect === "Type" ? null : "Type")}
              className="bg-white border border-[#D2DAE1] rounded-[8px] h-[36px] px-[16px] py-[10px] flex justify-between items-center w-full shadow-sm"
            >
              <span className="font-Roboto font-normal text-[13px] text-[#989FA4] leading-[20px]">
                {tempType === "All" ? "All Types" : tempType}
              </span>
              <ChevronDown className="size-[20px] text-[#989FA4]" />
            </button>
            {openSelect === "Type" && (
              <div className="absolute top-[64px] left-0 w-full bg-white border border-[#D2DAE1] rounded-[8px] shadow-lg z-10 flex flex-col overflow-hidden">
                {typeOptions.map(opt => (
                  <button
                    key={opt}
                    onClick={() => { setTempType(opt); setOpenSelect(null); }}
                    className="px-[16px] py-[10px] text-left hover:bg-[#F0F0F0] font-Roboto text-[13px] text-[#3F4A53]"
                  >
                    {opt === "All" ? "All Types" : opt}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Status Select */}
          <div className="flex flex-col gap-[8px] w-full relative">
            <span className="font-Roboto font-normal text-[12px] text-[#3F4A53] opacity-90 leading-[16px]">Status</span>
            <button 
              onClick={() => setOpenSelect(openSelect === "Status" ? null : "Status")}
              className="bg-white border border-[#D2DAE1] rounded-[8px] h-[36px] px-[16px] py-[10px] flex justify-between items-center w-full shadow-sm"
            >
              <span className="font-Roboto font-normal text-[13px] text-[#989FA4] leading-[20px]">
                {tempStatus === "All" ? "All Status" : tempStatus}
              </span>
              <ChevronDown className="size-[20px] text-[#989FA4]" />
            </button>
            {openSelect === "Status" && (
              <div className="absolute top-[64px] left-0 w-full bg-white border border-[#D2DAE1] rounded-[8px] shadow-lg z-10 flex flex-col overflow-hidden">
                {statusOptions.map(opt => (
                  <button
                    key={opt}
                    onClick={() => { setTempStatus(opt); setOpenSelect(null); }}
                    className="px-[16px] py-[10px] text-left hover:bg-[#F0F0F0] font-Roboto text-[13px] text-[#3F4A53]"
                  >
                    {opt === "All" ? "All Status" : opt}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Clusters Select */}
          <div className="flex flex-col gap-[8px] w-full relative">
            <span className="font-Roboto font-normal text-[12px] text-[#3F4A53] opacity-90 leading-[16px]">Clusters</span>
            <button 
              onClick={() => setOpenSelect(openSelect === "Cluster" ? null : "Cluster")}
              className="bg-white border border-[#D2DAE1] rounded-[8px] h-[36px] px-[16px] py-[10px] flex justify-between items-center w-full shadow-sm"
            >
              <span className="font-Roboto font-normal text-[13px] text-[#989FA4] leading-[20px]">
                {tempCluster === "All" ? "All Clusters" : tempCluster}
              </span>
              <ChevronDown className="size-[20px] text-[#989FA4]" />
            </button>
            {openSelect === "Cluster" && (
              <div className="absolute top-[64px] left-0 w-full bg-white border border-[#D2DAE1] rounded-[8px] shadow-lg z-10 flex flex-col overflow-hidden max-h-[200px] overflow-y-auto">
                <button
                  onClick={() => { setTempCluster("All"); setOpenSelect(null); }}
                  className="px-[16px] py-[10px] text-left hover:bg-[#F0F0F0] font-Roboto text-[13px] text-[#3F4A53]"
                >
                  All Clusters
                </button>
                {availableClusters.map(cluster => (
                  <button
                    key={cluster}
                    onClick={() => { setTempCluster(cluster); setOpenSelect(null); }}
                    className="px-[16px] py-[10px] text-left hover:bg-[#F0F0F0] font-Roboto text-[13px] text-[#3F4A53]"
                  >
                    {cluster}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-[8px] items-center justify-end w-full">
          <button 
            onClick={onCancel}
            className="bg-white border border-[#D2DAE1] rounded-[8px] px-[24px] py-[8px] font-Roboto font-medium text-[14px] text-[#3F4A53] leading-[24px] hover:bg-[#F5F5F5] transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={() => onSave(tempStatus, tempType, tempCluster)}
            className="bg-[#0E92AE] rounded-[8px] px-[24px] py-[8px] font-Roboto font-medium text-[14px] text-white leading-[24px] hover:bg-[#0C7D96] transition-colors"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
