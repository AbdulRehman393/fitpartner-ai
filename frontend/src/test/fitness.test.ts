import { describe, expect, it } from "vitest";
import {
  bmiCategory,
  calculateBmi,
  calculateBmr,
  dailyCalories,
  fitnessScore,
  proteinGrams,
  waterLitres,
} from "@/lib/fitness";
import type { BodyMetrics } from "@/lib/api/types";

const base: BodyMetrics = {
  age: 30,
  sex: "male",
  heightCm: 180,
  weightKg: 80,
  activityLevel: "moderate",
  goal: "maintain",
  pregnant: false,
};

describe("fitness calculations", () => {
  it("calculates BMI as kg / m²", () => {
    expect(calculateBmi(80, 180)).toBe(24.7);
    expect(bmiCategory(24.7)).toBe("Healthy weight");
    expect(bmiCategory(18.4)).toBe("Underweight");
    expect(bmiCategory(25)).toBe("Overweight");
    expect(bmiCategory(30)).toBe("Obesity");
  });

  it("uses Mifflin-St Jeor for resting energy", () => {
    expect(calculateBmr(base)).toBe(1780);
    expect(calculateBmr({ ...base, sex: "female" })).toBe(1614);
  });

  it("adjusts daily calories for the goal", () => {
    expect(dailyCalories(base)).toBe(2759);
    expect(dailyCalories({ ...base, goal: "lose_weight" })).toBe(2259);
    expect(dailyCalories({ ...base, goal: "build_muscle" })).toBe(3059);
  });

  it("never drops a weight-loss target under the floor", () => {
    const small: BodyMetrics = {
      ...base,
      sex: "female",
      age: 60,
      heightCm: 150,
      weightKg: 45,
      activityLevel: "sedentary",
      goal: "lose_weight",
    };
    expect(dailyCalories(small)).toBe(1200);
  });

  it("applies no calorie deficit during pregnancy", () => {
    const pregnant: BodyMetrics = { ...base, sex: "female", goal: "lose_weight", pregnant: true };
    expect(dailyCalories(pregnant)).toBe(Math.round(1614 * 1.55));
  });

  it("recommends protein per kg by goal and 35 ml of water per kg", () => {
    expect(proteinGrams({ weightKg: 80, goal: "build_muscle" })).toBe(160);
    expect(proteinGrams({ weightKg: 80, goal: "lose_weight" })).toBe(144);
    expect(waterLitres(80)).toBe(2.8);
  });

  it("scores fitness tests from 0 to 100", () => {
    expect(fitnessScore({ pushUps: 40, plankSeconds: 120, squats: 50, restingHeartRate: 50 })).toBe(100);
    expect(fitnessScore({ pushUps: 20, plankSeconds: 60, squats: 25, restingHeartRate: 75 })).toBe(50);
    expect(fitnessScore({ pushUps: 0, plankSeconds: 0, squats: 0, restingHeartRate: 110 })).toBe(0);
  });
});
