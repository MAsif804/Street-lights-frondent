import { useEffect, useState } from "react";

/**
 * Returns a timestamp that refreshes every `intervalMs`. Used to recompute
 * time-based online/offline status (a device is "offline" when its last_seen
 * is older than the 180s window) without needing new data to arrive.
 */
export function useNow(intervalMs = 5000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}
