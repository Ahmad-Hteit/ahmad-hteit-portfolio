FINAL POLISH: neat hero on every screen, smoother scrolling and hovering

First, save this whole message unchanged to docs/UPDATE-3.md and add its tasks to docs/PLAN.md. Re-read docs/UPDATE-3.md after any context compaction. All rules from PORTFOLIO_BRIEF.md Part C and docs/UPDATE-2.md still apply. Work autonomously and log progress in docs/PROGRESS.md.

KEEP: Ahmad is happy with everything else. Don't change the look, content, copy, sections or features except where this update says so. This round is only about fit and feel.

0. Baseline first
- Run scripts/shoot.ts into review/before-3/.
- Record the performance baseline described in section 5, so you can report before/after numbers.

1. The bug: the name runs into the chat card
Measured on production on 2026-12-07 in Chromium. This is the gap between the right edge of the name's glyphs ("Ahmad" / "Hteit") and the chat card's left edge, at each viewport width:
- 1100: 58px
- 1280: 71px
- 1366: 62px
- 1440: 30px
- 1470: 17px
- 1512: −1px (touching)
- 1728: −10px (overlapping)
- 1920: −10px (overlapping)
1470, 1512 and 1728 are the default MacBook Air and MacBook Pro sizes, which is where Ahmad saw it.

Root cause: the name's font size follows the viewport (12vw, capped at 184px), but its column stops growing once the page container hits its max width. From about 1500px wide the name is wider than its own column (at 1470 the glyphs already go 7px past the column) and slides under the card.

Second issue: at 1366×768 the "See how I test" button ends at y=825, below the fold.

Fix it at the root. Size things from the space they live in; never clip or hide the overlap.
- Make the hero's text column a size container (container-type: inline-size) and size the name in container query units.
  - Martian Mono at wght 800 / wdth 112.5 is about 0.716em per glyph, so each 5-letter line is about 3.58em wide. Measure the real ratio in the browser at the widest state the name ever reaches: the end of the wdth animation, and any ScrambleText frame.
  - Size it so the widest line fills at most 92% of the column. Roughly:
      font-size: clamp(52px, 9.5vw, 150px);                   /* fallback without cqi/svh */
      font-size: clamp(52px, min(25cqi, 19svh), 184px);
    The svh cap keeps the whole hero above the fold on short laptop screens.
- Make sure the wdth animation never overshoots 112.5 (no back or elastic ease). ScrambleText must only use characters Martian Mono has, all monospace, so a line never gets wider mid-animation.
- Grid hygiene:
  - text column minmax(0, 1fr)
  - chat column with a min and max width, e.g. minmax(380px, 540px)
  - min-width: 0 on every grid child
  - a guaranteed column gap of at least 40px: clamp(40px, 4vw, 80px)
