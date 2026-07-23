import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { InfoIcon } from "lucide-react";
import { useParams } from "react-router-dom";
import { inventoryData } from "@/data/inventory-data";




interface DeleteDeviceProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}


const DeleteDevice = ({
    open,
    onOpenChange
}: DeleteDeviceProps) => {

     const { id } = useParams<{ id: string }>();
        const item = inventoryData.find((d) => String(d.id) === id || d.name === id);
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="flex h-[fit-content] w-full max-w-[424px] flex-col items-start justify-between p-[24px]">
                <div className="items-start flex w-full flex-col gap-[32px]">
                    <DialogHeader className="">
                        <DialogTitle className="font-Inter text-[20px]/[20px] font-medium not-italic text-[#06121B]">
                            Delete Device
                        </DialogTitle>
                    </DialogHeader>
                    <div className="flex items-start gap-2">
                        <InfoIcon className="size-6 text-[#1C1B1F]" />
                        <p className="font-Roboto text-[12px]/[16px] font-normal not-italic text-[#546571]">
                           You're about to permanently delete <span className="font-bold">{item?.name}</span>. This will remove all associated data and installed units. This action cannot be undone.
                        </p>
                    </div>
                    <DialogFooter className="ml-auto flex items-center justify-center">
                        <div className="flex items-center gap-2">
                            <Button onClick={() => onOpenChange(false)} variant="none" >
                                Cancel
                            </Button>
                            <Button
                                variant="none"
                                className="flex items-center justify-center rounded-[8px] bg-[#EB4949] px-[24px] py-[8px] font-Roboto text-[14px]/[24px] font-medium not-italic text-[#FFF]"
                                onClick={() => onOpenChange(false)}
                            >
                                Delete
                            </Button>
                        </div>
                    </DialogFooter>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default DeleteDevice;
