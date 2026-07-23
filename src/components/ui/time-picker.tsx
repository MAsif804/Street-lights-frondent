import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Plus, ChevronUp, ChevronDown, LogIn, LogOut, Clock } from "lucide-react";

/* ============================================================
   TYPES
============================================================ */

type AmPm = "AM" | "PM";

interface TimeValue {
    h: number;
    m: number;
    ampm: AmPm;
}

interface TimeRange {
    start: TimeValue;
    end: TimeValue;
    type: "in" | "out";
}

/* ============================================================
   HELPERS
============================================================ */

const pad = (n: number): string => String(n).padStart(2, "0");

const formatTime = (time: TimeValue): string =>
    `${pad(time.h)}:${pad(time.m)} ${time.ampm}`;

/* ============================================================
   NumberScroller
============================================================ */

interface NumberScrollerProps {
    value: number;
    min: number;
    max: number;
    onChange: (value: number) => void;
}

function NumberScroller({
    value,
    min,
    max,
    onChange,
}: NumberScrollerProps) {
    const increment = () => onChange(value >= max ? min : value + 1);
    const decrement = () => onChange(value <= min ? max : value - 1);

    return (
        <div className="flex flex-col items-center gap-1">
            <button
                type="button"
                onClick={increment}
                className="p-2 rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground transition-all active:scale-90"
            >
                <ChevronUp className="w-5 h-5" />
            </button>

            <div className="w-16 h-14 flex items-center justify-center rounded-2xl bg-muted">
                <span className="text-3xl font-bold tabular-nums tracking-tight">
                    {pad(value)}
                </span>
            </div>

            <button
                type="button"
                onClick={decrement}
                className="p-2 rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground transition-all active:scale-90"
            >
                <ChevronDown className="w-5 h-5" />
            </button>
        </div>
    );
}

/* ============================================================
   AmPmToggle
============================================================ */

interface AmPmToggleProps {
    value: AmPm;
    onChange: (value: AmPm) => void;
}

function AmPmToggle({ value, onChange }: AmPmToggleProps) {
    return (
        <div className="flex flex-col gap-2 self-center mt-1">
            {(["AM", "PM"] as AmPm[]).map((period) => (
                <button
                    key={period}
                    type="button"
                    onClick={() => onChange(period)}
                    className={`w-14 py-3 rounded-xl text-sm font-bold transition-all active:scale-95 ${value === period
                        ? "bg-primary text-primary-foreground shadow-md"
                        : "bg-muted text-muted-foreground hover:bg-muted/70"
                        }`}
                >
                    {period}
                </button>
            ))}
        </div>
    );
}

/* ============================================================
   TimePicker
============================================================ */

interface TimePickerProps {
    label: string;
    time: TimeValue;
    onChange: (time: TimeValue) => void;
}

function TimePicker({ label, time, onChange }: TimePickerProps) {
    return (
        <div className="flex flex-col items-center gap-3 py-2">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
                {label}
            </span>

            <div className="flex items-start gap-3">
                <NumberScroller
                    value={time.h}
                    min={1}
                    max={12}
                    onChange={(h) => onChange({ ...time, h })}
                />

                <span className="text-4xl font-bold text-muted-foreground mt-3 select-none">
                    :
                </span>

                <NumberScroller
                    value={time.m}
                    min={0}
                    max={59}
                    onChange={(m) => onChange({ ...time, m })}
                />

                <AmPmToggle
                    value={time.ampm}
                    onChange={(ampm) => onChange({ ...time, ampm })}
                />
            </div>
        </div>
    );
}

/* ============================================================
   RangeCard
============================================================ */

interface RangeCardProps {
    range: TimeRange;
    onClick: () => void;
}

function RangeCard({ range, onClick }: RangeCardProps) {
    return (
        <Button
            variant="none"
            onClick={onClick}
            className="w-full flex h-[36px] items-center justify-between px-4 py-2 bg-transparent border border-[#D2DAE1] rounded-[8px] transition-all group active:scale-[0.99]"
        >
            <span className="text-[#3F4A53] font-Roboto text-[13px] font-normal leading-[20px]">
                {formatTime(range.start)} – {formatTime(range.end)}
            </span>
            <div className="flex items-center gap-2">
                {range.type === "in" ? (
                    <LogIn className="w-4 h-4 text-[#546571]" />
                ) : (
                    <LogOut className="w-4 h-4 text-[#546571]" />
                )}
                <Clock className="w-4 h-4 text-[#546571]" />
            </div>

        </Button>
    );
}


