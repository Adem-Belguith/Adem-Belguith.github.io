/**
 * Showing instead of telling: finds the row, figure or step on the page that
 * an answer is about, scrolls to it and marks it.
 */
const SPOT = "assistant-spot";
let clear = 0;

const numbers = (s: string) => (s.match(/\d[\d.,]*/g) ?? []).map((n) => n.replace(/[.,]+$/, "").replace(/,/g, ""));
const words = (s: string) => new Set(s.toLowerCase().match(/[\p{L}@.+#-]{4,}/gu) ?? []);

/** The part of the section that shares most with the answer: its figures first, then its words. */
function bestMatch(section: HTMLElement, text: string): HTMLElement | null {
  const wantN = new Set(numbers(text));
  const wantW = words(text);
  let best: HTMLElement | null = null;
  let top = 0;
  for (const el of section.querySelectorAll<HTMLElement>("dl > div, tbody tr, ol > li, ul > li")) {
    if (el.offsetParent === null || el.querySelector("ol > li, ul > li")) continue;
    const own = el.textContent ?? "";
    let score = 0;
    for (const n of new Set(numbers(own))) if (wantN.has(n)) score += n.length > 1 ? 4 : 1;
    let shared = 0;
    for (const w of words(own)) if (wantW.has(w)) shared += 1;
    score += Math.min(6, shared);
    if (score > top) {
      top = score;
      best = el;
    }
  }
  return top >= 3 ? best : null;
}

export function unmark() {
  window.clearTimeout(clear);
  document.querySelectorAll(`.${SPOT}`).forEach((e) => e.classList.remove(SPOT));
}

/** Marks the best match in the section, scrolls to it, and returns it. */
export function show(href: string, text: string): HTMLElement | null {
  const section = document.getElementById(href.slice(1));
  if (!section) return null;
  unmark();
  const match = bestMatch(section, text);
  const target = match ?? section;
  const y = () => {
    const r = target.getBoundingClientRect();
    return Math.max(0, r.top + window.scrollY - (match ? window.innerHeight * 0.42 - Math.min(r.height, window.innerHeight * 0.6) / 2 : 88));
  };
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const far = y() - window.scrollY;
  // A long smooth scroll is slow and drifts, so cover most of the distance at once.
  if (Math.abs(far) > window.innerHeight * 1.5) window.scrollTo({ top: y() - Math.sign(far) * window.innerHeight * 0.6, behavior: "instant" });
  requestAnimationFrame(() => window.scrollTo({ top: y(), behavior: calm ? "instant" : "smooth" }));
  match?.classList.add(SPOT);
  clear = window.setTimeout(unmark, 9000);
  history.replaceState(null, "", href);
  return target;
}
