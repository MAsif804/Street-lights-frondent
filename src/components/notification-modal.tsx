import { AlertTriangle, X } from "lucide-react";
import { useEffect, useRef } from "react";

interface Notification {
  id: string;
  title: string;
  description: string;
  timestamp: string;
}

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications?: Notification[];
}

const mockNotifications: Notification[] = [
  {
    id: "1",
    title: "Schedule Sync Issue",
    description: "5 lights in Red Zone are not following the evening dimming schedule.",
    timestamp: "Today, 6:30 PM"
  },
  {
    id: "2",
    title: "Multiple Light Failures",
    description: "4 consecutive lights in Blue Area are non-responsive.",
    timestamp: "Today, 6:30 PM"
  },
  {
    id: "3",
    title: "Schedule Sync Issue",
    description: "5 lights in Red Zone are not following the evening dimming schedule.",
    timestamp: "Today, 6:30 PM"
  },
  {
    id: "4",
    title: "Multiple Light Failures",
    description: "4 consecutive lights (SL-0234 to SL-0237) in Blue Area are non-responsive.",
    timestamp: "Today, 6:30 PM"
  }
];

export default function NotificationModal({ isOpen, onClose, notifications = mockNotifications }: NotificationModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="absolute right-[60px] top-[60px] z-50" ref={modalRef}>
      <div className="bg-white rounded-[12px] shadow-[0px_2px_20px_0px_rgba(0,0,0,0.25)] w-[415px] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-[22px] py-[20px] border-b border-[#E3E3E3]">
          <span className="font-Inter font-medium text-[14px] text-black">Notifications</span>
          <button className="font-Inter font-normal text-[14px] text-[#157FD4]">
            Clear all
          </button>
        </div>

        {/* Notification Items */}
        <div className="flex flex-col">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className="flex flex-col gap-[4px] px-[22px] py-[14px] border-b border-[#E3E3E3] "
            >
              <div className="flex items-center justify-between">
                <div className="flex gap-[5px] items-center">
                  <AlertTriangle className="size-[18px] text-[#FF6B6B]" />
                  <span className="font-Inter font-medium text-[14px] text-black">
                    {notification.title}
                  </span>
                </div>
                <button className="shrink-0">
                  <X className="size-[24px] text-[#6E777E]" />
                </button>
              </div>
              <div className="flex items-end justify-between">
                <p className="font-Inter font-normal text-[12px] text-[#6E777E] w-[260px]">
                  {notification.description}
                </p>
                <span className="font-Inter text-end font-normal text-[12px] text-[#6E777E] w-[93px]">
                  {notification.timestamp}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-center px-[22px] py-[14px]">
          <button className="border border-[#E3E3E3] rounded-[4px] px-[40px] py-[8px]">
            <span className="font-Inter font-normal text-[14px] text-[#6E777E]">Show all</span>
          </button>
        </div>
      </div>
    </div>
  );
}
