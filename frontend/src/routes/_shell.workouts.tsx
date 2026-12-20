import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Notice } from "@/components/fitness/Notice";
import { ResultCard } from "@/components/fitness/ResultCard";
import { PageHeader } from "@/components/layout/PageHeader";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppState } from "@/hooks/use-app-state";
import { workoutsQuery } from "@/lib/api/queries";
import type { WorkoutPlan } from "@/lib/api/types";
import { EXPERIENCE_LABELS, GOAL_LABELS } from "@/lib/labels";
import { pageHead } from "@/lib/seo";
import { recommendWorkout } from "@/lib/workouts";

export const Route = createFileRoute("/_shell/workouts")({
  head: () =>
    pageHead(
      "Workout recommendations",
      "A weekly workout plan matched to your goal and experience, with every session laid out.",
    ),
  component: WorkoutsPage,
});

function Sessions({ plan }: { plan: WorkoutPlan }) {
  return (
    <Accordion type="single" collapsible className="w-full">
      {plan.sessions.map((session) => (
        <AccordionItem key={session.day} value={session.day}>
          <AccordionTrigger className="text-left">
            <span>
              <span className="text-primary">{session.day}</span> · {session.focus}
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <ul className="space-y-2 text-sm">
              {session.exercises.map((exercise) => (
                <li key={exercise.name + exercise.sets} className="flex justify-between gap-4">
                  <span className="min-w-0 text-foreground">{exercise.name}</span>
                  <span className="shrink-0 text-muted-foreground">{exercise.sets}</span>
                </li>
              ))}
            </ul>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

function PlanMeta({ plan }: { plan: WorkoutPlan }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Badge variant="secondary" className="rounded-full">{GOAL_LABELS[plan.goal]}</Badge>
      <Badge variant="secondary" className="rounded-full">{EXPERIENCE_LABELS[plan.level]}</Badge>
      <Badge variant="outline" className="rounded-full">{plan.daysPerWeek} days / week</Badge>
      <Badge variant="outline" className="rounded-full">{plan.minutesPerSession} min</Badge>
      {plan.lowImpact && <Badge variant="outline" className="rounded-full">Low impact</Badge>}
    </div>
  );
}

function WorkoutsPage() {
  const { profile } = useAppState();
  const workouts = useQuery(workoutsQuery);
  const recommended = workouts.data ? recommendWorkout(profile, workouts.data) : undefined;
  const others = (workouts.data ?? []).filter(
    (plan) => plan.id !== recommended?.id && (!profile.pregnant || plan.lowImpact),
  );

  return (
    <>
      <PageHeader
        title="Workout recommendations"
        description={`Chosen for your goal (${GOAL_LABELS[profile.goal].toLowerCase()}) and ${EXPERIENCE_LABELS[profile.experience].toLowerCase()} level.`}
        actions={
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/exercises">Exercise library</Link>
          </Button>
        }
      />

      {profile.pregnant && (
        <Notice tone="warning" title="Only low-impact plans are shown" className="mb-6">
          Get your midwife's or doctor's agreement before starting, and read the{" "}
          <Link to="/safety" className="font-medium text-foreground underline underline-offset-4">
            pregnancy and safety information
          </Link>
          .
        </Notice>
      )}

      {workouts.isError ? (
        <Notice tone="warning" title="Workouts could not be loaded">
          Please try again in a moment.
        </Notice>
      ) : !workouts.data ? (
        <Skeleton className="h-80 rounded-2xl" />
      ) : (
        <>
          {recommended && (
            <ResultCard title="Recommended for you" badge="Best match" description={recommended.summary}>
              <p className="font-display text-2xl font-semibold text-foreground">{recommended.name}</p>
              <div className="mt-3">
                <PlanMeta plan={recommended} />
              </div>
              <div className="mt-4">
                <Sessions plan={recommended} />
              </div>
            </ResultCard>
          )}

          <h2 className="mb-4 mt-8 text-lg font-semibold">Other plans</h2>
          <ul className="grid gap-4 lg:grid-cols-2">
            {others.map((plan) => (
              <li key={plan.id} className="rounded-2xl border bg-card p-5 shadow-card md:p-6">
                <h3 className="text-lg font-semibold">{plan.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{plan.summary}</p>
                <div className="mt-3">
                  <PlanMeta plan={plan} />
                </div>
                <div className="mt-3">
                  <Sessions plan={plan} />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
