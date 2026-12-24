"use client";

import { useEffect, useRef, useState, type AnimationEvent } from "react";
import { MiniAdem, type Mood } from "@/assistant/MiniAdem";
import { crew, findings, roles } from "@/data/buildTrace";
import { toolSvg } from "./tools";

export type Choice = "watch" | "portfolio";
type Act = { mood: Mood; line: string };

const HELLO = "Hi, I'm Mini Adem. Want to watch my AI agents check this page?";
/** What he does when poked, in turn. */
const pokes: Act[] = [
  { mood: "laughing", line: "Hey, that tickles!" },
  { mood: "jumping", line: "High five!" },
  { mood: "dizzy", line: "Careful with the glasses!" },
  { mood: "laughing", line: "Okay, okay. Pick a button!" },
];

/** A figure that reacts when it is clicked, then goes back to what it was doing. */
export function usePoke(ms = 2300) {
  const [act, setAct] = useState<Act | null>(null);
  const count = useRef(0);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const poke = () => {
    setAct(pokes[count.current % pokes.length]);
    count.current += 1;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAct(null), ms);
  };
  return [act, poke] as const;
}

/**
 * First visit: a door draws itself on the empty sheet, Mini Adem steps out of
 * it as a line drawing and is coloured in, then asks whether to play the
 * crew's run. The answer unrolls his plan, which becomes the page. With no answer he knocks on the screen, then opens the
 * portfolio, so nobody is left waiting.
 */
