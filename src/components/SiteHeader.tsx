"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { person } from "@/data/profile";

export const nav = [
  { id: "principles", n: "01", label: "Principles" },
  { id: "production", n: "02", label: "Experience" },
  { id: "systems", n: "03", label: "Projects" },
  { id: "toolkit", n: "04", label: "Toolkit" },
  { id: "training", n: "05", label: "Education" },
  { id: "deploy", n: "06", label: "Contact" },
];

function useActiveSection() {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const els = nav
      .map((n) => document.getElementById(n.id))
      .filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
  return active;
}

export function SiteHeader({ numberPrefix = "", tagline = "Data & AI" }: { numberPrefix?: string; tagline?: string } = {}) {
  const active = useActiveSection();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <a
        href="#main"
        className="label sr-only z-[70] bg-ink px-3 py-2 text-paper focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to content
      </a>

      <header className="fixed inset-x-0 top-0 z-50 mix-blend-difference">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-5 py-4 text-paper md:px-10">
          <a href="#top" className="label -my-3 py-3 whitespace-nowrap">
            A—B <span className="opacity-60 max-xl:hidden">/ {tagline}</span>
            <span className="sr-only"> (back to top)</span>
          </a>
          <nav aria-label="Sections" className="hidden lg:block">
            <ul className="flex gap-4 xl:gap-6">
              {nav.map((n) => (
                <li key={n.id}>
                  <a
                    href={`#${n.id}`}
                    className="label group inline-flex items-baseline gap-1.5 whitespace-nowrap"
                    aria-current={active === n.id ? "true" : undefined}
                  >
                    <span className={`max-xl:hidden ${active === n.id ? "opacity-100" : "opacity-50"}`}>{numberPrefix ? `${numberPrefix}${Number(n.n)}01` : n.n}</span>
                    <span className="link-underline">{n.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-5">
            <a href={person.cv} className="label link-underline -my-3 inline-block px-1 py-3 whitespace-nowrap" download>
              CV ↓
            </a>
            <button
              type="button"
              className="label -my-3 px-1 py-3 lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-index"
              onClick={() => setOpen(true)}
            >
              Index
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-index"
            role="dialog"
            aria-modal="true"
            aria-label="Site index"
            className="fixed inset-0 z-[65] flex flex-col bg-ink px-5 py-4 text-paper"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center justify-between">
              <span className="label">Index</span>
              <button type="button" className="label -my-3 px-1 py-3" onClick={() => setOpen(false)} autoFocus>
                Close ✕
              </button>
            </div>
            <ul className="mt-auto mb-10 space-y-2">
              {nav.map((n) => (
                <li key={n.id}>
                  <a
                    href={`#${n.id}`}
                    onClick={(e) => {
                      // Close first, then jump once the page is unlocked, so it
                      // lands exactly on the section. Instant: the closing menu
                      // covers the screen, and long smooth scrolls drift on mobile.
                      e.preventDefault();
                      setOpen(false);
                      window.setTimeout(() => {
                        document.getElementById(n.id)?.scrollIntoView({ behavior: "instant" });
                        history.replaceState(null, "", `#${n.id}`);
                      }, 60);
                    }}
                    className="display flex items-baseline gap-4 text-5xl"
                  >
                    <span className="label shrink-0 whitespace-nowrap text-signal-bright">{numberPrefix ? `${numberPrefix}${Number(n.n)}01` : n.n}</span>
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
