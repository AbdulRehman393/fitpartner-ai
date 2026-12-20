/**
 * Where the FastAPI backend lives. Override with VITE_API_BASE_URL in a .env file.
 */
export const API_BASE_URL: string =
  (import.meta.env["VITE_API_BASE_URL"] as string | undefined) ?? "http://127.0.0.1:8000";

/**
 * While true, every service answers from the sample data and browser storage.
 * Set VITE_USE_SAMPLE_DATA=false to send the same calls to the FastAPI backend instead.
 */
export const USE_SAMPLE_DATA: boolean =
  (import.meta.env["VITE_USE_SAMPLE_DATA"] as string | undefined) !== "false";
