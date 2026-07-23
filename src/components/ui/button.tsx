import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva("disabled:cursor-not-allowed disabled:opacity-50", {
  variants: {
    variant: {
      default:
        "bg-[#0587A2]  w-fit h-[36px] py-[6px] pl-[16px] pr-[20px] border-[1px] border-[#0587A2] rounded-[8px] flex items-center gap-2 disabled:cursor-not-allowed disabled:opacity-50",
      destructive:
        "flex px-[24px] py-[8px] justify-center items-center gap-2 rounded-[8px] border border-[#D2DAE1] bg-[#C52E10] text-[#FFF] font-Roboto text-[14px]/[24px] font-medium not-italic disabled:cursor-not-allowed disabled:opacity-50",
      outline:
        "flex px-[24px] py-[8px] justify-center items-center gap-2 rounded-[8px] border border-[#0E92AE] bg-[#0E92AE] text-[#FFF] font-Roboto text-[14px]/[24px] font-medium not-italic disabled:cursor-not-allowed disabled:opacity-50",
      none: "flex px-[24px] py-[8px] justify-center items-center gap-2 rounded-[8px] border border-[#D2DAE1] bg-white text-[#3F4A53] font-Roboto text-[14px]/[24px] font-medium not-italic disabled:cursor-not-allowed disabled:opacity-50",
      secondary:
        "bg-secondary text-secondary-foreground hover:bg-secondary/80 disabled:cursor-not-allowed disabled:opacity-50",
      ghost: "hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-50",
      link: "text-primary underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:opacity-50",
      issue:
        "bg-[#0E92AE]  w-fit h-[36px] py-[6px] pl-[16px] pr-[20px] border-[1px] border-[#0587A2] rounded-[8px] flex items-center gap-2 disabled:cursor-not-allowed disabled:opacity-50",
      delete:"flex h-[36px] px-[14px] py-[6px] justify-center items-center gap-[6px] rounded-[8px] border border-[#D2DAE1] bg-[#FEF2F2] text-[#C52424] font-Roboto text-[12px]/[24px] font-medium not-italic disabled:cursor-not-allowed disabled:opacity-50"
    },
    size: {
      default: "h-9 px-4 py-2",
      sm: "h-8 rounded-md px-3 text-xs",
      lg: "h-10 rounded-md px-8",
      icon: "h-9 w-9"
    }
  },
  defaultVariants: {
    variant: "default",
    size: "default"
  }
});

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  }
);
Button.displayName = "Button";

// eslint-disable-next-line react-refresh/only-export-components
export { Button, buttonVariants };
