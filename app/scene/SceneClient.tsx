"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import MonitorDisplay from "../components/MonitorDisplay";
import {
  MONITOR_EXIT_TOTAL_MS,
  readAnimationSequence,
  shouldIgnoreGlobalKeyEvent,
  type MonitorScene,
} from "../lib/monitor";

type SceneClientProps = {
  scene: MonitorScene;
  revealMode: "all" | "step";
};

export default function SceneClient({ scene, revealMode }: SceneClientProps) {
  const router = useRouter();
  const exitTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isExitingRef = useRef(false);
  const [isExiting, setIsExiting] = useState(false);
  const [visibleTextCount, setVisibleTextCount] = useState(revealMode === "step" ? 0 : 3);
  // Deterministic SSR baseline; the stored sequence index is applied after mount
  // so the server-rendered animation classes match what hydrates on the client.
  const [animationSetIndex, setAnimationSetIndex] = useState(0);

  useEffect(() => {
    // Bridges SSR baseline → client-only stored value; fires once on mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAnimationSetIndex(readAnimationSequence());
  }, []);

  useEffect(() => {
    return () => {
      if (exitTimeoutRef.current !== null) {
        clearTimeout(exitTimeoutRef.current);
        exitTimeoutRef.current = null;
      }
      isExitingRef.current = false;
    };
  }, []);

  const navigateHome = useCallback(() => {
    exitTimeoutRef.current = null;
    router.push("/");
  }, [router]);

  const startExit = useCallback(() => {
    if (isExitingRef.current) {
      return;
    }

    isExitingRef.current = true;
    setIsExiting(true);
    exitTimeoutRef.current = setTimeout(navigateHome, MONITOR_EXIT_TOTAL_MS);
  }, [navigateHome]);

  useEffect(() => {
    router.prefetch("/");

    const handleKeyDown = (event: KeyboardEvent) => {
      if (shouldIgnoreGlobalKeyEvent(event)) {
        return;
      }

      const key = event.key.toLowerCase();
      const isAKey = key === "a" || event.code === "KeyA";

      if (revealMode === "step") {
        const isJKey = key === "j" || event.code === "KeyJ";
        const isKKey = key === "k" || event.code === "KeyK";

        if (isJKey) {
          event.preventDefault();
          setVisibleTextCount((current) => Math.min(3, current + 1));
          return;
        }

        if (isKKey) {
          event.preventDefault();
          setVisibleTextCount((current) => Math.max(0, current - 1));
          return;
        }
      }

      if (!isAKey) {
        return;
      }

      event.preventDefault();
      startExit();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [revealMode, router, startExit]);

  return (
    <MonitorDisplay
      isExiting={isExiting}
      animationSetIndex={animationSetIndex}
      visibleTextCount={visibleTextCount}
      monitors={scene}
    />
  );
}
