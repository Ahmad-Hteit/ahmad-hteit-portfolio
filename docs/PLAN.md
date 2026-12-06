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
