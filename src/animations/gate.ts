"use client";

import { useEffect, useState, type RefObject } from "react";
import { useInView } from "motion/react";

/**
 * While the build replay runs (<html class="building">), every block on the
 * page waits for an agent to "build" it. These hooks hold an element's
 * entrance animation until its block is built, so the reveal plays in front
 * of the viewer instead of behind a placeholder. Outside the replay they are
 * plain in-view checks.
 */
export const TOUR_EVENT = "tour:change";
/** Sent when the replay has played to its end, not when it was skipped. */
export const TOUR_DONE = "tour:done";

export function useBuilt(ref: RefObject<Element | null>) {
  const [built, setBuilt] = useState(true);
  useEffect(() => {
    const check = () => {
      if (!document.documentElement.classList.contains("building")) return true;
      const block = ref.current?.closest("[data-b]");
      return !!block && block.classList.contains("built");
    };
    const update = () => setBuilt(check());
    update();
    window.addEventListener(TOUR_EVENT, update);
    return () => window.removeEventListener(TOUR_EVENT, update);
  }, [ref]);
  return built;
}

type InViewOptions = Parameters<typeof useInView>[1];

export function useGatedInView(ref: RefObject<Element | null>, options?: InViewOptions) {
  const inView = useInView(ref, options);
  const built = useBuilt(ref);
  return inView && built;
}
