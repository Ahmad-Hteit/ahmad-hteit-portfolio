# Ahmad Hteit portfolio: conventions

The full brief lives in `_input/PORTFOLIO_BRIEF.md` (Part C). Status lives in `docs/PROGRESS.md`; the plan in `docs/PLAN.md`.
After any context compaction, re-read Part C of the brief and `docs/PROGRESS.md` before continuing.

## Stack
Next.js 16 (App Router, Turbopack, strict TS) · React 19 · Tailwind 4 (tokens in `@theme` in `app/globals.css`) ·
GSAP 3.15 + @gsap/react · Lenis 1.3 (`lenis/react`, driven by the GSAP ticker) · Motion 15 (`motion/react`) ·
three / R3F (hero backdrop only, lazy) · AI SDK 7 (`/api/chat`, only when `ANTHROPIC_API_KEY` exists) ·
Playwright + axe.

## Rules
- **Content lives only in `content/`** (`profile.ts`, `chat.ts`). Components never hardcode facts.
- Facts come only from brief C8. Never invent employers, dates, numbers, clients, testimonials or metrics.
  `TODO(Ahmad)` stays as code comments in `content/profile.ts` and renders a sensible default.
- No phone number anywhere. Never commit `_input/`, `.env*`, `review/` or the brief.
- Palette: ink `#070A10`, panel `#0E131C`, line `#1C2430`, chalk `#ECEFF4`, mist `#8A94A6`, run `#FFB224`,
  pass `#2BD67B` (only passed checks), fail `#FF4D5E` (only the one planted Journey failure). Amber ≤ ~5% of a viewport.
- Sentence case, no all-caps eyebrows, no gradient text, no drop shadows. First person on the page; the chat assistant
  speaks about Ahmad in the third person.
- Motion: animate only transform/opacity; scrubs only in Journey, experience graph and projects rail; entrances
  `expo.out` 0.6–0.9s, stagger ≤ 0.06. Everything respects `prefers-reduced-motion` via `gsap.matchMedia()` and
  `useReducedMotion` (`lib/use-reduced-motion.ts`).
- GSAP plugins are registered once in `lib/gsap.ts`; always import gsap from there in client components. Use `useGSAP`
  for cleanup.
- npm scripts must be cross-platform (Windows). Use `rimraf`/`cross-env` when needed.
- Check library docs (Context7) before using an API you haven't verified for the installed major version.

## Commands
`npm run dev` · `npm run build` · `npm run typecheck` · `npm run lint` · `npm test` (Playwright) · `npm run shoot`
(screenshots to `review/`) · deploy: push to `main` (Vercel git integration) or `vercel deploy --prod --yes`.
