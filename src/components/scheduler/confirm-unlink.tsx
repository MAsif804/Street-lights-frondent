import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";




interface DeleteDeviceProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => void;
}


const ConfirmUnlink = ({
    open,
    onOpenChange,
    onConfirm
}: DeleteDeviceProps) => {

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="flex h-[fit-content] w-full max-w-[424px] flex-col items-start justify-between p-[24px]">
                <div className="items-start flex w-full flex-col gap-[32px]">
                    <DialogHeader className="">
                        <DialogTitle className="font-Inter text-[20px]/[20px] font-medium not-italic text-[#70797E]">
                            Confirm Unlink
                        </DialogTitle>
                    </DialogHeader>
                    <div className="flex items-start gap-2">
                        
                        <p className="font-Roboto text-[12px]/[16px] font-normal not-italic text-[#1C1C1C80]">
                           Are you sure you want to unlink the selected Nodes from this schedule? This action cannot be undone
                        </p>
                    </div>
                    <DialogFooter className="ml-auto flex items-center justify-center">
                        <div className="flex items-center gap-2">
                            <Button onClick={() => onOpenChange(false)} variant="none" >
                                Cancel
                            </Button>
                            <Button
                                variant="outline"
                                className="flex items-center justify-center rounded-[8px] px-[24px] py-[8px] font-Roboto text-[14px]/[24px] font-medium not-italic text-white"
                                onClick={() => onConfirm()}
                            >
                                Confirm
                            </Button>
                        </div>
                    </DialogFooter>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default ConfirmUnlink;
