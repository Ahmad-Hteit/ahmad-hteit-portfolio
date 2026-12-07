# Plan

Source: `_input/PORTFOLIO_BRIEF.md`, Part C, section C11.

## Phase 0: Foundation (≤ 45 min)
- [x] Prereqs (node, git, gh, vercel)
- [x] Scaffold Next 16 in `../ahmad-portfolio-tmp`, move in, delete temp
- [x] Install C3 deps, engines, scripts (dev, build, start, lint, typecheck, test, shoot)
- [x] Copy inputs: CV → `public/cv/`, photo/avatar → `public/images/*.webp`, screens → `public/projects/`
- [x] `content/profile.ts`, `content/chat.ts`, tokens + fonts, `lib/gsap.ts`, Lenis provider, `useReducedMotion`
- [x] CLAUDE.md, PLAN, PROGRESS, README
- [x] .gitignore
- [x] Smoke page → git init → `gh repo create ahmad-hteit-portfolio --public`
- [x] `vercel link`, `vercel deploy --prod`, `vercel git connect`
- ✅ Checkpoint 0: production URL returns 200

## Phase 1: Hero, chrome, chat, boot, cursor (≤ 2.5 h)
- [x] Pill nav (+ mobile overlay with focus trap), progress bar, section rail, skip link/landmarks
- [x] Hero split layout, status line, name wdth + ScrambleText, DrawSVG annotation, meta row (live Beirut time)
- [x] CSS dot-grid backdrop
- [x] Chat card (scripted engine, rich blocks, expand, keyboard)
- [x] Boot sequence
- [x] Cursor: locator ring + tooltip, fluid trail (PavelDoGreat port, MIT)
- ✅ Checkpoint 1: deploy, screenshots + critique

## Phase 2: Journey (≤ 2.5 h)
- [x] Device frames, five stations with real-HTML screens and per-station timelines
- [x] Pinned CSS-3D camera stage, scrub + snap, HUD, station dots
- [x] Mobile variant, static (reduced-motion / low-power) variant
- ✅ Checkpoint 2

## Phase 3: Everything else (≤ 2 h)
- [x] About bento, Experience commit graph, Projects pinned rail + archive, Skills matrix + marquee, Contact, Footer
- [x] Project previews: `_input` screens, Playwright shot of deepseek page, stylized previews for the rest
- ✅ Checkpoint 3

## Phase 4: Polish and proof (≤ 1.5 h)
- [x] R3F backdrop (lazy, FPS fallback)
- [x] AI chat route (key exists)
- [x] SEO: metadata, OG image, icon, sitemap, robots, JSON-LD
- [x] Test suite + CI workflow, all green
- ✅ Checkpoint 4

## Phase 5: Release (≤ 45 min)
- [x] web-design-guidelines + react best-practices review
- [x] Fresh reviewer subagent against live URL
- [x] Lighthouse mobile + desktop
- [x] Playwright against production
- [x] docs/REPORT.md

# Update 2 (docs/UPDATE-2.md)

## Checkpoint A: quick fixes
- [x] 1. CV: redact phone, publish to `public/cv/`, restore every entry point + resume intent, production.spec checks PDF
- [x] 2. AI key on Vercel (piped, never shown), redeploy, verify AI answer + 500-char limit + rate limit + fallback
- [x] Push, deploy, verify both

## Design upgrade
- [x] Shoot `review/before/`
- [x] 3. Plan → critique (frontend-design); ion token, shared glass recipe, HUD (≥1280px), SplitText heading reveals, button glow/sweep/magnetic
- [x] 4. Site-wide fixed WebGL background: dots + ripple/shockwave, signal pulses, wireframes, aurora, grain, scroll camera, Journey dim, budgets
- [x] 5. Cursor: brighter additive fluid with speed-colour + click burst, glowing dot, scanner reticle, spotlight, locator glow + scan line
- [x] 6. Chat card: 6/6 split, ≥520×440, 56px input, conic ring, power-on, typewriter placeholder, header mode status, idle nudge, mobile placement
- [x] 7. Photo feature: 2× export, gradient frame, grade, scan reveal, tilt + glare, HUD readout
- [x] 8. InteractiveCard: experience whole-card hover + Flip expand to full width, one open, Esc, ScrollTrigger.refresh
- [x] 9. Project cards → Flip to dialog panel (portal, focus trap, Lenis stop); archive rows hover + inline expand
- [x] 10. Reduced motion / touch fallbacks; new tests; `review/after/` + critique + fixes; production suite; Lighthouse; REPORT "Update 2"

