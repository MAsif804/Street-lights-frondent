import { useState } from "react";
import { cn } from "@/lib/utils";
import { Link, useLocation } from "react-router-dom";
import { Settings, Bell, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import NotificationModal from "./notification-modal";
import { useNow } from "@/lib/use-now";
import { useEnsureLive, useLiveStore, selectGatewayOnline } from "@/store/liveStore";

const navItems = [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Scheduler", href: "/schedule" },
    { label: "Inventory", href: "/inventory" },
];

const Header = () => {
    const { pathname } = useLocation();
    const [notificationOpen, setNotificationOpen] = useState(false);

    // Boot the live Supabase subscription once, app-wide, and surface gateway health.
    useEnsureLive();
    const now = useNow(5000);
    const inventory = useLiveStore((s) => s.inventory);
    const connStatus = useLiveStore((s) => s.status);
    const lastUpdated = useLiveStore((s) => s.lastUpdated);
    const refresh = useLiveStore((s) => s.refresh);
    const demandStartedAt = useLiveStore((s) => s.dataDemandStartedAt);
    const startDataDemand = useLiveStore((s) => s.startDataDemand);
    const stopDataDemand = useLiveStore((s) => s.stopDataDemand);
    const [collecting, setCollecting] = useState(false);

    const nodes = useLiveStore((s) => s.nodes);
    const gatewayOnline = selectGatewayOnline(inventory, now, nodes);

    const demandOn = demandStartedAt !== null;

    /**
     * The ⟳ button IS the old dashboard's "Show Data" control.
     *
     * ON  — writes a 10s heartbeat to system_settings.dashboard_active_epoch.
     *       The gateway polls that every 20s and, while it keeps increasing
     *       (<25s), broadcasts the LoRa wake-up so transformers transmit.
     *       Also re-pulls everything, so it doubles as a manual refresh.
     * OFF — stops the heartbeat; the gateway lets the transformers sleep again.
     */
    const handleDemand = async () => {
        if (demandOn) {
            await stopDataDemand();
            return;
        }
        setCollecting(true);
        await startDataDemand();
        await refresh(); // re-pull + bump refreshTick so pages reload their own data
        // Nodes need a moment to wake and report — mirrors the old dashboard's
        // 5s "Collecting Data" overlay.
        setTimeout(() => setCollecting(false), 5000);
    };

    // "Updated Xs ago", same readout the old dashboard showed next to gateway status.
    const updatedLabel = (() => {
        if (!lastUpdated) return "No data yet";
        const secs = Math.max(0, Math.floor((now - lastUpdated) / 1000));
        if (secs < 5) return "Updated just now";
        if (secs < 60) return `Updated ${secs}s ago`;
        if (secs < 3600) return `Updated ${Math.floor(secs / 60)}m ago`;
        return `Updated ${Math.floor(secs / 3600)}h ago`;
    })();

    const gw =
        connStatus === "unconfigured"
            ? { dot: "bg-[#9CA3AF]", text: "text-[#6B7280]", label: "Backend not configured", pulse: false }
            : connStatus === "connecting"
                ? { dot: "bg-[#F59E0B]", text: "text-[#B45309]", label: "Connecting…", pulse: true }
                : gatewayOnline
                    ? { dot: "bg-[#12B76A]", text: "text-[#027A48]", label: "Gateway Online", pulse: true }
                    : { dot: "bg-[#F04438]", text: "text-[#B42318]", label: "Gateway Offline", pulse: false };

    const isPathActive = (path: string) => {
        if (path === "/") {
            return pathname === "/";
        }
        return pathname.startsWith(path);
    };

    return (
        <header className="flex h-[64px] w-full items-center justify-between border-b border-[#E2E1E1] bg-white px-6">
            {/* Left Section: Logo */}
            <div className="flex items-center gap-4">
                <Link to="/" className="flex items-center flex-shrink-0">
                    <img
                        src="/inlights-logo.png"
                        alt="InLights Logo"
                        className="h-5 w-auto"
                    />
                </Link>
               <h2 className="font-Inter text-end text-[14px] leading-[32px] tracking-normal font-medium text-[#000]">Street Lights</h2>

               {/* Live gateway status (from Supabase inventory heartbeat) */}
               <div className="flex items-center gap-[8px] rounded-full border border-[#E2E1E1] bg-[#FAFAFA] pl-[10px] pr-[4px] py-[3px]">
                   <span className={cn("size-[8px] rounded-full", gw.dot, gw.pulse && "animate-pulse")} />
                   <span className={cn("font-Inter text-[12px] font-medium", gw.text)}>{gw.label}</span>
                   <span className="font-Inter text-[11px] text-[#858C92] border-l border-[#E2E1E1] pl-[8px]">
                       {updatedLabel}
                   </span>
                   <button
                       onClick={handleDemand}
                       disabled={collecting}
                       title={
                           collecting
                               ? "Collecting data — waking transformers…"
                               : demandOn
                                   ? "Showing live data — click to stop and let transformers sleep"
                                   : "Show data — wake the transformers and start collecting"
                       }
                       className={cn(
                           "flex size-[22px] items-center justify-center rounded-full transition-colors disabled:opacity-70",
                           demandOn
                               ? "bg-[#EF4444] text-white hover:bg-[#DC2626]"
                               : "text-[#52616D] hover:bg-[#ECECEC] hover:text-[#0E92AE]",
                       )}
                   >
                       <RefreshCw className={cn("size-[13px]", collecting && "animate-spin")} />
                   </button>
               </div>
            </div>

            {/* Center Section: Navigation Links */}
            <nav className="flex h-full items-center gap-8">
                {navItems.map((item) => {
                    const active = isPathActive(item.href);
                    return (
                        <div
                            key={item.href}
                            className={cn(
                                "relative flex h-full items-center font-Inter text-[16px] transition-colors",
                                active
                                    ? "px-[16px] py-[12px] text-[#06121b] font-semibold border-b-4 border-[#0e92ae] border-solid"
                                    : "px-[10px] py-[12px] text-[#52616d] font-medium hover:text-[#000000]"
                            )}
                        >
                            <Link
                                to={item.href}
                                className="flex items-center h-full"
                            >
                                {item.label}
                            </Link>
                        </div>

                    );
                })}
            </nav>

            {/* Right Section: Settings, Profile */}
            <div className="flex items-center gap-4 relative">
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 flex items-center justify-center rounded-full bg-[#F4F4F5] text-[#52616D] hover:bg-[#E4E4E5] hover:text-[#111827]"
                    onClick={() => setNotificationOpen(!notificationOpen)}
                >
                    <Bell className="h-[18px] w-[18px]" />
                </Button>
                <NotificationModal
                    isOpen={notificationOpen}
                    onClose={() => setNotificationOpen(false)}
                />
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 flex items-center justify-center rounded-full bg-[#F4F4F5] text-[#52616D] hover:bg-[#E4E4E5] hover:text-[#111827]"
                >
                    <Settings className="h-[18px] w-[18px]" />
                </Button>
                <Avatar className="h-9 w-9 rounded-[8px] border border-[#0E92AE] overflow-hidden">
                    <AvatarImage src={"/user.png"} alt={"User"} className="object-cover" />
                    <AvatarFallback className="rounded-xl">{"User"[0].toUpperCase()}</AvatarFallback>
                </Avatar>
            </div>
        </header>
    );
};

export default Header;
