import { z } from "zod";

const numberField = (label: string, min: number, max: number) =>
  z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    z.coerce
      .number({ error: `Enter your ${label}` })
      .min(min, `${capitalize(label)} must be at least ${min}`)
      .max(max, `${capitalize(label)} must be ${max} or less`),
  );

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export const metricsSchema = z.object({
  age: numberField("age", 13, 100),
  sex: z.enum(["female", "male"]),
  heightCm: numberField("height", 100, 250),
  weightKg: numberField("weight", 30, 300),
  activityLevel: z.enum(["sedentary", "light", "moderate", "active", "very_active"]),
  goal: z.enum(["lose_weight", "build_muscle", "maintain", "improve_fitness"]),
  pregnant: z.boolean(),
});

export const assessmentSchema = metricsSchema.extend({
  name: z.string().trim().min(1, "Enter your name").max(60, "Name must be 60 characters or less"),
  experience: z.enum(["beginner", "intermediate", "advanced"]),
});

export const fitnessTestSchema = z.object({
  pushUps: numberField("push-up count", 0, 200),
  plankSeconds: numberField("plank time", 0, 1800),
  squats: numberField("squat count", 0, 200),
  restingHeartRate: numberField("resting heart rate", 30, 200),
});

export const progressSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date"),
  weightKg: numberField("weight", 30, 300),
  workoutsCompleted: numberField("workout count", 0, 21),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(255),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
});

export const registerSchema = loginSchema.extend({
  name: z.string().trim().min(1, "Enter your name").max(60),
});

/** First message per field, keyed by field name. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!(key in result)) result[key] = issue.message;
  }
  return result;
}
