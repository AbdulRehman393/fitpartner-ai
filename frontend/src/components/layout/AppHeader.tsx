import { Link, useNavigate } from "@tanstack/react-router";
import { useSyncExternalStore } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { BackgroundMusicControls } from "@/components/layout/BackgroundMusicControls";
import { useAppState } from "@/hooks/use-app-state";
import { authService } from "@/lib/api/services";
import { getAccessToken, subscribeToAuthSession } from "@/lib/api/auth-session";
import { GOAL_LABELS } from "@/lib/labels";

export function AppHeader() {
  const { profile } = useAppState();
  const navigate = useNavigate();
  const isAuthenticated = useSyncExternalStore(
    subscribeToAuthSession,
    () => Boolean(getAccessToken()),
    () => false,
  );
  const initial = profile.name.trim().charAt(0).toUpperCase() || "F";

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur-md md:px-8">
      <SidebarTrigger className="size-10 rounded-xl" aria-label="Toggle navigation" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">Hi, {profile.name}</p>
        <p className="truncate text-xs text-muted-foreground">Goal: {GOAL_LABELS[profile.goal]}</p>
      </div>
      {!profile.assessed && (
        <Badge
          variant="outline"
          className="hidden shrink-0 border-warning/50 text-warning sm:inline-flex"
        >
          Sample profile
        </Badge>
      )}
      <BackgroundMusicControls />
      {isAuthenticated ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="shrink-0 rounded-full"
          onClick={() => {
            authService.logout();
            void navigate({ to: "/login" });
          }}
        >
          Log out
        </Button>
      ) : (
        <Button asChild variant="outline" size="sm" className="shrink-0 rounded-full">
          <Link to="/login">Log in</Link>
        </Button>
      )}
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-primary"
      >
        {initial}
      </span>
    </header>
  );
}
