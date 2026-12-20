import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function ResultCard({
  title,
  value,
  unit,
  badge,
  description,
  children,
  className,
}: {
  title: string;
  value?: string | number;
  unit?: string;
  badge?: string;
  description?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section
      aria-label={title}
      className={cn(
        "rounded-2xl border border-primary/25 bg-gradient-surface p-5 shadow-card md:p-6",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
        {badge && <Badge className="rounded-full">{badge}</Badge>}
      </div>
      {value !== undefined && (
        <p className="mt-3 font-display text-4xl font-semibold tracking-tight text-primary">
          {value}
          {unit && <span className="ml-2 text-lg font-medium text-muted-foreground">{unit}</span>}
        </p>
      )}
      {description && <p className="mt-2 text-sm text-muted-foreground">{description}</p>}
      {children && <div className="mt-4">{children}</div>}
    </section>
  );
}
