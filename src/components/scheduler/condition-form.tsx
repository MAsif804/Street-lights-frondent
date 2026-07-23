import React, { useState, useEffect } from "react";
import { X, Clock, Plus, ChevronDown, Trash2, SquarePen } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Condition } from "./contect";

interface ConditionFormProps {
    initialData?: Condition;
    onClose: () => void;
    onAdd: (formData: Omit<Condition, "id">) => void;
    onDelete?: () => void;
    isReadOnly?: boolean;
}

export const ConditionForm: React.FC<ConditionFormProps> = ({ 
    initialData, 
    onClose, 
    onAdd, 
    onDelete,
    isReadOnly = false 
}) => {
    const [type, setType] = useState<"on" | "off">(initialData?.type || "on");
    const [duration, setDuration] = useState(initialData?.duration || { years: 1, months: 6, days: 0, hours: 0, minutes: 0 });
    const [isDurationPickerOpen, setIsDurationPickerOpen] = useState(false);
    
    const [timePairs, setTimePairs] = useState(initialData?.timePairs || [
        { id: 1, on: { time: "05 : 00", period: "AM" }, off: { time: "07 : 00", period: "PM" } }
    ]);

    const [activeDropdown, setActiveDropdown] = useState<{ rowId: number, field: "trigger" | "time" | "period" } | null>(null);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (activeDropdown && !(e.target as HTMLElement).closest(".dropdown-container")) {
                setActiveDropdown(null);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [activeDropdown]);

    const addTimeRow = () => {
        if (isReadOnly) return;
        setTimePairs([...timePairs, { 
            id: Date.now(), 
            on: { time: "09 : 00", period: "PM" }, 
            off: { time: "06 : 00", period: "AM" } 
        }]);
    };

    const removeTimeRow = (id: number) => {
        if (isReadOnly) return;
        if (timePairs.length > 1) {
            setTimePairs(timePairs.filter(row => row.id !== id));
        }
    };

    const updateTimeValue = (rowId: number, updates: Partial<{ time: string, period: string }>) => {
        if (isReadOnly) return;
        setTimePairs(prev => prev.map(row => {
            if (row.id === rowId) {
                return {
                    ...row,
                    [type]: { ...row[type], ...updates }
                };
            }
            return row;
        }));
        setActiveDropdown(null);
    };

    const updateDuration = (field: keyof typeof duration, delta: number) => {
        if (isReadOnly) return;
        setDuration(prev => ({ ...prev, [field]: Math.max(0, prev[field] + delta) }));
    };

    const setPreset = (y: number, m: number, d: number) => {
        if (isReadOnly) return;
        setDuration({ years: y, months: m, days: d, hours: 0, minutes: 0 });
    };

    const handleSave = () => {
        onAdd({
            type,
            duration,
            timePairs
            
        });
    };

    return (
        <div className="px-[20px] py-[10px] w-full">
            <div className="relative bg-[#f6fbff] border border-[#bae0ff] rounded-[5px] p-[20px] pb-[30px] flex flex-col md:flex-row gap-[20px]">
                {/* Delete/Close Button */}
                <div className="absolute -top-[12px] -right-[12px] flex gap-[8px] z-20">
                    {!isReadOnly && onDelete && initialData && (
                        <button onClick={onDelete} className="w-[24px] h-[24px] bg-white border border-[#ff4d4f] rounded-full flex items-center justify-center text-[#ff4d4f] hover:bg-[#fff1f0] transition-shadow shadow-sm">
                            <Trash2 className="h-[14px] w-[14px]" />
                        </button>
                    )}
                    <button onClick={onClose} className="w-[24px] h-[24px] bg-white border border-[#858c92] rounded-full flex items-center justify-center text-[#858c92] hover:bg-gray-50 transition-shadow shadow-sm">
                        <X className="h-[14px] w-[14px]" />
                    </button>
                </div>

                {/* Left Panel: Validity Duration */}
                <div className="w-full md:w-[340px] bg-white border border-[#bbc3c9] rounded-[5px] p-[15px] flex flex-col gap-[21px] shrink-0 h-fit">
                    <div className="flex items-center justify-between">
                        <span className="text-[12px] font-semibold text-[#52616d] font-Inter">Condition Action</span>
                        <div className="bg-[#f5fdff] border border-[#a0e1ef] rounded-[25px] p-[2px] flex items-center h-[25px]">
                            <button onClick={() => !isReadOnly && setType("on")} className={`px-[10px] h-[20px] rounded-[25px] text-[11px] font-medium transition-colors flex items-center ${type === "on" ? "bg-[#1a8ca3] text-white" : "text-[#60bed2]"} ${isReadOnly ? "cursor-default" : ""}`}>Transformer On</button>
                            <button onClick={() => !isReadOnly && setType("off")} className={`px-[10px] h-[20px] rounded-[25px] text-[11px] font-medium transition-colors flex items-center ${type === "off" ? "bg-[#1a8ca3] text-white" : "text-[#60bed2]"} ${isReadOnly ? "cursor-default" : ""}`}>Transformer Off</button>
                        </div>
                    </div>

                    <div className="flex flex-col gap-[8px]">
                        <span className="text-[12px] font-medium text-[#52616d] font-Inter">Duration</span>
                        <div className="border border-[#e5eaee] rounded-[4px] px-[10px] h-[38px] flex items-center justify-between bg-white cursor-pointer">
                            <span className="text-[12px] text-[#52616d] font-Roboto">Fixed Duration</span>
                            <ChevronDown className="h-[16px] w-[16px] text-[#52616d]" />
                        </div>
                        <p className="text-[10px] text-[#52616d] font-Roboto leading-[12px]">Schedule will be inactive after this period</p>
                        
                        <div className={`flex flex-col transition-all duration-200 ${isDurationPickerOpen ? "border border-[#157fd4] rounded-[6px] overflow-hidden shadow-md" : ""}`}>
                            <div className={`border border-[#e5eaee] rounded-[4px] px-[10px] h-[38px] flex items-center justify-between bg-white ${isDurationPickerOpen ? "border-none border-b border-[#157fd4] rounded-none" : ""}`}>
                                <span className="text-[12px] font-medium text-[#52616d] font-Roboto">
                                    {duration.years > 0 ? `${duration.years}yr ` : ""}{duration.months > 0 ? `${duration.months}mo ` : ""}{duration.days > 0 ? `${duration.days}d ` : ""}
                                    {duration.years === 0 && duration.months === 0 && duration.days === 0 ? "0d" : ""}
                                </span>
                                {!isReadOnly && (
                                    <div className="text-[#52616d] cursor-pointer hover:text-[#157fd4]" onClick={() => setIsDurationPickerOpen(!isDurationPickerOpen)}>
                                        <SquarePen className="h-[14px] w-[14px]" />
                                    </div>
                                )}
                            </div>

                            {isDurationPickerOpen && !isReadOnly && (
                                <div className="p-[15px] bg-white flex flex-col gap-[15px]">
                                    <span className="text-[14px] font-medium text-[#157fd4] font-Inter">Set Schedule Validity</span>
                                    <div className="grid grid-cols-3 gap-[10px]">
                                        {[{ label: "Years", key: "years" as const }, { label: "Months", key: "months" as const }, { label: "Days", key: "days" as const }].map((field) => (
                                            <div key={field.key} className="flex flex-col items-center gap-[5px]">
                                                <span className="text-[10px] text-[#52616d] font-Inter">{field.label}</span>
                                                <div className="flex items-center gap-[4px]">
                                                    <button onClick={() => updateDuration(field.key, -1)} className="w-[18px] h-[18px] border border-[#e5eaee] rounded-[4px] flex items-center justify-center text-[#52616d] hover:bg-[#f5fdff] transition-colors text-[10px]">-</button>
                                                    <span className="text-[11px] font-medium text-[#52616d] w-[12px] text-center">{duration[field.key]}</span>
                                                    <button onClick={() => updateDuration(field.key, 1)} className="w-[18px] h-[18px] border border-[#e5eaee] rounded-[4px] flex items-center justify-center text-[#52616d] hover:bg-[#f5fdff] transition-colors text-[10px]">+</button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="h-px bg-[#157fd4] opacity-30 my-[5px]"></div>
                                    <div className="flex flex-col gap-[8px]">
                                        <span className="text-[11px] text-[#858c92] font-Inter text-center">Quick presets:</span>
                                        <div className="grid grid-cols-2 gap-[6px]">
                                            {[{ label: "1 week", y: 0, m: 0, d: 7 }, { label: "1 month", y: 0, m: 1, d: 0 }, { label: "6 month", y: 0, m: 6, d: 0 }, { label: "1 year", y: 1, m: 0, d: 0 }].map((preset) => (
                                                <button key={preset.label} onClick={() => setPreset(preset.y, preset.m, preset.d)} className="h-[26px] border border-[#157fd4] rounded-[4px] text-[11px] text-[#52616d] hover:bg-[#157fd4] hover:text-white transition-all font-Inter">{preset.label}</button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="flex justify-end mt-[5px]">
                                        <Button onClick={() => setIsDurationPickerOpen(false)} className="bg-[#157fd4] hover:bg-[#126ab3] h-[32px] px-[20px] rounded-[8px] text-[12px] font-semibold text-white shadow-sm">Save</Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Panel: Times List */}
                <div className="flex-1 flex flex-col gap-[20px]">
                    <div className="flex flex-col gap-[15px]">
                        {timePairs.map((row) => (
                            <div key={row.id} className="relative dropdown-container">
                                <div className="bg-white border border-[#bbc3c9] rounded-[7px] p-[6px] pl-[10px] flex items-center justify-between min-h-[67px]">
                                    <div className="flex flex-wrap items-center gap-[8px]">
                                        {/* Trigger Dropdown */}
                                        <div className="relative">
                                            <div onClick={() => !isReadOnly && setActiveDropdown({ rowId: row.id, field: "trigger" })} className={`border border-[#e5eaee] rounded-[4px] px-[10px] h-[30px] flex items-center gap-[3px] bg-white ${isReadOnly ? "cursor-default" : "cursor-pointer"}`}>
                                                <span className="text-[13px] font-medium text-[#52616d] font-Inter">Fixed Time</span>
                                                {!isReadOnly && <ChevronDown className="h-[16px] w-[16px] text-[#52616d]" />}
                                            </div>
                                            {activeDropdown?.rowId === row.id && activeDropdown?.field === "trigger" && (
                                                <div className="absolute top-[35px] left-0 w-[120px] bg-white border border-[#e5eaee] rounded-[4px] shadow-lg z-30 p-1">
                                                    <div className="px-3 py-2 text-[13px] text-[#157fd4] bg-[#f5fdff] rounded font-medium">Fixed Time</div>
                                                </div>
                                            )}
                                        </div>
                                        
                                        <div className="flex gap-[4px]">
                                            {/* Time Picker Dropdown */}
                                            <div className="relative">
                                                <div onClick={() => !isReadOnly && setActiveDropdown({ rowId: row.id, field: "time" })} className={`border border-[#e5eaee] rounded-[4px] px-[10px] h-[30px] flex items-center gap-[5px] bg-white ${isReadOnly ? "cursor-default" : "cursor-pointer"}`}>
                                                    <Clock className="h-[14px] w-[14px] text-[#52616d]" />
                                                    <span className="text-[13px] font-medium text-[#52616d] font-Inter">{row[type].time}</span>
                                                    {!isReadOnly && <ChevronDown className="h-[16px] w-[16px] text-[#52616d]" />}
                                                </div>
                                                {activeDropdown?.rowId === row.id && activeDropdown?.field === "time" && (
                                                    <div className="absolute top-[35px] left-0 w-[200px] bg-white border border-[#e5eaee] rounded-[4px] shadow-lg z-30 p-3 flex gap-4">
                                                        <div className="flex flex-col gap-1 max-h-[150px] overflow-y-auto pr-2 scrollbar-hide">
                                                            {Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, "0")).map(h => (
                                                                <div key={h} onClick={() => updateTimeValue(row.id, { time: `${h} : ${row[type].time.split(" : ")[1]}` })} className="px-2 py-1 text-[12px] hover:bg-[#f5fdff] hover:text-[#157fd4] rounded cursor-pointer">{h}</div>
                                                            ))}
                                                        </div>
                                                        <div className="w-px bg-[#e5eaee]"></div>
                                                        <div className="flex flex-col gap-1 max-h-[150px] overflow-y-auto pr-2 scrollbar-hide">
                                                            {Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, "0")).map(m => (
                                                                <div key={m} onClick={() => updateTimeValue(row.id, { time: `${row[type].time.split(" : ")[0]} : ${m}` })} className="px-2 py-1 text-[12px] hover:bg-[#f5fdff] hover:text-[#157fd4] rounded cursor-pointer">{m}</div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                            
                                            {/* AM/PM Dropdown */}
                                            <div className="relative">
                                                <div onClick={() => !isReadOnly && setActiveDropdown({ rowId: row.id, field: "period" })} className={`border border-[#e5eaee] rounded-[4px] px-[10px] h-[30px] flex items-center gap-[5px] bg-white ${isReadOnly ? "cursor-default" : "cursor-pointer"}`}>
                                                    <span className="text-[13px] font-medium text-[#52616d] font-Inter">{row[type].period}</span>
                                                    {!isReadOnly && <ChevronDown className="h-[16px] w-[16px] text-[#52616d]" />}
                                                </div>
                                                {activeDropdown?.rowId === row.id && activeDropdown?.field === "period" && (
                                                    <div className="absolute top-[35px] left-0 w-[60px] bg-white border border-[#e5eaee] rounded-[4px] shadow-lg z-30 p-1">
                                                        {["AM", "PM"].map(p => (
                                                            <div key={p} onClick={() => updateTimeValue(row.id, { period: p })} className={`px-2 py-1 text-[12px] hover:bg-[#f5fdff] hover:text-[#157fd4] rounded cursor-pointer ${row[type].period === p ? "text-[#157fd4] font-bold" : ""}`}>{p}</div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Summary */}
                                    <div className="flex items-center gap-[10px]">
                                        <div className="hidden sm:flex items-center gap-[3px] text-[12px] px-[10px] py-[5px] rounded-[4px]">
                                            <span className="text-[#52616d] font-medium font-Inter">{type === "on" ? "Start:" : "End:"}</span>
                                            <span className="text-[#1976d2] font-semibold font-Inter">{row[type].time} {row[type].period}</span>
                                        </div>
                                        {!isReadOnly && (
                                            <button onClick={() => removeTimeRow(row.id)} className="w-[18px] h-[18px] flex items-center justify-center text-[#ff4d4f] hover:bg-[#fff1f0] rounded-full transition-colors mr-1">
                                                <X className="h-[14px] w-[14px]" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {!isReadOnly && (
                        <div className="flex justify-center">
                            <button onClick={addTimeRow} className="w-[24px] h-[24px] bg-[#157fd4] rounded-full flex items-center justify-center text-white hover:bg-[#126ab3] transition-colors shadow-sm">
                                <Plus className="h-[18px] w-[18px]" />
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Save/Add Button */}
            {!isReadOnly && (
                <div className="mt-[32px] flex justify-center">
                    <Button onClick={handleSave} className="bg-[#157fd4] hover:bg-[#126ab3] h-[36px] px-[24px] rounded-[25px] flex items-center gap-[6px] shadow-sm">
                        <Plus className="h-[16px] w-[16px] text-white" />
                        <span className="text-[12px] font-semibold text-white font-Roboto uppercase tracking-wider">
                            {initialData ? "Update condition" : "Save condition"}
                        </span>
                    </Button>
                </div>
            )}
        </div>
    );
};
