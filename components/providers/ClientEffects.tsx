"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { initInteractiveCards } from "@/lib/interactive-card";
import { initMagnetic } from "@/lib/magnetic";
import { useFinePointer } from "@/lib/use-reduced-motion";
import { SmoothScroll } from "./SmoothScroll";

const Cursor = dynamic(() => import("@/components/cursor/Cursor"), { ssr: false });

/** Client-only effects. The cursor, fluid trail, card lights and magnetic buttons run only for a fine pointer with motion allowed. */
export function ClientEffects() {
  const fine = useFinePointer();
  // ?debug=fps: frame-time probe (lib/fps-probe.ts), loaded only when asked for.
  useEffect(() => {
    if (!new URLSearchParams(location.search).has("debug", "fps")) return;
    void import("@/lib/fps-probe").then((m) => m.startFpsProbe());
  }, []);
  useEffect(() => {
    if (!fine) return;
    const offCards = initInteractiveCards();
    const offMagnetic = initMagnetic();
    return () => {
      offCards();
      offMagnetic();
    };
  }, [fine]);
  return (
    <>
      <SmoothScroll />
      {fine && <Cursor />}
    </>
  );
}
