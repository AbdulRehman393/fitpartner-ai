import { afterEach, describe, expect, it, vi } from "vitest";
import { setAccessToken } from "@/lib/api/auth-session";
import { profileService } from "@/lib/api/services";
import type { Profile } from "@/lib/api/types";

const assessment: Omit<Profile, "assessed"> = {
  name: "Jordan",
  age: 32,
  sex: "female",
  heightCm: 170,
  weightKg: 72,
  activityLevel: "very_active",
  goal: "improve_fitness",
  experience: "intermediate",
  pregnant: true,
};

describe("fitness profile service", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    window.sessionStorage.clear();
    window.localStorage.clear();
  });

  it("saves all assessment fields to the authenticated profile endpoint", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          id: "user-1",
          full_name: "Jordan",
          age: 32,
          sex: "female",
          unit_system: "metric",
          height_cm: 170,
          weight_kg: 72,
          fitness_goal: "improve_fitness",
          activity_level: "very_active",
          experience: "intermediate",
          pregnant: true,
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);
    setAccessToken("test-access-token");

    const saved = await profileService.submitAssessment(assessment);

    expect(fetchMock).toHaveBeenCalledWith(
      "http://127.0.0.1:8000/profile",
      expect.objectContaining({
        method: "PUT",
        headers: expect.objectContaining({
          Authorization: "Bearer test-access-token",
        }),
        body: JSON.stringify({
          full_name: "Jordan",
          age: 32,
          sex: "female",
          unit_system: "metric",
          height_cm: 170,
          weight_kg: 72,
          fitness_goal: "improve_fitness",
          activity_level: "very_active",
          experience: "intermediate",
          pregnant: true,
        }),
      }),
    );
    expect(saved).toEqual({ ...assessment, assessed: true });
  });

  it("loads the saved profile and maps legacy backend values", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          id: "user-1",
          full_name: "Jordan",
          age: 32,
          sex: "female",
          unit_system: "metric",
          height_cm: 170,
          weight_kg: 72,
          fitness_goal: "gain",
          activity_level: "moderately_active",
          experience: "advanced",
          pregnant: false,
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);
    setAccessToken("test-access-token");

    await expect(profileService.getProfile()).resolves.toEqual({
      name: "Jordan",
      age: 32,
      sex: "female",
      heightCm: 170,
      weightKg: 72,
      activityLevel: "moderate",
      goal: "build_muscle",
      experience: "advanced",
      pregnant: false,
      assessed: true,
    });
  });
});
