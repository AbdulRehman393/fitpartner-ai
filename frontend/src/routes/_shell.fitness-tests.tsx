import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Notice } from "@/components/fitness/Notice";
import { ProgressChart } from "@/components/fitness/ProgressChart";
import { ResultCard } from "@/components/fitness/ResultCard";
import { FormCard, TextField } from "@/components/forms/Field";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppState } from "@/hooks/use-app-state";
import { fitnessTestsQuery } from "@/lib/api/queries";
import { fitnessTestService } from "@/lib/api/services";
import type { FitnessTestInput } from "@/lib/api/types";
import { fitnessScoreLabel } from "@/lib/fitness";
import { formatShortDate } from "@/lib/labels";
import { pageHead } from "@/lib/seo";
import { fieldErrors, fitnessTestSchema } from "@/lib/validation";

export const Route = createFileRoute("/_shell/fitness-tests")({
  head: () =>
    pageHead(
      "Fitness tests",
      "Four simple at-home tests — push-ups, plank, squats and resting heart rate — combined into one fitness score.",
    ),
  component: FitnessTestsPage,
});

const EMPTY: Record<keyof FitnessTestInput, string> = {
  pushUps: "",
  plankSeconds: "",
  squats: "",
  restingHeartRate: "",
};

function FitnessTestsPage() {
  const { profile, testResults } = useAppState();
  const tests = useQuery(fitnessTestsQuery);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = useMutation({
    mutationFn: fitnessTestService.submitResult,
    onSuccess: () => {
      toast.success("Fitness score saved");
      setValues(EMPTY);
    },
    onError: () => toast.error("Your results could not be saved. Please try again."),
  });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = fitnessTestSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    submit.mutate(parsed.data);
  };

  const latest = testResults[testResults.length - 1];

  return (
    <>
      <PageHeader
        title="Fitness tests"
        description="Do the four tests, enter your results and get a score out of 100. Repeat every few weeks to see how you improve."
      />

      {profile.pregnant ? (
        <Notice tone="warning" title="Skip maximal tests during pregnancy" className="mb-6">
          Push-up, plank and timed squat tests ask for all-out effort. Please do not do them while
          pregnant unless your maternity team has agreed.
        </Notice>
      ) : (
        <Notice tone="warning" title="Test safely" className="mb-6">
          Warm up first and stop if you feel pain, dizziness or chest discomfort. Check with a
          doctor before testing if you have a health condition.
        </Notice>
      )}

      <section aria-labelledby="how-to-heading">
        <h2 id="how-to-heading" className="mb-4 text-lg font-semibold">
          How to do each test
        </h2>
        {tests.data ? (
          <ul className="grid gap-4 md:grid-cols-2">
            {tests.data.map((test) => (
              <li key={test.id} className="rounded-2xl border bg-card p-5 shadow-card">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">{test.measures}</p>
                <h3 className="mt-2 text-lg font-semibold">{test.name}</h3>
                <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-muted-foreground marker:text-primary">
                  {test.howTo.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </li>
            ))}
          </ul>
        ) : tests.isError ? (
          <Notice tone="warning" title="The tests could not be loaded" />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            <Skeleton className="h-48 rounded-2xl" />
            <Skeleton className="h-48 rounded-2xl" />
          </div>
        )}
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <FormCard title="Enter your results" onSubmit={onSubmit}>
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              id="test-pushups"
              label="Push-ups"
              hint="Reps without stopping"
              inputMode="numeric"
              value={values.pushUps}
              error={errors["pushUps"]}
              onChange={(event) => setValues((v) => ({ ...v, pushUps: event.target.value }))}
            />
            <TextField
              id="test-plank"
              label="Plank hold"
              hint="Seconds"
              inputMode="numeric"
              value={values.plankSeconds}
              error={errors["plankSeconds"]}
              onChange={(event) => setValues((v) => ({ ...v, plankSeconds: event.target.value }))}
            />
            <TextField
              id="test-squats"
              label="Squats in 60 seconds"
              hint="Reps"
              inputMode="numeric"
              value={values.squats}
              error={errors["squats"]}
              onChange={(event) => setValues((v) => ({ ...v, squats: event.target.value }))}
            />
            <TextField
              id="test-hr"
              label="Resting heart rate"
              hint="Beats per minute"
              inputMode="numeric"
              value={values.restingHeartRate}
              error={errors["restingHeartRate"]}
              onChange={(event) => setValues((v) => ({ ...v, restingHeartRate: event.target.value }))}
            />
          </div>
          <Button type="submit" size="lg" className="w-full rounded-full sm:w-auto" disabled={submit.isPending}>
            {submit.isPending ? "Scoring…" : "Get my fitness score"}
          </Button>
        </FormCard>

        <div className="space-y-4" aria-live="polite">
          {latest ? (
            <ResultCard
              title="Latest fitness score"
              value={latest.score}
              unit="/ 100"
              badge={fitnessScoreLabel(latest.score)}
              description={`Tested ${formatShortDate(latest.date)} · ${latest.pushUps} push-ups · ${latest.plankSeconds} s plank · ${latest.squats} squats · ${latest.restingHeartRate} bpm`}
            />
          ) : (
            <Notice title="No score yet">Enter your results to get your first score.</Notice>
          )}
          <ProgressChart
            title="Score history"
            seriesLabel="Fitness score"
            color="var(--chart-2)"
            data={testResults.map((result) => ({
              label: formatShortDate(result.date),
              value: result.score,
            }))}
          />
        </div>
      </div>
    </>
  );
}
