"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { person } from "@/data/profile";
import type { Reply } from "./answers";
import { ask } from "./ask";
import { assistantUrl, MAX_QUESTION } from "./config";
import { TOUR_DONE } from "@/animations/gate";
import { followUps } from "./followUps";
import { MiniAdem, type Mood } from "./MiniAdem";
import { show as showOnPage, unmark } from "./show";

const OPEN_EVENT = "assistant:open";
type Turn = { n: number; q: string; reply?: Reply };

/** Button on the cover that opens the assistant. */
export function AskButton() {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
      className="label group inline-flex cursor-pointer items-center border border-ink/60 px-4 py-3 transition-colors hover:border-signal hover:text-signal"
    >
      Ask Mini Adem
    </button>
  );
}

/** Mini Adem on the cover: walks in, reads his plan, waves on hover. A shortcut to the same panel for the mouse, so it is hidden from keyboards and screen readers. */
export function CoverAdem() {
  const [mood, setMood] = useState<Mood>("idle");
  const [arriving, setArriving] = useState(true);
  // After the replay he comes back to say so.
  const [played, setPlayed] = useState(false);
  useEffect(() => {
    const done = () => setPlayed(true);
    window.addEventListener(TOUR_DONE, done);
    return () => window.removeEventListener(TOUR_DONE, done);
  }, []);
  return (
    <div
      aria-hidden
      className="ma-cover"
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
      onPointerEnter={() => setMood("answering")}
      onPointerLeave={() => setMood("idle")}
      // Opening the plan is the last step of the entrance.
      onAnimationEnd={(e) => e.animationName === "ma-open-sheet" && setArriving(false)}
    >
      <span className="ma-bubble">{played ? "All done. Ask me anything" : "Ask me"}</span>
      <MiniAdem crop="full" enter={arriving} mood={arriving ? "idle" : mood} watch={!arriving} className="w-full" />
    </div>
  );
}