export function Opening({ choice, onChoose }: { choice: Choice | null; onChoose: (c: Choice, alone?: boolean) => void }) {
  // The door is drawn first, then he walks out of it, then the colour goes on.
  const [door, setDoor] = useState(false);
  const [out, setOut] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [arrived, setArrived] = useState(false);
  const [wait, setWait] = useState<Act>({ mood: "answering", line: HELLO });
  const [hover, setHover] = useState<Choice | null>(null);
  const [poked, poke] = usePoke();
  const box = useRef<HTMLDivElement>(null);
  const adem = useRef<HTMLButtonElement>(null);
  const busy = !!hover || !!poked;

  // Any key or click below works without a mouse, so start the keyboard here.
  useEffect(() => box.current?.focus({ preventScroll: true }), []);

  // Now fetch the page's serif fonts, which globals.css holds back until here.
  useEffect(() => {
    for (const f of document.fonts) if (/newsreader/i.test(f.family)) f.load().catch(() => {});
  }, []);

  useEffect(() => {
    // The door starts drawing before this code has loaded, so ask it when it is done.
    let left = false;
    let frame = 0;
    const lines = box.current?.querySelector(".opening-door")?.getAnimations({ subtree: true }) ?? [];
    Promise.allSettled(lines.map((a) => a.finished)).then(() => {
      if (left) return;
      setDoor(true);
      // He steps out once it is well open, not through it.
      const leaf = box.current?.querySelector(".opening-leaf");
      const since = performance.now();
      const look = () => {
        const swung = Number(leaf?.getAnimations()[0]?.currentTime ?? 0);
        if (swung > 240 || performance.now() - since > 1200) setOut(true);
        else frame = requestAnimationFrame(look);
      };
      frame = requestAnimationFrame(look);
    });
    return () => {
      left = true;
      cancelAnimationFrame(frame);
    };
  }, []);

  // The plan unrolls from where he stands.
  useEffect(() => {
    const place = () => {
      const r = adem.current?.getBoundingClientRect();
      if (r) box.current?.style.setProperty("--cx", `${Math.round(r.left + r.width / 2)}px`);
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, []);

  // Left alone: waves, reads his plan, knocks, then gives up politely.
  useEffect(() => {
    if (!arrived || busy || choice) return;
    const at = (ms: number, fn: () => void) => window.setTimeout(fn, ms);
    const timers = [
      at(2600, () => setWait({ mood: "idle", line: HELLO })),
      at(4400, () => setWait({ mood: "knocking", line: "Knock knock. Anyone there?" })),
      at(6900, () => setWait({ mood: "pointing", line: "No problem. Here is the portfolio." })),
      at(8400, () => onChoose("portfolio", true)),
    ];
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [arrived, busy, choice, onChoose]);

  let act = wait;
  if (choice) act = choice === "watch" ? { mood: "jumping", line: "Go, team!" } : { mood: "answering", line: "See you on the page!" };
  else if (poked) act = poked;
  else if (hover === "watch") act = { mood: "jumping", line: "Good choice. They are ready!" };
  else if (hover === "portfolio") act = { mood: "pointing", line: "In a hurry? Straight to the work." };

  const talking = arrived || !!choice || busy;
  const shown = out || talking;
  const figure = { crop: "full", enter: !talking, mood: talking ? act.mood : "idle", flip: talking && act.mood === "pointing", watch: 1400 } as const;
  const over = (c: Choice) => ({
    onPointerEnter: () => setHover(c),
    onPointerLeave: () => setHover(null),
    onFocus: () => setHover(c),
    onBlur: () => setHover(null),
    onClick: () => onChoose(c),
    "data-choice": c,
  });

  return (
    <div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Welcome" className={`opening tintro ${choice ? `go-${choice}` : ""}`}>
      <div className="opening-stage">
        <svg className="opening-lines" aria-hidden>
          <line x1="0" x2="100%" y1="100%" y2="100%" pathLength={1} />
        </svg>
        <div className={`opening-door ${door ? "open" : ""} ${arrived || choice ? "shut" : ""}`} aria-hidden>
          <span className="opening-light" />
          <svg viewBox="0 0 150 300" fill="none">
            <path d="M8 300V8h134v292" pathLength={1} />
            <path d="M-14 8v292M-20 8h12M-20 300h12M8-14h134M8-20v12M142-20v12" pathLength={1} strokeWidth=".8" />
            <text x="75" y="-22" textAnchor="middle">
              Door 01
            </text>
          </svg>
          <svg className="opening-leaf" viewBox="0 0 150 300" fill="none">
            <path d="M12 300V12h126v288z" pathLength={1} />
            <path d="M28 30h94v104H28zM28 156h94v118H28z" pathLength={1} />
            <circle cx="124" cy="150" r="4.500" pathLength={1} />
          </svg>
        </div>
        <button
          ref={adem}
          type="button"
          className={`opening-adem ${talking ? "inked" : stopped ? "inking" : ""} ${shown ? "" : "invisible"}`}
          aria-label="Poke Mini Adem"
          onClick={poke}
          onAnimationEnd={(e: AnimationEvent) => {
            if (e.animationName === "ma-walk") setStopped(true);
            if (e.animationName === "ink-up") setArrived(true);
          }}
        >
          {shown && (
            <>
              {/* The same figure twice: the line drawing, and the colour that rises over it. */}
              {!talking && (
                <span className="opening-draft">
                  <MiniAdem {...figure} className="w-full" />
                </span>
              )}
              <span className="opening-colour">
                <MiniAdem {...figure} className="w-full" />
              </span>
            </>
          )}
          {talking && act.mood === "knocking" && (
            <span className="opening-knock" aria-hidden>
              <i />
              <i />
            </span>
          )}
        </button>

        <div className="opening-side">
          <p key={talking ? act.line : ""} className={`opening-bubble ${talking ? "" : "invisible"}`} aria-live="polite">
            {talking ? act.line : HELLO}
          </p>
          <div className="opening-choices">
            <button type="button" className="label cursor-pointer bg-signal px-7 py-5 text-[0.85rem] text-paper transition-colors hover:bg-ink" {...over("watch")}>
              Watch the agents · 3 min
            </button>
            <button type="button" className="label cursor-pointer border border-ink/60 px-7 py-5 text-[0.85rem] transition-colors hover:border-signal hover:text-signal" {...over("portfolio")}>
              Go to the portfolio
            </button>
          </div>
          <p className="opening-note label mt-5 text-graphite">
            Replay of a real run · {crew.length} agents · {findings.length} findings
          </p>
        </div>

        {/* The crew waits on the ground line, and flies off when it is sent. */}
        <div className={`opening-crew ${hover === "watch" ? "eager" : ""}`} aria-hidden>
          {crew.map((c, i) => (
            <span key={c.id} style={{ ["--i" as string]: i, color: roles[c.role].color }} dangerouslySetInnerHTML={{ __html: toolSvg(c.role, roles[c.role].color) }} />
          ))}
        </div>
      </div>
      {/* His plan's two rolls, pulled apart until the sheet is the page. */}
      <i className="opening-roll l" aria-hidden />
      <i className="opening-roll r" aria-hidden />
    </div>
  );
}
