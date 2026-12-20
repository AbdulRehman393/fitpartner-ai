import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Beef, Droplets, Flame, Wheat } from "lucide-react";
import { MetricCard } from "@/components/fitness/MetricCard";
import { Notice } from "@/components/fitness/Notice";
import { PageHeader } from "@/components/layout/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppState } from "@/hooks/use-app-state";
import { nutritionQuery } from "@/lib/api/queries";
import { summarizeMetrics } from "@/lib/fitness";
import { GOAL_LABELS } from "@/lib/labels";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_shell/nutrition")({
  head: () =>
    pageHead(
      "Nutrition recommendations",
      "Daily calorie, protein, carbohydrate, fat and water targets with meal ideas matched to your goal.",
    ),
  component: NutritionPage,
});

function NutritionPage() {
  const { profile } = useAppState();
  const summary = summarizeMetrics(profile);
  const nutrition = useQuery(nutritionQuery(profile.goal));

  const proteinKcal = summary.proteinGrams * 4;
  const carbsKcal = summary.carbsGrams * 4;
  const fatKcal = summary.fatGrams * 9;
  const total = Math.max(1, proteinKcal + carbsKcal + fatKcal);
  const split = [
    { name: "Protein", grams: summary.proteinGrams, share: (proteinKcal / total) * 100, color: "bg-chart-1" },
    { name: "Carbs", grams: summary.carbsGrams, share: (carbsKcal / total) * 100, color: "bg-chart-3" },
    { name: "Fat", grams: summary.fatGrams, share: (fatKcal / total) * 100, color: "bg-chart-4" },
  ];

  return (
    <>
      <PageHeader
        title="Nutrition recommendations"
        description={`Daily targets for your goal: ${GOAL_LABELS[profile.goal].toLowerCase()}.`}
      />

      {profile.pregnant && (
        <Notice tone="warning" title="Nutrition needs are different in pregnancy" className="mb-6">
          These targets carry no calorie deficit, but they are not a pregnancy plan. Follow your
          maternity team's advice and see the{" "}
          <Link to="/safety" className="font-medium text-foreground underline underline-offset-4">
            pregnancy and safety information
          </Link>
          .
        </Notice>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard icon={Flame} label="Calories" value={summary.dailyCalories.toLocaleString("en-US")} unit="kcal" highlight />
        <MetricCard icon={Beef} label="Protein" value={summary.proteinGrams} unit="g" />
        <MetricCard icon={Wheat} label="Carbohydrate" value={summary.carbsGrams} unit="g" />
        <MetricCard icon={Droplets} label="Water" value={summary.waterLitres} unit="L" />
      </div>

      <section className="mt-6 rounded-2xl border bg-card p-5 shadow-card md:p-6">
        <h2 className="text-lg font-semibold">Where your calories come from</h2>
        <div className="mt-4 flex h-4 overflow-hidden rounded-full bg-secondary" aria-hidden="true">
          {split.map((part) => (
            <div key={part.name} className={part.color} style={{ width: `${part.share}%` }} />
          ))}
        </div>
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {split.map((part) => (
            <li key={part.name} className="flex items-center gap-3 text-sm">
              <span className={`size-3 shrink-0 rounded-full ${part.color}`} aria-hidden="true" />
              <span className="text-muted-foreground">{part.name}</span>
              <span className="ml-auto font-semibold text-foreground">
                {part.grams} g · {Math.round(part.share)}%
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section>
          <h2 className="mb-4 text-lg font-semibold">Meal ideas for your goal</h2>
          {nutrition.data ? (
            <ul className="grid gap-4 sm:grid-cols-2">
              {nutrition.data.meals.map((meal) => (
                <li key={meal.id} className="rounded-2xl border bg-card p-5 shadow-card">
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary">{meal.slot}</p>
                  <p className="mt-2 font-medium text-foreground">{meal.name}</p>
                  <p className="mt-3 text-sm text-muted-foreground">
                    {meal.calories} kcal · {meal.proteinGrams} g protein
                  </p>
                </li>
              ))}
            </ul>
          ) : nutrition.isError ? (
            <Notice tone="warning" title="Meal ideas could not be loaded" />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <Skeleton className="h-32 rounded-2xl" />
              <Skeleton className="h-32 rounded-2xl" />
            </div>
          )}
        </section>

        <section className="rounded-2xl border bg-card p-5 shadow-card md:p-6">
          <h2 className="text-lg font-semibold">Everyday habits</h2>
          <ul className="mt-4 list-disc space-y-3 pl-5 text-sm text-muted-foreground marker:text-primary">
            {(nutrition.data?.tips ?? []).map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
          <p className="mt-5 border-t pt-4 text-xs text-muted-foreground">
            General guidance only. Speak to a doctor or dietitian if you have a medical condition,
            allergies or a history of disordered eating.
          </p>
        </section>
      </div>
    </>
  );
}