export function Assistant() {
  const [open, setOpen] = useState(false);
  const [pastCover, setPastCover] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState("");
  const [mood, setMood] = useState<Mood>("idle");
  // The panel moves to the left when what it points at is under it.
  const [side, setSide] = useState<"right" | "left">("right");
  // Where the page was before an answer moved it, and which answer did.
  const [back, setBack] = useState<{ n: number; y: number } | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const latest = useRef<HTMLLIElement>(null);
  const count = useRef(0);
  const rest = useRef(0);

  const show = useCallback(() => {
    opener.current = document.activeElement as HTMLElement | null;
    setOpen(true);
  }, []);
  const close = useCallback(() => {
    setOpen(false);
    setSide("right");
    setBack(null);
    unmark();
    // Back to the button that opened it. The floating one is only there again after this render.
    requestAnimationFrame(() => (opener.current?.isConnected ? opener.current : launcher.current)?.focus({ preventScroll: true }));
  }, []);

  useEffect(() => {
    window.addEventListener(OPEN_EVENT, show);
    // The cover has its own button, so the floating one waits until it has scrolled away.
    const cover = document.getElementById("top");
    const io = new IntersectionObserver(([e]) => setPastCover(!e.isIntersecting), { rootMargin: "-25% 0px 0px 0px" });
    if (cover) io.observe(cover);
    return () => {
      window.removeEventListener(OPEN_EVENT, show);
      io.disconnect();
      window.clearTimeout(rest.current);
    };
  }, [show]);

  useEffect(() => {
    if (!open) return;
    // On touch screens focusing would raise the keyboard over the suggestions.
    if (window.matchMedia("(pointer: fine)").matches) input.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  // Keep the newest question at the top of the log, so long answers read from their start.
  useEffect(() => {
    const li = latest.current;
    if (li?.parentElement) li.parentElement.scrollTop = li.offsetTop - li.parentElement.offsetTop - 12;
  }, [turns]);

  const busy = mood === "thinking";
  const send = async (raw: string) => {
    const q = raw.trim().slice(0, MAX_QUESTION);
    if (!q || busy) return;
    const n = ++count.current;
    const previous = turns[turns.length - 1]?.q;
    window.clearTimeout(rest.current);
    setText("");
    setMood("thinking");
    setTurns((t) => [...t, { n, q }]);
    const reply = await ask(q, previous);
    setTurns((t) => t.map((x) => (x.n === n ? { ...x, reply } : x)));
    // On a wide screen the page and the panel fit side by side, so show the
    // source at once. A list of sources has no single place to go to.
    const [first] = reply.links;
    if (first && reply.from !== "none" && reply.links.length <= 3 && window.innerWidth >= 1024) {
      const y = window.scrollY;
      if (point(first.href, reply.text)) setBack({ n, y });
    } else {
      setMood("answering");
      rest.current = window.setTimeout(() => setMood("idle"), 2600);
    }
  };

  /** Scrolls to the source, marks the figure, and has Mini Adem point at it. */
  const point = (href: string, text: string) => {
    const target = showOnPage(href, text);
    if (!target) return false;
    const r = target.getBoundingClientRect();
    const covered = (from: number, to: number) => Math.max(0, Math.min(r.right, to) - Math.max(r.left, from));
    const w = window.innerWidth;
    // Rows start with their label, so only move left when nothing there gets covered.
    setSide(covered(w - 460, w) > 0 && covered(0, 436) === 0 ? "left" : "right");
    window.clearTimeout(rest.current);
    setMood("pointing");
    rest.current = window.setTimeout(() => setMood("idle"), 5000);
    return true;
  };

  const last = turns[turns.length - 1];
  const left = followUps(last?.reply && last.reply.from !== "none" && last.reply.links.length <= 3 ? last.reply.links[0]?.href : undefined, turns.map((t) => t.q));

  if (!open)
    return pastCover ? (
      <button ref={launcher} type="button" onClick={show} aria-haspopup="dialog" aria-label="Ask Mini Adem about Adem's work" className="assistant-launcher">
        <MiniAdem watch className="h-14 w-auto sm:h-20" />
        <span className="label text-[0.62rem]" aria-hidden>
          Ask
        </span>
      </button>
    ) : null;

  return (
    <section role="dialog" aria-label="Ask Mini Adem about Adem's work" className="assistant-panel" data-side={side}>
      <header className="flex items-end gap-4 border-b border-ink/40 px-4 pt-3">
        <MiniAdem mood={mood} flip={side === "left"} watch className="h-28 w-auto shrink-0" />
        <div className="min-w-0 flex-1 self-center pb-3">
          <h2 className="text-lg leading-tight font-semibold">Ask Mini Adem</h2>
          <p className="text-sm leading-snug text-graphite">Answers only from this site</p>
        </div>
        <button type="button" onClick={close} className="label -mr-2 cursor-pointer self-start p-2 hover:text-signal" aria-label="Close">
          ✕
        </button>
      </header>

      <ol className="assistant-log" role="log" aria-live="polite" aria-label="Conversation" tabIndex={0}>
        {turns.length === 0 && (
          <li className="leading-relaxed">
            Hi, I&apos;m Mini Adem, a drawn assistant. I only answer from what&apos;s on this site. What would you like to know about Adem&apos;s work?
          </li>
        )}
        {turns.map((t, i) => (
          <li key={t.n} ref={i === turns.length - 1 ? latest : undefined} className="space-y-3">
            <p className="ml-auto w-fit max-w-[85%] border border-ink/40 px-3 py-2 leading-snug [overflow-wrap:anywhere]">
              <span className="sr-only">You asked: </span>
              {t.q}
            </p>
            {t.reply ? (
              <div className="fade-up border-l-2 border-signal pl-3">
                <p className="leading-relaxed [overflow-wrap:anywhere]">{t.reply.text}</p>
                {t.reply.links.length > 0 && (
                  <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                    {t.reply.links.map((l) => (
                      <li key={l.label}>
                        <a
                          href={l.href}
                          className="text-sm text-signal underline underline-offset-4"
                          onClick={(e) => {
                            e.preventDefault();
                            const y = window.scrollY;
                            if (point(l.href, t.reply!.text)) setBack({ n: t.n, y });
                            // On a phone the panel covers the page, so make way for the section.
                            if (window.innerWidth < 640) setOpen(false);
                          }}
                        >
                          {l.label}
                        </a>
                      </li>
                    ))}
                    {back?.n === t.n && (
                      <li>
                        <button
                          type="button"
                          className="cursor-pointer text-sm text-graphite underline underline-offset-4 hover:text-ink"
                          onClick={() => {
                            unmark();
                            window.scrollTo({ top: back.y, behavior: "instant" });
                            setBack(null);
                            setSide("right");
                          }}
                        >
                          Back to where you were
                        </button>
                      </li>
                    )}
                  </ul>
                )}
                {t.reply.from === "ai" && <p className="mt-2 text-xs text-graphite">Written by AI. Check the linked section.</p>}
              </div>
            ) : (
              <p className="text-graphite">Checking the plans…</p>
            )}
          </li>
        ))}
      </ol>

      <div className="border-t border-ink/25 px-4 pt-3 pb-4">
        {left.length > 0 && (
          <ul className={`mb-3 flex flex-wrap gap-2 ${turns.length > 0 ? "max-sm:hidden" : ""}`} aria-label="Suggested questions">
            {left.map((s) => (
              <li key={s}>
                <button type="button" disabled={busy} onClick={() => send(s)} className="cursor-pointer border border-ink/30 px-2.5 py-1.5 text-left text-sm transition-colors hover:border-signal hover:text-signal">
                  {s}
                </button>
              </li>
            ))}
          </ul>
        )}
        <form
          className="flex"
          onSubmit={(e) => {
            e.preventDefault();
            send(text);
          }}
        >
          <input
            ref={input}
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={MAX_QUESTION}
            aria-label="Your question"
            placeholder="Your question"
            autoComplete="off"
            enterKeyHint="send"
            className="min-w-0 flex-1 border border-ink/40 bg-paper px-3 py-2.5 text-base placeholder:text-graphite"
          />
          <button type="submit" disabled={busy || !text.trim()} className="label cursor-pointer bg-ink px-4 text-paper transition-colors hover:bg-signal disabled:cursor-default disabled:opacity-50">
            Ask
          </button>
        </form>
        <p className="mt-2 text-xs leading-snug text-graphite">
          {assistantUrl ? (
            "Questions are sent to an AI model run by Cloudflare. Please don't include private details."
          ) : (
            <>
              Mini Adem has a set of prepared answers. For anything else, write to{" "}
              <a href={`mailto:${person.email}`} className="underline underline-offset-2">
                {person.email}
              </a>
              .
            </>
          )}
        </p>
      </div>
    </section>
  );
}
