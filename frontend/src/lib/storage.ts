/**
 * The one place the app reads and writes saved data in the browser.
 * A later backend move replaces these calls behind the services in src/lib/api/services.ts.
 */
import { sampleProfile, sampleProgress, sampleTestResults } from "@/lib/api/sample-data";
import type { FitnessTestResult, Profile, ProgressEntry } from "@/lib/api/types";

export interface AppState {
  profile: Profile;
  progress: ProgressEntry[];
  testResults: FitnessTestResult[];
}

const STORAGE_KEY = "fitpartner-ai:v1";

export const defaultState: AppState = {
  profile: sampleProfile,
  progress: sampleProgress,
  testResults: sampleTestResults,
};

let cache: AppState | null = null;
const listeners = new Set<() => void>();

function isAppState(value: unknown): value is AppState {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<AppState>;
  return (
    typeof v.profile === "object" &&
    v.profile !== null &&
    typeof v.profile.weightKg === "number" &&
    Array.isArray(v.progress) &&
    Array.isArray(v.testResults)
  );
}

export function getState(): AppState {
  if (cache) return cache;
  let loaded = defaultState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isAppState(parsed)) loaded = parsed;
    }
  } catch {
    // unreadable storage: fall back to the sample data
  }
  cache = loaded;
  return cache;
}

export function getServerState(): AppState {
  return defaultState;
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function updateState(change: (state: AppState) => AppState): AppState {
  const next = change(getState());
  cache = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // storage full or blocked: keep the change for this visit only
  }
  listeners.forEach((listener) => listener());
  return next;
}

export function resetState(): void {
  cache = defaultState;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // nothing to clear
  }
  listeners.forEach((listener) => listener());
}
