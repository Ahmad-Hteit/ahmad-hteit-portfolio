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

---

# Update 2 (docs/UPDATE-2.md)

## 2026-12-06 · Checkpoint A: CV + AI key

**Done**
- **CV:** `_input/cv.pdf` was always there. The first build left it out on purpose because its header lists a phone
  number. It still does, and it still has no ET3 Labs role.
  - New `scripts/redact-cv.mjs` (MuPDF, dev dependency) deletes phone-like text from the page content. It is a real
    redaction, not a black box. Dates are kept, and `tel:` links are dropped.
  - `prepare-assets.mjs --cv` accepts any single `*.pdf` in `_input/` and runs it through the redaction.
  - Verified with pdftotext: no phone left, 643 of 647 words kept. The only links are mailto, LinkedIn and GitHub.
  - `profile.cv` is set again. Hero, nav, mobile menu, Contact and the chat contact block show "Download CV".
  - New `resume` intent ("cv", "resume", …) shows the ResumeCard. The AI route gets a `showResume` tool.
  - The production spec now asserts `/cv/Ahmad-Hteit-CV.pdf` returns 200 and `application/pdf`.
- **AI key:** it was in `.env.local` (`grep -c` → 1; `.env` doesn't exist).
  - Production had no variables. The key was piped from the file into `vercel env add ANTHROPIC_API_KEY production --sensitive` (Secret), so the value never appeared on screen.
  - Redeployed, since `aiEnabled` is computed at build time on the static page.
- **Verified on production:**
  - "Would Ahmad be a good fit for a fintech QA role?" got a tailored, fact-only answer: no fintech in the profile;
    Vanrise billing, SQL, k6 p95; suggests email.
  - The first answer was cut off (`finishReason: length`) because Haiku 5.5's thinking tokens count toward the
    350-token cap. Thinking is now disabled for Haiku (effort low). Re-run: `finishReason: stop`.
  - 500-character cap: an instruction placed after character 500 ("reply only BANANA") was ignored. The reply answered
    the first part.
  - Rate limit: 20 malformed POSTs → 400, then 429 from request 21. The limit runs before the body is parsed, so this
    test cost nothing.

## Design plan: "a night lab lit by its instruments"

**Color.** Ink #070A10 is the room. Panel #0E131C appears as glass at 60%. Line #1C2430. Chalk #ECEFF4. Mist #8A94A6.
Run #FFB224 is the **key light**, low and bottom-left. The new **ion #5CC8FF is the rim light**, high and top-right.
Pass and fail stay semantic.
**Type.** Unchanged: Martian Mono (display, wdth axis), Hanken Grotesk (body), Caveat (the one annotation).
**Layout.** Unchanged except the hero, which goes 7/5 → 6/6 so the chat card reads as an instrument panel beside the
name:
```
┌ nav glass ───────────────────────────────────────────────┐
│ Ahmad             │ ╭─ chat (conic amber→ion ring) ──╮ │
│ Hteit             │ │ ◉ Ahmad's assistant  ● AI·online│ │
│ ~~ breaks things  │ │ chips …                         │ │
│ role / bio / CTAs │ │ [ typewriter question … ] (→)   │ │
│                   │ ╰─────────────────────────────────╯ │
└───────────────────────────────────────────────────────────┘
⌜ corner brackets                                  ⌝  (≥1280)
⌞ web.spec.ts · 2/5                 Beirut 22:41 · a1b2c3d ⌟
```

**Principles**
1. **One light model.** The aurora puts amber bottom-left and ion top-right. Every glass border is a gradient on that
   same diagonal: amber at the bottom-left corner, ion at the top-right, line in between. The site looks lit from two
   real sources, not decorated.
2. **Ion means "live."** Ion appears only where something is happening or answering the visitor: pointer light,
   signals, focus rings, the open card, the AI status. Nothing static is ion.
3. **Spend boldness once.** The chat card is the bold element: rotating ring, power-on, typewriter. Everything else
   lights up only when the visitor touches it: card spotlights, reticle, photo tilt.
4. **The HUD only shows real state:** the current spec, run progress, Beirut time and the real commit sha. No fake
   numbers.

**Critique against the brief and the generic default**
- *Risk: glass on every surface becomes the SaaS-card kit* (identical cards, gradient washes). Change: the gradient
  border isn't uniform decoration. It is fixed to the light diagonal at very low alpha (ion 22%, amber 18%) and only
  brightens toward the pointer on interactive cards. No gradient fills, and radii keep their hierarchy (tile 16,
  card 20, device 28).
- *Risk: HUD corner brackets are sci-fi cosmetics.* Change: brackets are 14px hairlines at 35% mist, only at ≥ 1280px,
  and they frame the two readouts with real data. If a readout has no data (no commit sha locally), it shows "local",
  never a fake hash.
- *Risk: background noise competes with the copy.* Change: the aurora is CSS (cheap, and doubles as the reduced-motion
  static gradient). Pulses are few and short. Wireframes are ≤ 10% alpha and dim to 40% in the Journey and under
  reading sections. Grain is at 5%.
- *Risk: too many glowing things at once* (conic ring + aurora + fluid + reticle). Change: the conic ring rotates once
  every 10 s at low alpha and brightens only on hover/focus. The fluid uses `screen` blending at modest intensity. The
  reticle's glow is a single soft shadow-free halo (no drop shadows: glow = blurred background, not box-shadow).
- *Template chrome check:* no all-caps eyebrows (the `*.spec.ts` labels are already lowercase file names, not
  eyebrows). The HUD readout uses " · " separators because it is literally a status bar. That is the one allowed
  place; the photo readout is the second, as the update asks.

## 2026-12-06 · Design build + visual review

**Built:** background, cursor, chat card, portrait, InteractiveCard + Flip experience, project dialog, archive rows,
HUD, heading reveals, magnetic buttons. Details are in the commit and the report.

**Found while building**
- **Glass never blurred in Chrome, even before Update 2.** Lightning CSS keeps only `-webkit-backdrop-filter` when it
  is given a literal value. `backdrop-filter` now goes through a custom property (`--glass-filter`), so both
  declarations are emitted.
- **The chat send button's sweep escaped its button** (it had `btn-run` but no positioning). Fixed with
  `relative isolate`.
- **Experience called `ScrollTrigger.refresh()` on mount** (a full layout pass). It now refreshes only after a
  visitor opens or closes an entry.
- **Layout shift (CLS 0.044 → 0):** the chat power-on scan animated `top`. All scan lines (chat, cursor box, photo)
  now move by transform.
- **Lazy-loaded Flip and SplitText** (they only run after an interaction). Initial JS is 284 kB gzipped (278.6
  before Update 2).
- **Hover state without `:has()`:** `lib/interactive-card.ts` marks `data-hot`, which makes restyles cheaper.
- **Test change:** keyboard order is now nav → chat → hero CTAs. Update 2 puts the chat under the name, so the DOM
  order changed. The keyboard spec asserts the new order.

**Visual review** (a fresh reviewer compared `review/before` and `review/after`):
- **Verdict:** more premium and lab-like. The lighting and glass are restrained, and contrast holds. But the desktop
  hero got worse and the HUD added clutter.
- **What I fixed:**
  1. **Chat card dead band and detached link:** the card is content-sized (min 360px at xl) and "Currently building"
     sits 16px under it. On mobile the link comes after the CTAs (the wrapper is `display: contents`).
  2. **Greeting too large:** 34px mono → 22–24px sans.
  3. **Experience:** closed cards are 88% wide, not 860px (the open card still widens to the full column). Commit
     nodes are re-aligned to the title.
  4. **Portrait under-graded:** a stronger vignette and top darkening pull the light-grey studio backdrop toward ink,
     so the face carries the light. The corner brackets now read.
  5. **HUD:** both readouts sit at the bottom of the gutters and read the same direction. The clock stays because
     Update 2 asks for Beirut time + commit.
  6. **Ion as text:** typewriter carets are chalk now.
  7. **Journey dim:** the background drops to 22%, not 40%.
  8. **Mobile chat header truncated:** the mode status stacks under "Ahmad's assistant" below 640px.
- **Not changed:**
  - **Skill chips losing borders:** those chips weren't touched, so this is a misread.
  - **"Static ion dot":** that was the cursor at the screenshot's pointer position.

## 2026-12-07 · Release

- **Production verified:**
  - CV and AI mode work, and the fallback works (tested locally with an invalid key).
  - The suite gives 61/63 on the first run; the 2 boot-timing tests pass on rerun. CI is green.
  - The `@ai` smoke test passed.
- **Firewall:** Vercel's automatic DDoS mitigation challenged my IP for about 20 minutes after bursts of Lighthouse
  and Playwright traffic. Attack mode stayed off, nothing was changed, and it cleared on its own.
- **Lighthouse on production:**
  - Mobile median 82 (80/80/82/82/90), below the 85 budget. Desktop 94–95. Everything else is 100, and CLS is 0.
  - Root cause and next steps are in REPORT "Update 2".
- **Journey scroll:** mobile has 0 long tasks. Desktop has one 130 ms task when the pin engages (headless, software
  GL).
- **Final re-shoot** saved to `review/after/`.

---

# Update 3: fit and feel (started 2026-12-07)

Brief saved verbatim to `docs/UPDATE-3.md`; checklist in `docs/PLAN.md`.

## Baseline (production, pre-Update-3 build, 2026-12-07)
- Screens: `review/before-3/` (shoot.ts). Hero fit + frames: `review/before-3/hero-fit.md`, `review/before-3/frames.md`.
- Name-to-card gap (Chromium = WebKit = Firefox): 1024 61 · 1100 66 · 1280 79 · 1366 62 · 1440 30 · 1470 17 · 1512 −1 ·
  1536–2560 −10. Name past its column from 1470 (+7px) to +34px at ≥1536. Matches the brief's measurements.
- Primary button bottom: 1280×720 → 806, 1366×657 → 825, 1440×789 → 841 (all below the fold, all engines).
- backdrop-filter elements at 1440×900: 32 in every engine.
- Frame probe (scripts/frame-probe.ts; headless Chromium on the Intel Iris Xe GPU via D3D11 flags — without them it
  falls back to SwiftShader and measures the CPU instead; Playwright WebKit on Windows renders in software ≈ 11 fps,
  so its numbers only compare before/after):

| Engine | CPU | Phase | p50 | p95 | Longest frame | Long tasks > 50 ms (longest) |
|---|---|---|---|---|---|---|
| Chromium | 1× | scroll | 16.7 | 16.8 | 116.7 | 2 (90) |
| Chromium | 1× | hover | 16.7 | 16.8 | 33.3 | 0 |
| Chromium | 4× | scroll | 16.7 | 33.4 | 400.1 | 19 (121) |
| Chromium | 4× | hover | 16.7 | 50.0 | 100.0 | 24 (92) |
| WebKit | 1× | scroll | 87 | 107 | 134 | n/a |
| WebKit | 1× | hover | 92 | 108 | 125 | n/a |

## Build log
- Hero: `#hero` is an inline-size container; grid `minmax(0,1fr) clamp(380px,43%,540px)`, gap `clamp(40px,4cqi,80px)`,
  side by side from a 928px hero (text column ≥ 460px). Name in cqi of its own column: measured 3.575em per 5-letter
  line (0.715em per glyph, identical for every glyph, so scramble frames can't widen a line); 25cqi = 89% of the
  column; 19svh cap. Stacked keeps the phone scale (18.5cqi). Name + annotation share a fit-content box; the underline
  is sized in the name's em. `data-hero-ready` after fonts + the intro. Short screens (≤ 820px tall) tighten rhythm.
  Lightning CSS drops the `vw` fallback declaration because every target browser supports cqi/svh.
- Site audit: section titles, Contact heading, experience company names and Journey headings now use cqi inside
  `@container` page wrappers / the Journey stage; `(100vw − 1320px)` math → `100%`; dialog width `92%`.
- Gutter chrome (rail, HUD) only from 1408px (≥ 56px free gutter incl. a Windows scrollbar), and steps aside over the
  full-bleed Journey and Projects rail.
- QA: desktop-webkit + desktop-firefox projects, CI installs firefox; `tests/layout.spec.ts` (22 widths × 3 engines +
  3 short screens). Fixes it found: WebKit's "Desktop Safari" profile renders at DPR 2, where a 2560px frame takes
  > 500 ms in software and GSAP's lag smoothing stalled the intro → `lagSmoothing(0)` from the first frame (one
  real-time clock); Firefox logs GitHub's cookie refusal on the CI badge as a console error (test ignores that
  browser notice); Safari's Tab skips links (keyboard test checks buttons there).
