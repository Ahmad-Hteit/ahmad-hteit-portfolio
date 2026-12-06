UPDATE 2: CV, AI key and design upgrade for ahmad-hteit.vercel.app

First, save this whole message unchanged to docs/UPDATE-2.md and add its tasks to docs/PLAN.md. Re-read docs/UPDATE-2.md after any context compaction. The rules in PORTFOLIO_BRIEF.md Part C still apply unless this update says otherwise: no invented facts, privacy, reduced motion, accessibility, performance budgets, tests, and deploying at checkpoints. Work autonomously and log progress in docs/PROGRESS.md.

KEEP, unchanged in behaviour: the boot sequence, the hero layout and name animation, the chat (scripted and AI), the locator cursor and its Playwright-locator tooltip, the Journey and its five stations, the section rail, every section and its content, the test suite, CI and auto-deploy.

Before any visual change, run scripts/shoot.ts and save the output to review/before/ for comparison.

1. CV (quick fix, deploy right away)
- Ahmad says the CV is at _input/cv.pdf, but the build didn't find it. Run `ls -la _input`. Windows hides file extensions, so accept any single PDF in that folder (cv.pdf.pdf, CV.PDF, and so on).
- Copy it to public/cv/Ahmad-Hteit-CV.pdf and set profile.cv. Restore every CV entry point: the hero "Download CV" button, the nav "Download CV", Contact, the chat's ResumeCard/contact block, and the cv/resume intent.
- Read the PDF. If it doesn't mention ET3 Labs, publish it anyway and say so in the report.
- production.spec must check that /cv/Ahmad-Hteit-CV.pdf returns 200 with content type application/pdf.

2. AI chat key on Vercel (quick fix)
- The key is in a local env file, either .env.local or .env. Vercel never receives local env files, which is why production still uses the scripted engine.
- Find which file has it with `grep -c '^ANTHROPIC_API_KEY=' .env.local .env`. Never print, cat, echo or Read the value, and never put it in any message, log or commit.
- Run `vercel env ls production`. If ANTHROPIC_API_KEY isn't listed, pipe the value straight from the file so it never appears on screen. Strip quotes and Windows line endings. For example:
  grep -h '^ANTHROPIC_API_KEY=' .env.local .env 2>/dev/null | head -n1 | cut -d= -f2- | tr -d '\r\n"' | vercel env add ANTHROPIC_API_KEY production
  Add --sensitive if `vercel env add --help` lists that option.
- Redeploy production. It's required if aiEnabled is computed at build time.
- Verify on production. Ask the chat "Would Ahmad be a good fit for a fintech QA role?" The scripted engine answers that with a stock reply, so a tailored answer that uses only profile facts proves AI mode is live. Confirm the 500-character limit and the rate limit still work. If the key fails, the chat must quietly fall back to scripted answers. Report the failure, never the key.
Checkpoint A: push, deploy, and verify both fixes.

3. Design direction: "a night lab lit by its instruments"
Make the site more futuristic and premium without changing content or features. The lighting is an amber key light (the existing run color) plus a new cool rim light.
- New token: ion #5CC8FF. Use it only as light: glows, rim lights, background pulses and gradient borders. Never use it for body text or as a second button color. Amber stays the main accent, and pass/fail stay semantic.
- One shared glass recipe for every surface (chat card, nav, bento tiles, experience cards, project cards, devices):
  - panel at about 60% opacity
  - 18px backdrop blur
  - a 1px gradient border from line toward ion/amber at low alpha
  - a 1px inner top highlight
  - no drop shadows
- HUD details, desktop at 1280px and up only, in mist color, Martian Mono 11px, aria-hidden:
  - thin corner brackets on the viewport
  - bottom-left readout: current spec and run progress
  - bottom-right readout: Beirut time and the deployed commit (short VERCEL_GIT_COMMIT_SHA)
- Section headings reveal once: masked line by line with SplitText, with a slight blur-to-sharp.
- Buttons: the amber primary gets an inner glow and a light sweep on hover. All buttons get a subtle magnetic pull (max 6px) on fine pointers.
- Run the frontend-design skill's plan → critique loop on this direction before coding, and again on the screenshots afterwards. Avoid sci-fi clutter: every new element must light something, show state, or respond to the visitor.

4. Background with more moving parts (one WebGL canvas only)
Turn the hero R3F backdrop into a fixed, site-wide background layer. Keep it to one WebGL context.
- Dot field: about twice as visible (chalk at ~35%) with a larger, slower wave. The pointer pushes a ripple through the dots, and a click sends out a ring-shaped shockwave.
- Signal pulses: 6–10 short light streaks travel along the grid lines like test signals moving through a pipeline. Mostly ion, some amber. They speed up briefly while the page scrolls.
- Floating wireframes: 3–5 thin outline devices (phone, browser window, terminal) drift slowly at different depths, with parallax on scroll and pointer.
- Aurora: two large soft lights, amber at bottom-left and ion at top-right, slowly breathing and drifting. Add a subtle animated film grain in CSS.
- The camera drifts and tilts with scroll progress. Inside the Journey the background dims so the devices stay the focus.
- Budgets:
  - DPR capped at 1.5, instanced geometry, paused when the tab is hidden.
  - Mobile: dots and aurora only, with fewer points.
  - Reduced motion: static gradient and static dots.
  - If FPS stays under 45 for 2 seconds, drop the pulses and wireframes first.

5. Cursor: more visible and cooler (fine pointer only, no reduced motion)
- Fluid trail:
  - about 1.5–2× brighter, with larger splats
  - additive or screen blending so it glows against the dark
  - color shifts from amber toward ion as the pointer moves faster
  - a click releases a burst
  - it stays behind text: check that headings keep AA contrast over it
