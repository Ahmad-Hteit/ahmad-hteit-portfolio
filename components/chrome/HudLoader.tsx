"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useMediaQuery } from "@/lib/use-reduced-motion";

const Hud = dynamic(() => import("./Hud").then((m) => m.Hud), { ssr: false });

/** The HUD is decorative and desktop-only (≥ 1280px): it mounts client-side after idle, never on phones. */
export function HudLoader({ commit }: { commit: string }) {
  const wide = useMediaQuery("(min-width: 1280px)", false);
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    if (!wide) return;
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300));
    const id = ric(() => setIdle(true), { timeout: 2500 }) as number;
    return () => window.cancelIdleCallback?.(id);
  }, [wide]);
  return wide && idle ? <Hud commit={commit} /> : null;
}
