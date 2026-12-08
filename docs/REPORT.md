# Final report · Ahmad Hteit portfolio

Built and shipped 2026-12-06.

## 1. URLs

- **Production:** https://ahmad-hteit.vercel.app (the exact target name was available)
- **Repo:** https://github.com/Ahmad-Hteit/ahmad-hteit-portfolio (public). Vercel is connected, so every push to `main`
  deploys to production.

## 2. CI, Lighthouse, tests

**CI: green.** The latest run on `main` passed (https://github.com/Ahmad-Hteit/ahmad-hteit-portfolio/actions/workflows/e2e.yml). The GitHub Actions `e2e` workflow (Node 24, `npm ci`, Chromium + WebKit, typecheck, lint, build, all three
Playwright projects, HTML report uploaded as an artifact). The badge is in the README and the footer.

**Lighthouse on production** (Lighthouse 13.6 CLI, Playwright's Chromium, `https://ahmad-hteit.vercel.app/`):

| | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| Mobile | **91** | **100** | **100** | **100** | 1.1 s | 0 | 300 ms |
| Desktop | **98** | **100** | **100** | **100** | 0.3 s | 0 | 130 ms |

Targets were ≥ 85 / ≥ 95 / ≥ 95 / 100, so all are met.

**Playwright:** 16 tests × 3 projects (`desktop-chromium`, `mobile-chromium` Pixel 7, `mobile-webkit` iPhone 15) =
48 tests.
- **48/48 pass locally** and **48/48 pass against production** (`BASE_URL=https://ahmad-hteit.vercel.app npx playwright test`).
- The six `@boot` titles in the boot sequence are real tests: hero renders, works on a 360px screen, keyboard reachable,
  no console errors, chat answers, ships to production.
- Extra coverage:
  - axe with and without reduced motion
  - the reduced-motion static Journey
  - the boot shows once per session, and any key skips it
  - the Journey HUD runs from 1/5 to "5 passed", and the locator highlight lands on its target
  - chat typo tolerance, and a pointer tap on the mobile chat's close button
  - no phone number anywhere in the page HTML

## 3. What shipped, and which fallbacks were used

**Shipped as specified:**
- **Boot sequence:** runs ≤ 2.2 s, once per session, skippable with any key or click, never shown under reduced motion.
  It is painted by CSS before hydration.
- **Hero:**
  - split 7/5 layout
  - `wdth` 75 → 112.5, then ScrambleText on "Hteit", then a DrawSVG underline and the Caveat note
  - live Beirut `<time>`
  - chat card
- **Locator cursor:** shows real Playwright locators, plus the MIT-ported fluid trail.
- **The Journey:** the full **CSS-3D pinned stage. No crossfade fallback was needed.**
  - five real-HTML device screens, each with its own time-based animation
  - the one planted red failure
  - HUD and station dots
  - mobile variant, plus a static variant for reduced motion and low-power phones
- **Sections:**
  - About bento
  - Experience commit graph (scrubbed DrawSVG lanes, expandable entries)
  - Projects: a pinned horizontal rail at ≥ 1024px, native swipe below, plus the archive
  - Skills test matrix with a "where I used it" panel, then the marquee
  - Contact with the green finish and the copy-email toast
  - Footer with the CI badge
- **R3F device-farm backdrop:** lazy, paused offscreen, falls back to the CSS dot grid below 45 fps.
- **SEO:** metadata, canonical, OG image (`next/og`, Martian Mono, amber run bar), `icon.svg`, sitemap, robots, and
  Person JSON-LD.
- **AI chat route** `/api/chat`, built with AI SDK 7:
  - tools return the chat's rich blocks
  - only the last 8 messages are sent, input is capped at 500 characters, `maxOutputTokens` is 350
  - best-effort limit of 20 requests per IP per hour
  - falls back silently to the scripted engine on any error

**Deviations and fallbacks (all logged in docs/PROGRESS.md):**
- **The CV is not published.** `_input/cv.pdf` has a phone number in its header, and C1 forbids one on the site. It
  also lacks the ET3 Labs role. `profile.cv` is `null`, so every "Download CV" button is hidden and the chat doesn't
  offer the CV. See TODOs below.
- **AI mode is built but was not exercised live.** Calling it would have spent your API credit (a paid action). It is
  type-checked against the installed `ai@7.1.1` types. Production has no key, so the chat runs in scripted mode.
- **Lenis:** it runs from the core `Lenis` class in a sibling component instead of wrapping the page in `<ReactLenis>`.
  Toggling reduced motion would otherwise remount the whole page. The GSAP-ticker sync is exactly as the brief says.
- **Scroll effects start on first interaction.** That covers ScrollTrigger setups, the Journey stage, Lenis and the
  R3F field. Until the first scroll, touch, key or pointer move, every section renders statically in its final state.
  This took mobile TBT from about 700 ms to 300 ms.
- **The boot overlay is 88% opaque, not solid.** A solid full-screen layer stopped Chrome from painting the hero
  underneath.
- **Flip isn't registered.** Nothing used it, and dropping it saved about 9 kB.
- **The biggest performance bug:** the projects rail's `scroll-snap: mandatory` snapped to 16 px on load. Chrome stops
  recording LCP after any scroll, so LCP was measured at about 4 s. Matching `scroll-padding` fixed it, and mobile
  performance went from 69 to 94.

**Quality bars not fully met:**
- **Initial JS is 278.6 kB gzipped**, against the brief's "about 230 kB".
  - About 157 kB of that is the Next 16 + React 19 runtime alone.
  - The rest is GSAP + ScrollTrigger (about 45 kB), Motion's base (about 12 kB), Lenis, and the app plus its content.
  - Lazy chunks don't count: three/R3F, the fluid trail and cursor, the chat's rich blocks and the AI client.
  - Getting under 230 would mean moving all scroll machinery into a post-interaction chunk (the next step below).
  - Lighthouse mobile is still 91, so I stopped there rather than run over the time box.
- **"No long tasks over 50 ms while scrubbing":** not measured with a trace. chrome-devtools MCP failed to connect.
  The Journey animates transforms and opacity only, and the scripted scrolling test is smooth.

**Independent review:** a fresh agent audited the live site against C5/C9 and listed 10 issues.
- **Fixed:**
  - the mobile chat's close button was covered by the header
  - the Journey highlight was offset by about 168 px
  - devices covered captions on short iPhone screens
  - tapping skill chips on mobile selected the wrong chip
  - the station dots overlapped the section rail
  - the project previews looked like skeleton loaders and screenshots were cropped badly
  - Experience button names ran words together
  - one archive row was misaligned
  - a handful of smaller items (green HUD bar, 44 px dots, contact heading on the type scale, etc.)
- **Not changed:**
  - CV: deliberately, see above
  - the footer badge is GitHub's live badge, so it turns red if CI fails. That's honest, and it's what C6.9 asks for.

## 4. Every `TODO(Ahmad)`

All of these are in `content/profile.ts`:

| Line | What to confirm or do |
|---|---|
| 28 | Official company name "ET3 Labs" |
| 30 | Availability wording ("Open to collaboration") |
| 44 | **CV:** add a version with no phone number that includes ET3 Labs as `_input/cv.pdf`, run `node scripts/prepare-assets.mjs --cv`, then set `cv: "/cv/Ahmad-Hteit-CV.pdf"` |
| 79 | ET3 Labs exact job title |
| 80 | ET3 Labs start month |
| 81 | ET3 Labs city or remote |
| 87 | Other ET3 tools (Appium Inspector, ADB, device cloud), only if true |
| 95 | Publicis Groupe end month, or "Present". Your CV says "Sep 2025 – Present" |
| 140 | TwoWayTech title ("Founder") |
| 141 | TwoWayTech start year |
| 186 | "FlooringStack" vs "Flooring Suite": pick one name |
| 199 | "Baladiya360" vs "baladeya": pick one spelling |
| 200 | baladeya360.com didn't load. Add `live` back once it's up |
| 217, 230, 242 | Make `playwright-automation`, `k6-performance-testing` and `storypilot` public, then set `isPublic: true` |
| 314 | Other mobile testing tools |
| 406 | Switch the Appium snippet language if ET3 Labs uses Java or Python |

## 5. How to edit content

Change `content/profile.ts` (and `content/chat.ts` for the chat's scripted answers), commit and push to `main`. Vercel
redeploys and CI re-runs the suite.

## 6. How to turn on the AI chat

Run these yourself, so your key never passes through anyone else:

```powershell
vercel env add ANTHROPIC_API_KEY production   # paste the key when prompted
vercel deploy --prod                           # or push any commit
```

Optional: `vercel env add CHAT_MODEL production` (defaults to `claude-haiku-5-5`). Set a monthly spend limit on
platform.claude.com. The per-IP limit is in-memory, so it's best effort.

## 7. Next steps

1. **Initial JS under 230 kB:** load ScrollTrigger, Lenis and the section animations from one post-interaction chunk.
   Pass content to client components as props instead of importing `content/profile.ts` into them.
2. **A real 3D room** with custom models, as an optional "3D mode" for the Journey (R3F is already in the stack).
3. **A custom domain**, e.g. `ahmadhteit.dev`, with `NEXT_PUBLIC_SITE_URL` set to match.
4. **Arabic and French versions** (Next.js i18n routing, with RTL for Arabic).
5. **Make the three private repos public** so their cards get Code links.
6. **Run the k6 smoke test** (`k6 run -e BASE_URL=https://ahmad-hteit.vercel.app tests/perf/smoke.js`) and record
   p95 in the README.

---

# Update 2: CV, AI key, "night lab" design

Shipped 2026-12-06 to https://ahmad-hteit.vercel.app. The brief is in `docs/UPDATE-2.md`; the decisions and the visual
critique are in `docs/PROGRESS.md`.

## CV status

- **Live:** `/cv/Ahmad-Hteit-CV.pdf` returns 200 and `application/pdf`, and the production spec asserts it. Every
  entry point is back: hero, nav, mobile menu, Contact, the chat contact block, and a new "cv / resume" intent that
  shows the ResumeCard. In AI mode there's a `showResume` tool.
- **Phone number removed.** `_input/cv.pdf` was there all along. The first build left it out on purpose because its
  header lists a phone number, which the brief forbids on the site.
  - `scripts/redact-cv.mjs` (MuPDF) deletes the phone text from the PDF itself. It is not a box drawn over the number.
    Verified: the extracted text has no phone, 643 of 647 words remain, and the only links are mailto, LinkedIn and
    GitHub.
  - `node scripts/prepare-assets.mjs --cv` accepts any single PDF in `_input/` (for example `cv.pdf.pdf`).
- **The CV does not mention ET3 Labs.** It is published anyway, as Update 2 says. TODO at `content/profile.ts:45`.

## AI mode status

- **On in production.** `ANTHROPIC_API_KEY` was piped from `.env.local` into
  `vercel env add ANTHROPIC_API_KEY production --sensitive`, so the value never appeared on screen or in a log. Then
  production was redeployed.
- **Verified on production:**
  - "Would Ahmad be a good fit for a fintech QA role?" got a tailored answer that sticks to profile facts. It says
    there's no fintech experience, then points to Vanrise billing, SQL checks, k6 p95 and email.
  - 500-character cap: an instruction placed after character 500 was ignored.
  - Rate limit: request 21 in the hour returns 429.
- **Fixed:** Haiku 5.5's thinking tokens were eating the 350-token cap, so the first answers stopped mid-sentence.
  Thinking is now off for Haiku, at low effort.
- **Fallback, verified locally with an invalid key:** the API returns `authentication_error`, and the visitor quietly
  gets the scripted answer. The header switches to "Quick answers" after a failure.
- **Header:** "AI · online" with a glowing ion dot, or "Quick answers" in scripted mode.
- **Tests never call the paid API:**
  - The fixture pins the chat to the scripted engine with `sessionStorage ah-chat=scripted`.
  - The `@ai` smoke test runs only with `CHECK_AI=1`, never in CI: `CHECK_AI=1 BASE_URL=https://ahmad-hteit.vercel.app npx playwright test -g @ai`.
  - One production run happened before that pin existed, so a few chat prompts went to the real API: a few cents at
    most.

## What changed (design: "a night lab lit by its instruments")

- **Light model:**
  - Amber stays the key light (bottom-left).
  - New `--color-ion` (#5CC8FF) is the rim light (top-right). It appears only as light: glows, rims, pulses, focus
    rings, the AI status dot. Never as text or a button fill.
- **One glass recipe** (`.glass`) on the nav, chat card, bento tiles, experience cards, project cards, Journey devices
  and the skills panel:
  - 60% panel and an 18px blur (12px on touch).
  - A 1px gradient border on the light diagonal.
  - A 1px inner top highlight.
  - Interactive cards light the border toward the pointer.
  - Found on the way: Chrome never blurred glass, even before Update 2. Lightning CSS was emitting only the `-webkit-`
    property. Now fixed.
- **Site-wide background** (one fixed layer, one WebGL canvas):
  - CSS aurora (amber and ion, breathing), animated film grain, a dot grid, and a 440px pointer spotlight.
  - R3F field: dots at about 2× visibility with a larger, slower wave; the pointer ripples them and a click sends a
    ring shockwave.
  - 9 instanced signal pulses (ion, some amber) that speed up while you scroll, and 4 wireframe devices drifting with
    scroll and pointer parallax.
  - The camera drifts and tilts with page progress, and the background dims to 22% inside the Journey.
  - Budgets:
    - DPR is capped at 1.5, and the canvas pauses when the tab is hidden.
    - Phones get dots and aurora only, with fewer points.
    - Reduced motion gets a static gradient and dots.
    - If a 2-second window averages under 45 fps, pulses and wireframes are dropped first, then the whole canvas.
- **Cursor:**
  - The fluid trail is 1.9× brighter with larger splats, uses screen blending, shifts amber → ion with speed, and
    bursts on click.
  - The dot glows, and the ring is now a scanner reticle (rotating ion segment and four ticks) that tightens on press.
  - Locator mode is kept, now with a glow and a one-shot scan line. Whole-card buttons outline their whole card.
- **Chat card:**
  - Desktop is a 6/6 hero split; the card is ≥ 520px wide (about 620 at 1440) with a 56px input and an ion focus ring.
  - A conic amber → ion ring rotates once every 10s and brightens on hover and focus.
  - After the boot it powers on once: a scan line, the ring lights, and the greeting types in.
  - The placeholder is a typewriter for sighted visitors only, and screen readers keep the static placeholder. It
    pauses while the input has focus.
  - A "Try: does he use Appium?" nudge appears after 10s idle, once per session.
  - On mobile the card sits directly under the name and role line.
- **About portrait:**
  - A tall crop (828×1254 at quality 85, about 2× the displayed width).
  - An animated amber → ion frame with a backlight.
  - A gentle grade: contrast lift, warm highlights, cool shadows, a vignette, and a bottom fade.
  - A scan-line reveal, a pointer tilt of up to 8° with a holographic glare, and HUD brackets with the readout "Ahmad
    Hteit · QA + Dev · Beirut".
- **InteractiveCard** (experience entries, project cards, archive rows):
  - Hover or focus adds a pointer spotlight, lights the border, and lifts the card 3px.
  - The entry's commit node glows and its graph segment lights up, and the other cards dim.
- **Experience:** an entry opens as one shape (GSAP Flip) to the full column width, then its details fade in. Only one
  is open at a time. Esc, the close button or the header collapses it, and `ScrollTrigger.refresh()` runs after each
  animation.
- **Projects:**
  - A card morphs from its exact box into a min(1100px, 92vw) × 80vh `<dialog>` panel, rendered in a portal.
  - It traps focus, closes on Esc, the scrim or the close button, stops Lenis, and returns focus to the card.
  - The panel has optional hidden `role` and `results` fields (TODO).
  - Archive rows expand inline.
- **HUD** (≥ 1280px, aria-hidden, client-only):
  - Viewport corner brackets.
  - Vertical readouts in the gutters: the current spec with run progress, then Beirut time and the deployed commit.
    It shows "local" outside Vercel, never a fake hash.
- **Also:** SplitText heading reveals (masked lines, blur to sharp, once), magnetic buttons (≤ 6px), and the amber
  button's inner glow and light sweep.
- **Reduced motion turns all of it off.** Touch devices get no custom cursor, and hover styles become focus and tap
  styles.

**Performance work along the way:**
- CLS 0.044 → 0: scan lines now move by transform.
- Flip and SplitText load on demand.
- The HUD and the project dialog load lazily.
- Each section hydrates as its own Suspense unit.
- `:has()` hover rules were replaced with data attributes.
- Initial JS is 284 kB gzipped (278.6 before Update 2).

## Scores and tests: before and after

Lighthouse 13.6 CLI against production, run from the same machine and Chrome as before. Local runs on this machine
swing ±5 points, so mobile is the median of 5 runs.

| | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| Mobile, before (first build) | 91 | 100 | 100 | 100 | 1.1 s | 0 | 300 ms |
| Mobile, before (re-measured today, 1 run) | 88 | 100 | 100 | 100 | 1.1 s | 0 | 470 ms |
| **Mobile, after (median of 5: 80, 80, 82, 82, 90)** | **82** | **100** | **100** | **100** | 1.1–1.2 s | **0** | 680 ms |
| Desktop, before | 98 | 100 | 100 | 100 | 0.3 s | 0 | 130 ms |
| **Desktop, after (2 runs)** | **94–95** | **100** | **100** | **100** | 0.4 s | **0** | 160–170 ms |

**Tests: 63 pass, plus 3 `@ai` tests skipped by design.** That is the original 48, plus 15 new (5 specs × 3 projects):
- an experience card opens to the full column width and its box wraps every highlight and chip
- only one entry is open at a time, and Esc closes it
- the project dialog opens, traps focus, closes on Esc, and returns focus to the card
- every Download CV link returns a PDF
- the chat header shows the right mode
- plus the opt-in `@ai` smoke test, which passed once on production

Results by environment:
- **Locally:** 63/63.
- **On production:** 61/63 on the first run. The two misses were boot-timing tests on desktop, which depend on the
  overlay's 1.5–2.2 s window over the network. They pass on rerun (9/9 in `motion.spec`).
- **CI:** green.

**Budgets not met:**
- **Mobile performance: median 82, budget ≥ 85** (range 80–90).
  - Accessibility, best practices, SEO and CLS (0) are all met.
  - Total main-thread work is about the same as the old design, and style and layout actually dropped. The gap is one
    long hydration task (react-dom, about 300–400 ms simulated) over about 1,450 DOM nodes.
  - Already tried:
    - lazy Flip, SplitText, HUD and dialog
    - typewriters that write to the DOM directly
    - no `:has()` selectors
    - Suspense per section, which didn't split hydration because nothing suspends
  - The background isn't the cause: WebGL only loads after the first interaction, so Lighthouse never runs it.
  - Next steps:
    - Turn below-the-fold client sections (Projects with 307 nodes, Skills with 171, Experience) into server markup
      with small client islands.
    - Move Motion out of the chat card (about 12 kB eager).
- **"No long tasks while scrolling the Journey":** mobile meets it (0 long tasks, 16.7 ms frames).
  - Desktop has one task of about 130 ms where the pin engages and the station timelines re-measure. Measured in
    headless Chrome with software WebGL, which overstates GPU work.
  - Next step: precompute the station highlight positions once at refresh instead of when the stage comes into view.

## Photo note

`_input/photo.jpg` is a 1254×1254 studio portrait: sharp eyes, a plain light-grey backdrop, not busy. It's enough
resolution for about 2× at the new size (828×1254 crop). The grade pulls the light backdrop toward ink, but a photo
shot on a **darker or mid-grey backdrop**, 1600px or more tall, would sit better on the dark site.

## Remaining `TODO(Ahmad)` (all in `content/profile.ts`)

| Line | What to confirm or do |
|---|---|
| 28 | Official company name "ET3 Labs" |
| 30 | Availability wording |
| 45 | **The CV has no ET3 Labs role.** Put an updated PDF in `_input/` and run `node scripts/prepare-assets.mjs --cv`; the phone is redacted automatically |
| 82–84 | ET3 Labs exact title, start month, city or remote |
| 90 | Other ET3 tools, only if true |
| 98 | Publicis end month, or "Present" |
| 143–144 | TwoWayTech title and start year |
| 173 | Optional project-panel fields `role` and `results`; hidden until filled, real facts only |
| 194 | "FlooringStack" vs "Flooring Suite" |
| 207–208 | "Baladiya360" spelling, and the live link once baladeya360.com loads |
| 225, 238, 250 | Make the three private repos public, then set `isPublic: true` |
| 322 | Other mobile testing tools |
| 414 | Snippet language if ET3 Labs uses Java or Python |

---

# Update 3: fit and feel (2026-12-07/08)

Brief: `docs/UPDATE-3.md`. Live at https://ahmad-hteit.vercel.app (commit `da19d93`). Only fit and feel changed;
content, copy, sections and features are the same.

## The name no longer runs into the chat card

Root cause, as described in the brief: the name followed the viewport (12vw) while its column stopped growing at the
page's max width. The hero is now an inline-size container and the name is sized in `cqi` of its own column
(measured 3.575em per 5-letter line in Martian Mono 800 / wdth 112.5, identical for every glyph, so the width
animation and the scramble can never widen it; 25cqi = 89% of the column), capped at 19svh for short screens.

Gap between the name's glyphs and the chat card (Chromium; WebKit and Firefox identical to ±1px):

| Width | Before | After |
|---|---|---|
| 1024 | 61 | 96 |
| 1100 | 66 | 103 |
| 1180 | 72 | 111 |
| 1280 | 79 | 120 |
| 1366 | 62 | 127 |
| 1440 | 30 | 129 |
| 1470 | 17 | 130 |
| 1512 | **−1** (touching) | 132 |
| 1536 | **−10** (overlapping) | 133 |
| 1600 | −10 | 135 |
| 1710 | −10 | 139 |
| 1728 | −10 | 140 |
| 1920 | −10 | 146 |
| 2560 | −10 | 149 |

Below 928px of hero width the chat card now stacks under the name (decided by the hero's own width). The name used
to overflow its column by up to 34px; it now ends 55–72px inside it at every width.

"See how I test", bottom edge: 1280×720 806 → **677**, 1366×657 825 → **653**, 1440×789 841 → **705**
(all inside the fold now, in all three engines).

## Looks neat everywhere

- New Playwright projects `desktop-webkit` and `desktop-firefox`; `tests/layout.spec.ts` sweeps the 22 widths in
  all three engines (glyph boxes inside the column, ≥ 40px gap or no overlap when stacked, annotation clear of card,
  role line and lede, no sideways scroll, no clipped headings, buttons or chips, rail inside the gutter) plus the three
  short laptop screens. 75/75 pass locally and on production.
- WebKit screenshots at the 12 sizes are in `review/after-3/` (reviewed). Fixes from them: the note sat tight on the
  role line on short screens (smaller note, more space); the Projects rail ran under the HUD readouts and section rail
  (they now step aside there, as in the Journey).
- Site audit: section titles, the Contact heading, experience company names and Journey headings use container units;
  every `100vw` became `100%`; the rail and HUD only appear with ≥ 56px of free gutter (from 1408px).
- Safari: `-webkit-backdrop-filter` is emitted; blurred surfaces are isolated so the blur stays inside the radius; the
  rotating rings spin a transformed layer (no `@property` needed); `prefers-reduced-transparency` removes all blur.
- CI now runs one job per browser project (typecheck + lint, then five Playwright jobs in parallel). All green.

## Smoother scrolling and hovering

- One clock: GSAP's ticker drives Lenis, the WebGL background (`frameloop="never"` + `advance`), the fluid trail, the
  cursor, card spotlight, magnetic pull, tilt, progress bar and active section. One passive pointermove. Measuring
  happens in a read phase at the start of each tick (this alone cut 548 ms of forced style recalcs out of a 4×-CPU
  hover trace). Lerps are frame-rate independent, so 120 Hz feels like 60 Hz.
- Lenis: lerp 0.1, wheel only (touch keeps native momentum), its stylesheet, anchors land under the nav with expo-out.
- Backdrop-filter elements: **32 → 5** (the four nav controls and the chat card; the project dialog and an open
  experience card add one while open). Everything else is faux glass.
- No animated width, height, top, left or box-shadow anywhere: the cursor's locator box is SVG geometry, the
  experience expand and the project dialog use transform + clip-path.
- ScrollTrigger starts after fonts and images with one refresh; pins anticipate and end fast; the WebGL background
  uses an adaptive pixel ratio and fades its signal pulses during fast scrolls; the fluid trail sleeps after 2 s.
- Hover timing: 180 ms in, 280 ms out, 90 ms press; hover styles only for a real mouse, so nothing sticks after a tap.
- Found by the new Firefox CI job: without WebGL the background threw and took the page down. It now checks for
  WebGL and has an error boundary, so those visitors get the CSS background.

## Frame times (production, `scripts/frame-probe.ts`)

Headless Chromium on this laptop's Intel Iris Xe GPU (forced D3D11; by default headless falls back to software
WebGL). Whole-page wheel scroll at 2,500 px/s, then a pointer sweep over the hero, 5 experience and 5 project cards.
After = median of three runs. Playwright's WebKit on Windows renders on the CPU (~11 fps), so its rows only compare
before and after.

| Engine | CPU | Phase | p95 before | p95 after | Long tasks > 50 ms before → after |
|---|---|---|---|---|---|
| Chromium | 1× | scroll | 16.7 ms | 16.8 ms | 0 → 0 |
| Chromium | 1× | hover | 16.8 ms | 16.7 ms | 0 → 0 |
| Chromium | 4× | scroll | 33.4 ms | 33.4 ms | 15 → 24 |
| Chromium | 4× | hover | 49.9 ms | 50 ms | 30 → 21 |
| WebKit | 1× | scroll | 108 ms | 107 ms | n/a |
| WebKit | 1× | hover | 109 ms | 109 ms | n/a |

- Target "p95 ≤ 20 ms, no long tasks" without throttling: **met**, before and after.
- Target "p95 ≤ 33 ms" at 4× CPU: **not met**. Scroll sits at 33.4 ms (two display frames; one of three runs hit 50 ms)
  and hover at 50 ms, the same as before. Hover long tasks went down; scroll long tasks went up a little, almost all
  at the moment the Journey pins.
- Two regressions I introduced and then measured away: paint containment on the 3D Journey devices caused a
  350 ms stall mid-Journey (now layout containment only), and a grain texture on every faux-glass panel slowed WebKit
  painting by ~10% (removed; the site-wide film grain already covers the panels).
- Next steps for the 4× numbers: start the Journey's station timelines without re-measuring at pin time, and run
  the fluid trail at half rate on slow frames (disabling it entirely brings 4× hover to 33 ms p95).

## Lighthouse (production, mobile ×5 / desktop ×2)

| | Performance | Accessibility | Best practices | SEO | CLS |
|---|---|---|---|---|---|
| Mobile | 96–99 (median 98) | 100 (one run 96*) | 100 | 100 | 0 |
| Desktop | 98–99 | 100 | 100 | 100 | 0.002 |

\* that run caught the hand-drawn note mid fade-in, so its contrast was measured while partly transparent.
A first batch on a busy machine scored 60–67 on mobile; a local A/B of the Update 2 and Update 3 builds scored the
same (90–99 both), and the clean re-run above is the one reported.

## Tests

- Local: 180 passed in five projects (55 skips are by design: the layout sweep runs only in the desktop projects, and
  the paid `@ai` test needs `CHECK_AI=1`).
- Production: 146 passed on the first full run; the other 34 were page-load timeouts while the network was slow.
  Re-run with two workers: 30 passed; the 4 boot tests then passed run one at a time (they need the page to load
  inside the ~2 s boot). The layout sweep passed 75/75 on production.
- CI: green on all six jobs.

## Deviations from the brief, on purpose

- Stacked (phones, portrait tablets) the name uses 18.5cqi, which keeps the phone scale Ahmad already approved;
  25cqi applies side by side.
- The chat card and the Journey devices get layout containment only (the nudge sits outside the card; paint
  containment on the devices was measured as a 350 ms stall).
- Faux glass has no per-panel noise (the site-wide grain provides it).
- GSAP lag smoothing is off from the first frame, so slow frames never stretch an animation.
- Lightning CSS drops the `vw` fallback for the name because every supported browser has `cqi`/`svh`.
- In WebKit the keyboard test checks buttons only: Safari's Tab skips links unless the user turns that on.
- chrome-devtools-mcp wasn't connected, so the performance traces were recorded through Playwright's CDP session.
  Context7 needed a re-login, so R3F's `advance()` and drei's `PerformanceMonitor` were checked against the installed
  type definitions instead.

## Still needs Ahmad

Nothing new from this update. The `TODO(Ahmad)` list from Update 2 above is unchanged (job titles, dates, the CV
without ET3 Labs, repos to make public), and so is the photo note.

### Follow-up: hover after opening and closing a card
After a project or experience entry was opened and closed, the closed card stayed lit and lifted. Focus returns to
it, and the focus style lit it, so the hover light seemed to lag behind the mouse. Hover positions were also measured
only on scroll and resize, so cards that moved during an open/close kept stale positions. Now only keyboard focus keeps
a card lit. Hover re-measures whenever cards move and re-checks what is under a resting mouse once the layout settles.
`tests/hover.spec.ts` covers it in all three desktop engines. Frame times are unchanged.
