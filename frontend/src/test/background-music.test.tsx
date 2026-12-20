import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BackgroundMusicControls } from "@/components/layout/BackgroundMusicControls";

const PREFERENCES_KEY = "fitpartner-ai:background-music";

describe("background music controls", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it("does not autoplay and provides keyboard-accessible play and settings controls", () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    render(<BackgroundMusicControls />);

    expect(play).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Play background music" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Music settings" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Music settings" })).toHaveAttribute(
      "aria-label",
      "Music settings",
    );
  });

  it("stores mute and volume preferences", async () => {
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    render(<BackgroundMusicControls />);
    fireEvent.click(screen.getByRole("button", { name: "Music settings" }));

    fireEvent.click(screen.getByRole("button", { name: "Mute background music" }));
    fireEvent.change(screen.getByRole("slider", { name: "Volume" }), {
      target: { value: "0.7" },
    });

    await waitFor(() => {
      expect(JSON.parse(window.localStorage.getItem(PREFERENCES_KEY) ?? "{}")).toEqual({
        muted: true,
        volume: 0.7,
      });
    });
  });

  it("pauses on unmount and silently hides controls when the audio is unavailable", async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    const { container, unmount } = render(<BackgroundMusicControls />);

    fireEvent.click(screen.getByRole("button", { name: "Play background music" }));
    await waitFor(() => expect(play).toHaveBeenCalledOnce());
    fireEvent(window, new Event("pagehide"));
    expect(pause).toHaveBeenCalled();
    unmount();
    expect(pause).toHaveBeenCalled();

    const missingAudio = render(<BackgroundMusicControls />);
    const audio = missingAudio.container.querySelector("audio");
    if (!audio) throw new Error("Expected an audio element.");
    fireEvent.error(audio);
    expect(screen.queryByRole("button", { name: "Play background music" })).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
