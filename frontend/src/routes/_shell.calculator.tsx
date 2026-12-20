import { useMutation } from "@tanstack/react-query";
import { Link, createFileRoute, useHydrated } from "@tanstack/react-router";
import { Beef, Droplets, Flame, Wheat } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { MetricCard } from "@/components/fitness/MetricCard";
import { Notice } from "@/components/fitness/Notice";
import { ResultCard } from "@/components/fitness/ResultCard";
import {
  BodyMetricsFields,
  metricsValuesFromProfile,
  type BodyMetricsValues,
} from "@/components/forms/BodyMetricsFields";
import { FormCard } from "@/components/forms/Field";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { useAppState } from "@/hooks/use-app-state";
import { calculatorService } from "@/lib/api/services";
import type { BodyMetrics, MetricSummary, Profile } from "@/lib/api/types";
import { pageHead } from "@/lib/seo";
import { fieldErrors, metricsSchema } from "@/lib/validation";

export const Route = createFileRoute("/_shell/calculator")({
  head: () =>
    pageHead(
      "BMI and calorie calculator",
      "Work out your BMI, daily calorie estimate, protein, carbohydrate, fat and water targets.",
    ),
  component: CalculatorPage,
});

function CalculatorPage() {
  const { profile } = useAppState();
  const hydrated = useHydrated();
  return (
    <>
      <PageHeader
        title="BMI and calorie calculator"
        description="Try any numbers — nothing here changes your saved profile."
      />
      <CalculatorForm key={String(hydrated)} profile={profile} />
    </>
  );
}

function BmiScale({ bmi }: { bmi: number }) {
  const position = Math.min(100, Math.max(0, ((bmi - 15) / 25) * 100));
  return (
    <div aria-hidden="true">
      <div className="relative h-3 rounded-full bg-secondary">
        <div className="absolute inset-y-0 left-[14%] w-[26%] rounded-full bg-primary/70" />
        <div
          className="absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-foreground"
          style={{ left: `${position}%` }}
        />
      </div>
      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>15</span>
        <span>18.5</span>
        <span>25</span>
        <span>30</span>
        <span>40</span>
      </div>
    </div>
  );
}

function CalculatorForm({ profile }: { profile: Profile }) {
  const [values, setValues] = useState<BodyMetricsValues>(() => metricsValuesFromProfile(profile));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ input: BodyMetrics; summary: MetricSummary } | null>(null);

  const calculate = useMutation({
    mutationFn: async (input: BodyMetrics) => ({
      input,
      summary: await calculatorService.calculate(input),
    }),
    onSuccess: setResult,
    onError: () => toast.error("The calculation could not be completed. Please try again."),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = metricsSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    calculate.mutate(parsed.data);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <FormCard title="Your details" onSubmit={submit}>
        <BodyMetricsFields
          idPrefix="calc"
          values={values}
          errors={errors}
          onChange={(patch) => setValues((v) => ({ ...v, ...patch }))}
        />
        <Button type="submit" size="lg" className="w-full rounded-full sm:w-auto" disabled={calculate.isPending}>
          {calculate.isPending ? "Calculating…" : "Calculate"}
        </Button>
      </FormCard>

      <div className="space-y-4" aria-live="polite">
        {result ? (
          <>
            <ResultCard
              title="Body mass index"
              value={result.summary.bmi}
              unit="kg/m²"
              badge={result.summary.bmiCategory}
              description="The green band marks the healthy range of 18.5 to 24.9 for adults."
            >
              <BmiScale bmi={result.summary.bmi} />
            </ResultCard>
            <div className="grid gap-4 sm:grid-cols-2">
              <MetricCard
                icon={Flame}
                label="Daily calories"
                value={result.summary.dailyCalories.toLocaleString("en-US")}
                unit="kcal"
                hint={`Maintenance ${result.summary.maintenanceCalories.toLocaleString("en-US")} · resting ${result.summary.bmr.toLocaleString("en-US")}`}
              />
              <MetricCard icon={Beef} label="Protein" value={result.summary.proteinGrams} unit="g" />
              <MetricCard
                icon={Wheat}
                label="Carbs / fat"
                value={`${result.summary.carbsGrams} / ${result.summary.fatGrams}`}
                unit="g"
              />
              <MetricCard icon={Droplets} label="Water" value={result.summary.waterLitres} unit="L" />
            </div>
            {result.input.pregnant && (
              <Notice tone="warning" title="Not designed for pregnancy">
                No calorie deficit has been applied. BMI and energy needs change in pregnancy — see the{" "}
                <Link to="/safety" className="font-medium text-foreground underline underline-offset-4">
                  pregnancy and safety information
                </Link>
                .
              </Notice>
            )}
          </>
        ) : (
          <Notice title="Enter your details and press Calculate">
            BMI is weight divided by height squared. Calories use the Mifflin-St Jeor equation,
            adjusted for your activity and goal. These are estimates, not medical advice.
          </Notice>
        )}
      </div>
    </div>
  );
}
