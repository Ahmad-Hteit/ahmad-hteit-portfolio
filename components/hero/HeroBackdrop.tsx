"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useFxReady } from "@/lib/fx-ready";

const DeviceField = dynamic(() => import("./DeviceField"), { ssr: false });

/**
 * CSS dot grid (always painted, and the fallback) plus the R3F device-farm field, which loads only after the
 * visitor first interacts and the page is idle, never under reduced motion, never with Save-Data, and unmounts if it can't hold 45 fps.
 */
export function HeroBackdrop() {
  const reduced = useReducedMotion();
  const fx = useFxReady();
  const [load, setLoad] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (reduced || !fx) return;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (nav.connection?.saveData) return;
    let idle = 0;
    let timer = 0;
    const start = () => {
      const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1));
      idle = ric(() => setLoad(true), { timeout: 4000 }) as number;
    };
    // Wait for the load event plus a beat, so the field never competes with LCP or hydration.
    const onLoad = () => {
      timer = window.setTimeout(start, 1200);
    };
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });
    return () => {
      window.removeEventListener("load", onLoad);
      window.clearTimeout(timer);
      window.cancelIdleCallback?.(idle);
    };
  }, [reduced, fx]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className={`dot-grid absolute inset-0 transition-opacity duration-1000 ${load && !failed ? "opacity-30" : ""}`} />
      <div
        className="absolute top-[8%] right-[-10%] h-[70%] w-[60%] rounded-full opacity-60 blur-3xl"
        style={{ background: "radial-gradient(closest-side, rgba(120,150,200,0.06), transparent)" }}
      />
      {load && !failed && !reduced && (
        <div className="absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent,#000_30%,#000_70%,transparent)]">
          <DeviceField onFallback={() => setFailed(true)} />
        </div>
      )}
    </div>
  );
}
