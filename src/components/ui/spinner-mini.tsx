import { cn } from "@/lib/utils";

interface SpinnerMiniProps {
  className?: string;
}

const SpinnerMini = ({ className }: SpinnerMiniProps) => {
  return (
    <div
      className={cn(
        "size-5 animate-spin rounded-full border-2 border-current border-t-transparent text-white",
        className
      )}
    />
  );
};

export default SpinnerMini;
