# Plan

Source: `_input/PORTFOLIO_BRIEF.md`, Part C, section C11.

## Phase 0: Foundation (≤ 45 min)
- [ ] Prereqs (node, git, gh, vercel)
- [ ] Scaffold Next 16 in `../ahmad-portfolio-tmp`, move in, delete temp
- [ ] Install C3 deps, engines, scripts (dev, build, start, lint, typecheck, test, shoot)
- [ ] Copy inputs: CV → `public/cv/`, photo/avatar → `public/images/*.webp`, screens → `public/projects/`
- [ ] `content/profile.ts`, `content/chat.ts`, tokens + fonts, `lib/gsap.ts`, Lenis provider, `useReducedMotion`
- [ ] CLAUDE.md, PLAN, PROGRESS, README
- [ ] .gitignore
- [ ] Smoke page → git init → `gh repo create ahmad-hteit-portfolio --public`
- [ ] `vercel link`, `vercel deploy --prod`, `vercel git connect`
- ✅ Checkpoint 0: production URL returns 200

## Phase 1: Hero, chrome, chat, boot, cursor (≤ 2.5 h)
- [ ] Pill nav (+ mobile overlay with focus trap), progress bar, section rail, skip link/landmarks
- [ ] Hero split layout, status line, name wdth + ScrambleText, DrawSVG annotation, meta row (live Beirut time)
- [ ] CSS dot-grid backdrop
- [ ] Chat card (scripted engine, rich blocks, expand, keyboard)
- [ ] Boot sequence
- [ ] Cursor: locator ring + tooltip, fluid trail (PavelDoGreat port, MIT)
- ✅ Checkpoint 1: deploy, screenshots + critique

## Phase 2: Journey (≤ 2.5 h)
- [ ] Device frames, five stations with real-HTML screens and per-station timelines
- [ ] Pinned CSS-3D camera stage, scrub + snap, HUD, station dots
- [ ] Mobile variant, static (reduced-motion / low-power) variant
- ✅ Checkpoint 2

## Phase 3: Everything else (≤ 2 h)
- [ ] About bento, Experience commit graph, Projects pinned rail + archive, Skills matrix + marquee, Contact, Footer
- [ ] Project previews: `_input` screens, Playwright shot of deepseek page, stylized previews for the rest
- ✅ Checkpoint 3

## Phase 4: Polish and proof (≤ 1.5 h)
- [ ] R3F backdrop (lazy, FPS fallback)
- [ ] AI chat route (key exists)
- [ ] SEO: metadata, OG image, icon, sitemap, robots, JSON-LD
- [ ] Test suite + CI workflow, all green
- ✅ Checkpoint 4

## Phase 5: Release (≤ 45 min)
- [ ] web-design-guidelines + react best-practices review
- [ ] Fresh reviewer subagent against live URL
- [ ] Lighthouse mobile + desktop
- [ ] Playwright against production
- [ ] docs/REPORT.md
