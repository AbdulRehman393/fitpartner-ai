import { useEffect, useRef, useState } from "react";
import { Pause, Play, Settings2, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";

const AUDIO_SOURCE = "/audio/fitness-background.mp3";
const PREFERENCES_KEY = "fitpartner-ai:background-music";
const DEFAULT_VOLUME = 0.35;

interface MusicPreferences {
  muted: boolean;
  volume: number;
}

const defaultPreferences: MusicPreferences = {
  muted: false,
  volume: DEFAULT_VOLUME,
};

function readPreferences(): MusicPreferences {
  try {
    const stored = window.localStorage.getItem(PREFERENCES_KEY);
    if (!stored) return defaultPreferences;

    const parsed: unknown = JSON.parse(stored);
    if (!parsed || typeof parsed !== "object") return defaultPreferences;

    const value = parsed as Partial<MusicPreferences>;
    return {
      muted: typeof value.muted === "boolean" ? value.muted : defaultPreferences.muted,
      volume:
        typeof value.volume === "number" && Number.isFinite(value.volume)
          ? Math.min(1, Math.max(0, value.volume))
          : defaultPreferences.volume,
    };
  } catch (error) {
    console.warn("Unable to load background music preferences.", error);
    return defaultPreferences;
  }
}

function savePreferences(preferences: MusicPreferences): void {
  try {
    window.localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
  } catch (error) {
    console.warn("Unable to save background music preferences.", error);
  }
}

export function BackgroundMusicControls() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [available, setAvailable] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [preferences, setPreferences] = useState(defaultPreferences);
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    setPreferences(readPreferences());
    setPreferencesLoaded(true);
  }, []);

  useEffect(() => {
    if (!preferencesLoaded) return;

    const audio = audioRef.current;
    if (audio) {
      audio.volume = preferences.volume;
      audio.muted = preferences.muted;
    }
    savePreferences(preferences);
  }, [preferences, preferencesLoaded]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const pauseAudio = () => {
      audio.pause();
      setIsPlaying(false);
    };
    const pauseWhenHidden = () => {
      if (document.visibilityState === "hidden") pauseAudio();
    };

    window.addEventListener("pagehide", pauseAudio);
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => {
      window.removeEventListener("pagehide", pauseAudio);
      document.removeEventListener("visibilitychange", pauseWhenHidden);
      audio.pause();
    };
  }, []);

  if (!available) return null;

  const togglePlayback = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
      if (audio.error) setAvailable(false);
    }
  };

  return (
    <div className="flex shrink-0 items-center gap-1">
      <audio
        ref={audioRef}
        src={AUDIO_SOURCE}
        preload="none"
        loop
        onError={() => {
          setIsPlaying(false);
          setAvailable(false);
        }}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={isPlaying ? "Pause background music" : "Play background music"}
        aria-pressed={isPlaying}
        onClick={() => void togglePlayback()}
      >
        {isPlaying ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
      </Button>
      <div className="relative">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Music settings"
          aria-expanded={settingsOpen}
          aria-controls="background-music-settings"
          onClick={() => setSettingsOpen((open) => !open)}
        >
          <Settings2 aria-hidden="true" className="size-4" />
        </Button>
        <div
          id="background-music-settings"
          hidden={!settingsOpen}
          className="absolute right-0 top-full z-50 mt-2 w-56 rounded-2xl border bg-popover p-3 text-popover-foreground shadow-lg"
        >
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="w-full justify-start"
            aria-label={preferences.muted ? "Unmute background music" : "Mute background music"}
            aria-pressed={preferences.muted}
            onClick={() => setPreferences((current) => ({ ...current, muted: !current.muted }))}
          >
            {preferences.muted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
            {preferences.muted ? "Unmute" : "Mute"}
          </Button>
          <label
            htmlFor="background-music-volume"
            className="mt-3 block text-xs font-medium text-muted-foreground"
          >
            Volume
          </label>
          <div className="mt-2 flex items-center gap-3">
            <input
              id="background-music-volume"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={preferences.volume}
              aria-valuetext={`${Math.round(preferences.volume * 100)}%`}
              onChange={(event) => {
                const volume = Number(event.currentTarget.value);
                setPreferences((current) => ({
                  ...current,
                  volume,
                }));
              }}
              className="h-2 w-full cursor-pointer accent-primary focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
            />
            <span className="w-9 text-right text-xs tabular-nums text-muted-foreground">
              {Math.round(preferences.volume * 100)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
