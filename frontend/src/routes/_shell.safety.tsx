import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Baby, HeartPulse, ShieldCheck } from "lucide-react";
import { Notice } from "@/components/fitness/Notice";
import { PageHeader } from "@/components/layout/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { safetyQuery } from "@/lib/api/queries";
import type { SafetyTopic } from "@/lib/api/types";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_shell/safety")({
  head: () =>
    pageHead(
      "Pregnancy and safety information",
      "General guidance on exercising during pregnancy, warning signs to stop, and safety basics for everyone.",
    ),
  component: SafetyPage,
});

const ICONS: Record<SafetyTopic["kind"], typeof Baby> = {
  pregnancy: Baby,
  warning: HeartPulse,
  general: ShieldCheck,
};

function SafetyPage() {
  const safety = useQuery(safetyQuery);

  return (
    <>
      <PageHeader
        title="Pregnancy and safety information"
        description="General guidance to help you exercise safely. It does not replace advice from your own doctor or midwife."
      />

      <Notice tone="warning" title="This is not medical advice" className="mb-6">
        Every pregnancy and every body is different. Always follow the advice of your own
        healthcare team, and call your local emergency number in an emergency.
      </Notice>

      {safety.isError ? (
        <Notice tone="warning" title="The safety information could not be loaded">
          Please try again in a moment.
        </Notice>
      ) : !safety.data ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {safety.data.map((topic) => {
            const Icon = ICONS[topic.kind];
            const warning = topic.kind === "warning";
            return (
              <section
                key={topic.id}
                aria-labelledby={`${topic.id}-title`}
                className={cn(
                  "rounded-2xl border bg-card p-5 shadow-card md:p-6",
                  warning && "border-warning/40 bg-warning/10",
                )}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-xl",
                      warning ? "bg-warning/20 text-warning" : "bg-accent text-primary",
                    )}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h2 id={`${topic.id}-title`} className="min-w-0 pt-1 text-lg font-semibold">
                    {topic.title}
                  </h2>
                </div>
                <p className="mt-3 text-sm text-muted-foreground">{topic.intro}</p>
                <ul
                  className={cn(
                    "mt-4 list-disc space-y-2 pl-5 text-sm text-foreground/90",
                    warning ? "marker:text-warning" : "marker:text-primary",
                  )}
                >
                  {topic.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
