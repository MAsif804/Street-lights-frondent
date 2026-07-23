import { useMemo, useState } from "react";
import { Search, Filter, ChevronDown, ChevronUp, Power, MapPin, X, Loader2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";
import { FilterModal, type FilterStatus, type FilterType } from "./filter-modal";
import { useNow } from "@/lib/use-now";
import { useLiveStore, buildNodeViews, selectGatewayOnline, isFresh } from "@/store/liveStore";

// ─── Types ──────────────────────────────────────────────────────────────────

interface NodeState {
  nodeid: string;
  name: string;
  status: "ON" | "OFF";
  region: string;
  cluster: string;
  street: string;
  schedule: string;
  linkedGateway: string;
  linkedNode: string;
  linkedLights: { id: string; status: string }[];
  voltage: string;
  opState: "Normal" | "Loading" | "Fault" | "Offline" | "Sleeping" | "Waking";
}

interface GatewayState {
  sensorid: string;
  name: string;
  status: "ON" | "OFF";
  region: string;
  cluster: string;
  street: string;
  deviceConnected: string;
  operationHours: string;
  linkedNodes: string[];
  voltage: string;
  loadCapacity: string;
  opState: "Normal" | "Loading" | "Offline" | "Sleeping" | "Waking";
}

interface LightState {
  lightid: string;
  name: string;
  status: "ON" | "OFF";
  region: string;
  cluster: string;
  street: string;
  linkedNode: string;
  operationHours: string;
  powerRating: string;
  voltage: string;
  opState: "Normal" | "Loading" | "Offline" | "Sleeping" | "Waking";
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
// Device rows are derived live from the Supabase store inside the component
// (see below). Gateways come from `inventory`; transformers — and the lamp
// each one drives, surfaced under the "Lights" tab — come from `nodes`.

// ─── Sub-components ──────────────────────────────────────────────────────────

/** Tooltip shown when hovering the "parent transformer" pin icon */
function ParentNodeTooltip({ id }: { id: string }) {
  return (
    <div className="absolute flex flex-col items-center bottom-[calc(100%+4px)] right-0 z-50 pointer-events-none">
      <div className="bg-black text-white rounded-[4px] px-[8px] py-[4px] flex flex-col gap-[2px] whitespace-nowrap">
        <span className="font-Inter font-medium text-[11px] leading-[20px]">Parent Transformer</span>
        <ul>
          <li className="list-disc ms-[15px]">
            <span className="font-Inter font-normal text-[10px] leading-[20px]">{id || "None"}</span>
          </li>
        </ul>
      </div>
      {/* Arrow */}
      <div className="w-0 h-0 border-l-[6px] border-r-[6px] border-t-[6px] border-l-transparent border-r-transparent border-t-black" />
    </div>
  );
}

/** Lights accordion panel */
function LightsDropdown({ lights }: { lights: { id: string; status: string }[] }) {
  if (lights.length === 0) {
    return (
      <div className="p-[12px] text-[11px] text-[#858C92] font-Inter whitespace-nowrap">
        No lights linked.
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-[20px] w-full px-[15px] pt-[20px] pb-[20px] bg-white border-b border-x border-[#B9B9B9] rounded-b-[5px]">
      {lights.map((l, i) => {
        const isFault = l.status === "Out of order";
        return (
          <div key={i} className="border border-[#B9B9B9] rounded-[5px] p-[10px] flex items-center justify-between relative w-full">
            <div className="absolute top-[-8px] left-[12px] bg-white border border-[#B9B9B9] rounded-[3px] px-[6px] py-[3px] flex items-center justify-center overflow-clip">
              <span className="font-Roboto font-normal text-[9px] leading-[8px] text-[#535252]">Light</span>
            </div>

            <div className="flex items-center gap-[6px]">
              <div className={`flex gap-[4px] items-center justify-center pl-[4px] pr-[10px] rounded-[33px] ${isFault ? "bg-[#FFEBEB]" : "bg-[#E6FFEC]"}`}>
                <div className={`size-[14px] rounded-full border-[1.5px] items-center justify-center flex ${isFault ? "border-[#C40000]" : "border-[#149A36]"}`}>
                  <div className={`size-[6px] rounded-full ${isFault ? "bg-[#C40000]" : "bg-[#149A36]"}`} />
                </div>
                <span className={`font-Roboto font-medium text-[11px] leading-[23.81px] ${isFault ? "text-[#C40000]" : "text-[#149A36]"}`}>
                  {l.id}
                </span>

              </div>
            </div>

            <div className={`px-[9px] rounded-[12px] ${isFault ? "bg-[#FFEBEB]" : "bg-[#E3F5E7]"}`}>
              <span className={`font-Inter text-[11px] font-medium leading-[20px] ${isFault ? "text-[#C40000]" : "text-[#009124]"}`}>
                {isFault ? "Out of order" : "On"}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Links accordion panel */
function LinksDropdown({ gateway, voltage }: { gateway: string; voltage: string }) {
  return (
    <div className="flex flex-col gap-[8px] w-full px-[16px] py-[12px] bg-white">
      <div className="flex flex-col gap-[2px]">
        <span className="font-Inter font-medium text-[10px] text-[#858C92]">Linked Gateway</span>
        <span className="font-Inter font-medium text-[12px] text-[#313131]">{gateway || "None"}</span>
      </div>
      <div className="flex flex-col gap-[2px]">
        <span className="font-Inter font-medium text-[10px] text-[#858C92]">Supply Voltage</span>
        <span className="font-Inter font-medium text-[12px] text-[#313131]">{voltage || "—"}</span>
      </div>
    </div>
  );
}

// ─── Gateway Card ──────────────────────────────────────────────────────────────

interface GatewayCardProps {
  gateway: GatewayState;
  isSelected: boolean;
  isChecked: boolean;
  onSelect: () => void;
  onCheck: () => void;
}

function GatewayCard({ gateway, isSelected, isChecked, onSelect, onCheck }: GatewayCardProps) {
  const isOn = gateway.status === "ON";

  return (
    <div
      onClick={onSelect}
      className={`relative flex flex-col items-center justify-center w-[283px] cursor-pointer rounded-[5px] transition-all ${isSelected ? "ring-2 ring-[#0E92AE] shadow-md" : "hover:shadow-sm"
        }`}
    >
      <div className="bg-white border border-[#B9B9B9] h-[81px] relative rounded-[5px] w-full">
        {/* "Gateway" label tag */}
        <div className="absolute bg-white border border-[#B9B9B9] flex items-center justify-center left-[16px] overflow-clip px-[6px] py-[3px] rounded-[3px] top-[-8px]">
          <span className="font-Roboto font-normal text-[#535252] text-[9px] leading-[8px]">Gateway</span>
        </div>

        <div className="flex flex-col h-[49px] items-center justify-between px-[8px] py-[16px]">
          <div className="flex gap-[8px] items-start w-full">
            <div onClick={(e) => e.stopPropagation()}>
              <Checkbox
                className="flex size-[18px] items-center justify-center rounded-[4px] border border-[#D4D4D8] bg-white p-[2.1px] shadow-none data-[state=checked]:border-[#0E92AE] data-[state=checked]:bg-[#0E92AE] data-[state=checked]:text-white [&>span>svg]:h-2.5 [&>span>svg]:w-2.5 [&>span>svg]:stroke-[3]"
                checked={isChecked}
                onCheckedChange={() => onCheck()}
              />
            </div>

            <div className="flex flex-col w-[240px] h-[49px] items-center justify-between">
              {/* Row 1: ID badge + Status badge */}
              <div className="flex items-center w-full">
                <div className="flex gap-[4px] items-center justify-center pl-[4px] pr-[10px] rounded-[33px] bg-[#EBF8FB]">
                  <img src="/gateway-button.svg" alt="" className="size-[14px]" />
                  <span className="font-Roboto font-medium text-[11px] leading-[23.81px] text-[#0E92AE]">
                    {gateway.sensorid}
                  </span>
                </div>
                <div className={`bg-[#E3F5E7] flex items-center justify-center px-[9px] rounded-[12px] ${isOn ? "" : "bg-[#F3F4F6]"}`}>
                  <span className={`font-Inter font-medium text-[11px] leading-[20px] ${isOn ? "text-[#009124]" : "text-[#6B7280]"}`}>
                    {isOn ? "On" : "Off"}
                  </span>
                </div>
              </div>

              {/* Row 2: Location */}
              <div className="flex items-center w-full">
                <div className="flex gap-[4px] items-center">
                  <MapPin className="size-[14px] text-[#6B7280]" />
                  <span className="font-Inter font-normal text-[#6B7280] text-[11px] leading-[20px]">
                    {gateway.cluster}, {gateway.region}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Light Card ────────────────────────────────────────────────────────────────

interface LightCardProps {
  light: LightState;
  isSelected: boolean;
  isChecked: boolean;
  onSelect: () => void;
  onCheck: () => void;
}

function LightCard({ light, isSelected, isChecked, onSelect, onCheck }: LightCardProps) {
  const isOn = light.status === "ON";

  return (
    <div
      onClick={onSelect}
      className={`relative flex flex-col items-center justify-center w-[283px] cursor-pointer rounded-[5px] transition-all ${isSelected ? "ring-2 ring-[#0E92AE] shadow-md" : "hover:shadow-sm"
        }`}
    >
      <div className="bg-white border border-[#B9B9B9] h-[81px] relative rounded-[5px] w-full">
        {/* "Light" label tag */}
        <div className="absolute bg-white border border-[#B9B9B9] flex items-center justify-center left-[16px] overflow-clip px-[6px] py-[3px] rounded-[3px] top-[-8px]">
          <span className="font-Roboto font-normal text-[#535252] text-[9px] leading-[8px]">Light</span>
        </div>
        <div className="flex flex-col h-[49px] items-center justify-between px-[8px] py-[16px]">
          <div className="flex gap-[8px] items-start w-full">
            <div onClick={(e) => e.stopPropagation()}>
              <Checkbox
                className="flex size-[18px] items-center justify-center rounded-[4px] border border-[#D4D4D8] bg-white p-[2.1px] shadow-none data-[state=checked]:border-[#0E92AE] data-[state=checked]:bg-[#0E92AE] data-[state=checked]:text-white [&>span>svg]:h-2.5 [&>span>svg]:w-2.5 [&>span>svg]:stroke-[3]"
                checked={isChecked}
                onCheckedChange={() => onCheck()}
              />
            </div>

            <div className="flex flex-col w-[240px] h-[49px] items-center justify-between">
              {/* Row 1: ID badge + Status badge */}
              <div className="flex items-center w-full">
                <div className={`flex gap-[4px] items-center justify-center pl-[4px] pr-[10px] rounded-[33px] ${isOn ? "bg-[#E6FFEC]" : "bg-[#F3F4F6]"}`}>
                  <div className={`size-[14px] rounded-full border-[1.5px] items-center justify-center flex ${isOn ? "border-[#149A36]" : "border-[#9CA3AF]"}`}>
                    <div className={`size-[6px] rounded-full ${isOn ? "bg-[#149A36]" : "bg-transparent"}`} />
                  </div>
                  <span className={`font-Roboto font-medium text-[11px] leading-[23.81px] ${isOn ? "text-[#149A36]" : "text-[#4B5563]"}`}>
                    {light.lightid}
                  </span>
                </div>
                <div className={`bg-[#E3F5E7] flex items-center justify-center px-[9px] rounded-[12px] ${isOn ? "" : "bg-[#F3F4F6]"}`}>
                  <span className={`font-Inter font-medium text-[11px] leading-[20px] ${isOn ? "text-[#009124]" : "text-[#6B7280]"}`}>
                    {isOn ? "On" : "Off"}
                  </span>
                </div>
              </div>

              {/* Row 2: Location */}
              <div className="flex items-center w-full">
                <div className="flex gap-[4px] items-center">
                  <MapPin className="size-[14px] text-[#6B7280]" />
                  <span className="font-Inter font-normal text-[#6B7280] text-[11px] leading-[20px]">
                    {light.cluster}, {light.region}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Transformer Card ─────────────────────────────────────────────────────────

interface NodeCardProps {
  node: NodeState;
  isSelected: boolean;
  isChecked: boolean;
  onSelect: () => void;
  onCheck: () => void;
  onToggle: (e: React.MouseEvent) => void;
}

function NodeCard({ node, isSelected, isChecked, onSelect, onCheck, onToggle }: NodeCardProps) {
  const [linksOpen, setLinksOpen] = useState(false);
  const [lightsOpen, setLightsOpen] = useState(node.opState === "Fault");
  const [showParentTooltip, setShowParentTooltip] = useState(false);

  // const linksRef = useRef<HTMLDivElement>(null);
  // const lightsRef = useRef<HTMLDivElement>(null);

  const isOn = node.status === "ON";
  const { opState } = node;
  const isFault = opState === "Fault";
  const isLoading = opState === "Loading";
  const isOffline = opState === "Offline";
  const isSleeping = opState === "Sleeping";
  const isWaking = opState === "Waking";
  const isDormant = isOffline || isSleeping || isWaking;

  return (
    <div
      onClick={onSelect}
      className={`relative flex flex-col items-start w-[283px] cursor-pointer rounded-[5px] transition-all ${(linksOpen || lightsOpen || showParentTooltip) ? "z-20" : "z-10"
        } ${isSelected ? "ring-2 ring-[#0E92AE] shadow-md" : "hover:shadow-sm"
        } ${isDormant ? "opacity-60" : ""}`}
    >
      <div className={`bg-white border-x border-t ${linksOpen || lightsOpen ? 'border-b-0 rounded-t-[5px]' : 'border-b rounded-[5px]'} border-[#B9B9B9] w-full relative pt-[15px] pb-[10px] px-[12px]`}>
        {/* "Transformer" label tag */}
        <div className="absolute bg-white border border-[#B9B9B9] flex items-center justify-center left-[16px] overflow-clip px-[4px] py-[3px] rounded-[3px] top-[-8px]">
          <span className="font-Roboto font-medium text-[#535252] text-[9px] leading-[8px]">Transformer</span>
        </div>

        <div className="flex items-start gap-[8px]">
          <div onClick={(e) => e.stopPropagation()}>
            <Checkbox
              className="flex size-[14px] items-center justify-center rounded-[4px] border border-[#D4D4D8] bg-white p-[2.1px] shadow-none data-[state=checked]:border-[#0E92AE] data-[state=checked]:bg-[#0E92AE] data-[state=checked]:text-white [&>span>svg]:h-2.5 [&>span>svg]:w-2.5 [&>span>svg]:stroke-[3]"
              checked={isChecked}
              onCheckedChange={() => onCheck()}
            />
          </div>

          <div className="flex flex-col w-full gap-[7px]">
            {/* Row 1: Transformer ID badge + Toggle */}
            <div className="flex items-center justify-between w-full">
              {/* Status badge */}
              <div className="flex items-center gap-[6px]">
                <div className={`flex gap-[4px] items-center justify-center pl-[4px] pr-[10px] rounded-[33px] ${isFault ? "bg-[#FEE9E9]" : isOn ? "bg-[#E9FEEF]" : "bg-[#F3F4F6]"}`}>
                  <div className={`flex flex-col items-center justify-center px-[5px] py-[3px] rounded-[37px] w-[14px] ${isFault ? "bg-[#C0392B]" : isOn ? "bg-[#018823]" : "bg-[#9CA3AF]"}`}>
                    <Power className="size-[8px] text-white" strokeWidth={3} />
                  </div>
                  <span className={`font-Roboto font-medium text-[11px] leading-[23.81px] ${isFault ? "text-[#C0392B]" : isOn ? "text-[#018823]" : "text-[#4B5563]"}`}>
                    {node.nodeid}
                  </span>
                </div>
                {isFault && <AlertTriangle className="size-[14px] text-[#C0392B]" />}
              </div>

              {/* Functional Toggle or Loading Spinner */}
              {isLoading ? (
                <div className="w-[38px] flex items-center justify-end pr-[4px]">
                  <Loader2 className="size-[16px] animate-spin text-[#858C92]" />
                </div>
              ) : isDormant ? (
                <span
                  className={`font-Inter font-semibold text-[10px] leading-[20px] whitespace-nowrap ${
                    isWaking ? "text-[#B45309]" : "text-[#9CA3AF]"
                  }`}
                >
                  {isWaking ? "Waking…" : isSleeping ? "Sleeping" : "Offline"}
                </span>
              ) : (
                <button
                  onClick={onToggle}
                  className={`relative w-[38px] h-[19px] rounded-[12px] p-[2px] flex items-center transition-colors cursor-pointer ${isOn ? "bg-[#1A8CA3] justify-end" : "bg-[#D1D5DB] justify-start"
                    }`}
                >
                  <div className="size-[15px] rounded-full bg-white shadow-sm" />
                </button>
              )}
            </div>

            {/* Row 2: Schedule/model (italic) + Pin icons */}
            <div className="flex items-center justify-between w-full h-[20px]">
              <span className="font-Inter font-semibold italic text-[#6B7280] text-[11px] leading-[20px]">
                {node.name}
              </span>
              <div className="flex gap-[4px] items-center h-full">
                {/* Pin up – parent node */}
                {(!!node.linkedNode || !!node.linkedGateway) && (
                  <div
                    className="relative"
                    onMouseEnter={() => setShowParentTooltip(true)}
                    onMouseLeave={() => setShowParentTooltip(false)}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="bg-[#EDFCFF] flex items-center overflow-clip p-[2px] rounded-[4px]">
                      {/* Parent Transformer sign */}
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M8.40605 7.26309C8.40605 7.10396 8.34284 6.95134 8.23032 6.83882C8.1178 6.7263 7.96518 6.66309 7.80605 6.66309C7.64692 6.66309 7.49431 6.7263 7.38179 6.83882C7.26927 6.95134 7.20605 7.10396 7.20605 7.26309H8.40605ZM7.20605 12.4529C7.20605 12.612 7.26927 12.7646 7.38179 12.8772C7.49431 12.9897 7.64692 13.0529 7.80605 13.0529C7.96518 13.0529 8.1178 12.9897 8.23032 12.8772C8.34284 12.7646 8.40605 12.612 8.40605 12.4529H7.20605ZM7.20605 7.26309V12.4529H8.40605V7.26309H7.20605Z" fill="#0E92AE" />
                        <path d="M6.67764 3.05158C6.93444 2.90187 7.21828 2.80436 7.51286 2.76463C7.80745 2.72491 8.10698 2.74376 8.39426 2.8201C8.68155 2.89643 8.95092 3.02876 9.18693 3.20947C9.42294 3.39019 9.62094 3.61574 9.76955 3.87317C9.91817 4.13061 10.0145 4.41486 10.0529 4.70961C10.0914 5.00436 10.0713 5.30381 9.99374 5.59077C9.91619 5.87773 9.78272 6.14654 9.601 6.38178C9.41929 6.61702 9.1929 6.81405 8.93484 6.96158C8.41651 7.25787 7.80191 7.33677 7.22555 7.18099C6.64919 7.02522 6.15801 6.64746 5.85952 6.1304C5.56102 5.61333 5.47952 4.99907 5.63285 4.42206C5.78617 3.84504 6.16184 3.35226 6.67764 3.05158Z" fill="#0E92AE" stroke="#0E92AE" stroke-linecap="round" stroke-linejoin="round" />
                      </svg>
                    </div>
                    {showParentTooltip && <ParentNodeTooltip id={node.linkedNode || node.linkedGateway} />}
                  </div>
                )}
              </div>
            </div>

            {/* Row 3: Location + Lights count */}
            <div className="flex items-center justify-between w-full">
              <div className="flex gap-[2px] items-center">
                <MapPin className="size-[10px] text-[#6B7280]" />
                <span className="font-Inter font-normal text-[#6B7280] text-[11px] leading-[20px]">
                  {node.cluster}, {node.region}
                </span>
              </div>
              <div className="flex gap-[4px] items-center">
                {isLoading ? (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#858C92]">
                    <path d="M12 3a9 9 0 1 0 9 9" />
                  </svg>
                ) : (
                  <div className={`size-[14px] rounded-full border-[1.5px] items-center justify-center flex ${isFault ? "border-[#C40000]" : isOn ? "border-[#018823]" : "border-[#9CA3AF]"}`}>
                    <div className={`size-[8px] rounded-full ${isFault ? "bg-[#C40000]" : isOn ? "bg-[#018823]" : "bg-transparent"}`} />
                  </div>
                )}
                <span className="font-Inter font-normal text-[#6B7280] text-[11px] leading-[20px]">
                  Lights: {isLoading ? `.../${node.linkedLights.length}` : `${node.linkedLights.length}/${node.linkedLights.length}`}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar: Links / Lights Accordion Header */}
      {!(linksOpen || lightsOpen) && (
        <div className="bg-[#FAFAFA] border-x border-b border-[#B9B9B9] flex items-center rounded-b-[5px] w-full">
          <button
            onClick={(e) => { e.stopPropagation(); setLinksOpen(true); setLightsOpen(false); }}
            className="flex-1 flex gap-[4px] items-center justify-center p-[10px] border-r border-[#B9B9B9] rounded-bl-[5px] hover:bg-[#F0F0F0] transition-colors"
          >
            <span className="font-Inter font-medium text-[#4B5563] text-[12px] leading-[20px]">Links</span>
            <ChevronDown className="size-[16px] text-[#4B5563]" />
          </button>

          <button
            onClick={(e) => { e.stopPropagation(); setLightsOpen(true); setLinksOpen(false); }}
            className="flex-1 flex gap-[4px] items-center justify-center p-[10px] rounded-br-[5px] hover:bg-[#F0F0F0] transition-colors"
          >
            <span className="font-Inter font-medium text-[#4B5563] text-[12px] leading-[20px]">Lights</span>
            <ChevronDown className="size-[16px] text-[#4B5563]" />
          </button>
        </div>
      )}

      {/* Expanded Accordion Content */}
      {(linksOpen || lightsOpen) && (
        <div className="w-full flex flex-col bg-[#F3FEFF] border-x border-b border-[#0E92AE] rounded-b-[5px] overflow-hidden">
          {/* Active Tab Buttons */}
          <div className="flex items-center w-full bg-[#FAFAFA] border-b border-[#D2DAE1]">
            <button
              onClick={(e) => { e.stopPropagation(); setLinksOpen(!linksOpen); if (!linksOpen) setLightsOpen(false); }}
              className={`flex-1 flex gap-[4px] items-center justify-center p-[10px] border-r border-[#D2DAE1] transition-colors ${linksOpen ? 'bg-[#E3FBFD] text-[#0E92AE]' : 'text-[#4B5563] hover:bg-[#F0F0F0]'}`}
            >
              <span className={`font-Inter text-[12px] leading-[20px] ${linksOpen ? 'font-bold' : 'font-medium'}`}>Links</span>
              {linksOpen ? <ChevronUp className="size-[16px]" /> : <ChevronDown className="size-[16px]" />}
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setLightsOpen(!lightsOpen); if (!lightsOpen) setLinksOpen(false); }}
              className={`flex-1 flex gap-[4px] items-center justify-center p-[10px] transition-colors ${lightsOpen ? 'bg-[#E3FBFD] text-[#0E92AE]' : 'text-[#4B5563] hover:bg-[#F0F0F0]'}`}
            >
              <span className={`font-Inter text-[12px] leading-[20px] ${lightsOpen ? 'font-bold' : 'font-medium'}`}>Lights</span>
              {lightsOpen ? <ChevronUp className="size-[16px]" /> : <ChevronDown className="size-[16px]" />}
            </button>
          </div>

          {/* Panel Content */}
          <div className="flex flex-col w-full bg-white">
            {linksOpen && <LinksDropdown gateway={node.linkedGateway} voltage={node.voltage} />}
            {lightsOpen && <LightsDropdown lights={node.linkedLights} />}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

type DeviceType = "node" | "light" | "gateway";

interface SelectedDeviceInfo {
  id: string;
  type: DeviceType;
}

interface SwitchesSidebarProps {
  selectedSwitchId: string | null;
  onSelectSwitch: (id: string | null) => void;
  onSelectDevice?: (device: SelectedDeviceInfo | null) => void;
  checkedNodeIds: Set<string>;
  onCheckedNodesChange: React.Dispatch<React.SetStateAction<Set<string>>>;
}

export default function SwitchesSidebar({
  selectedSwitchId,
  onSelectSwitch,
  onSelectDevice,
  checkedNodeIds,
  onCheckedNodesChange
}: SwitchesSidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("All");
  const [filterType, setFilterType] = useState<FilterType>("Transformers");
  const [filterCluster, setFilterCluster] = useState<string>("All");
  const [filterOpen, setFilterOpen] = useState(false);

  // ── Live data (Supabase) ──────────────────────────────────────────────────
  const now = useNow(5000);
  const nodesMap = useLiveStore((s) => s.nodes);
  const inventory = useLiveStore((s) => s.inventory);
  const sending = useLiveStore((s) => s.sending);
  const regionNames = useLiveStore((s) => s.regions);
  const clusterNames = useLiveStore((s) => s.clusters);
  const connStatus = useLiveStore((s) => s.status);
  const demandStartedAt = useLiveStore((s) => s.dataDemandStartedAt);
  const sendRelay = useLiveStore((s) => s.sendRelay);

  const gatewayOnline = selectGatewayOnline(inventory, now, nodesMap);
  const gatewayId = useMemo(
    () => Object.values(inventory).find((d) => d.type === "gateway")?.id ?? "",
    [inventory],
  );
  const nodeViews = useMemo(
    () => buildNodeViews(nodesMap, sending, gatewayOnline, now, demandStartedAt),
    [nodesMap, sending, gatewayOnline, now, demandStartedAt],
  );

  // Transformers tab — real hardware nodes from the `nodes` table.
  const nodes = useMemo<NodeState[]>(
    () =>
      nodeViews.map((v) => ({
        nodeid: v.id,
        name: nodesMap[v.id]?.name || `Transformer ${v.id}`,
        status: v.status === "ON" ? "ON" : "OFF",
        region: (nodesMap[v.id]?.region_id && regionNames[nodesMap[v.id].region_id!]) || "—",
        cluster: (nodesMap[v.id]?.cluster_id && clusterNames[nodesMap[v.id].cluster_id!]) || "—",
        street: nodesMap[v.id]?.street || "—",
        schedule: v.onTime || v.offTime ? "Custom" : "Global",
        linkedGateway: nodesMap[v.id]?.gateway_id || gatewayId,
        linkedNode: nodesMap[v.id]?.parent_node_id || "",
        linkedLights: [
          { id: v.id, status: v.status === "ON" ? "ON" : v.fault > 0 ? "Out of order" : "OFF" },
        ],
        voltage: "—",
        opState: v.loading
          ? "Loading"
          : v.status === "SLEEPING"
            ? "Sleeping"
            : v.status === "WAKING"
              ? "Waking"
              : !v.online
                ? "Offline"
                : v.fault > 0
                  ? "Fault"
                  : "Normal",
      })),
    [nodeViews, nodesMap, gatewayId, regionNames, clusterNames],
  );

  // Lights tab — the lamp each node drives (1:1 with nodes; relay = lamp state).
  const lights = useMemo<LightState[]>(
    () =>
      nodeViews.map((v) => ({
        lightid: v.id,
        name: `Light ${v.id}`,
        status: v.status === "ON" ? "ON" : "OFF",
        region: (nodesMap[v.id]?.region_id && regionNames[nodesMap[v.id].region_id!]) || "—",
        cluster: (nodesMap[v.id]?.cluster_id && clusterNames[nodesMap[v.id].cluster_id!]) || "—",
        street: nodesMap[v.id]?.street || "—",
        linkedNode: v.id,
        operationHours: "",
        powerRating: "—",
        voltage: "—",
        opState: v.loading
          ? "Loading"
          : v.status === "SLEEPING"
            ? "Sleeping"
            : v.status === "WAKING"
              ? "Waking"
              : !v.online
                ? "Offline"
                : "Normal",
      })),
    [nodeViews, nodesMap, regionNames, clusterNames],
  );

  // Gateways tab — presence from the inventory heartbeat table.
  const gateways = useMemo<GatewayState[]>(
    () =>
      Object.values(inventory)
        .filter((d) => d.type === "gateway")
        .map((d) => {
          const online = isFresh(d.last_seen, now);
          return {
            sensorid: d.id,
            name: d.name || d.id,
            status: online ? "ON" : "OFF",
            region: (d.region_id && regionNames[d.region_id]) || "—",
            cluster: (d.cluster_id && clusterNames[d.cluster_id]) || "—",
            street: d.street || "—",
            deviceConnected: "",
            operationHours: "",
            linkedNodes: [],
            voltage: "—",
            loadCapacity: "—",
            opState: online ? "Normal" : "Offline",
          };
        }),
    [inventory, now, regionNames, clusterNames],
  );

  // No cluster metadata in the live backend yet.
  const availableClusters: string[] = [];

  // Removed click outside listener because modal has its own backdrop overlay


  // Filtered lists based on type
  const searchLower = searchQuery.trim().toLowerCase();

  const filteredGateways = gateways.filter((g) => {
    const matchSearch =
      g.sensorid.toLowerCase().includes(searchLower) ||
      g.name.toLowerCase().includes(searchLower);
    const matchFilter =
      filterStatus === "All" ||
      g.status.trim().toUpperCase() === filterStatus;
    const matchCluster = filterCluster === "All" || g.cluster.toLowerCase() === filterCluster.toLowerCase();
    return matchSearch && matchFilter && matchCluster;
  });

  const filteredLights = lights.filter((l) => {
    const matchSearch =
      l.lightid.toLowerCase().includes(searchLower) ||
      l.name.toLowerCase().includes(searchLower);
    const matchFilter =
      filterStatus === "All" ||
      l.status.trim().toUpperCase() === filterStatus;
    const matchCluster = filterCluster === "All" || l.cluster.toLowerCase() === filterCluster.toLowerCase();
    return matchSearch && matchFilter && matchCluster;
  });

  const filteredNodes = nodes.filter((n) => {
    const matchSearch =
      n.nodeid.toLowerCase().includes(searchLower) ||
      n.name.toLowerCase().includes(searchLower);
    const matchFilter =
      filterStatus === "All" ||
      n.status.trim().toUpperCase() === filterStatus;
    const matchCluster = filterCluster === "All" || n.cluster.toLowerCase() === filterCluster.toLowerCase();
    return matchSearch && matchFilter && matchCluster;
  });

  // Get current filtered list based on type
  const filtered = filterType === "Gateways" ? filteredGateways :
    filterType === "Lights" ? filteredLights :
      filteredNodes;

  // Toggle a device. Transformers and Lights map to the underlying relay and
  // send a real command to the hardware; gateways are status-only.
  function handleToggle(e: React.MouseEvent, id: string) {
    if (e) e.stopPropagation();

    if (filterType === "Gateways") {
      toast.info("Gateways report status only — they can't be switched.");
      return;
    }

    const view = nodeViews.find((v) => v.id === id);
    if (!view) return;
    if (!gatewayOnline) {
      toast.error("Gateway is offline — controls are disabled.");
      return;
    }
    if (view.status === "SLEEPING") {
      toast.info('Transformers are asleep — press "Show Data" to wake them first.');
      return;
    }
    if (view.status === "WAKING") {
      toast.info(`Transformer ${id} is still waking up…`);
      return;
    }
    if (!view.controllable) {
      toast.error(`Transformer ${id} is offline.`);
      return;
    }

    const target: 0 | 1 = view.relay === 1 ? 0 : 1;
    void sendRelay(id, target).then((ok) => {
      if (!ok) toast.error(`Failed to send command to ${id}.`);
    });
  }

  // Checkbox toggle
  function handleCheck(id: string) {
    onCheckedNodesChange((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  // Select All
  function handleSelectAll() {
    if (checkedNodeIds.size === filtered.length) {
      onCheckedNodesChange(new Set());
    } else {
      const ids = filtered.map((item) => {
        if (filterType === "Gateways") return (item as GatewayState).sensorid;
        if (filterType === "Lights") return (item as LightState).lightid;
        return (item as NodeState).nodeid;
      });
      onCheckedNodesChange(new Set(ids));
    }
  }

  // Bulk Turn On/Off all checked nodes (or their lamps).
  function handleBulkAction(targetStatus: "ON" | "OFF") {
    if (filterType === "Gateways") {
      toast.info("Gateways can't be switched.");
      return;
    }
    if (!gatewayOnline) {
      toast.error("Gateway is offline — controls are disabled.");
      return;
    }

    const relay: 0 | 1 = targetStatus === "ON" ? 1 : 0;
    let sent = 0;
    Array.from(checkedNodeIds).forEach((id) => {
      const v = nodeViews.find((x) => x.id === id);
      if (v && v.controllable) {
        void sendRelay(id, relay);
        sent += 1;
      }
    });
    if (sent === 0) toast.error('No awake transformers selected — try "Show Data" first.');
    else toast.success(`Sent ${targetStatus} to ${sent} transformer${sent > 1 ? "s" : ""}.`);
  }

  const allChecked = filtered.length > 0 && checkedNodeIds.size === filtered.length;
  const someChecked = checkedNodeIds.size > 0 && !allChecked;

  return (
    <div className="flex flex-col bg-white border-r border-[#E6E6E7] w-[298px] shrink-0 h-full overflow-hidden">
      {/* Tab Header */}
      <div className="flex items-center justify-center w-full border-t border-[#D2DAE1]">
        <div className="flex-1 flex items-center justify-center h-[44px] px-[10px] py-[11px] border-b-2 border-[#0E92AE]">
          <span className="font-Roboto font-bold text-[#0E92AE] text-[14px]">{filterType}</span>
        </div>
      </div>

      {/* Search, Filter, Select All */}
      <div className="flex flex-col gap-[5px] items-end overflow-y-auto flex-1">
        <div className="flex flex-col gap-[16px] items-start py-[16px] w-full">
          {/* Search & Filter row */}
          <div className="flex gap-[5px] items-center justify-center px-[24px] w-full">
            {/* Search */}
            <div className="bg-white border border-[#D2DAE1] flex gap-[8px] items-center px-[14px] py-[8px] rounded-[8px] flex-1">
              <Search className="size-[20px] text-[#858C92] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search"
                className="font-Inter font-normal text-[#858C92] text-[14px] outline-none w-full bg-transparent"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")}>
                  <X className="size-[14px] text-[#858C92]" />
                </button>
              )}
            </div>
            {/* Filter button */}
            <button
              onClick={() => setFilterOpen(true)}
              className={`border flex gap-[2px] items-center justify-center px-[5px] py-[8px] rounded-[8px] w-[80px] transition-colors ${(filterStatus !== "All" || filterType !== "All" || filterCluster !== "All") || filterOpen
                ? "border-[#0E92AE] bg-[#EFF8FA]"
                : "border-[#D2DAE1] bg-white"
                }`}
            >
              <Filter className={`size-[18px] ${(filterStatus !== "All" || filterType !== "All" || filterCluster !== "All") ? "text-[#0E92AE]" : "text-[#858C92]"}`} />
              <span className={`font-Inter font-normal text-[14px] leading-[20px] ${(filterStatus !== "All" || filterType !== "All" || filterCluster !== "All") ? "text-[#0E92AE]" : "text-[#858C92]"}`}>
                Filters
              </span>
            </button>
          </div>

          {/* Filter chips */}
          {(filterType !== "All" || filterStatus !== "All" || filterCluster !== "All") && (
            <div className="flex gap-[8px] items-center px-[10px] w-full">
              {filterType !== "All" && (
                <div className="bg-[#F2F2F2] flex gap-[4px] items-center px-[10px] py-[4.5px] rounded-[60px]">
                  <span className="font-Inter font-medium text-[#929292] text-[11px] whitespace-nowrap">
                    {filterType}
                  </span>
                  <button onClick={() => setFilterType("All")} className="shrink-0">
                    <X className="size-[12px] text-[#929292]" />
                  </button>
                </div>
              )}
              {filterStatus !== "All" && (
                <div className="bg-[#F2F2F2] flex gap-[4px] items-center px-[10px] py-[4.5px] rounded-[60px]">
                  <span className="font-Inter font-medium text-[#929292] text-[11px] whitespace-nowrap">
                    {filterStatus}
                  </span>
                  <button onClick={() => setFilterStatus("All")} className="shrink-0">
                    <X className="size-[12px] text-[#929292]" />
                  </button>
                </div>
              )}
              {filterCluster !== "All" && (
                <div className="bg-[#F2F2F2] flex gap-[4px] items-center px-[10px] py-[4.5px] rounded-[60px]">
                  <span className="font-Inter font-medium text-[#929292] text-[11px] whitespace-nowrap">
                    {filterCluster}
                  </span>
                  <button onClick={() => setFilterCluster("All")} className="shrink-0">
                    <X className="size-[12px] text-[#929292]" />
                  </button>
                </div>
              )}
            </div>
          )}

          {filterOpen && (
            <FilterModal
              currentStatus={filterStatus}
              currentType={filterType}
              currentCluster={filterCluster}
              availableClusters={availableClusters}
              onSave={(status, type, cluster) => {
                setFilterStatus(status);
                setFilterType(type);
                setFilterCluster(type !== filterType ? "All" : cluster);
                setFilterOpen(false);
              }}
              onCancel={() => setFilterOpen(false)}
            />
          )}

          {/* Select All */}
          <div className="flex items-center justify-between px-[10px] w-full">
            <div className="flex gap-[7px] items-center select-none">
              <Checkbox
                className="flex size-[14px] items-center justify-center rounded-[4px] border border-[#D4D4D8] bg-white p-[2.1px] shadow-none data-[state=checked]:border-[#0E92AE] data-[state=checked]:bg-[#0E92AE] data-[state=checked]:text-white data-[state=indeterminate]:bg-[#BFEFFA] data-[state=indeterminate]:border-[#0E92AE] data-[state=indeterminate]:text-[#0E92AE] [&>span>svg]:h-2.5 [&>span>svg]:w-2.5 [&>span>svg]:stroke-[3]"
                checked={allChecked ? true : someChecked ? "indeterminate" : false}
                onCheckedChange={handleSelectAll}
              />
              <span className="font-Inter font-normal text-[12px] text-black leading-[20px]" onClick={handleSelectAll} style={{ cursor: "pointer" }}>
                Select All {checkedNodeIds.size}/{filtered.length}
              </span>
            </div>
          </div>

          {/* Bulk Action Buttons — visible when any node is checked */}
          {checkedNodeIds.size > 0 && (
            <div className="flex items-center justify-between px-[10px] w-full">
              {/* Turn On */}
              <button
                onClick={() => handleBulkAction("ON")}
                className="border border-[#108125] flex gap-[4px] h-[25px] items-center justify-center px-[6px] py-[10px] rounded-[5px] transition-colors hover:bg-[#E9FEEF]"
              >
                <Power className="size-[12px] text-[#108125]" />
                <span className="font-Roboto font-normal text-[12px] text-[#108125] leading-[20px] whitespace-nowrap">
                  Turn on
                </span>
              </button>

              {/* Turn Off */}
              <button
                onClick={() => handleBulkAction("OFF")}
                className="border border-[#F70C0A] flex gap-[4px] h-[25px] items-center justify-center px-[6px] py-[10px] rounded-[5px] transition-colors hover:bg-[#FEE9E9]"
              >
                <Power className="size-[12px] text-[#F70C0A]" />
                <span className="font-Roboto font-normal text-[12px] text-[#F70C0A] leading-[20px] whitespace-nowrap">
                  Turn Off
                </span>
              </button>

              {/* Assign Schedule */}
              <button
                className="border border-[#157FD4] flex gap-[4px] h-[25px] items-center justify-center px-[6px] py-[10px] rounded-[5px] transition-colors hover:bg-[#EBF4FF]"
              >
                <svg className="size-[12px] text-[#157FD4]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span className="font-Roboto font-normal text-[12px] text-[#157FD4] leading-[20px] whitespace-nowrap">
                  Assign Schedule
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Cards List */}
        <div className="flex flex-col gap-[18px] items-center justify-center w-full pb-[16px]">
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-[#858C92] font-Inter text-[13px] px-4">
              {connStatus === "unconfigured"
                ? "Live backend not configured — set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local."
                : connStatus === "connecting"
                  ? "Connecting to gateway…"
                  : `No ${filterType.toLowerCase()} found`}
            </div>
          ) : filterType === "Gateways" ? (
            filteredGateways.map((gateway) => (
              <GatewayCard
                key={gateway.sensorid}
                gateway={gateway}
                isSelected={selectedSwitchId === gateway.sensorid}
                isChecked={checkedNodeIds.has(gateway.sensorid)}
                onSelect={() => {
                  const newId = selectedSwitchId === gateway.sensorid ? null : gateway.sensorid;
                  onSelectSwitch(newId);
                  onSelectDevice?.(newId ? { id: newId, type: "gateway" } : null);
                }}
                onCheck={() => handleCheck(gateway.sensorid)}
              />
            ))
          ) : filterType === "Lights" ? (
            filteredLights.map((light) => (
              <LightCard
                key={light.lightid}
                light={light}
                isSelected={selectedSwitchId === light.lightid}
                isChecked={checkedNodeIds.has(light.lightid)}
                onSelect={() => {
                  const newId = selectedSwitchId === light.lightid ? null : light.lightid;
                  onSelectSwitch(newId);
                  onSelectDevice?.(newId ? { id: newId, type: "light" } : null);
                }}
                onCheck={() => handleCheck(light.lightid)}
              />
            ))
          ) : (
            filteredNodes.map((node) => (
              <NodeCard
                key={node.nodeid}
                node={node}
                isSelected={selectedSwitchId === node.nodeid}
                isChecked={checkedNodeIds.has(node.nodeid)}
                onSelect={() => {
                  const newId = selectedSwitchId === node.nodeid ? null : node.nodeid;
                  onSelectSwitch(newId);
                  onSelectDevice?.(newId ? { id: newId, type: "node" } : null);
                }}
                onCheck={() => handleCheck(node.nodeid)}
                onToggle={(e) => handleToggle(e, node.nodeid)}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
