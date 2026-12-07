"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useMediaQuery } from "@/lib/use-reduced-motion";
import { GUTTER_QUERY } from "@/lib/site";

const Hud = dynamic(() => import("./Hud").then((m) => m.Hud), { ssr: false });

/**
 * The HUD is decorative and lives in the side gutters, so it only mounts when they are at least 56px wide
 * (lib/site.ts GUTTER_QUERY): client-side, after idle, never on phones or 1280–1400px laptops.
 */
export function HudLoader({ commit }: { commit: string }) {
  const wide = useMediaQuery(GUTTER_QUERY, false);
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    if (!wide) return;
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300));
    const id = ric(() => setIdle(true), { timeout: 2500 }) as number;
    return () => window.cancelIdleCallback?.(id);
  }, [wide]);
  return wide && idle ? <Hud commit={commit} /> : null;
}
