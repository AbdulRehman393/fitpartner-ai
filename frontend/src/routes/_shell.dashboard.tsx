import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Beef, Droplets, Flame, Gauge, Scale, Target } from "lucide-react";
import { MetricCard } from "@/components/fitness/MetricCard";
import { Notice } from "@/components/fitness/Notice";
import { ProgressChart } from "@/components/fitness/ProgressChart";
import { ResultCard } from "@/components/fitness/ResultCard";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppState } from "@/hooks/use-app-state";
import { workoutsQuery } from "@/lib/api/queries";
import { fitnessScoreLabel, summarizeMetrics } from "@/lib/fitness";
import { EXPERIENCE_LABELS, GOAL_LABELS, formatShortDate } from "@/lib/labels";
import { pageHead } from "@/lib/seo";
import { recommendWorkout } from "@/lib/workouts";

export const Route = createFileRoute("/_shell/dashboard")({
  head: () =>
    pageHead(
      "Dashboard",
      "Your BMI, calorie and protein targets, latest fitness score, recommended workout and progress at a glance.",
    ),
  component: DashboardPage,
});

function DashboardPage() {
  const { profile, progress, testResults } = useAppState();
  const summary = summarizeMetrics(profile);
  const latestTest = testResults[testResults.length - 1];
  const workouts = useQuery(workoutsQuery);
  const plan = workouts.data ? recommendWorkout(profile, workouts.data) : undefined;

  const first = progress[0];
  const last = progress[progress.length - 1];
  const weightChange = first && last ? Math.round((last.weightKg - first.weightKg) * 10) / 10 : 0;
  const totalWorkouts = progress.reduce((sum, entry) => sum + entry.workoutsCompleted, 0);

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Everything that matters for your training today, in one place."
        actions={
          <Button asChild className="rounded-full">
            <Link to="/assessment">{profile.assessed ? "Update assessment" : "Take the assessment"}</Link>
          </Button>
        }
      />

      {!profile.assessed && (
        <Notice title="You are looking at a sample profile" className="mb-6">
          These numbers belong to an example person. Take the fitness assessment to see your own.
        </Notice>
      )}
      {profile.pregnant && (
        <Notice tone="warning" title="Pregnancy mode is on" className="mb-6">
          Calorie targets have no deficit and workouts are low impact. Please read the{" "}
          <Link to="/safety" className="font-medium text-foreground underline underline-offset-4">
            pregnancy and safety information
          </Link>{" "}
          and follow your maternity team's advice.
        </Notice>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard icon={Scale} label="BMI" value={summary.bmi} hint={summary.bmiCategory} highlight />
        <MetricCard
          icon={Target}
          label="Fitness goal"
          value={GOAL_LABELS[profile.goal]}
          hint={`${EXPERIENCE_LABELS[profile.experience]} level`}
        />
        <MetricCard
          icon={Flame}
          label="Daily calorie estimate"
          value={summary.dailyCalories.toLocaleString("en-US")}
          unit="kcal"
          hint={`Maintenance is about ${summary.maintenanceCalories.toLocaleString("en-US")} kcal`}
        />
        <MetricCard
          icon={Beef}
          label="Protein recommendation"
          value={summary.proteinGrams}
          unit="g / day"
          hint="Spread across your meals"
        />
        <MetricCard
          icon={Droplets}
          label="Water recommendation"
          value={summary.waterLitres}
          unit="L / day"
          hint="More on hot or hard training days"
        />
        <MetricCard
          icon={Gauge}
          label="Latest fitness score"
          value={latestTest ? latestTest.score : "—"}
          {...(latestTest ? { unit: "/ 100" } : {})}
          hint={
            latestTest
              ? `${fitnessScoreLabel(latestTest.score)} · tested ${formatShortDate(latestTest.date)}`
              : "Take the fitness tests to get a score"
          }
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {plan ? (
          <ResultCard
            title="Recommended workout"
            badge={`${plan.daysPerWeek} days / week`}
            description={plan.summary}
          >
            <p className="font-display text-2xl font-semibold text-foreground">{plan.name}</p>
            <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
              {plan.sessions.slice(0, 3).map((session) => (
                <li key={session.day} className="flex justify-between gap-3">
                  <span className="font-medium text-foreground">{session.day}</span>
                  <span className="truncate">{session.focus}</span>
                </li>
              ))}
            </ul>
            <Button asChild variant="secondary" className="mt-5 rounded-full">
              <Link to="/workouts">View full plan</Link>
            </Button>
          </ResultCard>
        ) : (
          <Skeleton className="h-72 rounded-2xl" />
        )}

        <div className="space-y-4">
          <ProgressChart
            title="Progress summary"
            description={
              first && last
                ? `${weightChange > 0 ? "+" : ""}${weightChange} kg since ${formatShortDate(first.date)} · ${totalWorkouts} workouts logged`
                : "Log your weight to start tracking."
            }
            seriesLabel="Weight (kg)"
            data={progress.map((entry) => ({
              label: formatShortDate(entry.date),
              value: entry.weightKg,
            }))}
          />
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/progress">Open progress tracking</Link>
          </Button>
        </div>
      </div>
    </>
  );
}
