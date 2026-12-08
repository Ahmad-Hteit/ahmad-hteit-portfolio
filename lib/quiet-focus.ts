"use client";

/**
 * Return focus to `el` after a panel the visitor closed with the mouse. Focus must still come back (keyboard and
 * screen reader users continue from there), but Safari treats that script focus as keyboard focus, so the card would
 * show its focus light and ring under a mouse that has moved on. `data-quiet-focus` hides that look
 * (app/globals.css) until the next key press, or until focus leaves.
 */
export function returnFocus(el: HTMLElement, byPointer: boolean) {
  el.focus({ preventScroll: true });
  if (!byPointer || document.activeElement !== el) return;
  el.dataset.quietFocus = "";
  const clear = () => {
    delete el.dataset.quietFocus;
    el.removeEventListener("blur", clear);
    window.removeEventListener("keydown", clear, true);
  };
  el.addEventListener("blur", clear);
  window.addEventListener("keydown", clear, true);
}
