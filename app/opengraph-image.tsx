import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";

export const alt = `${profile.name}: ${profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Fetch a TTF/WOFF of Martian Mono for Satori (it can't read woff2). Falls back to the default font. */
async function loadFont(weight: number, text: string): Promise<ArrayBuffer | null> {
  try {
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=Martian+Mono:wght@${weight}&text=${encodeURIComponent(text)}`, {
        // An older UA makes Google Fonts serve TTF instead of woff2.
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 6.1) AppleWebKit/534.30 (KHTML, like Gecko) Safari/534.30" },
      })
    ).text();
    const url = css.match(/src: url\(([^)]+)\) format\('(?:truetype|opentype|woff)'\)/)?.[1];
    if (!url) return null;
    return await (await fetch(url)).arrayBuffer();
  } catch {
    return null;
  }
}

export default async function OpengraphImage() {
  const role = "QA automation engineer and software developer · Beirut";
  const spec = "6 passed · tested by its own Playwright suite";
  const [bold, regular] = await Promise.all([loadFont(800, profile.name), loadFont(400, role + spec + profile.now.text)]);
  const fonts = [
    ...(bold ? [{ name: "Martian", data: bold, weight: 800 as const, style: "normal" as const }] : []),
    ...(regular ? [{ name: "Martian", data: regular, weight: 400 as const, style: "normal" as const }] : []),
  ];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#070A10",
          color: "#ECEFF4",
          padding: "72px 80px",
          fontFamily: fonts.length ? "Martian" : "monospace",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 24, color: "#8A94A6" }}>
          <div style={{ width: 12, height: 12, borderRadius: 999, background: "#FFB224" }} />
          {profile.now.text}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 112, fontWeight: 800, lineHeight: 1, letterSpacing: -4 }}>{profile.name}</div>
          <div style={{ marginTop: 28, fontSize: 26, color: "#8A94A6" }}>{role}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", width: "100%", height: 6, background: "#1C2430", borderRadius: 999 }}>
            <div style={{ width: "100%", height: 6, background: "#FFB224", borderRadius: 999 }} />
          </div>
          <div style={{ fontSize: 22, color: "#2BD67B" }}>{spec}</div>
        </div>
      </div>
    ),
    { ...size, fonts: fonts.length ? fonts : undefined },
  );
}
