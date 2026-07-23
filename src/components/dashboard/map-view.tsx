import { useEffect, useRef, useState, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from "react-leaflet";
import L from "leaflet";
import { ChevronDown } from "lucide-react";
import "leaflet/dist/leaflet.css";
import { useNow } from "@/lib/use-now";
import { useLiveStore, buildNodeViews, selectGatewayOnline, isFresh } from "@/store/liveStore";

// Islamabad center coordinates
const ISLAMABAD_CENTER: [number, number] = [33.7317, 73.0972];

// ─── Custom Icon Builders ────────────────────────────────────────────────────

/** Dark-green circle with a ⏻ power icon (Node ON) */
function createNodeIcon(isOn: boolean): L.DivIcon {
  const bg = isOn ? "#1B6B2E" : "#D32F2F";
  const border = isOn ? "#145222" : "#9A1C1C";
  return L.divIcon({
    className: "",
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    html: `
      <div style="width:32px;height:32px;border-radius:50%;background:${bg};border:2.5px solid ${border};display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,0.3);">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M18.36 6.64a9 9 0 1 1-12.73 0"/>
          <line x1="12" y1="2" x2="12" y2="12"/>
        </svg>
      </div>
    `,
  });
}

/** Blue circle with WiFi icon (Main gateway) */
function createMainGatewayIcon(): L.DivIcon {
  return L.divIcon({
    className: "",
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    html: `
      <div style="width:34px;height:34px;border-radius:50%;background:#5BB8CE;border:2.5px solid #3A9AB5;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.3);">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M5 12.55a11 11 0 0 1 14.08 0"/>
          <path d="M1.42 9a16 16 0 0 1 21.16 0"/>
          <path d="M8.53 16.11a6 6 0 0 1 6.95 0"/>
          <line x1="12" y1="20" x2="12.01" y2="20"/>
        </svg>
      </div>
    `,
  });
}

// ─── Real device topology (from Supabase) ───────────────────────────────────

interface DeviceMarker {
  id: string;
  name: string;
  position: [number, number];
  online: boolean;
  on: boolean;
}

/**
 * Devices installed at the exact same coordinates would stack into a single
 * marker. Fan co-located devices out onto a small circle (~11 m) so each stays
 * visible and clickable, while still reading as "the same place".
 */
function spreadColocated(items: DeviceMarker[]): DeviceMarker[] {
  const groups = new Map<string, DeviceMarker[]>();
  for (const it of items) {
    const key = `${it.position[0].toFixed(5)},${it.position[1].toFixed(5)}`;
    const g = groups.get(key);
    if (g) g.push(it);
    else groups.set(key, [it]);
  }
  const out: DeviceMarker[] = [];
  for (const group of groups.values()) {
    if (group.length === 1) {
      out.push(group[0]);
      continue;
    }
    const radius = 0.0001; // ~11 m
    group.forEach((it, i) => {
      const angle = (2 * Math.PI * i) / group.length;
      out.push({
        ...it,
        position: [
          it.position[0] + radius * Math.cos(angle),
          it.position[1] + radius * Math.sin(angle),
        ],
      });
    });
  }
  return out;
}

// ─── Map Resizer ─────────────────────────────────────────────────────────────

function MapResizer() {
  const map = useMap();
  const containerRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const timer = setTimeout(() => map.invalidateSize(), 100);
    return () => clearTimeout(timer);
  }, [map]);
  return <div ref={containerRef} />;
}

// ─── Memoized icons ──────────────────────────────────────────────────────────

const nodeOnIcon = createNodeIcon(true);
const nodeOffIcon = createNodeIcon(false);
const gwMainIcon = createMainGatewayIcon();

// ─── MapView Component ───────────────────────────────────────────────────────