# Update 3 (docs/UPDATE-3.md): fit and feel

## 0. Baseline
- [x] Shoot `review/before-3/`; record frame-probe baseline (Chromium + WebKit, 4× throttle) and name-to-card gaps

## 1. Hero fit
- [x] Text column is an inline-size container; name in `cqi` + `svh` (≤92% of column at widest wdth/scramble frame)
- [x] wdth never overshoots 112.5; ScrambleText uses glyphs Martian Mono has
- [x] Grid: `minmax(0,1fr)` + `minmax(380px,540px)`, min-width 0, gap `clamp(40px,4vw,80px)`
- [x] Name in a fit-content box; annotation positioned from it
- [x] Stack decided by a container query on the hero (text column < ~460px)
- [x] min-height 100svh, short-screen spacing; primary CTA visible at 1280×720, 1366×657, 1440×789
- [x] Site audit: vw sizes inside the capped container → container units; `100vw` → `100%`
- [x] HUD readouts + section rail only in gutters ≥ 56px

## 2. QA sweep
- [x] desktop-webkit + desktop-firefox projects; CI installs webkit + firefox
- [x] `data-hero-ready`; layout.spec sweeps 22 widths × 3 engines (glyph boxes, 40px gap, annotation, overflow, clipping, fold)
- [x] WebKit shots into `review/after-3/` at the 12 listed sizes; review + fix
- [x] Safari: `-webkit-backdrop-filter`, glass corners isolated, conic ring fallback, reduced transparency

## 3. Smoother scrolling
- [x] One clock (GSAP ticker): Lenis, R3F `frameloop="never"` + advance, fluid, cursor; no other rAF loops
- [x] Delta-time everywhere; lerps `1-(1-k)^(dt·60)`; fluid dt ≤ 1/30
- [x] Lenis lerp 0.1, wheelMultiplier 1, syncTouch false, autoRaf false, lenis.css; anchors via `lenis.scrollTo` + nav offset
- [x] Glass budget: real blur only on nav, chat card, open dialog / expanded card; faux glass elsewhere
- [x] No animated blur during scroll
- [x] ScrollTrigger hygiene (fonts + images, one refresh, anticipatePin, fastScrollEnd, config, no layout reads in onUpdate)
- [x] WebGL: PerformanceMonitor + adaptive DPR, no pulses at high scroll velocity, fluid pauses (idle 2s, hidden tab)
- [x] Compositing: will-change only while animating, `contain: layout paint`, no animated box-shadow/size/position
- [x] Below-fold images lazy + async + right-sized

## 4. Smoother hovering
- [x] One passive window pointermove; cursor/spotlight/magnetic/tilt update in the ticker
- [x] Rects measured on pointerenter + scroll/resize; quickTo/quickSetter only
- [x] Hover motion tokens; hover styles behind `(hover:hover) and (pointer:fine)`; touch gets :active/focus

## 5. Measure
- [x] `?debug=fps` probe; perf spec (wheel scroll + pointer sweep, Chromium + WebKit, 4× CPU in Chromium)
- [x] Targets: p95 ≤ 20ms, no long tasks > 50ms; 4×: p95 ≤ 33ms; Lighthouse budgets

## 6. Release
- [x] All specs in Chromium, WebKit, Firefox locally + production; push; re-run sweep + probe on production
- [x] REPORT "Update 3": gaps, frame times, backdrop-filter count before/after, what still needs Ahmad
