import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { z } from "zod";
import { ExerciseCard } from "@/components/fitness/ExerciseCard";
import { Notice } from "@/components/fitness/Notice";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { exercisesQuery } from "@/lib/api/queries";
import { pageHead } from "@/lib/seo";

const searchSchema = z.object({
  q: z.string().optional(),
  group: z.string().optional(),
});

export const Route = createFileRoute("/_shell/exercises")({
  validateSearch: searchSchema,
  head: () =>
    pageHead(
      "Exercise library",
      "Step-by-step instructions for strength, core and cardio exercises, searchable by muscle group.",
    ),
  component: ExercisesPage,
});

function ExercisesPage() {
  const { q = "", group } = Route.useSearch();
  const navigate = Route.useNavigate();
  const exercises = useQuery(exercisesQuery);

  const all = exercises.data ?? [];
  const groups = Array.from(new Set(all.map((exercise) => exercise.muscleGroup))).sort();
  const term = q.trim().toLowerCase();
  const shown = all.filter(
    (exercise) =>
      (!group || exercise.muscleGroup === group) &&
      (!term ||
        exercise.name.toLowerCase().includes(term) ||
        exercise.muscleGroup.toLowerCase().includes(term) ||
        exercise.equipment.toLowerCase().includes(term)),
  );

  const setGroup = (next: string | undefined) =>
    navigate({ to: ".", search: (prev) => ({ ...prev, group: next }), replace: true });

  return (
    <>
      <PageHeader
        title="Exercise library"
        description="Clear instructions for every movement in your plan."
      />

      <div className="mb-6 space-y-4">
        <div className="max-w-md">
          <Label htmlFor="exercise-search" className="sr-only">
            Search exercises
          </Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="exercise-search"
              type="search"
              placeholder="Search by name, muscle or equipment"
              className="h-11 rounded-full bg-card pl-10 text-base"
              value={q}
              onChange={(event) =>
                navigate({
                  to: ".",
                  search: (prev) => ({ ...prev, q: event.target.value || undefined }),
                  replace: true,
                })
              }
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by muscle group">
          <Button
            size="sm"
            variant={group ? "secondary" : "default"}
            className="rounded-full"
            aria-pressed={!group}
            onClick={() => setGroup(undefined)}
          >
            All
          </Button>
          {groups.map((name) => (
            <Button
              key={name}
              size="sm"
              variant={group === name ? "default" : "secondary"}
              className="rounded-full"
              aria-pressed={group === name}
              onClick={() => setGroup(name)}
            >
              {name}
            </Button>
          ))}
        </div>
      </div>

      {exercises.isError ? (
        <Notice tone="warning" title="Exercises could not be loaded">
          Please try again in a moment.
        </Notice>
      ) : !exercises.data ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-72 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      ) : shown.length === 0 ? (
        <Notice title="No exercises match">Try a different search or choose "All".</Notice>
      ) : (
        <>
          <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">
            Showing {shown.length} of {all.length} exercises
          </p>
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {shown.map((exercise) => (
              <li key={exercise.id}>
                <ExerciseCard exercise={exercise} />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
