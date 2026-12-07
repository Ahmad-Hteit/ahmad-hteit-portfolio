/** Site URL, resolved in the order the brief asks for (C9). */
export function siteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

/**
 * Side-gutter chrome (section rail, HUD readouts) needs ≥ 56px of free gutter: (clientWidth − 1320) / 2 + 24 ≥ 56,
 * so clientWidth ≥ 1384. Media queries include a classic scrollbar (~17px on Windows), hence 1408px.
 * Mirrors `.gutter-chrome` in globals.css.
 */
export const GUTTER_QUERY = "(min-width: 1408px)";
