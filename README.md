# Ahmad Hteit · portfolio

[![e2e](https://github.com/Ahmad-Hteit/ahmad-hteit-portfolio/actions/workflows/e2e.yml/badge.svg)](https://github.com/Ahmad-Hteit/ahmad-hteit-portfolio/actions/workflows/e2e.yml)

The portfolio of Ahmad Hteit, QA automation engineer and software developer in Beirut. The page runs like a test
suite: it boots like a test runner, each section is a spec that passes as you scroll, and the run finishes green at
Contact. The site is tested by its own Playwright suite on every push.

## Stack

- Next.js 16 (App Router, Turbopack, strict TypeScript), React 19
- Tailwind CSS 4 (tokens in `@theme` in `app/globals.css`)
- GSAP 3.15 (ScrollTrigger, ScrambleText, DrawSVG, Flip) with `@gsap/react`
- Lenis 1.3 smooth scroll, driven by GSAP's ticker
- Motion 15 (`motion/react`, lazy `domMax` features) for chat, menu and layout animations
- three / React Three Fiber for the hero backdrop (lazy loaded)
- AI SDK 7 + `@ai-sdk/anthropic` for the optional AI chat
- Playwright + axe for tests, Vercel Analytics and Speed Insights

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Dev server on http://localhost:3000 |
| `npm run build` / `npm start` | Production build / serve it |
| `npm run lint` / `npm run typecheck` | ESLint / `tsc --noEmit` |
| `npm test` | Playwright suite (builds and starts the app itself). `BASE_URL=https://… npm test` runs it against a deployed site |
| `npm run shoot` | Screenshots at 390×844 and 1440×900 into `review/` (gitignored) |

## Editing content

Everything the page says lives in two files:

- `content/profile.ts`: profile, experience, projects, archive, skills, the Journey stations
- `content/chat.ts`: the scripted chat intents, chips and replies

Change them and push to `main`. Vercel redeploys automatically. Look for `TODO(Ahmad)` comments for facts that still
need confirming.

Private inputs (`_input/`) are converted with `node scripts/prepare-assets.mjs`. The CV is only published with
`--cv`, after you've checked it contains no phone number.

## AI chat (optional)

The chat works without any key and answers from `content/chat.ts`. To let it answer free-form questions:

```bash
vercel env add ANTHROPIC_API_KEY production   # paste the key when asked
vercel deploy --prod                           # or push a commit
```

Optional: `CHAT_MODEL` (defaults to `claude-haiku-5-5`). The route keeps answers short (about 350 output tokens),
sends only the last 8 messages, limits input to 500 characters, and rate-limits each IP to 20 requests per hour.
The rate limit is in memory, so it's best effort: it resets when a serverless instance is recycled and isn't shared
between instances. Any error or timeout silently falls back to the scripted answers.

## Credits

- Fluid cursor trail ported from [WebGL-Fluid-Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation)
  by Pavel Dobryakov, MIT License. The license notice is kept in `lib/fluid.ts`.
- Fonts: Martian Mono, Hanken Grotesk and Caveat via Google Fonts (SIL Open Font License).
- Techniques were inspired by several developer portfolios; no code, text or assets were copied from them.
