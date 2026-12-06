# Progress log

## 2026-12-06 · Phase 0

**Done**
- Prereqs: Node v26.14.0, npm 11.21.3, git 2.56.1, gh logged in as `Ahmad-Hteit`, Vercel logged in as `ahmad-hteit`.
- `.env.local` contains `ANTHROPIC_API_KEY` (checked with `grep -c`, value never read) → AI chat mode will be built in Phase 4.
- npm versions confirmed (2026-12-06): next 16.5.0, react 19.3.1, tailwindcss 4.3.5, gsap 3.15.1, @gsap/react 2.1.2,
  lenis 1.3.30, motion 15.0.1, three 0.187.0, @react-three/fiber 9.8.2, @react-three/drei 10.7.9, ai 7.1.1,
  @ai-sdk/anthropic 4.0.115, @ai-sdk/react 4.0.196, zod 4.6.7, @playwright/test 1.65.2, @axe-core/playwright 4.14.1,
  @vercel/analytics 2.0.1, @vercel/speed-insights 2.1.1.

**Decisions / deviations**
- The brief lives at `_input/PORTFOLIO_BRIEF.md`, not the root. It's covered by the `_input/` ignore rule anyway.
- Inputs differ from Part A's naming: avatar is `_input/avatar` (PNG with no extension); screenshots sit directly in
  `_input/` with descriptive names (e.g. `twowaytech-os-dashbaord.png`) rather than `_input/screens/<slug>.png`.
  Mapped: twowaytech-os ← `twowaytech-os-dashbaord.png`, flooringstack ← `flooringstack-dashboard.png`,
  baladiya360 ← `baladiya360-page.png`. Extra screens copied too for possible use.
- chrome-devtools MCP failed to connect (timeout) → Lighthouse CLI for performance checks.

**Next**
- Scaffold, deps, content, first deploy.

### Phase 0 complete · ✅ Checkpoint 0
- Production: **https://ahmad-hteit.vercel.app** (200). Repo: https://github.com/Ahmad-Hteit/ahmad-hteit-portfolio
- `vercel link --yes --project ahmad-hteit` created the project and connected the GitHub repo in the same step,
  so pushes to `main` deploy. (Team: ahmad-hts-projects.)
- Scaffold: `create-next-app@16.5.0` (Turbopack, `@tailwindcss/turbopack`, `cacheComponents: true` by default in 16.5).
  Its own `npm install` hung on the slow registry, so it was killed and deps installed manually; the first
  manual install died with ECONNRESET after 25 min, a retry with `--prefer-offline --maxsockets=6` worked in 1 min.
- Assets: photo → `public/images/ahmad.webp`, avatar → `public/images/avatar.webp`, three product screens →
  `public/projects/*.webp` via `scripts/prepare-assets.mjs` (sharp).

**Decisions / fallbacks**
- **CV not published.** `_input/cv.pdf` has a phone number (+961 …) in its header, which C1 forbids on the site, and
  it doesn't have the ET3 Labs role yet. `profile.cv = null` (all CV buttons hide, the chat stops offering it) with a
  `TODO(Ahmad)`. `prepare-assets.mjs` only copies the CV with `--cv`.
- Lenis runs from the core `Lenis` class in a sibling component (`components/providers/SmoothScroll.tsx`) instead of
  wrapping the page in `<ReactLenis>`: toggling reduced motion after hydration would otherwise remount the whole page.
  Same GSAP ticker sync (`lenis.on('scroll', ScrollTrigger.update)`, `gsap.ticker.add`, `lagSmoothing(0)`, `autoRaf: false`).
- Motion uses `LazyMotion` + `m.*` with `domMax` loaded async, to keep the initial bundle small.
- Boot overlay is server-rendered and shown by CSS when an inline head script sets `html[data-boot]` (first visit
  per session, motion allowed). Lines reveal with CSS delays, so it never waits on hydration; JS does the handoff.
- Git commits use the machine's configured identity (TwoWayTech).

**Next:** Phase 1 screenshots + critique, then Phase 3 sections.
