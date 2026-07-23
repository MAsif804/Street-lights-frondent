import React, { useMemo } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SchedulerGraph } from "./scheduler-graph";
import { ConditionForm } from "./condition-form";
import type { Condition } from "./contect";


interface ScheduleSetupProps {
    condition: Condition | null;
    isEditing: boolean;
    isCreating: boolean;
    isAddingCondition: boolean;
    setIsAddingCondition: (val: boolean) => void;
    handleAddCondition: () => void;
    handleFormAdd: (formData: Omit<Condition, "id">) => void;
    handleDeleteCondition: () => void;
}

export const ScheduleSetup: React.FC<ScheduleSetupProps> = ({
    condition,
    isEditing,
    isCreating,
    isAddingCondition,
    setIsAddingCondition,
    handleAddCondition,
    handleFormAdd,
    handleDeleteCondition,
}) => {
    // Transform single condition to array for the graph
    const graphConditions = useMemo(() => {
        if (!condition) return [];
        const events: any[] = [];
        condition.timePairs.forEach(pair => {
            events.push({
                id: `${condition.id}-${pair.id}-on`,
                time: `${pair.on.time} ${pair.on.period}`,
                type: "on",
                brightness: 100
            });
            events.push({
                id: `${condition.id}-${pair.id}-off`,
                time: `${pair.off.time} ${pair.off.period}`,
                type: "off",
                brightness: 0
            });
        });
        return events;
    }, [condition]);

    return (
        <div className="flex flex-col">
            {/* Timeline Graph using ECharts Component */}
            <div className="px-[20px] pt-[13px]">
                <div className="bg-[#fcfcfc] rounded-[10px] border border-[#f0f0f0] overflow-hidden">
                    <SchedulerGraph conditions={graphConditions} />
                </div>
            </div>

            {/* Conditions Section Header */}
            <div className="px-[20px] pt-[24px]">
                <div className="flex flex-col gap-[5px]">
                    <p className="text-[14px] font-semibold text-[#52616d] font-Inter leading-[20px]">
                        Conditions
                    </p>
                    <p className="text-[13px] font-medium text-[#52616d] font-Inter leading-[20px]">
                        Configure schedules for different scenarios.
                    </p>
                </div>
            </div>

            {/* The current gateway firmware can only hold ONE on/off window per
                transformer, so extra windows are saved but stay inactive until
                the firmware patch is flashed. Be honest about that up front. */}
            {condition && condition.timePairs.length > 1 && (
                <div className="mx-[20px] mt-[12px] rounded-[6px] border border-[#F5C36B] bg-[#FFF8E9] px-[12px] py-[8px]">
                    <p className="text-[12px] font-Inter text-[#8A6100] leading-[18px]">
                        Only the <span className="font-semibold">first window</span> ({condition.timePairs[0].on.time} {condition.timePairs[0].on.period}
                        {" → "}{condition.timePairs[0].off.time} {condition.timePairs[0].off.period}) is sent to the hardware.
                        The current gateway firmware holds one on/off window per transformer — the
                        remaining {condition.timePairs.length - 1} {condition.timePairs.length - 1 === 1 ? "window is" : "windows are"} saved
                        but inactive until the scheduler firmware update is flashed.
                    </p>
                </div>
            )}

            {/* Conditions Content */}
            <div className="py-[20px]">
                {condition || isAddingCondition ? (
                    <ConditionForm 
                        initialData={condition || undefined}
                        onClose={() => {
                            setIsAddingCondition(false);
                            if (!condition) setIsAddingCondition(false);
                        }}
                        onAdd={handleFormAdd}
                        onDelete={handleDeleteCondition}
                        isReadOnly={!isEditing && !isCreating}
                    />
                ) : (
                    // No Condition Empty State
                    <div className="flex items-center justify-center py-[120px]">
                        <div className="flex flex-col items-center gap-[12px] text-center">
                            <p className="text-[22px] font-medium text-[#52616d] font-Inter leading-[24px]">
                                No Conditions Set
                            </p>
                            <p className="text-[16px] font-normal text-[#858c92] font-Inter leading-[22px] w-[453px]">
                                Create your first lighting condition to start scheduling your smart lights based on time.
                            </p>
                            {(isEditing || isCreating) && (
                                <Button
                                    variant="outline"
                                    onClick={handleAddCondition}
                                    className="bg-[#0e92ae] hover:bg-[#0c7a93] h-[36px] px-[24px] py-[6px] rounded-[8px] gap-[6px]"
                                >
                                    <Plus className="h-[16px] w-[16px]" />
                                    <span className="text-[12px] font-semibold text-white font-Roboto">
                                        Add Your First Condition
                                    </span>
                                </Button>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
