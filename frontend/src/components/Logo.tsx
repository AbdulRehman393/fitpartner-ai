import { Activity } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className, showText = true }: { className?: string; showText?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-primary text-primary-foreground shadow-glow">
        <Activity className="size-5" aria-hidden="true" strokeWidth={2.6} />
      </span>
      {showText && (
        <span className="font-display text-lg font-semibold tracking-tight text-foreground">
          FitPartner <span className="text-primary">AI</span>
        </span>
      )}
    </span>
  );
}
