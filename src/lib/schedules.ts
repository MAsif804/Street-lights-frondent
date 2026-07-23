import { supabase } from "@/lib/supabase";

/**
 * Scheduler persistence against the rich schedule tables created by
 * supabase/migrations/0001_scheduler.sql:
 *
 *   schedules ──1:1──> conditions ──1:many──> time_pairs
 *        └──────── schedule_nodes (many:many) ────────> nodes
 *
 * The UI keeps its AM/PM model; the DB stores plain 24-hour `time` values,
 * which is what the gateway firmware reads (via the node_schedule_windows view).
 */

export interface Condition {
  id: string;
  type: "on" | "off";
  duration: { years: number; months: number; days: number; hours: number; minutes: number };
  timePairs: Array<{
    id: number;
    on: { time: string; period: string };
    off: { time: string; period: string };
  }>;
}

export interface Schedule {
  id: string;
  name: string;
  description: string;
  condition: Condition | null;
  nodeIds: string[];
}

// ── Time conversion (UI "05 : 30" + "PM"  <->  DB "17:30:00") ────────────────

const pad = (n: number) => String(n).padStart(2, "0");

export function toDbTime(time: string, period: string): string {
  const [hRaw, mRaw] = time.replace(/\s/g, "").split(":");
  let h = parseInt(hRaw, 10) || 0;
  const m = parseInt(mRaw, 10) || 0;
  const p = (period || "AM").toUpperCase();
  if (p === "PM" && h !== 12) h += 12;
  if (p === "AM" && h === 12) h = 0;
  return `${pad(h)}:${pad(m)}:00`;
}

export function fromDbTime(value: string): { time: string; period: string } {
  const [hRaw, mRaw] = (value || "00:00:00").split(":");
  const h = parseInt(hRaw, 10) || 0;
  const m = parseInt(mRaw, 10) || 0;
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return { time: `${pad(h12)} : ${pad(m)}`, period };
}

/** Tell the gateway to re-read schedules (same signal the old dashboard used). */
export async function notifyGateway(): Promise<void> {
  if (!supabase) return;
  await supabase.from("commands").insert({ target_id: "SCHED", action: 99 });
}

/**
 * Push schedules down into the fields the CURRENT gateway firmware reads.
 *
 * The firmware understands exactly one on/off pair per node, stored on
 * `nodes.on_time` / `nodes.off_time`. The rich model lives in the new tables, so
 * this projects each transformer's FIRST window down onto those two columns:
 *
 *   node_schedule_windows (rich, source of truth) ──▶ nodes.on_time/off_time
 *
 * It reconciles every node, not just the edited one, so unlinking a transformer
 * or deleting a schedule correctly clears its times — which makes the gateway
 * send it `80` (Follow Global) again on the next SCHED sync.
 *
 * Once the SCHEDULER_UPGRADE.md firmware patch is flashed the gateway reads the
 * view directly and this projection simply becomes redundant, not wrong.
 *
 * @returns how many nodes actually changed (0 = nothing to do).
 */
export async function syncSchedulesToHardware(): Promise<number> {
  if (!supabase) return 0;

  const [windowsRes, nodesRes] = await Promise.all([
    supabase
      .from("node_schedule_windows")
      .select("node_id,on_time,off_time,sort_order")
      // A transformer can belong to several schedules, and the current firmware
      // holds only one window. Order by sort_order then on_time so the winner is
      // deterministic (earliest daily ON time) rather than left to row order.
      .order("sort_order", { ascending: true })
      .order("on_time", { ascending: true }),
    supabase.from("nodes").select("id,on_time,off_time"),
  ]);

  if (windowsRes.error || nodesRes.error || !nodesRes.data) return 0;

  // First window per node (the only one the current firmware can honour).
  const firstWindow = new Map<string, { on: string; off: string }>();
  for (const w of windowsRes.data ?? []) {
    if (!firstWindow.has(w.node_id)) {
      firstWindow.set(w.node_id, { on: w.on_time, off: w.off_time });
    }
  }

  let changed = 0;
  for (const node of nodesRes.data) {
    const target = firstWindow.get(node.id);
    const nextOn = target?.on ?? null;
    const nextOff = target?.off ?? null;

    // Times come back as "HH:MM:SS"; compare on the first 5 chars so a stored
    // "18:00:00" vs "18:00" never causes a pointless write.
    const same =
      (node.on_time ?? "").slice(0, 5) === (nextOn ?? "").slice(0, 5) &&
      (node.off_time ?? "").slice(0, 5) === (nextOff ?? "").slice(0, 5);
    if (same) continue;

    const { error } = await supabase
      .from("nodes")
      .update({ on_time: nextOn, off_time: nextOff })
      .eq("id", node.id);
    if (!error) changed += 1;
  }

  return changed;
}

