import { API_BASE_URL } from "./config";
import { getAccessToken } from "./auth-session";

export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  token?: string;
  signal?: AbortSignal;
}

/** One place for every call to the FastAPI backend: JSON in, JSON out, errors as ApiError. */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  const token = options.token ?? getAccessToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const init: RequestInit = { method: options.method ?? "GET", headers };
  if (options.body !== undefined) init.body = JSON.stringify(options.body);
  if (options.signal) init.signal = options.signal;

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, init);
  } catch {
    throw new ApiError(0, "The fitness server could not be reached.");
  }

  if (!response.ok) {
    let detail = response.statusText;
    try {
      const data: unknown = await response.json();
      if (data && typeof data === "object" && "detail" in data && typeof data.detail === "string") {
        detail = data.detail;
      }
    } catch {
      // keep the status text
    }
    throw new ApiError(response.status, detail || "Request failed");
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
