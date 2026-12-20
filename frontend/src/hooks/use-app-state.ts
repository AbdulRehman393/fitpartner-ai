import { useSyncExternalStore } from "react";
import { getServerState, getState, subscribe, type AppState } from "@/lib/storage";

/** Saved profile, progress and test results; sample data until the browser copy has loaded. */
export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getState, getServerState);
}
