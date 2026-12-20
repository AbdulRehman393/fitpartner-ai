import type { Experience, Profile, WorkoutPlan } from "@/lib/api/types";

const LEVEL_ORDER: Experience[] = ["beginner", "intermediate", "advanced"];

/**
 * Picks the plan for a profile: during pregnancy only low-impact plans marked gentle;
 * otherwise the plan matching the goal at or below the person's level, closest level first.
 */
export function recommendWorkout(profile: Profile, plans: WorkoutPlan[]): WorkoutPlan | undefined {
  if (profile.pregnant) {
    return plans.find((plan) => plan.id === "gentle-prenatal") ?? plans.find((p) => p.lowImpact);
  }
  const level = LEVEL_ORDER.indexOf(profile.experience);
  const allowed = plans.filter(
    (plan) => plan.id !== "gentle-prenatal" && LEVEL_ORDER.indexOf(plan.level) <= level,
  );
  const byLevelDesc = (a: WorkoutPlan, b: WorkoutPlan) =>
    LEVEL_ORDER.indexOf(b.level) - LEVEL_ORDER.indexOf(a.level);
  const sameGoal = allowed.filter((plan) => plan.goal === profile.goal).sort(byLevelDesc);
  return sameGoal[0] ?? [...allowed].sort(byLevelDesc)[0] ?? plans[0];
}
