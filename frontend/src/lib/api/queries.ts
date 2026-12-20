import { queryOptions } from "@tanstack/react-query";
import {
  articleService,
  exerciseService,
  fitnessTestService,
  nutritionService,
  safetyService,
  workoutService,
} from "./services";
import type { Goal } from "./types";

export const exercisesQuery = queryOptions({
  queryKey: ["exercises"],
  queryFn: () => exerciseService.list(),
});

export const articlesQuery = queryOptions({
  queryKey: ["articles"],
  queryFn: () => articleService.list(),
});

export const workoutsQuery = queryOptions({
  queryKey: ["workouts"],
  queryFn: () => workoutService.list(),
});

export const fitnessTestsQuery = queryOptions({
  queryKey: ["fitness-tests"],
  queryFn: () => fitnessTestService.listTests(),
});

export const safetyQuery = queryOptions({
  queryKey: ["safety"],
  queryFn: () => safetyService.list(),
});

export const nutritionQuery = (goal: Goal) =>
  queryOptions({
    queryKey: ["nutrition", goal],
    queryFn: () => nutritionService.getRecommendations(goal),
  });
