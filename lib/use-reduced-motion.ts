"use client";

import { useSyncExternalStore } from "react";

function subscribeQuery(query: string) {
  return (cb: () => void) => {
    const mql = window.matchMedia(query);
    mql.addEventListener("change", cb);
    return () => mql.removeEventListener("change", cb);
  };
}

/** Live media-query state. Returns `serverValue` during SSR and hydration. */
export function useMediaQuery(query: string, serverValue = false) {
  return useSyncExternalStore(
    subscribeQuery(query),
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

/** True when the visitor asked for reduced motion. Server render assumes reduced (the calm, static variant). */
export function useReducedMotion() {
  return useMediaQuery("(prefers-reduced-motion: reduce)", true);
}

/** Desktop pointer with motion allowed: the only case where the custom cursor and fluid trail run. */
export function useFinePointer() {
  return useMediaQuery("(pointer: fine) and (prefers-reduced-motion: no-preference)", false);
}
