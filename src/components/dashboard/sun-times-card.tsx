import { Sun, Moon } from "lucide-react";

export default function SunTimesCard() {
    const now = new Date();
    const timeString = now.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
    });
    const dateString = now.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });

    return (
        <div className="bg-[#FFF9F1] flex flex-col gap-[7px] items-center justify-center px-[20px] py-[15px] rounded-[20px] w-full">
            <div className="flex flex-col gap-[12px] items-start w-full">
                <p className="font-Inter font-medium text-[#595959] text-[14px]">
                    Today's Sun Times
                </p>
                <div className="flex items-center justify-between w-full">
                    <div className="flex gap-[9px] items-center">
                        <Sun className="size-[20px] text-[#E08301]" />
                        <p className="font-Inter font-normal text-[12px] text-black whitespace-nowrap">
                            06:24
                        </p>
                    </div>
                    <div className="flex gap-[15px] items-center">
                        <Moon className="size-[20px] text-[#6B7280]" />
                        <p className="font-Inter font-normal text-[12px] text-black whitespace-nowrap">
                            19:36
                        </p>
                    </div>
                </div>
            </div>
            <div className="flex items-center justify-between w-full">
                <p className="font-Inter font-medium text-[#70797E] text-[12px]">
                    {timeString}
                </p>
                <p className="font-Inter font-medium text-[#70797E] text-[12px]">
                    {dateString}
                </p>
            </div>
        </div>
    );
}
