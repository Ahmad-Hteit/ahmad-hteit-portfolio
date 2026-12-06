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
