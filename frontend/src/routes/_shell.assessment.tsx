import { useMutation } from "@tanstack/react-query";
import { Link, createFileRoute, useHydrated } from "@tanstack/react-router";
import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import { toast } from "sonner";
import { Notice } from "@/components/fitness/Notice";
import { ResultCard } from "@/components/fitness/ResultCard";
import {
  BodyMetricsFields,
  metricsValuesFromProfile,
  type BodyMetricsValues,
} from "@/components/forms/BodyMetricsFields";
import { FormCard, SelectField, TextField } from "@/components/forms/Field";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { useAppState } from "@/hooks/use-app-state";
import { getAccessToken, subscribeToAuthSession } from "@/lib/api/auth-session";
import { profileService } from "@/lib/api/services";
import type { Experience, Profile } from "@/lib/api/types";
import { summarizeMetrics } from "@/lib/fitness";
import { EXPERIENCE_LABELS, GOAL_LABELS } from "@/lib/labels";
import { pageHead } from "@/lib/seo";
import { assessmentSchema, fieldErrors } from "@/lib/validation";
import { updateState } from "@/lib/storage";

export const Route = createFileRoute("/_shell/assessment")({
  head: () =>
    pageHead(
      "Fitness assessment",
      "Answer a few questions about your body, activity and goal to personalise your targets and workouts.",
    ),
  component: AssessmentPage,
});

type AssessmentValues = BodyMetricsValues & { name: string; experience: Experience };

function AssessmentPage() {
  const { profile } = useAppState();
  const hydrated = useHydrated();
  const isAuthenticated = useSyncExternalStore(
    subscribeToAuthSession,
    () => Boolean(getAccessToken()),
    () => false,
  );
  const [accountProfile, setAccountProfile] = useState<Profile | null>(null);
  const [profileLoadState, setProfileLoadState] = useState<"ready" | "loading" | "error">("ready");
  const [profileLoadError, setProfileLoadError] = useState("");
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) {
      setProfileLoadState("ready");
      setAccountProfile(null);
      return;
    }

    let cancelled = false;
    setProfileLoadState("loading");
    setProfileLoadError("");
    profileService
      .getProfile()
      .then((savedProfile) => {
        if (cancelled) return;
        setAccountProfile(savedProfile);
        if (savedProfile) {
          updateState((state) => ({ ...state, profile: savedProfile }));
        }
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setProfileLoadError(
          error instanceof Error ? error.message : "The account profile could not be loaded.",
        );
        setProfileLoadState("error");
      })
      .then(() => {
        if (!cancelled) setProfileLoadState((state) => (state === "error" ? "error" : "ready"));
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, loadAttempt]);

  return (
    <>
      <PageHeader
        title="Fitness assessment"
        description="Tell us about yourself. Your answers set your calorie, protein and water targets and choose your workout plan."
      />
      {profileLoadState === "loading" ? (
        <Notice title="Loading your account profile">Please wait while your saved assessment is retrieved.</Notice>
      ) : profileLoadState === "error" ? (
        <Notice tone="warning" title="Your account profile could not be loaded">
          {profileLoadError}{" "}
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="ml-2"
            onClick={() => setLoadAttempt((attempt) => attempt + 1)}
          >
            Try again
          </Button>
        </Notice>
      ) : (
        <AssessmentForm
          key={`${String(hydrated)}-${accountProfile ? "account" : "local"}`}
          profile={accountProfile ?? profile}
          isAuthenticated={isAuthenticated}
        />
      )}
    </>
  );
}

function AssessmentForm({
  profile,
  isAuthenticated,
}: {
  profile: Profile;
  isAuthenticated: boolean;
}) {
  const [values, setValues] = useState<AssessmentValues>(() => ({
    ...metricsValuesFromProfile(profile),
    name: profile.assessed ? profile.name : "",
    experience: profile.experience,
  }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const save = useMutation({
    mutationFn: profileService.submitAssessment,
    onSuccess: () => toast.success("Assessment saved"),
    onError: (error: Error) =>
      toast.error(error.message || "Your assessment could not be saved. Please try again."),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = assessmentSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    save.mutate(parsed.data);
  };

  const result = save.data;
  const summary = result ? summarizeMetrics(result) : undefined;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <FormCard title="About you" description="All fields are required." onSubmit={submit}>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            id="assessment-name"
            label="First name"
            autoComplete="given-name"
            maxLength={60}
            value={values.name}
            error={errors["name"]}
            onChange={(event) => setValues((v) => ({ ...v, name: event.target.value }))}
          />
          <SelectField
            id="assessment-experience"
            label="Training experience"
            value={values.experience}
            options={EXPERIENCE_LABELS}
            error={errors["experience"]}
            onChange={(experience) => setValues((v) => ({ ...v, experience }))}
          />
        </div>
        <BodyMetricsFields
          idPrefix="assessment"
          values={values}
          errors={errors}
          onChange={(patch) => setValues((v) => ({ ...v, ...patch }))}
        />
        <Button type="submit" size="lg" className="w-full rounded-full sm:w-auto" disabled={save.isPending}>
          {save.isPending ? "Saving…" : "Save assessment"}
        </Button>
      </FormCard>

      <div className="space-y-4" aria-live="polite">
        {result && summary ? (
          <>
            <ResultCard
              title={`${result.name}'s results`}
              badge={GOAL_LABELS[result.goal]}
              value={summary.bmi}
              unit="BMI"
              description={summary.bmiCategory}
            >
              <dl className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-muted-foreground">Daily calories</dt>
                  <dd className="text-lg font-semibold text-foreground">{summary.dailyCalories} kcal</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Protein</dt>
                  <dd className="text-lg font-semibold text-foreground">{summary.proteinGrams} g</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Water</dt>
                  <dd className="text-lg font-semibold text-foreground">{summary.waterLitres} L</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Maintenance</dt>
                  <dd className="text-lg font-semibold text-foreground">{summary.maintenanceCalories} kcal</dd>
                </div>
              </dl>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button asChild className="rounded-full">
                  <Link to="/dashboard">Go to dashboard</Link>
                </Button>
                <Button asChild variant="secondary" className="rounded-full">
                  <Link to="/workouts">See my workout</Link>
                </Button>
              </div>
            </ResultCard>
            {result.pregnant && (
              <Notice tone="warning" title="Please check with your maternity team">
                BMI and calorie estimates are not designed for pregnancy. Read the{" "}
                <Link to="/safety" className="font-medium text-foreground underline underline-offset-4">
                  pregnancy and safety information
                </Link>{" "}
                before you exercise.
              </Notice>
            )}
          </>
        ) : (
          <Notice title="Your results will appear here">
            Estimates use the Mifflin-St Jeor equation and are a starting point, not medical advice.
          </Notice>
        )}
        <Notice title={isAuthenticated ? "Saved to your account" : "Saved on this device"}>
          {isAuthenticated
            ? "Your complete assessment is linked to your signed-in account."
            : "Sign in to save your complete assessment to your account and sync it across devices."}
        </Notice>
      </div>
    </div>
  );
}
