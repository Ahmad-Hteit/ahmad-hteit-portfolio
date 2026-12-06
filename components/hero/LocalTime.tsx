"use client";

import { useEffect, useState } from "react";
import { profile } from "@/content/profile";

function format(d: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: profile.location.timezone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
}

/** Live local time for Beirut, updated on the minute. Renders a fixed-width placeholder on the server. */
export function LocalTime({ className = "" }: { className?: string }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const d = new Date();
      setNow(d);
      timer = setTimeout(tick, 60_000 - (d.getSeconds() * 1000 + d.getMilliseconds()) + 50);
    };
    tick();
    return () => clearTimeout(timer);
  }, []);

  return (
    <time
      dateTime={now ? now.toISOString() : undefined}
      className={`inline-block min-w-[5ch] tabular-nums ${className}`}
      suppressHydrationWarning
    >
      {now ? format(now) : "--:--"}
    </time>
  );
}
