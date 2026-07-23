import { useState, useEffect, useCallback } from "react";
import { Clock, Plus, Search, Save, Trash2, SquarePen } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ScheduleSetup } from "./schedule-setup";
import { LinkedNodes } from "./linked-nodes";
import { fetchSchedules, saveSchedule, deleteSchedule, syncSchedulesToHardware, notifyGateway } from "@/lib/schedules";
import { useLiveStore } from "@/store/liveStore";
import type { Schedule, Condition } from "@/lib/schedules";

// Re-exported so existing `from "./contect"` imports keep working.
export type { Schedule, Condition };

export default function SchedulerContect() {
    const [schedules, setSchedules] = useState<Schedule[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null);
    const [scheduleName, setScheduleName] = useState("");
    const [scheduleDescription, setScheduleDescription] = useState("");
    const [condition, setCondition] = useState<Condition | null>(null);
    const [activeTab, setActiveTab] = useState<"setup" | "nodes">("setup");
    const [searchQuery, setSearchQuery] = useState("");
    const [isAddingCondition, setIsAddingCondition] = useState(false);
    const [selectedNodeIds, setSelectedNodeIds] = useState<string[]>([]);
    const refreshTick = useLiveStore((s) => s.refreshTick);

    // Load schedules (+ their conditions, time pairs and linked nodes) from Supabase
    const reload = useCallback(async () => {
        setLoading(true);
        const rows = await fetchSchedules();
        setSchedules(rows);
        setLoading(false);
        return rows;
    }, []);

    useEffect(() => {
        void (async () => {
            await reload();
            // Self-heal: re-project schedules onto the fields the gateway reads.
            // Catches schedules that expired, or edits made from another client.
            const changed = await syncSchedulesToHardware();
            if (changed > 0) await notifyGateway();
        })();
    }, [reload]);

    // The header's Refresh button should reload this page's data too.
    useEffect(() => {
        if (refreshTick === 0) return; // ignore the initial mount value
        void reload();
    }, [refreshTick, reload]);

    // Remember the selected schedule across visits (UI preference only)
    useEffect(() => {
        if (selectedSchedule) {
            localStorage.setItem("scheduler_selected_id", selectedSchedule.id);
        }
    }, [selectedSchedule]);

    // Initial load: restore selection or auto-select first
    useEffect(() => {
        if (schedules.length > 0 && !selectedSchedule && !isCreating) {
            const savedId = localStorage.getItem("scheduler_selected_id");
            const savedSchedule = schedules.find(s => s.id === savedId);

            if (savedSchedule) {
                handleSelectSchedule(savedSchedule);
            } else {
                handleSelectSchedule(schedules[0]);
            }
        }
    }, [schedules]);

    const [isEditing, setIsEditing] = useState(false);

    const handleCreateSchedule = () => {
        setIsCreating(true);
        setIsEditing(true);
        setSelectedSchedule(null);
        setScheduleName("");
        setScheduleDescription("");
        setCondition(null);
        setSelectedNodeIds([]);
        setActiveTab("setup");
    };

    const handleSaveSchedule = async () => {
        if (!scheduleName.trim()) return;

        setSaving(true);
        const savedId = await saveSchedule({
            id: selectedSchedule ? selectedSchedule.id : null,
            name: scheduleName,
            description: scheduleDescription,
            condition,
            nodeIds: selectedNodeIds,
        });
        setSaving(false);

        if (!savedId) {
            toast.error("Failed to save schedule.");
            return;
        }

        const rows = await reload();
        const saved = rows.find((s) => s.id === savedId);
        if (saved) handleSelectSchedule(saved);
        setIsEditing(false);
        setIsCreating(false);
        toast.success("Schedule saved — gateway notified.");
    };

    const handleSelectSchedule = (schedule: Schedule) => {
        setSelectedSchedule(schedule);
        setScheduleName(schedule.name);
        setScheduleDescription(schedule.description);
        setCondition(schedule.condition);
        setSelectedNodeIds(schedule.nodeIds || []);
        setIsEditing(false);
        setIsCreating(false);
        setActiveTab("setup");
    };

    const handleEditSchedule = (e: React.MouseEvent, schedule: Schedule) => {
        e.stopPropagation();
        handleSelectSchedule(schedule);
        setIsEditing(true);
    };

    const handleDeleteSchedule = async (e: React.MouseEvent, scheduleId: string) => {
        e.stopPropagation();
        const ok = await deleteSchedule(scheduleId);
        if (!ok) {
            toast.error("Failed to delete schedule.");
            return;
        }
        if (selectedSchedule?.id === scheduleId) {
            setSelectedSchedule(null);
            setIsEditing(false);
            setIsCreating(false);
        }
        await reload();
        toast.success("Schedule deleted.");
    };

    const handleAddCondition = () => {
        setIsAddingCondition(true);
    };

    const handleFormAdd = (formData: Omit<Condition, "id">) => {
        const newCondition: Condition = {
            id: Date.now().toString(),
            ...formData
        };
        setCondition(newCondition);
        setIsAddingCondition(false);
    };

    const handleDeleteCondition = () => {
        setCondition(null);
    };

    if (loading) {
        return (
            <div className="flex h-full w-full items-center justify-center bg-white">
                <p className="text-[14px] font-normal text-[#858C92] font-Inter">Loading schedules…</p>
            </div>
        );
    }

    // Empty state - when no schedules exist and not creating
    if (schedules.length === 0 && !isCreating) {
        return (
            <div className="flex flex-col h-full w-full bg-white">
                {/* Page Header */}
                <div className="px-[30px] pt-[20px] pb-0">
                    <div className="flex flex-col gap-[7px]">
                        <h1 className="text-[20px] font-medium text-black font-Inter leading-[20px]">
                            Light Scheduler
                        </h1>
                        <p className="text-[14px] font-normal text-[#515151] font-Inter leading-[20px]">
                            Manage lighting schedules
                        </p>
                    </div>
                </div>

                {/* Search Bar */}
                <div className="px-[28px] mt-[26px]">
                    <div className="h-[40px] border border-[#dfe4e6] rounded-[8px] flex items-center px-[14px] py-[10px] bg-white">
                        <div className="flex items-center gap-[8px]">
                            <Search className="h-[20px] w-[20px] text-[#989fa4]" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search by name"
                                className="text-[12px] text-[#989fa4] font-normal font-Inter leading-[16px] border-none outline-none bg-transparent placeholder:text-[#989fa4]"
                            />
                        </div>
                    </div>
                </div>

                {/* Empty State - Centered */}
                <div className="flex-1 flex items-center justify-center">
                    <div className="flex flex-col items-center gap-[16px]">
                        <div className="w-[55px] h-[55px] flex items-center justify-center">
                            <Clock className="h-[35px] w-[35px] text-[#0E92AE] " />
                        </div>
                        <div className="flex flex-col items-center gap-[6px] text-center">
                            <p className="text-[22px] font-medium text-[#61686D] font-Inter leading-[24px]">
                                Get Started with Your First Schedule
                            </p>
                            <p className="text-[16px] font-normal text-[#858C92] font-Inter leading-[22px] w-[453px]">
                                Create your first lighting Schedule to begin scheduling your street lights
                            </p>
                        </div>
                        <Button
                            variant="outline"
                            onClick={handleCreateSchedule}
                            className="bg-[#0e92ae] hover:bg-[#0c7a93] h-[36px] px-[24px] py-[6px] rounded-[8px] gap-[6px] w-[187px]"
                        >
                            <Plus className="h-[16px] w-[16px]" />
                            <span className="text-[12px] font-semibold text-white font-Roboto">
                                Create
                            </span>
                        </Button>
                    </div>
                </div>
            </div>
        );
    }

    // Scheduler creation/edit state
    return (
        <div className="flex flex-col h-full w-full bg-white">
            {/* Page Header */}
            <div className="px-[30px] pt-[20px] pb-0">
                <div className="flex flex-col gap-[7px]">
                    <h1 className="text-[20px] font-medium text-black font-Inter leading-[20px]">
                        Light Scheduler
                    </h1>
                    <p className="text-[14px] font-normal text-[#515151] font-Inter leading-[20px]">
                        Manage lighting schedules
                    </p>
                </div>
            </div>

            {/* Search Bar */}
            <div className="px-[28px] mt-[26px]">
                <div className="h-[40px] border border-[#dfe4e6] rounded-[8px] flex items-center px-[14px] py-[10px] bg-white w-full">
                    <div className="flex items-center gap-[8px]">
                        <Search className="h-[20px] w-[20px] text-[#989fa4]" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search by name"
                            className="text-[12px] text-[#989fa4] font-normal font-Inter leading-[16px] border-none outline-none bg-transparent placeholder:text-[#989fa4]"
                        />
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex flex-1 min-h-0 px-[29px] pt-[24px] gap-[10px] pb-[20px]">
                {/* Left Sidebar - Schedule List */}
                <div className="w-[290px] border border-[#e5eaee] rounded-[10px] flex flex-col shrink-0">
                    {/* Sidebar Header */}
                    <div className="border-b border-[#e5eaee] pl-[10px] pr-[20px] py-[15px] rounded-t-[10px] flex items-center gap-[8px]">
                        <div className="flex flex-col gap-[8px] flex-1 min-w-0">
                            <p className="text-[18px] font-semibold text-black font-Inter leading-[20px]">
                                Schedules
                            </p>
                            <p className="text-[13px] font-medium text-[#70797e] font-Inter leading-[20px]">
                                {schedules.length === 0
                                    ? "No schedules created"
                                    : `${schedules.length} ${schedules.length === 1 ? "schedule" : "schedules"} created`}
                            </p>
                        </div>
                        <Button
                            variant="outline"
                            onClick={handleCreateSchedule}
                            className="h-[36px] px-[24px] py-[6px] rounded-[8px] gap-[6px] w-fit shrink-0"
                        >
                            <Plus className="h-[16px] w-[16px] fill-white" />
                            <span className="text-[12px] font-semibold text-white font-Roboto">
                                Create
                            </span>
                        </Button>
                    </div>

                    {/* Schedule List Items */}
                    <div className="flex-1 overflow-y-auto p-[10px]">
                        {schedules
                            .filter((s) =>
                                s.name
                                    .toLowerCase()
                                    .includes(searchQuery.toLowerCase())
                            )
                            .map((schedule) => (
                                <div
                                    key={schedule.id}
                                    onClick={() => handleSelectSchedule(schedule)}
                                    className={`p-[12px] rounded-[8px] cursor-pointer mb-[8px] transition-colors border ${selectedSchedule?.id === schedule.id
                                        ? "bg-[#f0f9fb] border-[#0e92ae]"
                                        : "hover:bg-[#f7f8f8] border-transparent"
                                        }`}
                                >
                                    <div className="flex items-center justify-between pb-[6px] border-b border-[#e5eaee]">
                                        <div className="flex items-center min-w-0">
                                            <div className="w-[8px] h-[8px] rounded-full bg-[#10b981] shrink-0 mr-[10px]" />
                                            <div className="min-w-0">
                                                <p className="text-[14px] font-medium text-[#06121b] font-Inter leading-[20px] truncate">
                                                    {schedule.name}
                                                </p>
                                                <p className="text-[12px] font-normal text-[#858c92] font-Inter leading-[16px] truncate mt-[2px]">
                                                    {schedule.description || "Everyday lighting schedule"}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-[12px] ml-[8px]">
                                            <Trash2
                                                className="h-[16px] w-[16px] text-[#ef4444] hover:text-[#dc2626] cursor-pointer transition-colors"
                                                onClick={(e) => handleDeleteSchedule(e, schedule.id)}
                                            />
                                            <SquarePen
                                                className="h-[16px] w-[16px] text-[#64748b] hover:text-[#475569] cursor-pointer transition-colors"
                                                onClick={(e) => handleEditSchedule(e, schedule)}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                    </div>
                </div>

                {/* Right - Schedule Editor */}
                <div className="flex-1 flex flex-col gap-[12px] min-h-0 overflow-y-auto">
                    {/* Top Header: Name, Description, Save */}
                    <div className="border border-[#e5eaee] rounded-t-[10px] pl-[10px] pr-[20px] py-[15px] flex items-start gap-[38px]">
                        <div className="flex-1 flex flex-col gap-[12px] min-w-0">
                            <div className={`bg-[#f7f8f8] border rounded-[4px] flex items-center p-[10px] w-full transition-colors ${isEditing || isCreating ? "border-[#e9e9e9]" : "border-transparent bg-transparent"}`}>
                                <input
                                    type="text"
                                    value={scheduleName}
                                    onChange={(e) => setScheduleName(e.target.value)}
                                    placeholder="Schedule name"
                                    disabled={!isEditing && !isCreating}
                                    className="text-[13px] font-medium text-[#52616d] font-Inter leading-[20px] border-none outline-none bg-transparent w-full placeholder:text-[#52616d] disabled:cursor-default"
                                />
                            </div>
                            <div className={`bg-[#f7f8f8] border rounded-[4px] flex items-center p-[10px] w-full transition-colors ${isEditing || isCreating ? "border-[#e9e9e9]" : "border-transparent bg-transparent"}`}>
                                <input
                                    type="text"
                                    value={scheduleDescription}
                                    onChange={(e) =>
                                        setScheduleDescription(e.target.value)
                                    }
                                    placeholder="Schedule description"
                                    disabled={!isEditing && !isCreating}
                                    className="text-[13px] font-medium text-[#52616d] font-Inter leading-[20px] border-none outline-none bg-transparent w-full placeholder:text-[#52616d] disabled:cursor-default"
                                />
                            </div>
                        </div>
                        {(isEditing || isCreating) && (
                            <Button
                                onClick={handleSaveSchedule}
                                disabled={saving}
                                className="bg-[#0e92ae] hover:bg-[#0c7a93] h-[36px] px-[24px] py-[6px] rounded-[8px] gap-[6px] w-fit shrink-0 disabled:opacity-60"
                            >
                                <Save className="h-[20px] w-[20px] text-white" />
                                <span className="text-[12px] font-semibold text-white font-Roboto">
                                    {saving ? "Saving…" : "Save"}
                                </span>
                            </Button>
                        )}
                    </div>

                    {/* Tabs: Schedule Setup / Linked Transformers */}
                    <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "setup" | "nodes")} className="w-full">
                        <TabsList className="bg-transparent h-auto p-0 flex items-start gap-[8px] justify-start rounded-none border-b-0">
                            <TabsTrigger
                                value="setup"
                                className="flex items-center justify-center px-[10px] py-[15px] rounded-t-[12px] transition-colors bg-transparent data-[state=active]:bg-[#f8feff] data-[state=active]:border-l data-[state=active]:border-r data-[state=active]:border-t data-[state=active]:border-[#e5eaee] rounded-none shadow-none"
                            >
                                <span className="text-[14px] font-semibold text-[#0e92ae] font-Inter leading-[20px] whitespace-nowrap">
                                    Schedule Setup
                                </span>
                            </TabsTrigger>
                            <TabsTrigger
                                value="nodes"
                                className="flex items-center justify-center px-[10px] py-[15px] rounded-t-[12px] transition-colors bg-transparent data-[state=active]:bg-[#f8feff] data-[state=active]:border-l data-[state=active]:border-r data-[state=active]:border-t data-[state=active]:border-[#e5eaee] rounded-none shadow-none"
                            >
                                <span className="text-[14px] font-semibold text-[#0e92ae] font-Inter leading-[20px] whitespace-nowrap">
                                    Linked Transformers
                                </span>
                            </TabsTrigger>
                        </TabsList>

                        <div className="border border-[#e5eaee] overflow-hidden">
                            <TabsContent value="setup" className="m-0">
                                <ScheduleSetup
                                    condition={condition}
                                    isEditing={isEditing}
                                    isCreating={isCreating}
                                    isAddingCondition={isAddingCondition}
                                    setIsAddingCondition={setIsAddingCondition}
                                    handleAddCondition={handleAddCondition}
                                    handleFormAdd={handleFormAdd}
                                    handleDeleteCondition={handleDeleteCondition}
                                />
                            </TabsContent>
                            <TabsContent value="nodes" className="m-0">
                                <LinkedNodes
                                    isEditing={isEditing}
                                    isCreating={isCreating}
                                    nodeIds={selectedNodeIds}
                                    onNodeIdsChange={setSelectedNodeIds}
                                />
                            </TabsContent>
                        </div>
                    </Tabs>
                </div>
            </div>
        </div>
    );
}
