/** Every backend path the app uses, relative to API_BASE_URL. */
export const ENDPOINTS = {
  login: "/auth/login",
  register: "/auth/register",
  profile: "/profile",
  calculator: "/calculator",
  nutrition: "/nutrition/recommendations",
  fitnessTests: "/fitness-tests",
  fitnessTestResults: "/fitness-tests/results",
  exercises: "/exercises",
  articles: "/articles",
  workouts: "/workouts",
  workoutRecommendation: "/workouts/recommendation",
  progress: "/progress",
  chat: "/rag/chat",
  safety: "/safety",
} as const;
