import { format as formatDate, isValid } from "date-fns";
import { useEffect, useState } from "react";
import { Button } from "./button";
import { Calendar } from "./calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";



type DateInputProps = {
    // Accept loose inputs (display strings like "—", ISO strings, or null) and
    // normalise internally, so a non-Date value never crashes `format`.
    value?: Date | string | null;
    onChange?: (date: Date | undefined) => void;
    format?: string;
    fromDate?: Date;
    toDate?: Date;
}

/** Coerce whatever the caller passes into a valid Date, or undefined. */
function toValidDate(value?: Date | string | null): Date | undefined {
    if (!value) return undefined;
    const date = value instanceof Date ? value : new Date(value);
    return isValid(date) ? date : undefined;
}

export default function DateInput({ value, onChange, format = "MM/dd/yyyy", fromDate, toDate }: DateInputProps) {
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        setSelectedDate(toValidDate(value));
    }, [value]);

    const handleSelectDate = (date: Date | undefined) => {
        setSelectedDate(date);
        setTimeout(() => onChange?.(date), 10);
        setIsOpen(false);
    }

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    className={`w-full items-center justify-between rounded-[8px] border border-[#D2DAE1] bg-white px-[16px] py-[10px] text-[13px] font-normal leading-[20px] text-[#000] `}
                >
                    <span className="text-[13px] font-normal leading-[20px] text-[#989FA4]">
                        {selectedDate && isValid(selectedDate) ? formatDate(selectedDate, format) : "DD/MM/YYYY"}
                    </span>
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
                        <path
                            d="M4.50195 18C4.08945 18 3.73633 17.8507 3.44258 17.5521C3.14883 17.2535 3.00195 16.9028 3.00195 16.5V5.5C3.00195 5.09722 3.14883 4.74653 3.44258 4.44792C3.73633 4.14931 4.08945 4 4.50195 4H6.00195V2H7.50195V4H12.502V2H14.002V4H15.502C15.9145 4 16.2676 4.14931 16.5613 4.44792C16.8551 4.74653 17.002 5.09722 17.002 5.5V16.5C17.002 16.9028 16.8551 17.2535 16.5613 17.5521C16.2676 17.8507 15.9145 18 15.502 18H4.50195ZM4.50195 16.5H15.502V9H4.50195V16.5ZM4.50195 7.5H15.502V5.5H4.50195V7.5ZM10.0063 12C9.79508 12 9.61654 11.9285 9.4707 11.7856C9.32487 11.6427 9.25195 11.4656 9.25195 11.2544C9.25195 11.0431 9.3234 10.8646 9.46631 10.7188C9.60922 10.5729 9.78631 10.5 9.99756 10.5C10.2088 10.5 10.3874 10.5715 10.5332 10.7144C10.679 10.8573 10.752 11.0344 10.752 11.2456C10.752 11.4569 10.6805 11.6354 10.5376 11.7812C10.3947 11.9271 10.2176 12 10.0063 12ZM6.75635 12C6.54508 12 6.36654 11.9285 6.2207 11.7856C6.07487 11.6427 6.00195 11.4656 6.00195 11.2544C6.00195 11.0431 6.0734 10.8646 6.21631 10.7188C6.35922 10.5729 6.53631 10.5 6.74756 10.5C6.95882 10.5 7.13737 10.5715 7.2832 10.7144C7.42904 10.8573 7.50195 11.0344 7.50195 11.2456C7.50195 11.4569 7.4305 11.6354 7.2876 11.7812C7.14468 11.9271 6.9676 12 6.75635 12ZM13.2563 12C13.0451 12 12.8665 11.9285 12.7207 11.7856C12.5749 11.6427 12.502 11.4656 12.502 11.2544C12.502 11.0431 12.5734 10.8646 12.7163 10.7188C12.8592 10.5729 13.0363 10.5 13.2476 10.5C13.4588 10.5 13.6374 10.5715 13.7832 10.7144C13.929 10.8573 14.002 11.0344 14.002 11.2456C14.002 11.4569 13.9305 11.6354 13.7876 11.7812C13.6447 11.9271 13.4676 12 13.2563 12ZM10.0063 15C9.79508 15 9.61654 14.9285 9.4707 14.7856C9.32487 14.6427 9.25195 14.4656 9.25195 14.2544C9.25195 14.0431 9.3234 13.8646 9.46631 13.7188C9.60922 13.5729 9.78631 13.5 9.99756 13.5C10.2088 13.5 10.3874 13.5715 10.5332 13.7144C10.679 13.8573 10.752 14.0344 10.752 14.2456C10.752 14.4569 10.6805 14.6354 10.5376 14.7812C10.3947 14.9271 10.2176 15 10.0063 15ZM6.75635 15C6.54508 15 6.36654 14.9285 6.2207 14.7856C6.07487 14.6427 6.00195 14.4656 6.00195 14.2544C6.00195 14.0431 6.0734 13.8646 6.21631 13.7188C6.35922 13.5729 6.53631 13.5 6.74756 13.5C6.95882 13.5 7.13737 13.5715 7.2832 13.7144C7.42904 13.8573 7.50195 14.0344 7.50195 14.2456C7.50195 14.4569 7.4305 14.6354 7.2876 14.7812C7.14468 14.9271 6.9676 15 6.75635 15ZM13.2563 15C13.0451 15 12.8665 14.9285 12.7207 14.7856C12.5749 14.6427 12.502 14.4656 12.502 14.2544C12.502 14.0431 12.5734 13.8646 12.7163 13.7188C12.8592 13.5729 13.0363 13.5 13.2476 13.5C13.4588 13.5 13.6374 13.5715 13.7832 13.7144C13.929 13.8573 14.002 14.0344 14.002 14.2456C14.002 14.4569 13.9305 14.6354 13.7876 14.7812C13.6447 14.9271 13.4676 15 13.2563 15Z"
                            fill="#52616D"
                        />
                    </svg>
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-full p-0">
                <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={handleSelectDate}
                    fromDate={fromDate}
                    toDate={toDate}
                />
            </PopoverContent>
        </Popover>
    )
}