- Glass budget: real blur only on the nav (`.glass-live`), chat card, project dialog shape and the open experience
  card; everything else is faux glass (panel 78–86% + diagonal gradient + baked grain, same gradient border).
  `-webkit-backdrop-filter` emitted, `isolation: isolate` on blurred surfaces, `prefers-reduced-transparency` removes
  blur. The rotating rings spin a transformed layer (no @property needed); `--lit` snaps without @property.
- One clock (`lib/frame.ts`): GSAP ticker drives Lenis, R3F (`frameloop="never"` + `advance`), fluid (dt ≤ 1/30, sleeps
  2 s after the last move or when hidden), cursor, spotlight, magnetic pull, photo tilt, progress bar, active section.
  One passive window pointermove. Lerps use `1 − (1 − k)^(dt·60)`.
- Cursor: dot + reticle via quickSetter; the locator box is SVG geometry (no CSS width/height/box-shadow per frame).
- Experience expand: no Flip size tween; fold-to-header clip, then translate + clip-path grow. Project dialog: clip-path.
- Lenis: lerp 0.1, wheelMultiplier 1, smoothWheel, syncTouch false, autoRaf false, `lenis/dist/lenis.css`;
  anchors via `lenis.scrollTo` with the header height and expo-out.
- ScrollTrigger: effects start after fonts + decoded images, one refresh after setup; `limitCallbacks`,
  `anticipatePin` + `fastScrollEnd` on both pins. WebGL: drei PerformanceMonitor, DPR 1.25 (0.75–1.5), fewer dots on
  decline, pulses fade above 1400 px/s. will-change only while the Journey is in view; `contain: layout paint` on
  cards and devices (layout only on the chat card: its nudge sits outside it).
