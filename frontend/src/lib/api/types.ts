export type Sex = "male" | "female";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "very_active";
export type Goal = "lose_weight" | "build_muscle" | "maintain" | "improve_fitness";
export type Experience = "beginner" | "intermediate" | "advanced";

export interface BodyMetrics {
  age: number;
  sex: Sex;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goal: Goal;
  pregnant: boolean;
}

export interface Profile extends BodyMetrics {
  name: string;
  experience: Experience;
  /** False until the person completes the fitness assessment themselves. */
  assessed: boolean;
}

export interface MetricSummary {
  bmi: number;
  bmiCategory: string;
  bmr: number;
  maintenanceCalories: number;
  dailyCalories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  waterLitres: number;
}

export interface ProgressEntry {
  id: string;
  /** ISO date, YYYY-MM-DD */
  date: string;
  weightKg: number;
  workoutsCompleted: number;
}

export interface FitnessTestInput {
  pushUps: number;
  plankSeconds: number;
  squats: number;
  restingHeartRate: number;
}

export interface FitnessTestResult extends FitnessTestInput {
  id: string;
  date: string;
  score: number;
}

export interface FitnessTestDefinition {
  id: keyof FitnessTestInput;
  name: string;
  measures: string;
  unit: string;
  howTo: string[];
}

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: string;
  equipment: string;
  difficulty: Experience;
  lowImpact: boolean;
  description: string;
  steps: string[];
  prescription: string;
}

export interface Article {
  id: string;
  title: string;
  category: string;
  readMinutes: number;
  summary: string;
  body: string[];
}

export interface WorkoutSession {
  day: string;
  focus: string;
  exercises: { name: string; sets: string }[];
}

export interface WorkoutPlan {
  id: string;
  name: string;
  goal: Goal;
  level: Experience;
  daysPerWeek: number;
  minutesPerSession: number;
  lowImpact: boolean;
  summary: string;
  sessions: WorkoutSession[];
}

export interface Meal {
  id: string;
  slot: "Breakfast" | "Lunch" | "Dinner" | "Snack";
  name: string;
  calories: number;
  proteinGrams: number;
  goals: Goal[];
}

export interface NutritionRecommendations {
  meals: Meal[];
  tips: string[];
}

export interface SafetyTopic {
  id: string;
  kind: "pregnancy" | "warning" | "general";
  title: string;
  intro: string;
  points: string[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: ChatSource[];
}

export interface ChatSource {
  title?: string | null;
  source?: string | null;
  similarity?: number | null;
}

export interface ChatResponse {
  answer: string;
  sources: ChatSource[];
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends LoginInput {
  name: string;
}

export interface AuthResponse {
  access_token: string | null;
  token_type: string;
  requires_email_confirmation: boolean;
}