export default function MapView({
  selectedSwitchId,
  checkedNodeIds = new Set<string>(),
  onMarkerClick,
}: {
  selectedSwitchId?: string | null;
  checkedNodeIds?: Set<string>;
  onMarkerClick?: (id: string, type: "node" | "light" | "gateway") => void;
}) {
  const [selectedCity] = useState("Islamabad");

  const now = useNow(5000);
  const nodesMap = useLiveStore((s) => s.nodes);
  const inventory = useLiveStore((s) => s.inventory);
  const sending = useLiveStore((s) => s.sending);
  const demandStartedAt = useLiveStore((s) => s.dataDemandStartedAt);
  const gatewayOnline = selectGatewayOnline(inventory, now, nodesMap);

  // Highlighted (checked or selected) transformers
  const activeNodeIds = useMemo(() => {
    const ids = new Set(checkedNodeIds);
    if (selectedSwitchId) ids.add(selectedSwitchId);
    return ids;
  }, [checkedNodeIds, selectedSwitchId]);

  const { gateways, transformers, topologyLines, center } = useMemo(() => {
    const gws: DeviceMarker[] = Object.values(inventory)
      .filter((d) => d.type === "gateway" && d.latitude != null && d.longitude != null)
      .map((d) => {
        const online = isFresh(d.last_seen, now);
        return {
          id: d.id,
          name: d.name ?? d.id,
          position: [Number(d.latitude), Number(d.longitude)] as [number, number],
          online,
          on: online,
        };
      });

    const trs: DeviceMarker[] = buildNodeViews(nodesMap, sending, gatewayOnline, now, demandStartedAt)
      .filter((v) => nodesMap[v.id]?.latitude != null && nodesMap[v.id]?.longitude != null)
      .map((v) => {
        const row = nodesMap[v.id];
        return {
          id: v.id,
          name: row.name ?? `Transformer ${v.id}`,
          position: [Number(row.latitude), Number(row.longitude)] as [number, number],
          online: v.online,
          on: v.status === "ON",
        };
      });

    // Co-located transformers get fanned out so they don't hide each other.
    const spreadTrs = spreadColocated(trs);

    const lines: { from: [number, number]; to: [number, number] }[] = [];
    for (const t of spreadTrs) {
      const gw =
        gws.find((g) => g.id === (nodesMap[t.id]?.gateway_id ?? "")) ?? gws[0];
      if (gw) lines.push({ from: gw.position, to: t.position });
    }

    const all = [...gws, ...spreadTrs];
    const mid: [number, number] = all.length
      ? [
          all.reduce((acc, d) => acc + d.position[0], 0) / all.length,
          all.reduce((acc, d) => acc + d.position[1], 0) / all.length,
        ]
      : ISLAMABAD_CENTER;

    return { gateways: gws, transformers: spreadTrs, topologyLines: lines, center: mid };
  }, [nodesMap, inventory, sending, gatewayOnline, now, demandStartedAt]);

  return (
    <div className="relative flex-1 h-full min-h-0 overflow-hidden">
      {/* City Selector */}
      <div className="absolute top-[16px] right-[16px] z-[10] bg-white border border-[#D2DAE1] rounded-[8px] px-[12px] py-[8px] flex items-center gap-[8px] cursor-pointer shadow-sm">
        <span className="font-Inter font-normal text-[14px] text-[#313131]">
          {selectedCity}
        </span>
        <ChevronDown className="size-[16px] text-[#6B7280]" />
      </div>

      {/* Leaflet Map */}
      <MapContainer
        center={center}
        zoom={16}
        scrollWheelZoom={true}
        zoomControl={true}
        style={{ width: "100%", height: "100%" }}
        className="z-0"
      >
        <MapResizer />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* ── Gateway → transformer links ── */}
        {topologyLines.map((line, i) => (
          <Polyline
            key={`topo-${i}`}
            positions={[line.from, line.to]}
            pathOptions={{ color: "#5BB8CE", weight: 1.5, dashArray: "6, 5", opacity: 0.85 }}
          />
        ))}

        {/* ── Gateways ── */}
        {gateways.map((gw) => (
          <Marker
            key={`gw-${gw.id}`}
            position={gw.position}
            icon={gwMainIcon}
            eventHandlers={{ click: () => onMarkerClick?.(gw.id, "gateway") }}
          >
            <Popup>
              <div className="font-Inter text-[12px]">
                <p className="font-semibold">{gw.name}</p>
                <p className="text-[#6B7280]">Gateway ({gw.online ? "ONLINE" : "OFFLINE"})</p>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* ── Transformers ── */}
        {transformers.map((t) => (
          <Marker
            key={`tr-${t.id}`}
            position={t.position}
            icon={t.on ? nodeOnIcon : nodeOffIcon}
            opacity={activeNodeIds.size === 0 || activeNodeIds.has(t.id) ? 1 : 0.55}
            eventHandlers={{ click: () => onMarkerClick?.(t.id, "node") }}
          >
            <Popup>
              <div className="font-Inter text-[12px]">
                <p className="font-semibold">{t.name}</p>
                <p className="text-[#6B7280]">
                  Transformer ({!t.online ? "OFFLINE" : t.on ? "ON" : "OFF"})
                </p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
