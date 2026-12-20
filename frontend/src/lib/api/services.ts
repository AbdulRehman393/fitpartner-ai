/**
 * The app's only door to data. Each function answers from sample data and browser storage while
 * USE_SAMPLE_DATA is true, except authenticated profile operations, which always use the backend.
 */
import { fitnessScore, summarizeMetrics } from "@/lib/fitness";
import { todayIso } from "@/lib/labels";
import { resetState, updateState } from "@/lib/storage";
import { apiRequest, ApiError } from "./client";
import { clearAccessToken, getAccessToken, setAccessToken } from "./auth-session";
import { USE_SAMPLE_DATA } from "./config";
import { ENDPOINTS } from "./endpoints";
import * as sample from "./sample-data";
import type {
  ActivityLevel,
  Article,
  AuthResponse,
  BodyMetrics,
  ChatResponse,
  ChatMessage,
  Exercise,
  FitnessTestDefinition,
  FitnessTestInput,
  FitnessTestResult,
  Goal,
  LoginInput,
  MetricSummary,
  NutritionRecommendations,
  Profile,
  ProgressEntry,
  RegisterInput,
  SafetyTopic,
  WorkoutPlan,
} from "./types";

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

type BackendProfile = {
  id: string;
  full_name?: string | null;
  age?: number | null;
  sex?: Profile["sex"] | null;
  height_cm?: number | null;
  weight_kg?: number | null;
  fitness_goal?: string | null;
  activity_level?: string | null;
  experience?: Profile["experience"] | null;
  pregnant?: boolean | null;
};

function mapGoalFromBackend(goal: string | null | undefined): Profile["goal"] | null {
  switch (goal) {
    case "lose":
      return "lose_weight";
    case "gain":
      return "build_muscle";
    case "lose_weight":
    case "build_muscle":
    case "maintain":
    case "improve_fitness":
      return goal;
    default:
      return null;
  }
}

function mapActivityFromBackend(activity: string | null | undefined): ActivityLevel | null {
  switch (activity) {
    case "sedentary":
      return "sedentary";
    case "light":
    case "lightly_active":
      return "light";
    case "moderate":
    case "moderately_active":
      return "moderate";
    case "active":
      return "active";
    case "very_active":
      return "very_active";
    case "extremely_active":
      return "very_active";
    default:
      return null;
  }
}

function mapProfileFromBackend(data: BackendProfile): Profile | null {
  const goal = mapGoalFromBackend(data.fitness_goal);
  const activityLevel = mapActivityFromBackend(data.activity_level);
  if (
    !data.full_name ||
    data.age == null ||
    !data.sex ||
    data.height_cm == null ||
    data.weight_kg == null ||
    !goal ||
    !activityLevel
  ) {
    return null;
  }

  return {
    name: data.full_name,
    age: data.age,
    sex: data.sex,
    heightCm: data.height_cm,
    weightKg: data.weight_kg,
    activityLevel,
    goal,
    experience: data.experience ?? "beginner",
    pregnant: data.pregnant ?? false,
    assessed: true,
  };
}

function profileToBackend(profile: Omit<Profile, "assessed">) {
  return {
    full_name: profile.name,
    age: profile.age,
    sex: profile.sex,
    unit_system: "metric",
    height_cm: profile.heightCm,
    weight_kg: profile.weightKg,
    fitness_goal: profile.goal,
    activity_level: profile.activityLevel,
    experience: profile.experience,
    pregnant: profile.pregnant,
  };
}

export const authService = {
  async login(input: LoginInput): Promise<AuthResponse> {
    const response = await apiRequest<AuthResponse>(ENDPOINTS.login, {
      method: "POST",
      body: input,
    });
    if (!response.access_token) {
      throw new ApiError(502, "The authentication provider did not return a session.");
    }
    setAccessToken(response.access_token);
    return response;
  },
  async register(input: RegisterInput): Promise<AuthResponse> {
    const response = await apiRequest<AuthResponse>(ENDPOINTS.register, {
      method: "POST",
      body: input,
    });
    if (response.access_token) setAccessToken(response.access_token);
    return response;
  },
  logout(): void {
    clearAccessToken();
    resetState();
  },
};

