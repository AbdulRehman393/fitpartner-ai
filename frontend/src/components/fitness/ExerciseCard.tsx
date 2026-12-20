import { Badge } from "@/components/ui/badge";
import type { Exercise } from "@/lib/api/types";
import { EXPERIENCE_LABELS } from "@/lib/labels";

export function ExerciseCard({ exercise }: { exercise: Exercise }) {
  return (
    <article className="flex h-full flex-col rounded-2xl border bg-card p-5 shadow-card">
      <div className="flex flex-wrap items-center gap-2">
        <Badge className="rounded-full">{exercise.muscleGroup}</Badge>
        <Badge variant="secondary" className="rounded-full">
          {EXPERIENCE_LABELS[exercise.difficulty]}
        </Badge>
        {exercise.lowImpact && (
          <Badge variant="outline" className="rounded-full">
            Low impact
          </Badge>
        )}
      </div>
      <h3 className="mt-3 text-lg font-semibold text-foreground">{exercise.name}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{exercise.description}</p>
      <ol className="mt-4 list-decimal space-y-1.5 pl-5 text-sm text-foreground/90 marker:text-primary">
        {exercise.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <dl className="mt-auto grid grid-cols-2 gap-3 border-t pt-4 text-sm [&>div]:min-w-0">
        <div className="mt-4">
          <dt className="text-muted-foreground">Equipment</dt>
          <dd className="font-medium text-foreground">{exercise.equipment}</dd>
        </div>
        <div className="mt-4">
          <dt className="text-muted-foreground">Suggested</dt>
          <dd className="font-medium text-foreground">{exercise.prescription}</dd>
        </div>
      </dl>
    </article>
  );
}
