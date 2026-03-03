import { Crown } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  message?: string;
  className?: string;
}

export function LoadingSpinner({ message = "Loading the kingdom...", className }: LoadingSpinnerProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-4", className)}>
      <div className="relative">
        <Crown className="w-16 h-16 text-primary animate-pulse" />
        <div className="absolute inset-0 animate-spin">
          <div className="h-full w-full border-4 border-primary/30 border-t-primary rounded-full" />
        </div>
      </div>
      <p className="text-primary text-xl font-display animate-pulse">{message}</p>
    </div>
  );
}