- Cursor:
  - the dot gets a soft glow
  - the ring becomes a scanner reticle (a rotating dashed segment plus four tick marks) that tightens on press
  - a ~220px spotlight around the pointer brightens the dots and grid underneath
- Locator mode stays: over interactive elements the ring still morphs into the Playwright highlight box with its locator tooltip. Add a glow and a quick scan line across the box when it appears.

6. Chat card: impossible to miss
- Size: on desktop the hero split becomes roughly 6/6. The card is at least 520px wide and about 440px tall before it expands. The input is 56px tall with a glowing focus ring, and the chips are larger with a hover light.
- Border: an animated conic-gradient ring (amber to ion) rotating slowly, about once every 10s. It intensifies on hover and focus.
- Power-on: after the boot hands off, the card powers on once. A scan line sweeps down, the border lights up and the greeting types in.
- Placeholder: cycles example questions with a typewriter effect ("does he use Appium?", "what's his k6 setup?", "show me his projects"). Pause it while the input has focus; screen readers get a static label.
- Header: the avatar with a glowing ring, "Ahmad's assistant", and a status dot that says "AI · online" in AI mode or "Quick answers" in scripted mode.
- Idle nudge: if nobody interacts within 10 seconds, a small bubble appears from the card saying "Try: does he use Appium?". Once per session.
- Mobile: the card sits directly under the name and role line, full width, with the same treatment.

7. Photo: make it a feature (About bento)
Use the highest-resolution source in _input. Export at 2× the displayed size, quality about 85.
- Frame: a tall rounded portrait with an animated gradient border (amber to ion) and a soft backlight glow behind it.
- Grade: gentle and flattering. A slight contrast lift, warm highlights, cool shadows and a subtle vignette, with the bottom edge fading into the tile. Keep skin tones natural: no duotone or heavy filters on the face.
- Motion:
  - on first view, a horizontal scan line sweeps down and reveals the photo
  - on hover, a 3D tilt follows the pointer (max 8°) with a holographic glare sweeping across
- HUD overlay: thin corner brackets and a small Martian Mono readout, "Ahmad Hteit · QA + Dev · Beirut".
- Crop: face in the upper third, eyes sharp. If the source is low-resolution or the background is busy, say so in the report and suggest a better photo.

8. "Where I've worked": whole-card hover, open to the full shape
Build one shared InteractiveCard behaviour and use it for experience entries, project cards and archive rows.
- Every entry, TwoWayTech included, is one interactive surface edge to edge: a button with aria-expanded and aria-controls, no dead zones. The locator cursor hugs the whole card.
- Hover or focus on any card:
  - a pointer-following spotlight inside the card
  - the border lights up toward the pointer
  - a 2–4px lift
  - its commit node on the graph glows and its graph segment brightens
  - the other cards dim slightly
- Opening:
  - The card expands as one shape (GSAP Flip or Motion layout). Its border, glass and glow grow to wrap the full content: header, all highlights and the stack chips.
  - It also widens to the full width of the content column.
  - The shape grows first, then the content fades and staggers in.
  - Only one card is open at a time, and the opened card scrolls into view.
  - Esc, the close button, or clicking the header collapses it back the same way.
- After every open or close, call ScrollTrigger.refresh() once the animation ends. The page height changes, and the pinned Projects rail below depends on it.

9. "Things I've built": same hover, open to a full panel
- Featured project cards get the same hover as section 8.
- Click or Enter morphs the card as one shape (Flip) from its exact position into a large detail panel, about min(1100px, 92vw) × 80vh, centered over a blurred scrim.
  - It's a real dialog: focus is trapped, and Esc, the scrim or the close button closes it.
  - Lenis stops while it's open, and focus returns to the card afterwards.
  - Closing flips it back into the card.
  - Render it in a portal so it doesn't disturb the pinned rail.
- Panel content: a large preview, name, kind, status, the full description, stack and links. Use only facts already in content/profile.ts. For anything richer (role, results), add empty TODO(Ahmad) fields that stay hidden until filled.
- Archive rows get a lighter version of the same hover and expand inline.

10. Quality, tests and release
- Reduced motion turns every new effect off: no background motion, no fluid trail, no tilt, no rotating border. Open and close become instant.
- Touch devices get no custom cursor, and hover styles become tap and focus styles.
- The budgets from the brief still hold:
  - Lighthouse mobile: performance ≥85, accessibility and best practices ≥95, SEO 100
  - CLS under 0.05
  - no long tasks over 50ms while scrolling the Journey
  Re-measure on production. If the background costs too much, cut its mobile load first.
- Tests: keep all 48 green, and add:
  - an experience card expands to full width and wraps all its content (check its box height)
  - only one experience card is open at a time, and Esc closes it
  - the project dialog opens, traps focus, closes on Esc, and returns focus to the card
  - the CV link returns 200 and application/pdf
  - the chat header shows the correct mode
  - an optional AI smoke test tagged @ai that runs only when CHECK_AI=1, never in CI
- Visual review: shoot again into review/after/ and compare with review/before/ at 390 and 1440 wide. Write the critique in PROGRESS.md, fix the top issues, then shoot again.
- Release:
  - Push (auto-deploy), then run the full suite against production.
  - Run Lighthouse on mobile and desktop.
  - Append an "Update 2" section to docs/REPORT.md covering what changed, before/after scores, AI mode status, CV status, and the remaining TODO(Ahmad) items.
