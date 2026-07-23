import { useState } from "react";
import StatCards from "@/components/dashboard/stat-cards";
import SunTimesCard from "@/components/dashboard/sun-times-card";
import SwitchesSidebar from "@/components/dashboard/switches-sidebar";
import MapView from "@/components/dashboard/map-view";
import SwitchDetails from "@/components/dashboard/switch-details";

export type DeviceType = "node" | "light" | "gateway";
export interface SelectedDevice {
  id: string;
  type: DeviceType;
}

export default function DashboardContent() {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [checkedNodeIds, setCheckedNodeIds] = useState<Set<string>>(new Set());
  const [selectedDevice, setSelectedDevice] = useState<SelectedDevice | null>(null);

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      {/* Stat Cards Row */}
      <StatCards />

      {/* Main Content: Sidebar + Map */}
      <div className="flex flex-1 min-h-0 relative">
        {/* Left: Sun Times + Node Sidebar */}
        <div className="flex flex-col w-[298px] shrink-0 h-full overflow-hidden border-r border-[#E6E6E7]">
          {/* Sun Times Card */}
          <div className="px-[19px] py-[18px]">
            <SunTimesCard />
          </div>

          {/* Node Sidebar - fills remaining height */}
          <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
            <SwitchesSidebar
              selectedSwitchId={selectedNodeId}
              onSelectSwitch={(id) => setSelectedNodeId(id)}
              onSelectDevice={(device) => {
                setSelectedDevice(device);
                if (!device) setSelectedNodeId(null);
              }}
              checkedNodeIds={checkedNodeIds}
              onCheckedNodesChange={setCheckedNodeIds}
            />
          </div>
        </div>

        {/* Right: Map */}
        <div className="flex-1 min-w-0 h-full relative">
          <MapView
            selectedSwitchId={selectedNodeId}
            checkedNodeIds={checkedNodeIds}
            onMarkerClick={(id, type) => setSelectedDevice({ id, type })}
          />
        </div>

        {/* Device Details Slide-over */}
        <SwitchDetails
          device={selectedDevice}
          onClose={() => {
            setSelectedDevice(null);
            setSelectedNodeId(null);
          }}
        />
      </div>
    </div>
  );
}
