/** Builds the Playwright locator a test would use for an element, from its role and accessible name. */

const INTERACTIVE = "a[href], button, input, textarea, select, summary, [role=button], [role=link], [role=tab], [data-cursor]";
export const interactiveSelector = INTERACTIVE;

function roleOf(el: Element): string | null {
  const explicit = el.getAttribute("role");
  if (explicit) return explicit.split(" ")[0];
  const tag = el.tagName.toLowerCase();
  if (tag === "a" && el.hasAttribute("href")) return "link";
  if (tag === "button" || tag === "summary") return "button";
  if (tag === "select") return "combobox";
  if (tag === "textarea") return "textbox";
  if (tag === "input") {
    const type = (el.getAttribute("type") ?? "text").toLowerCase();
    if (type === "checkbox" || type === "radio") return type;
    if (type === "submit" || type === "button" || type === "reset") return "button";
    return "textbox";
  }
  return null;
}

function textWithoutHidden(el: Element): string {
  const clone = el.cloneNode(true) as Element;
  clone.querySelectorAll("[aria-hidden='true'], svg, script, style").forEach((n) => n.remove());
  return (clone.textContent ?? "").replace(/\s+/g, " ").trim();
}

function nameOf(el: Element): string {
  const label = el.getAttribute("aria-label");
  if (label) return label.trim();
  const labelledBy = el.getAttribute("aria-labelledby");
  if (labelledBy) {
    const text = labelledBy
      .split(" ")
      .map((id) => document.getElementById(id)?.textContent ?? "")
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
    if (text) return text;
  }
  if (el.id) {
    const lab = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
    if (lab?.textContent) return lab.textContent.trim();
  }
  const text = textWithoutHidden(el);
  if (text) return text;
  return el.getAttribute("title")?.trim() ?? el.querySelector("img")?.getAttribute("alt")?.trim() ?? "";
}

/** Playwright matches names by substring, so a shortened name is still a working locator. */
function shorten(name: string, max = 34) {
  if (name.length <= max) return name;
  const cut = name.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return (space > 12 ? cut.slice(0, space) : cut).trim();
}

const q = (s: string) => `'${s.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;

const cache = new WeakMap<Element, string>();

/** Cached per element: names don't change while the pointer moves, and hovering stays cheap. */
export function locatorFor(el: Element): string {
  let hit = cache.get(el);
  if (hit === undefined) {
    hit = buildLocator(el);
    cache.set(el, hit);
  }
  return hit;
}

function buildLocator(el: Element): string {
  const custom = el.getAttribute("data-cursor");
  if (custom && custom.startsWith("getBy")) return custom;
  const tag = el.tagName.toLowerCase();
  if ((tag === "input" || tag === "textarea") && el.getAttribute("placeholder")) {
    return `getByPlaceholder(${q(shorten(el.getAttribute("placeholder")!))})`;
  }
  const role = roleOf(el);
  const name = shorten(nameOf(el));
  if (role && name) return `getByRole(${q(role)}, { name: ${q(name)} })`;
  if (role) return `getByRole(${q(role)})`;
  if (name) return `getByText(${q(name)})`;
  return `locator(${q(tag)})`;
}
