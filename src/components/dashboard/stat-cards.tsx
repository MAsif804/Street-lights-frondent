import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { useNow } from "@/lib/use-now";
import { useLiveStore, buildNodeViews, selectGatewayOnline } from "@/store/liveStore";

interface StatCard {
  value: string;
  label: string;
  change: string;
  changeColor: string;
  percentage?: string;
  percentageColor?: string;
}

export default function StatCards() {
  const now = useNow(5000);
  const nodes = useLiveStore((s) => s.nodes);
  const inventory = useLiveStore((s) => s.inventory);
  const sending = useLiveStore((s) => s.sending);
  const status = useLiveStore((s) => s.status);
  const demandStartedAt = useLiveStore((s) => s.dataDemandStartedAt);

  const gatewayOnline = selectGatewayOnline(inventory, now, nodes);
  const views = useMemo(
    () => buildNodeViews(nodes, sending, gatewayOnline, now, demandStartedAt),
    [nodes, sending, gatewayOnline, now, demandStartedAt],
  );

  const stats = useMemo<StatCard[]>(() => {
    const total = views.length;
    // A "light" here is the lamp a node drives — lit when the node is online and its relay is on.
    const lightsOn = views.filter((v) => v.status === "ON").length;
    const lightsOff = views.filter((v) => v.online && v.relay === 0).length;
    // A node is "active" when it is reachable (online), regardless of relay state.
    const nodesActive = views.filter((v) => v.online).length;
    const nodesInactive = total - nodesActive;
    const faults = views.filter((v) => v.online && v.fault > 0).length;

    const pct = (n: number) => (total > 0 ? ((n / total) * 100).toFixed(1) : "0");
    const systemOp = total > 0 ? ((nodesActive / total) * 100).toFixed(1) : "0";
    const gwOffline = !gatewayOnline;

    return [
      {
        value: lightsOn.toLocaleString(),
        label: "Lights Powered On",
        change: gwOffline
          ? "Gateway offline"
          : faults > 0
            ? `${faults} fault${faults > 1 ? "s" : ""} detected`
            : "All lit lamps healthy",
        changeColor: gwOffline || faults > 0 ? "text-[#F10606]" : "text-[#019326]",
        percentage: `${pct(lightsOn)}%`,
        percentageColor: "text-[#019326]",
      },
      {
        value: lightsOff.toLocaleString(),
        label: "Lights Powered Off",
        change: gwOffline ? "Gateway offline" : "Online but switched off",
        changeColor: "text-[#5E5E5E]",
        percentage: `${pct(lightsOff)}%`,
        percentageColor: "text-[#157FD4]",
      },
      {
        value: nodesActive.toLocaleString(),
        label: "Transformers Active",
        change: nodesInactive === 0 && total > 0 ? "All transformers online" : `${nodesInactive} transformer(s) offline`,
        changeColor: nodesInactive === 0 ? "text-[#019326]" : "text-[#F10606]",
        percentage: `${pct(nodesActive)}%`,
        percentageColor: "text-[#019326]",
      },
      {
        value: nodesInactive.toLocaleString(),
        label: "Transformers Inactive",
        change: nodesInactive > 0 ? "Requires attention" : "All online",
        changeColor: nodesInactive > 0 ? "text-[#F10606]" : "text-[#019326]",
        percentage: `${pct(nodesInactive)}%`,
        percentageColor: "text-[#F10606]",
      },
      {
        value: `${systemOp}%`,
        label: "System Operational",
        change:
          status === "unconfigured"
            ? "Backend not configured"
            : status === "connected"
              ? gatewayOnline
                ? "Gateway online"
                : "Gateway offline"
              : "Connecting…",
        changeColor: gatewayOnline && status === "connected" ? "text-[#019326]" : "text-[#F10606]",
      },
    ];
  }, [views, gatewayOnline, status]);

  return (
    <div className="flex items-center w-full leading-normal">
      {stats.map((stat, index) => (
        <div
          key={index}
          className="flex flex-1 flex-col gap-[6px] items-start border-b border-r border-[#D2DAE1] pl-[30px] pr-[20px] py-[15px] relative min-w-0"
        >
          <div className="flex flex-col gap-[4px] items-start w-full">
            <p className="font-Inter font-bold text-[#313131] text-[34px]">{stat.value}</p>
            <p className="font-Inter font-medium text-[#5E5E5E] text-[14px]">{stat.label}</p>
          </div>
          <p className={cn("font-Inter font-normal text-[12px]", stat.changeColor)}>{stat.change}</p>
          {stat.percentage && (
            <p
              className={cn(
                "absolute font-Inter font-semibold text-[16px] right-[20px] top-[21px]",
                stat.percentageColor,
              )}
            >
              {stat.percentage}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