// ── Read ─────────────────────────────────────────────────────────────────────

export async function fetchSchedules(): Promise<Schedule[]> {
  if (!supabase) return [];

  const [sRes, cRes, tRes, nRes] = await Promise.all([
    supabase.from("schedules").select("*").order("created_at", { ascending: true }),
    supabase.from("conditions").select("*"),
    supabase.from("time_pairs").select("*"),
    supabase.from("schedule_nodes").select("*"),
  ]);

  if (sRes.error || !sRes.data) return [];

  const conditions = cRes.data ?? [];
  const timePairs = tRes.data ?? [];
  const links = nRes.data ?? [];

  return sRes.data.map((s) => {
    const cond = conditions.find((c) => c.schedule_id === s.id);
    const pairs = cond
      ? timePairs
          .filter((t) => t.condition_id === cond.id)
          .slice()
          .sort((a, b) => a.sort_order - b.sort_order)
      : [];

    return {
      id: s.id,
      name: s.name,
      description: s.description ?? "",
      condition: cond
        ? {
            id: cond.id,
            type: cond.type === "off" ? "off" : "on",
            duration: {
              years: cond.dur_years,
              months: cond.dur_months,
              days: cond.dur_days,
              hours: cond.dur_hours,
              minutes: cond.dur_minutes,
            },
            timePairs: pairs.map((p, i) => ({
              id: i + 1,
              on: fromDbTime(p.on_time),
              off: fromDbTime(p.off_time),
            })),
          }
        : null,
      nodeIds: links.filter((l) => l.schedule_id === s.id).map((l) => l.node_id),
    } satisfies Schedule;
  });
}

// ── Write ────────────────────────────────────────────────────────────────────

export interface SaveScheduleInput {
  id?: string | null;
  name: string;
  description: string;
  condition: Condition | null;
  nodeIds: string[];
}

/** Create or full-replace a schedule (condition + time pairs + linked nodes). */
export async function saveSchedule(input: SaveScheduleInput): Promise<string | null> {
  if (!supabase) return null;

  let scheduleId = input.id ?? null;

  if (scheduleId) {
    const { error } = await supabase
      .from("schedules")
      .update({
        name: input.name,
        description: input.description,
        updated_at: new Date().toISOString(),
      })
      .eq("id", scheduleId);
    if (error) return null;
  } else {
    const { data, error } = await supabase
      .from("schedules")
      .insert({ name: input.name, description: input.description })
      .select("id")
      .single();
    if (error || !data) return null;
    scheduleId = data.id;
  }

  const sid: string = scheduleId;

  // Condition + time pairs: full replace (deleting the condition cascades to pairs).
  await supabase.from("conditions").delete().eq("schedule_id", sid);
  if (input.condition) {
    const d = input.condition.duration;
    const { data: cond, error: condErr } = await supabase
      .from("conditions")
      .insert({
        schedule_id: sid,
        type: input.condition.type,
        dur_years: d.years,
        dur_months: d.months,
        dur_days: d.days,
        dur_hours: d.hours,
        dur_minutes: d.minutes,
      })
      .select("id")
      .single();

    if (!condErr && cond) {
      const pairs = input.condition.timePairs.map((p, i) => ({
        condition_id: cond.id,
        on_time: toDbTime(p.on.time, p.on.period),
        off_time: toDbTime(p.off.time, p.off.period),
        sort_order: i,
      }));
      if (pairs.length > 0) await supabase.from("time_pairs").insert(pairs);
    }
  }

  // Linked nodes: full replace.
  await supabase.from("schedule_nodes").delete().eq("schedule_id", sid);
  if (input.nodeIds.length > 0) {
    await supabase
      .from("schedule_nodes")
      .insert(input.nodeIds.map((nodeId) => ({ schedule_id: sid, node_id: nodeId })));
  }

  // Project onto nodes.on_time/off_time first, THEN tell the gateway to re-read,
  // so it picks up the new times in the same sync.
  await syncSchedulesToHardware();
  await notifyGateway();
  return sid;
}

export async function deleteSchedule(id: string): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from("schedules").delete().eq("id", id);
  if (error) return false;
  // Clears times for any transformer that just lost its schedule.
  await syncSchedulesToHardware();
  await notifyGateway();
  return true;
}
