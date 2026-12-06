"use client";

import dynamic from "next/dynamic";
import { useFinePointer } from "@/lib/use-reduced-motion";
import { SmoothScroll } from "./SmoothScroll";

const Cursor = dynamic(() => import("@/components/cursor/Cursor"), { ssr: false });

/** Client-only effects. The cursor and fluid trail load only for a fine pointer with motion allowed. */
export function ClientEffects() {
  const fine = useFinePointer();
  return (
    <>
      <SmoothScroll />
      {fine && <Cursor />}
    </>
  );
}
