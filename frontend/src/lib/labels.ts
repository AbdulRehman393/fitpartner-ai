import type { ActivityLevel, Experience, Goal, Sex } from "@/lib/api/types";

export const GOAL_LABELS: Record<Goal, string> = {
  lose_weight: "Lose weight",
  build_muscle: "Build muscle",
  maintain: "Maintain weight",
  improve_fitness: "Improve fitness",
};

export const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: "Sedentary (little exercise)",
  light: "Light (1–3 days a week)",
  moderate: "Moderate (3–5 days a week)",
  active: "Active (6–7 days a week)",
  very_active: "Very active (hard daily training)",
};

export const EXPERIENCE_LABELS: Record<Experience, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const SEX_LABELS: Record<Sex, string> = { female: "Female", male: "Male" };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-11-07" -> "7 Nov". Fixed format, so server and browser render the same text. */
export function formatShortDate(iso: string): string {
  const [, month, day] = iso.split("-");
  const name = MONTHS[Number(month) - 1];
  if (!name || !day) return iso;
  return `${Number(day)} ${name}`;
}

export function todayIso(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}
