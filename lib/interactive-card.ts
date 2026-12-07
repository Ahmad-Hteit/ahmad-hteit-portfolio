"use client";

import { installPointer, layout, onFrame, onRead, pointer } from "@/lib/frame";

/** Seconds after entering a card to measure it once more, after its 3px hover lift (180ms) has settled. */
const REMEASURE_S = 0.25;

/**
 * Shared InteractiveCard behaviour (experience entries, project cards, archive rows). Once per shared tick it reads
 * the shared pointer (lib/frame.ts) and writes --mx/--my (pointer position inside the card) and --lit on the hovered
 * card only. The card's rect is measured in the tick's read phase: when the pointer enters it, once more after its
 * hover lift, and on scroll/resize, never on a quiet frame. CSS does the rest (.ic in globals.css): inner spotlight,
 * border lit toward the pointer, a 3px lift, dimming the other cards in the group, and glowing the entry's commit
 * node and graph segment. Fine pointers only; touch and keyboard get the same look from :focus-within.
 */
export function initInteractiveCards(): () => void {
  installPointer();
  let current: HTMLElement | null = null;
  let rect: { left: number; top: number } | null = null;
  let seen = -1;
  let epoch = -1;
  let enteredAt = 0;
  let remeasured = true;
  let lastX = NaN;
  let lastY = NaN;

  const clear = () => {
    if (!current) return;
    current.style.removeProperty("--lit");
    delete current.dataset.hot;
    current.closest(".ic-group")?.removeAttribute("data-hot");
    current.closest(".exp-entry")?.removeAttribute("data-hot");
    current = null;
    rect = null;
  };

  const stopRead = onRead(() => {
    if (!current) return;
    const late = !remeasured && performance.now() - enteredAt > REMEASURE_S * 1000;
    if (rect && epoch === layout.epoch && !late) return;
    if (late) remeasured = true;
    epoch = layout.epoch;
    const b = current.getBoundingClientRect();
    rect = { left: b.left, top: b.top };
    lastX = NaN;
  });

  const stopWrite = onFrame(() => {
    if (pointer.version !== seen) {
      seen = pointer.version;
      const card = pointer.inside ? (pointer.target?.closest?.<HTMLElement>(".ic") ?? null) : null;
      if (card !== current) {
        clear();
        current = card;
        if (card) {
          card.dataset.hot = "";
          card.closest<HTMLElement>(".ic-group")?.setAttribute("data-hot", "");
          card.closest<HTMLElement>(".exp-entry")?.setAttribute("data-hot", "");
          card.style.setProperty("--lit", "1");
          enteredAt = performance.now();
          remeasured = false;
        }
      }
    }
    // The rect arrives in the next read phase; until then the spotlight keeps its last place.
    if (!current || !rect) return;
    const x = Math.round(pointer.x - rect.left);
    const y = Math.round(pointer.y - rect.top);
    if (x === lastX && y === lastY) return;
    lastX = x;
    lastY = y;
    current.style.setProperty("--mx", `${x}px`);
    current.style.setProperty("--my", `${y}px`);
  });

  return () => {
    stopRead();
    stopWrite();
    clear();
  };
}
