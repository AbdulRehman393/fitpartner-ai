import { Info, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Inline note. "demo" marks parts that are not connected yet; "warning" is for safety advice. */
export function Notice({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: "info" | "demo" | "warning";
  title: string;
  children?: ReactNode;
  className?: string;
}) {
  const warn = tone !== "info";
  const Icon = warn ? TriangleAlert : Info;
  return (
    <div
      role="note"
      className={cn(
        "flex gap-3 rounded-2xl border p-4 text-sm",
        warn ? "border-warning/40 bg-warning/10" : "border-primary/30 bg-accent/40",
        className,
      )}
    >
      <Icon
        className={cn("mt-0.5 size-5 shrink-0", warn ? "text-warning" : "text-primary")}
        aria-hidden="true"
      />
      <div className="min-w-0">
        <p className="font-semibold text-foreground">{title}</p>
        {children && <div className="mt-1 text-muted-foreground">{children}</div>}
      </div>
    </div>
  );
}
