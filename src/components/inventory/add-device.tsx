import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { cn } from "@/lib/utils";

type DeviceType = "Light" | "Node" | "Gateway" | "";

interface AddDeviceProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

// Per device type, which fields are disabled:
// Light     → Load Capacity disabled
// Transformer → Power Rating, Required Current, Required Current Variation disabled
// Gateway   → Load Capacity, Required Current, Required Current Variation disabled
const isDisabled = (type: DeviceType, field: string): boolean => {
    if (!type) return false;
    const rules: Record<DeviceType, string[]> = {
        "": [],
        Light: ["loadCapacity"],
        Node: ["powerRating", "requiredCurrent", "requiredCurrentVariation"],
        Gateway: ["loadCapacity", "requiredCurrent", "requiredCurrentVariation"],
    };
    return rules[type]?.includes(field) ?? false;
};

interface FieldWrapperProps {
    label: string;
    disabled?: boolean;
    suffix?: string;
    children: React.ReactNode;
}

function FieldWrapper({ label, disabled, suffix, children }: FieldWrapperProps) {
    return (
        <div className="flex flex-col gap-[6px]">
            <label className={cn(
                "text-[14px] font-normal leading-[20px]",
                disabled ? "text-[#A0ADB5]" : "text-[#52616D]"
            )}>
                {label}
            </label>
            <div className="relative flex items-center">
                {children}
                {suffix && (
                    <span className={cn(
                        "absolute right-3 text-[14px] pointer-events-none",
                        disabled ? "text-[#C8D4DC]" : "text-[#A0ADB5]"
                    )}>
                        {suffix}
                    </span>
                )}
            </div>
        </div>
    );
}

