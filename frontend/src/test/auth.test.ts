import { afterEach, describe, expect, it, vi } from "vitest";
import { authService } from "@/lib/api/services";
import { apiRequest } from "@/lib/api/client";
import { getAccessToken } from "@/lib/api/auth-session";

describe("Supabase authentication", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    window.sessionStorage.clear();
    window.localStorage.clear();
  });

  it("saves the login token and sends it with later backend requests", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            access_token: "test-access-token",
            token_type: "bearer",
            requires_email_confirmation: false,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ user_id: "user-1" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      );
    vi.stubGlobal("fetch", fetchMock);

    await authService.login({ email: "person@example.com", password: "password123" });
    await apiRequest("/auth/me");

    expect(getAccessToken()).toBe("test-access-token");
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "http://127.0.0.1:8000/auth/me",
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer test-access-token",
        }),
      }),
    );
  });

  it("does not create a local session while email confirmation is pending", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          access_token: null,
          token_type: "bearer",
          requires_email_confirmation: true,
        }),
        { status: 201, headers: { "Content-Type": "application/json" } },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    const response = await authService.register({
      name: "Person Example",
      email: "person@example.com",
      password: "password123",
    });

    expect(response.requires_email_confirmation).toBe(true);
    expect(getAccessToken()).toBeNull();
  });

  it("clears the session token when signing out", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          access_token: "test-access-token",
          token_type: "bearer",
          requires_email_confirmation: false,
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    await authService.login({ email: "person@example.com", password: "password123" });
    authService.logout();

    expect(getAccessToken()).toBeNull();
  });
});
