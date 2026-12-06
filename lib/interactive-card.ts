"use client";

/**
 * Shared InteractiveCard behaviour (experience entries, project cards, archive rows), by delegation:
 * one passive pointermove listener writes --mx/--my (pointer position inside the card) and --lit on the card
 * under the pointer. CSS does the rest (.ic in globals.css): inner spotlight, border lit toward the pointer,
 * a 3px lift, dimming the other cards in the group, and glowing the entry's commit node and graph segment.
 * Fine pointers only; touch and keyboard get the same look from :focus-within.
 */
export function initInteractiveCards(): () => void {
  let current: HTMLElement | null = null;
  let raf = 0;
  let ev: PointerEvent | null = null;

  const clear = () => {
    if (!current) return;
    current.style.removeProperty("--lit");
    delete current.dataset.hot;
    current.closest(".ic-group")?.removeAttribute("data-hot");
    current.closest(".exp-entry")?.removeAttribute("data-hot");
  };

  const paint = () => {
    raf = 0;
    if (!ev) return;
    const card = (ev.target as Element | null)?.closest?.<HTMLElement>(".ic") ?? null;
    if (card !== current) {
      clear();
      current = card;
      if (card) {
        card.dataset.hot = "";
        card.closest<HTMLElement>(".ic-group")?.setAttribute("data-hot", "");
        card.closest<HTMLElement>(".exp-entry")?.setAttribute("data-hot", "");
      }
    }
    if (!card) return;
    const b = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${ev.clientX - b.left}px`);
    card.style.setProperty("--my", `${ev.clientY - b.top}px`);
    card.style.setProperty("--lit", "1");
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    ev = e;
    if (!raf) raf = requestAnimationFrame(paint);
  };
  const onLeave = () => {
    clear();
    current = null;
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerleave", onLeave);
  return () => {
    cancelAnimationFrame(raf);
    onLeave();
    window.removeEventListener("pointermove", onMove);
    document.removeEventListener("pointerleave", onLeave);
  };
}
