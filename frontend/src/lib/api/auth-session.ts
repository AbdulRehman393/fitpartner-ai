const ACCESS_TOKEN_KEY = "fitpartner-ai:auth:access-token";
const listeners = new Set<() => void>();

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(ACCESS_TOKEN_KEY);
}

export function setAccessToken(token: string): void {
  if (typeof window === "undefined") {
    throw new Error("Authentication sessions can only be saved in a browser.");
  }
  window.sessionStorage.setItem(ACCESS_TOKEN_KEY, token);
  listeners.forEach((listener) => listener());
}

export function clearAccessToken(): void {
  if (typeof window !== "undefined") {
    window.sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  }
  listeners.forEach((listener) => listener());
}

export function subscribeToAuthSession(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
