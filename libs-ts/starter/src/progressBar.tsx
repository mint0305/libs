import { useProgress } from "@bprogress/react";
import { useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";

/**
 * Headless component that bridges TanStack Router navigation state
 * to the BProgress top-of-page loading bar.
 * Must be rendered inside a <ProgressProvider> (included in AppProviders).
 */
export function RouterProgressBar() {
  const { start, stop } = useProgress();
  const isLoading = useRouterState({ select: (s) => s.isLoading });

  useEffect(() => {
    if (isLoading) {
      start();
    } else {
      stop();
    }
  }, [isLoading, start, stop]);

  return null;
}
