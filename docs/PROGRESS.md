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