const AddDevice = ({ open, onOpenChange }: AddDeviceProps) => {
    const [deviceType, setDeviceType] = useState<DeviceType>("");
    const [deviceName, setDeviceName] = useState("");
    const [powerRating, setPowerRating] = useState("");
    const [ipRating, setIpRating] = useState("");
    const [voltage, setVoltage] = useState("");
    const [loadCapacity, setLoadCapacity] = useState("");
    const [requiredCurrent, setRequiredCurrent] = useState("");
    const [requiredCurrentVariation, setRequiredCurrentVariation] = useState("");

    const handleClose = () => {
        setDeviceType("");
        setDeviceName("");
        setPowerRating("");
        setIpRating("");
        setVoltage("");
        setLoadCapacity("");
        setRequiredCurrent("");
        setRequiredCurrentVariation("");
        onOpenChange(false);
    };

    const inputClass = (disabled?: boolean, hasSuffix?: boolean) =>
        cn(
            "h-[36px] px-4 py-2.5 rounded-[8px] border bg-white text-[14px] placeholder:text-[#B8C6CF] focus-visible:ring-1 focus-visible:ring-[#0E92AE] focus-visible:border-[#0E92AE]",
            hasSuffix ? "pr-8" : "",
            disabled
                ? "border-[#E8EDF1] bg-[#F8FAFB] text-[#C8D4DC] placeholder:text-[#C8D4DC] cursor-not-allowed focus-visible:ring-0 focus-visible:border-[#E8EDF1]"
                : "border-[#D2DAE1] text-[#1A2B38]"
        );

    const isValid = !!deviceType && !!deviceName;

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="flex w-full max-w-[560px] flex-col  overflow-y-auto gap-6 rounded-[20px] bg-white p-6 shadow-xl border-0">
                <DialogHeader>
                    <DialogTitle className="text-[22px] font-semibold text-[#06121B] leading-tight">
                        Create Device
                    </DialogTitle>
                </DialogHeader>

                {/* Type selector */}
                <div className="flex flex-col gap-[6px]">
                    <label className="text-[14px] font-normal text-[#52616D] leading-[20px]">Type</label>
                    <Select value={deviceType} onValueChange={(v) => setDeviceType(v as DeviceType)}>
                        <SelectTrigger className="h-[36px] px-4 py-2.5 w-full rounded-[8px] border border-[#D2DAE1] bg-white text-[14px] text-[#1A2B38] focus:ring-1 focus:ring-[#0E92AE] focus:border-[#0E92AE] data-[state=open]:border-[#0E92AE]">
                            <SelectValue placeholder="Select a type.." />
                        </SelectTrigger>
                        <SelectContent className="bg-white rounded-[12px] shadow-lg">
                            <SelectItem value="Light">Light</SelectItem>
                            <SelectItem value="Node">Transformer</SelectItem>
                            <SelectItem value="Gateway">Gateway</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Dashed divider */}
                <div className="border-t border-dashed border-[#D2DAE1]" />

                {/* Device Name */}
                <FieldWrapper label="Device Name">
                    <Input
                        placeholder="Enter Device Name"
                        value={deviceName}
                        onChange={(e) => setDeviceName(e.target.value)}
                        className={inputClass(false)}
                    />
                </FieldWrapper>



                {/* 2-column grid */}
                <div className="grid grid-cols-2 gap-x-4 gap-y-5">
                    <FieldWrapper label="IP Rating">
                        <Input
                            placeholder="e.g. IP65"
                            value={ipRating}
                            onChange={(e) => setIpRating(e.target.value)}
                            className={inputClass(false)}
                        />
                    </FieldWrapper>

                    <FieldWrapper
                        label="Power Rating"
                        disabled={isDisabled(deviceType, "powerRating")}
                        suffix="W"
                    >
                        <Input
                            placeholder="e.g. 60"
                            disabled={isDisabled(deviceType, "powerRating")}
                            value={powerRating}
                            onChange={(e) => setPowerRating(e.target.value)}
                            className={inputClass(isDisabled(deviceType, "powerRating"), true)}
                        />
                    </FieldWrapper>
                            <FieldWrapper label="Voltage" suffix="V">
                                <Input
                                    placeholder="e.g. 220"
                                    value={voltage}
                                    onChange={(e) => setVoltage(e.target.value)}
                                    className={inputClass(false, true)}
                                />
                            </FieldWrapper>

                            <FieldWrapper
                                label="Load Capacity"
                                disabled={isDisabled(deviceType, "loadCapacity")}
                                suffix="W"
                            >
                                <Input
                                    placeholder="e.g. 100"
                                    disabled={isDisabled(deviceType, "loadCapacity")}
                                    value={loadCapacity}
                                    onChange={(e) => setLoadCapacity(e.target.value)}
                                    className={inputClass(isDisabled(deviceType, "loadCapacity"), true)}
                                />
                            </FieldWrapper>

                            <FieldWrapper
                                label="Required Current"
                                disabled={isDisabled(deviceType, "requiredCurrent")}
                                suffix="A"
                            >
                                <Input
                                    placeholder="e.g. 0.25"
                                    disabled={isDisabled(deviceType, "requiredCurrent")}
                                    value={requiredCurrent}
                                    onChange={(e) => setRequiredCurrent(e.target.value)}
                                    className={inputClass(isDisabled(deviceType, "requiredCurrent"), true)}
                                />
                            </FieldWrapper>

                            <FieldWrapper
                                label="Required Current Variation"
                                disabled={isDisabled(deviceType, "requiredCurrentVariation")}
                                suffix="%"
                            >
                                <Input
                                    placeholder="e.g. 0.05"
                                    disabled={isDisabled(deviceType, "requiredCurrentVariation")}
                                    value={requiredCurrentVariation}
                                    onChange={(e) => setRequiredCurrentVariation(e.target.value)}
                                    className={inputClass(isDisabled(deviceType, "requiredCurrentVariation"), true)}
                                />
                            </FieldWrapper>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end gap-3 pt-1">
                    <Button
                        variant="outline"
                        onClick={handleClose}
                        className="px-6 py-2rounded-[8px] border border-[#D2DAE1] bg-white  text-[14px] font-medium text-[#3F4A53] font-Roboto hover:bg-[#F4F6F8]"
                    >
                        Cancel
                    </Button>
                    <Button
                        disabled={!isValid}
                        onClick={handleClose}
                        className="px-6 py-2 rounded-[8px] bg-[#0E92AE]  text-[14px] font-medium text-white hover:bg-[#0B7A91] font-Roboto disabled:opacity-50"
                    >
                        Create
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default AddDevice;