- Hover tokens: in 180ms / out 280ms `cubic-bezier(0.22,1,0.36,1)`, press 90ms → 0.98; custom hover rules behind
  `(hover: hover) and (pointer: fine)`, touch gets `:active`.
- `?debug=fps` probe (`lib/fps-probe.ts`) + `scripts/frame-probe.ts` + `scripts/measure-hero.ts` + `scripts/shoot-sizes.ts`.

## Measuring and fixing (after the first build)
- Probe A/B found and fixed: forced style recalcs from rect reads (read phase in `lib/frame.ts`, −548 ms in a 4×
  hover trace); device paint containment = 350 ms stall (now layout only); per-panel grain slowed WebKit ~10%
  (removed); Journey `will-change` hints now go on a screen early; WebGL DPR capped at the screen's ratio; fluid
  pressure iterations 16 → 8 (4 on slow frames).
- Firefox on CI has no WebGL: the background threw and broke the page → WebGL check + error boundary.
- Project number badges had their own backdrop blur (7 elements) → removed. Count on production: 32 → 5.
- CI split into a matrix (five Playwright jobs) after one runner hit its 30-minute limit.

## Release (2026-12-08)
- Production: hero-fit sweep (`review/after-3/hero-fit.md`), layout spec 75/75, frame probe ×3, Lighthouse mobile
  96–99 / desktop 98–99, full suite (network timeouts re-run green). CI green. Details in `docs/REPORT.md` "Update 3".