interface EditDialogProps {
    open: boolean;
    onClose: () => void;
    range: TimeRange;
    onSave: (range: TimeRange) => void;
}

function EditDialog({ open, onClose, range, onSave }: EditDialogProps) {
    const [start, setStart] = useState<TimeValue>({ ...range.start });
    const [end, setEnd] = useState<TimeValue>({ ...range.end });
    const [type, setType] = useState<"in" | "out">(range.type || "in");

    const handleSave = () => {
        onSave({ start, end, type });
        onClose();
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-xs rounded-3xl p-6">
                <DialogHeader>
                    <DialogTitle className="text-start">
                        Edit Time Range
                    </DialogTitle>
                </DialogHeader>

                {/* Type Selection */}
                <div className="flex w-full items-center justify-center gap-8 py-2">
                    <div
                        className="flex items-center gap-2 cursor-pointer"
                        onClick={() => setType("in")}
                    >
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${type === "in" ? "border-[#0E92AE]" : "border-[#989FA4]"}`}>
                            {type === "in" && <div className="w-3 h-3 rounded-full bg-[#0E92AE]" />}
                        </div>
                        <span className="font-Roboto text-[14px] font-normal text-[#06121B]">
                            <LogIn className="inline-block w-4 h-4 mr-1 mb-0.5 text-[#06121B]" /> In-Time
                        </span>
                    </div>

                    <div
                        className="flex items-center gap-2 cursor-pointer"
                        onClick={() => setType("out")}
                    >
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${type === "out" ? "border-[#0E92AE]" : "border-[#989FA4]"}`}>
                            {type === "out" && <div className="w-3 h-3 rounded-full bg-[#0E92AE]" />}
                        </div>
                        <span className="font-Roboto text-[14px] font-normal text-[#06121B]">
                            <LogOut className="inline-block w-4 h-4 mr-1 mb-0.5 text-[#06121B]" /> Out-Time
                        </span>
                    </div>
                </div>

                <div className="h-px bg-border" />

                <TimePicker label="Start Time" time={start} onChange={setStart} />

                <div className="h-px bg-border" />

                <TimePicker label="End Time" time={end} onChange={setEnd} />

                <div className="h-px bg-border" />

                <DialogFooter className="ml-auto flex items-center justify-center">
                    <div className="flex items-center gap-2">
                        <Button onClick={() => onClose()} variant="none" >
                            Cancel
                        </Button>
                        <Button
                            className="flex items-center justify-center rounded-[8px] border border-[#0E92AE] bg-[#0E92AE] px-[24px] py-[8px] font-Roboto text-[14px]/[24px] font-medium not-italic text-[#FFF]"
                            onClick={() => handleSave()}
                        >
                            Save
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

/* ============================================================
   MAIN COMPONENT
============================================================ */

export default function TimeRangePicker() {
    const [ranges, setRanges] = useState<TimeRange[]>([
        {
            start: { h: 12, m: 0, ampm: "AM" },
            end: { h: 5, m: 0, ampm: "PM" },
            type: "in"
        },
    ]);

    const [editingIndex, setEditingIndex] = useState<number | null>(null);

    const handleAdd = () => {
        setRanges((prev) => [
            ...prev,
            {
                start: { h: 12, m: 0, ampm: "AM" },
                end: { h: 5, m: 0, ampm: "PM" },
                type: "in"
            },
        ]);
    };

    const handleSave = (updatedRange: TimeRange) => {
        if (editingIndex === null) return;

        setRanges((prev) =>
            prev.map((r, i) => (i === editingIndex ? updatedRange : r))
        );
    };

    return (
        <>
            <div className="flex w-full flex-col items-start gap-2">
                <div className="flex w-full items-center justify-between">
                    <h4 className="font-Roboto text-[12px]/[16px] font-normal not-italic text-[#3F4A53]"> Time Range</h4>
                    <Plus
                        onClick={handleAdd}
                        className="w-4 h-4 cursor-pointer text-[#1C1B1F]" />
                </div>
                <div className="flex w-full flex-col gap-3">
                    {ranges.map((range, index) => (
                        <RangeCard
                            key={index}
                            range={range}
                            onClick={() => setEditingIndex(index)}
                        />
                    ))}
                </div>

                {
                    editingIndex !== null && (
                        <EditDialog
                            open={true}
                            onClose={() => setEditingIndex(null)}
                            range={ranges[editingIndex]}
                            onSave={handleSave}
                        />
                    )
                }
            </div>


        </>
    );
}
