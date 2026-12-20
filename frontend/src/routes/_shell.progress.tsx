import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { CalendarCheck, Gauge, Scale, TrendingDown } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { MetricCard } from "@/components/fitness/MetricCard";
import { ProgressChart } from "@/components/fitness/ProgressChart";
import { FormCard, TextField } from "@/components/forms/Field";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAppState } from "@/hooks/use-app-state";
import { progressService } from "@/lib/api/services";
import { formatShortDate, todayIso } from "@/lib/labels";
import { pageHead } from "@/lib/seo";
import { fieldErrors, progressSchema } from "@/lib/validation";

export const Route = createFileRoute("/_shell/progress")({
  head: () =>
    pageHead(
      "Progress tracking",
      "Log your weight and workouts and see your weight, training and fitness score trends over time.",
    ),
  component: ProgressPage,
});

const EMPTY = { date: "", weightKg: "", workoutsCompleted: "" };

function ProgressPage() {
  const { progress, testResults } = useAppState();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const add = useMutation({
    mutationFn: progressService.addEntry,
    onSuccess: () => {
      toast.success("Progress entry added");
      setValues(EMPTY);
    },
    onError: () => toast.error("Your entry could not be saved. Please try again."),
  });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = progressSchema.safeParse({ ...values, date: values.date || todayIso() });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    add.mutate(parsed.data);
  };

  const first = progress[0];
  const last = progress[progress.length - 1];
  const change = first && last ? Math.round((last.weightKg - first.weightKg) * 10) / 10 : 0;
  const totalWorkouts = progress.reduce((sum, entry) => sum + entry.workoutsCompleted, 0);
  const latestScore = testResults[testResults.length - 1];

  return (
    <>
      <PageHeader
        title="Progress tracking"
        description="Small, regular check-ins show the trend that single days hide."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard icon={Scale} label="Current weight" value={last ? last.weightKg : "—"} unit="kg" highlight />
        <MetricCard
          icon={TrendingDown}
          label="Change"
          value={`${change > 0 ? "+" : ""}${change}`}
          unit="kg"
          hint={first ? `Since ${formatShortDate(first.date)}` : "No entries yet"}
        />
        <MetricCard icon={CalendarCheck} label="Workouts logged" value={totalWorkouts} hint={`${progress.length} check-ins`} />
        <MetricCard
          icon={Gauge}
          label="Fitness score"
          value={latestScore ? latestScore.score : "—"}
          unit="/ 100"
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <ProgressChart
          title="Weight"
          description="Kilograms at each check-in"
          seriesLabel="Weight (kg)"
          data={progress.map((entry) => ({ label: formatShortDate(entry.date), value: entry.weightKg }))}
        />
        <ProgressChart
          title="Workouts completed"
          description="Sessions since the previous check-in"
          seriesLabel="Workouts"
          kind="bar"
          color="var(--chart-3)"
          data={progress.map((entry) => ({
            label: formatShortDate(entry.date),
            value: entry.workoutsCompleted,
          }))}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <FormCard
          title="Add a check-in"
          description="Leave the date empty to use today."
          onSubmit={onSubmit}
        >
          <TextField
            id="progress-date"
            label="Date"
            type="date"
            value={values.date}
            error={errors["date"]}
            onChange={(event) => setValues((v) => ({ ...v, date: event.target.value }))}
          />
          <TextField
            id="progress-weight"
            label="Weight"
            hint="Kilograms"
            inputMode="decimal"
            value={values.weightKg}
            error={errors["weightKg"]}
            onChange={(event) => setValues((v) => ({ ...v, weightKg: event.target.value }))}
          />
          <TextField
            id="progress-workouts"
            label="Workouts completed"
            hint="Since your last check-in"
            inputMode="numeric"
            value={values.workoutsCompleted}
            error={errors["workoutsCompleted"]}
            onChange={(event) => setValues((v) => ({ ...v, workoutsCompleted: event.target.value }))}
          />
          <Button type="submit" size="lg" className="w-full rounded-full sm:w-auto" disabled={add.isPending}>
            {add.isPending ? "Saving…" : "Add check-in"}
          </Button>
        </FormCard>

        <section className="rounded-2xl border bg-card p-5 shadow-card md:p-6">
          <h2 className="text-lg font-semibold">History</h2>
          <div className="mt-4 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Weight</TableHead>
                  <TableHead className="text-right">Workouts</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[...progress].reverse().map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="font-medium">{formatShortDate(entry.date)}</TableCell>
                    <TableCell className="text-right">{entry.weightKg} kg</TableCell>
                    <TableCell className="text-right">{entry.workoutsCompleted}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>
      </div>
    </>
  );
}