## Follow-up: hover after opening and closing a card (2026-12-08)
- Reported: after opening and closing a project or an experience entry, hovering lagged behind the mouse.
- Cause 1: closing returns focus to the card (needed for keyboard users), and `.ic:focus-within` kept that card lit
  and lifted while the mouse moved on. With a mouse the card light now follows `:has(:focus-visible)` (keyboard focus
  only). Touch keeps `:focus-within`. Safari counts script focus after a mouse close as keyboard focus, so focus
  returned after a mouse close carries `data-quiet-focus` (`lib/quiet-focus.ts`) until the next key press.
- Cause 2: hover rects were re-measured only on scroll and resize, so cards that slid during an open/close (or the
  project rail still easing after a scroll) kept stale positions, and a resting mouse kept a stale target. `lib/frame.ts`
  now also bumps the layout epoch on body resize, the end of a CSS lift, inner scrolls, and every frame of the
  open/close and rail animations (`invalidateLayout`). Once the layout rests (100 ms), it asks `elementFromPoint` what is
  under the mouse. It doesn't re-target mid-scroll.
- Also fixed: the spotlight and cursor box sat 3px off when the card's lift finished after the fixed 0.25 s re-measure.
- `tests/hover.spec.ts` (3 tests, desktop engines): fails on the previous build, passes in Chromium, WebKit and Firefox.
  Full suite 189 passed. Frame probe: same as production within noise. Open/close then hover: p95 16.7–33 ms, 0 long
  tasks, on both builds; only the stuck card differed.
