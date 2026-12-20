import type {
  ActivityLevel,
  BodyMetrics,
  FitnessTestInput,
  Goal,
  MetricSummary,
} from "@/lib/api/types";

export const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

/** Grams of protein per kg of body weight, by goal. */
export const PROTEIN_PER_KG: Record<Goal, number> = {
  lose_weight: 1.8,
  build_muscle: 2,
  maintain: 1.4,
  improve_fitness: 1.6,
};

const round1 = (value: number) => Math.round(value * 10) / 10;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function calculateBmi(weightKg: number, heightCm: number): number {
  const metres = heightCm / 100;
  return round1(weightKg / (metres * metres));
}

export function bmiCategory(bmi: number): string {
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Healthy weight";
  if (bmi < 30) return "Overweight";
  return "Obesity";
}

/** Mifflin-St Jeor resting energy estimate, kcal per day. */
export function calculateBmr(m: Pick<BodyMetrics, "age" | "sex" | "heightCm" | "weightKg">): number {
  const base = 10 * m.weightKg + 6.25 * m.heightCm - 5 * m.age;
  return Math.round(m.sex === "male" ? base + 5 : base - 161);
}

export function maintenanceCalories(m: BodyMetrics): number {
  return Math.round(calculateBmr(m) * ACTIVITY_FACTORS[m.activityLevel]);
}

/**
 * Daily calorie estimate for the goal. Weight loss is a 500 kcal deficit that never goes under
 * 1200 (female) or 1500 (male); muscle gain is a 300 kcal surplus. No deficit during pregnancy.
 */
export function dailyCalories(m: BodyMetrics): number {
  const maintenance = maintenanceCalories(m);
  if (m.pregnant) return maintenance;
  if (m.goal === "lose_weight") {
    return Math.max(maintenance - 500, m.sex === "female" ? 1200 : 1500);
  }
  if (m.goal === "build_muscle") return maintenance + 300;
  return maintenance;
}

export function proteinGrams(m: Pick<BodyMetrics, "weightKg" | "goal">): number {
  return Math.round(m.weightKg * PROTEIN_PER_KG[m.goal]);
}

/** 35 ml per kg of body weight, in litres. */
export function waterLitres(weightKg: number): number {
  return round1((weightKg * 35) / 1000);
}

export function summarizeMetrics(m: BodyMetrics): MetricSummary {
  const bmi = calculateBmi(m.weightKg, m.heightCm);
  const calories = dailyCalories(m);
  const protein = proteinGrams(m);
  const fat = Math.round((calories * 0.25) / 9);
  const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4));
  return {
    bmi,
    bmiCategory: bmiCategory(bmi),
    bmr: calculateBmr(m),
    maintenanceCalories: maintenanceCalories(m),
    dailyCalories: calories,
    proteinGrams: protein,
    carbsGrams: carbs,
    fatGrams: fat,
    waterLitres: waterLitres(m.weightKg),
  };
}

/**
 * 0–100 score: the average of four parts, each capped at 100.
 * Full marks at 40 push-ups, a 120 s plank, 50 squats in a minute and a resting pulse of 50 bpm
 * (a resting pulse of 100 bpm or more scores 0).
 */
export function fitnessScore(t: FitnessTestInput): number {
  const parts = [
    clamp((t.pushUps / 40) * 100, 0, 100),
    clamp((t.plankSeconds / 120) * 100, 0, 100),
    clamp((t.squats / 50) * 100, 0, 100),
    clamp(((100 - t.restingHeartRate) / 50) * 100, 0, 100),
  ];
  return Math.round(parts.reduce((sum, part) => sum + part, 0) / parts.length);
}

export function fitnessScoreLabel(score: number): string {
  if (score >= 80) return "Excellent";
  if (score >= 60) return "Good";
  if (score >= 40) return "Fair";
  return "Building up";
}