- Wrap the name in a box sized to its text (width: fit-content) and position the hand-drawn annotation relative to that box. That way it follows the name and never touches the card or the lede.
- Decide stacking from the hero's own width, not a viewport guess. Use a container query on the hero: when the text column would be narrower than about 460px, the name goes full width and the chat card moves below it.
- Height:
  - The hero uses min-height: 100svh with content-driven height, never a fixed 100vh.
  - Tighten vertical spacing on short screens (max-height: 820px).
  - The primary button must be fully visible at 1280×720, 1366×657 (a 768px screen minus browser bars) and 1440×789 (MacBook Air 13" in Safari).
- Audit the whole site for the same pattern. Find vw-based font sizes and widths on elements inside the capped container (Contact heading, section titles, Journey HUD, project dialog, experience cards) and switch them to container-relative sizes.
- Replace every width: 100vw with 100%. On Windows, 100vw includes the scrollbar and causes sideways scroll; on Mac it doesn't, which is why some bugs only show on one of them.
- HUD readouts and the section rail only appear in gutters with at least 56px free; otherwise hide them. They must never overlap content between 1280 and 1440.

2. Looks neat everywhere: test it like a QA
- Add desktop-webkit (Safari's engine) and desktop-firefox Playwright projects next to the existing ones. Install webkit and firefox in the CI workflow too.
- Add layout.spec.ts. It sweeps these widths in Chromium, WebKit and Firefox:
    320, 360, 375, 390, 414, 600, 768, 820, 1024, 1100, 1180, 1280, 1366, 1440, 1470, 1512, 1536, 1600, 1710, 1728, 1920, 2560
- Before asserting, wait for document.fonts.ready and for the name animation to finish. Set a data-hero-ready attribute when it does.
- Assert at every width:
  - Each name line's glyph box (Range.getBoundingClientRect) stays inside its column.
  - Side by side, the name is at least 40px from the chat card; stacked, they don't intersect.
  - The annotation doesn't intersect the card or the lede.
  - No horizontal overflow (scrollWidth ≤ clientWidth).
  - No heading, button or chip clips its text.
  - At the short laptop sizes above, the primary button is fully inside the viewport.
- Take WebKit screenshots into review/after-3/ at these sizes, open them, and fix anything cramped, misaligned or clipped:
  - Mac: 1440×900, 1470×956, 1512×982, 1710×1107, 1728×1117
  - Other desktop: 1366×768, 1920×1080, 2560×1440
  - iPad: 1180×820, 820×1180
  - Phones: 393×852, 360×800
- Safari checks in those shots:
  - -webkit-backdrop-filter is emitted.
  - Glass corners don't leak outside border-radius (add isolation: isolate where needed).
  - The rotating conic border has a static fallback where @property isn't supported.
  - prefers-reduced-transparency: reduce removes blur.

3. Smoother scrolling
- One clock. The GSAP ticker drives everything that moves per frame:
  - Lenis (lenis.raf)
  - the R3F background (frameloop="never", plus advance() called from the ticker; check the advance API in Context7)
  - the fluid trail step
  - the cursor
  No other requestAnimationFrame loops.
- Frame-rate independence. MacBook Pros run at 120Hz, where per-frame increments run twice as fast and feel twitchy.
  - Every per-frame animation uses delta time: R3F delta, gsap.ticker deltaRatio, and fluid dt clamped to 1/30s.
  - Every lerp uses 1 − (1 − k)^(dt·60).
- Lenis settings: lerp about 0.1, wheelMultiplier 1, smoothWheel true, syncTouch false (touch devices keep native momentum), autoRaf false. Include its stylesheet (lenis.css).
- Anchor jumps use lenis.scrollTo with the nav height as offset and an expo-out ease.
- Scrolling must feel natural on a Mac trackpad: no double smoothing, no lag after the fingers lift.
- Glass budget. 32 elements currently use backdrop-filter over an animated WebGL background, so each one re-blurs on every frame.
  - Keep real blur only on the nav, the chat card, and the open dialog or expanded card.
  - Every other glass surface gets a "faux glass" recipe: a semi-opaque panel, subtle gradient and noise, the same gradient border, no backdrop-filter. It looks the same on the dark background at a fraction of the cost.
- No filter: blur() animates during scroll. The heading blur-to-sharp reveal plays once only; if it janks in WebKit, use opacity + transform there.
- ScrollTrigger hygiene:
  - Create triggers after document.fonts.ready and after images decode, then call ScrollTrigger.refresh() once.
  - Use anticipatePin: 1 on pins, fastScrollEnd: true, and invalidateOnRefresh on size-dependent tweens.
  - Set ScrollTrigger.config({ ignoreMobileResize: true, limitCallbacks: true }).
  - Never read layout (getBoundingClientRect, offsetWidth) inside onUpdate or scrub callbacks. Cache those values in onRefresh.
- WebGL cost:
  - Use drei PerformanceMonitor with adaptive DPR: start around 1.25, range 0.75–1.5, and use fewer points when it reports a drop.
  - Don't spawn signal pulses while scroll velocity is high.
  - Pause the fluid trail after 2s without pointer movement and when the tab is hidden.
- Compositing:
  - Apply will-change only while an animation runs: add it on start, remove it on complete.
  - Put contain: layout paint on cards, devices and the chat card.
  - Never animate box-shadow, width, height, top or left.
- Images below the fold: lazy, decoding="async", and never larger than their displayed size.

4. Smoother hovering
- One passive pointermove listener on window stores the pointer position. The cursor, spotlight, magnetic pull and tilt all update once per frame in the shared ticker, never inside event handlers.
- Measure element rects (locator box, spotlight, magnetic targets) on pointerenter and on Lenis scroll or resize, not every frame.
- Use gsap.quickTo or quickSetter for cursor x/y, magnetic offsets and tilt. Never create a new tween per pointermove.
- Hover states are CSS:
  - Glows and borders use transitions on pseudo-element opacity and transform.
  - The spotlight uses --mx/--my custom properties, set once per frame on the hovered element only.
- Motion tokens:
  - hover-in 160–220ms cubic-bezier(0.22, 1, 0.36, 1)
  - hover-out 260–320ms
  - press: 90ms to scale 0.98
  - cursor follow k = 0.2, frame-rate independent
  - no hover delays; react on pointerenter
- Wrap hover styles in @media (hover: hover) and (pointer: fine). Touch devices get :active and focus styles instead, so nothing stays highlighted after a tap on an iPad or phone.
- Every hover and click handler finishes within 50ms. Target INP under 100ms.

5. Measure before and after
- Add a dev-only frame probe (?debug=fps) that records rAF frame times and reports p50, p95 and the longest frame.
- In Playwright (Chromium and WebKit):
  - Scroll the whole page top to bottom at a steady pace with the mouse wheel.
  - Then sweep the pointer across the hero, 5 experience cards and 5 project cards.
  - Run once at normal speed and, in Chromium only, once with 4× CPU throttling (via CDP).
  - If chrome-devtools-mcp is connected, also record one performance trace of the same scroll.
- Targets:
  - Desktop without throttling: p95 frame time ≤ 20ms and no long tasks over 50ms during scroll or hover.
  - With 4× throttling: p95 ≤ 33ms.
- The Lighthouse budgets from the brief still hold: mobile performance ≥ 85, accessibility and best practices ≥ 95, SEO 100, CLS < 0.05.

6. Release
- All existing tests plus layout.spec pass in Chromium, WebKit and Firefox, both locally and against production.
- Push (auto-deploy), then re-run the layout sweep and the frame probe against production.
- Append "Update 3" to docs/REPORT.md with:
  - the name-to-card gap at each width, before and after
  - frame-time numbers, before and after
  - the count of backdrop-filter elements, before and after
  - anything that still needs Ahmad
