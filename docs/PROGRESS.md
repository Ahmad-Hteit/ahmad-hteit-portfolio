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

## Phases 1–3 · hero, chrome, chat, boot, cursor, Journey, all sections

**Done**
- Chrome: pill nav (Motion `layoutId` active pill, hides on scroll down), mobile menu on a modal `<dialog>`
  (native focus trap + Esc), 2px progress bar, section rail ≥ 1280px with spec names and green ticks, skip link.
- Hero: split 7/5, status line, Martian Mono name with `wdth` 75 → 112.5 then ScrambleText on "Hteit", DrawSVG
  underline + Caveat note, lede with highlighted tools, meta row with live Beirut `<time>`, chat card, building card,
  CSS dot grid.
- Chat (scripted): 15 intents from C8.3 with token/synonym scoring, plural folding, Levenshtein ≤ 1 for 5+ letter
  words, ties by intent order; rich blocks; word-by-word reveal (instant under reduced motion); `aria-live` thread;
  Enter / Esc / "/" shortcuts; desktop grows to 70vh, mobile opens a full-screen sheet.
- Boot sequence (C7.1), locator cursor with Playwright locators + fluid trail (MIT port, `lib/fluid.ts`).
- Journey (C7.4): **the 3D stage shipped, no crossfade fallback needed.** Pinned CSS-3D stage (`perspective: 1600px`),
  one master timeline scrubbed at 0.8 with `labelsDirectional` snap, five real-HTML device screens each with its own
  time-based timeline (restart on enter, pause on leave), planted red failure on web.spec, HUD + station dots.
  Static stacked variant for reduced motion / coarse pointer with ≤ 4 cores (and the server render).
- About bento, Experience commit graph (DrawSVG scrubbed lanes, popping nodes, Motion layout expand with
  `aria-expanded`), Projects pinned horizontal rail ≥ 1024px / native snap below + archive, Skills matrix with
  "where I used it" panel, marquee, Contact with the green finish + copy-email toast, Footer.
- Project previews: `_input` screens for TwoWayTech OS, FlooringStack, Baladiya360; Playwright screenshot of
  https://deepseek-taupe-one.vercel.app (Ahmad's own page) for the DeepSeek chatbot; stylized previews for the three
  code-private projects. baladeya360.com still doesn't respond → no live link (TODO).

**Screenshot critique (review/, 390 + 1440) against C5**
1. Hero: the name carries the page, and amber stays rare (status dot, one CTA, note, progress bar). The right column
   leaves a void under the building card at 1440; acceptable, and the R3F field will fill it. Mobile name bumped
   to 17vw (it was timid at 56px).
2. Chat header read as one long heading. Split into "Hey, I'm Ahmad 👋" + a mist subline; the "Ahmad's assistant"
   label moved onto each reply.
3. Journey desktop: strong. The devices and captions line up on the 5/7 grid. Bug found: the transformed devices made the
   `overflow: hidden` stage scrollable sideways, so focusing a dot shifted everything left → `overflow: clip`.
4. Journey mobile: the steps panel didn't collapse (a Tailwind `flex` utility beat the component-layer rule), the HUD
   collided with the dots, and the terminal overflowed. Fixed: display moved into CSS, dots moved to a vertical rail at the top right,
   terminal 4:5 on small screens.
5. Section rail: invisible label spans intercepted clicks on the Journey dots at ≥ 1280px (found by the shoot
   script). Labels are now absolutely positioned; links are tick-sized.

**Content corrections made while building**
- Removed project stack chips the brief doesn't state (e.g. "Next.js" for TwoWayTech OS, "JavaScript" for k6).
- Contact copy limited to "Email is the fastest way to reach me."

## Phase 4 · ✅ Checkpoint 4
- R3F device-farm field (`components/hero/DeviceField.tsx`): about 6,000 points on desktop and 1,500 on mobile, a wave
  in the vertex shader, tilt on scroll, fog. Loads after first interaction + idle; paused offscreen or when the tab is
  hidden; unmounts below 45 fps.
- AI route `/api/chat` with AI SDK 7: `streamText` + `tool()` + `isStepCount`, `createUIMessageStreamResponse`; the
  client reads it with `parseJsonEventStream` + `readUIMessageStream` (APIs checked against the installed
  `ai@7.1.1` types). `CHAT_AI=off` forces scripted mode (the test suite uses it, so tests never call a paid API).
  **Not exercised live (that would be a paid action).**
- SEO set: OG image via `next/og`, loading a Martian Mono WOFF subset from Google Fonts at request time, with a default
  fallback.
- Test suite + CI. Bugs the suite found and fixed:
  - `sr-only` spans escaped the projects rail and widened the page at 360 px
  - the static Journey overflowed on CI's 4-core phones
  - marquee contrast was too low
  - the "AH" link's accessible name didn't include its visible text
  - the chat form had no focus ring
  - typo scoring was wrong
  - Journey snapping couldn't rest at "5 passed"

## Phase 5 · release
- **Lighthouse root cause:** the projects rail (`snap-mandatory` + padding) snapped to scrollLeft 16 on load. Chrome
  stops recording LCP after any scroll, so it reported LCP ≈ 4 s. Fixed with `scroll-padding`.
- Also: `main` no longer creates a stacking context; scroll FX are gated on first interaction; per-letter scramble.
- Production Lighthouse: mobile 91/100/100/100 (LCP 1.1 s, TBT 300 ms, CLS 0); desktop 98/100/100/100.
- Independent reviewer (fresh agent) top 10: 8 fixed. The CV gap is deliberate (phone number). The live GitHub badge
  was kept.
- web-design-guidelines review: fixed transition-all, scroll-margin, balanced headings, touch-action, tap highlight,
  `translate="no"`, input name, overscroll containment and safe areas. I deliberately did not follow "Title Case" or
  "avoid first person", because C5's voice rules win.
- vercel-react-best-practices review: no high-impact issues. The remaining note is that content is bundled into
  client components (part of the JS-budget gap).
- Playwright against production: 48/48.
- Last two CI fixes, both for slow headless WebKit on CI: the boot overlay could flash back on very late hydration, and
  the hand-off now uses a plain timer, so it never depends on animation frames. CI is green.
- Initial JS 278.6 kB gz (budget about 230). Reason and next step are in docs/REPORT.md.

**Done.** See docs/REPORT.md.
