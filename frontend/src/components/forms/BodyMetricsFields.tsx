import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { ActivityLevel, Goal, Profile, Sex } from "@/lib/api/types";
import { ACTIVITY_LABELS, GOAL_LABELS, SEX_LABELS } from "@/lib/labels";
import { SelectField, TextField } from "./Field";

/** Form values as typed: numbers stay text until validated. */
export interface BodyMetricsValues {
  age: string;
  sex: Sex;
  heightCm: string;
  weightKg: string;
  activityLevel: ActivityLevel;
  goal: Goal;
  pregnant: boolean;
}

export function metricsValuesFromProfile(profile: Profile): BodyMetricsValues {
  return {
    age: String(profile.age),
    sex: profile.sex,
    heightCm: String(profile.heightCm),
    weightKg: String(profile.weightKg),
    activityLevel: profile.activityLevel,
    goal: profile.goal,
    pregnant: profile.pregnant,
  };
}

export function BodyMetricsFields<T extends BodyMetricsValues>({
  idPrefix,
  values,
  errors,
  onChange,
}: {
  idPrefix: string;
  values: T;
  errors: Record<string, string>;
  onChange: (patch: Partial<BodyMetricsValues>) => void;
}) {
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id={`${idPrefix}-age`}
          label="Age"
          hint="Years"
          inputMode="numeric"
          autoComplete="off"
          value={values.age}
          error={errors["age"]}
          onChange={(event) => onChange({ age: event.target.value })}
        />
        <SelectField
          id={`${idPrefix}-sex`}
          label="Sex"
          hint="Used for the energy estimate"
          value={values.sex}
          options={SEX_LABELS}
          error={errors["sex"]}
          onChange={(sex) => onChange(sex === "male" ? { sex, pregnant: false } : { sex })}
        />
        <TextField
          id={`${idPrefix}-height`}
          label="Height"
          hint="Centimetres"
          inputMode="decimal"
          autoComplete="off"
          value={values.heightCm}
          error={errors["heightCm"]}
          onChange={(event) => onChange({ heightCm: event.target.value })}
        />
        <TextField
          id={`${idPrefix}-weight`}
          label="Weight"
          hint="Kilograms"
          inputMode="decimal"
          autoComplete="off"
          value={values.weightKg}
          error={errors["weightKg"]}
          onChange={(event) => onChange({ weightKg: event.target.value })}
        />
        <SelectField
          id={`${idPrefix}-activity`}
          label="Activity level"
          value={values.activityLevel}
          options={ACTIVITY_LABELS}
          error={errors["activityLevel"]}
          onChange={(activityLevel) => onChange({ activityLevel })}
        />
        <SelectField
          id={`${idPrefix}-goal`}
          label="Fitness goal"
          value={values.goal}
          options={GOAL_LABELS}
          error={errors["goal"]}
          onChange={(goal) => onChange({ goal })}
        />
      </div>
      {values.sex === "female" && (
        <div className="flex items-center justify-between gap-4 rounded-xl border bg-background/40 p-4">
          <div className="min-w-0">
            <Label htmlFor={`${idPrefix}-pregnant`} className="text-sm font-medium text-foreground">
              I am pregnant
            </Label>
            <p id={`${idPrefix}-pregnant-hint`} className="mt-1 text-xs text-muted-foreground">
              Turns off calorie deficits and switches to gentle, low-impact suggestions.
            </p>
          </div>
          <Switch
            id={`${idPrefix}-pregnant`}
            aria-describedby={`${idPrefix}-pregnant-hint`}
            checked={values.pregnant}
            onCheckedChange={(pregnant) => onChange({ pregnant })}
            className="shrink-0"
          />
        </div>
      )}
    </>
  );
}