export const profileService = {
  /** Saves the assessment answers and marks the profile as the person's own. */
  async submitAssessment(profile: Omit<Profile, "assessed">): Promise<Profile> {
    const next: Profile = { ...profile, assessed: true };
    let saved = next;
    if (getAccessToken()) {
      const response = await apiRequest<BackendProfile>(ENDPOINTS.profile, {
        method: "PUT",
        body: profileToBackend(profile),
      });
      const mapped = mapProfileFromBackend(response);
      if (!mapped) {
        throw new ApiError(502, "The saved profile response is incomplete.");
      }
      saved = mapped;
    } else if (!USE_SAMPLE_DATA) {
      throw new ApiError(401, "Sign in to save your profile to your account.");
    }
    updateState((state) => ({ ...state, profile: saved }));
    return saved;
  },
  async getProfile(): Promise<Profile | null> {
    if (!getAccessToken()) return null;
    try {
      const response = await apiRequest<BackendProfile>(ENDPOINTS.profile);
      return mapProfileFromBackend(response);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null;
      throw error;
    }
  },
  async reset(): Promise<void> {
    resetState();
  },
};

export const calculatorService = {
  async calculate(metrics: BodyMetrics): Promise<MetricSummary> {
    if (USE_SAMPLE_DATA) return summarizeMetrics(metrics);
    return apiRequest<MetricSummary>(ENDPOINTS.calculator, { method: "POST", body: metrics });
  },
};

export const nutritionService = {
  async getRecommendations(goal: Goal): Promise<NutritionRecommendations> {
    if (USE_SAMPLE_DATA) {
      return {
        meals: sample.meals.filter((meal) => meal.goals.includes(goal)),
        tips: sample.nutritionTips,
      };
    }
    return apiRequest<NutritionRecommendations>(`${ENDPOINTS.nutrition}?goal=${goal}`);
  },
};

export const fitnessTestService = {
  async listTests(): Promise<FitnessTestDefinition[]> {
    if (USE_SAMPLE_DATA) return sample.fitnessTestDefinitions;
    return apiRequest<FitnessTestDefinition[]>(ENDPOINTS.fitnessTests);
  },
  async submitResult(input: FitnessTestInput): Promise<FitnessTestResult> {
    const result: FitnessTestResult = USE_SAMPLE_DATA
      ? { ...input, id: newId(), date: todayIso(), score: fitnessScore(input) }
      : await apiRequest<FitnessTestResult>(ENDPOINTS.fitnessTestResults, {
          method: "POST",
          body: input,
        });
    updateState((state) => ({ ...state, testResults: [...state.testResults, result] }));
    return result;
  },
};

export const exerciseService = {
  async list(): Promise<Exercise[]> {
    if (USE_SAMPLE_DATA) return sample.exercises;
    return apiRequest<Exercise[]>(ENDPOINTS.exercises);
  },
};

export const articleService = {
  async list(): Promise<Article[]> {
    if (USE_SAMPLE_DATA) return sample.articles;
    return apiRequest<Article[]>(ENDPOINTS.articles);
  },
};

export const workoutService = {
  async list(): Promise<WorkoutPlan[]> {
    if (USE_SAMPLE_DATA) return sample.workoutPlans;
    return apiRequest<WorkoutPlan[]>(ENDPOINTS.workouts);
  },
};

export const progressService = {
  async addEntry(entry: Omit<ProgressEntry, "id">): Promise<ProgressEntry> {
    const saved: ProgressEntry = USE_SAMPLE_DATA
      ? { ...entry, id: newId() }
      : await apiRequest<ProgressEntry>(ENDPOINTS.progress, { method: "POST", body: entry });
    updateState((state) => ({
      ...state,
      profile: { ...state.profile, weightKg: saved.weightKg },
      progress: [...state.progress, saved].sort((a, b) => a.date.localeCompare(b.date)),
    }));
    return saved;
  },
};

export const safetyService = {
  async list(): Promise<SafetyTopic[]> {
    if (USE_SAMPLE_DATA) return sample.safetyTopics;
    return apiRequest<SafetyTopic[]>(ENDPOINTS.safety);
  },
};

export const chatService = {
  /** Sends the latest user message to the backend's retrieval-augmented coach. */
  async send(messages: ChatMessage[]): Promise<ChatMessage> {
    const question = [...messages]
      .reverse()
      .find((message) => message.role === "user")
      ?.content.trim();
    if (!question) throw new Error("Enter a message.");

    const response = await apiRequest<ChatResponse>(ENDPOINTS.chat, {
      method: "POST",
      body: { question },
    });

    return {
      id: newId(),
      role: "assistant",
      content: response.answer,
      sources: response.sources,
    };
  },
};

export function newMessageId(): string {
  return newId();
}
