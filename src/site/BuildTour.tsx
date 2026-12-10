"use client";

import { useEffect, useRef, useState } from "react";
import { TOUR_EVENT } from "@/animations/gate";
import { brief, roleOrder, roles, sheets, trace, type RoleId, type TraceStep } from "@/data/buildTrace";

/**
 * Build replay. On a first visit (wide screens, motion allowed) the page
 * starts as a set of empty, hatched sheets and a crew of agents draws it in
 * front of the viewer: a lead agent hands out work, coloured cursors select
 * blocks and ink them in, and review stamps each sheet once checked.
 *
 * The decision to run is taken by a tiny inline script in layout.tsx before
 * first paint (it adds `building` to <html>), so nothing flashes. This
 * component drives the DOM directly: no re-render per frame.
 */

const ABORT = Symbol("abort");
// Only the newest engine may act (React may mount the effect twice in development).
let engineSeq = 0;
const SEEN_KEY = "a-toured";

type Phase = "off" | "intro" | "run" | "done";
type Block = { el: HTMLElement; grp: number; sec: string };
type LogLine = { n: number; role: RoleId; text: string };

const codeOf = (sec: string) => sheets.find((s) => s.id === sec)?.code ?? "";

export function replayBuild() {
  try {
    sessionStorage.removeItem(SEEN_KEY);
  } catch {}
  const url = new URL(location.href);
  url.hash = "";
  url.searchParams.set("tour", "1");
  location.href = url.toString();
}

export function BuildTour() {
  const [phase, setPhase] = useState<Phase>("off");
  const [speed, setSpeed] = useState(2);
  const [stepNo, setStepNo] = useState(0);
  const [log, setLog] = useState<LogLine[]>([]);
  const speedRef = useRef(2);
  const skipRef = useRef<() => void>(() => {});
  const layerRef = useRef<HTMLDivElement>(null);
  const wiresRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("building")) return;

    const me = ++engineSeq;
    let alive = true;
    let finished = false;
    const timers = new Set<number>();
    const stamps: HTMLElement[] = [];

    // ---------- timing ----------
    const sleep = (ms: number) =>
      new Promise<void>((res) => {
        const id = window.setTimeout(() => {
          timers.delete(id);
          res();
        }, ms / speedRef.current);
        timers.add(id);
      });
    const tick = async (ms: number) => {
      await sleep(ms);
      if (!alive || finished || me !== engineSeq) throw ABORT;
    };

    const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
    const scrollToY = (y: number) =>
      new Promise<void>((res) => {
        const max = document.documentElement.scrollHeight - innerHeight;
        const to = Math.max(0, Math.min(max, y));
        const from = scrollY;
        const d = to - from;
        if (Math.abs(d) < 4) return res();
        const dur = Math.min(1400, Math.max(450, Math.abs(d) * 0.55)) / speedRef.current;
        const t0 = performance.now();
        const step = (t: number) => {
          if (!alive || finished) return res();
          const k = Math.min(1, (t - t0) / dur);
          window.scrollTo({ top: from + d * ease(k), behavior: "instant" });
          if (k < 1) requestAnimationFrame(step);
          else res();
        };
        requestAnimationFrame(step);
      });

    // ---------- blocks ----------
    const blocks: Record<string, Block[]> = {};
    const vh = innerHeight;
    for (const s of sheets) {
      const sec = document.getElementById(s.id);
      if (!sec) continue;
      const list: Block[] = [];
      const take = (el: HTMLElement, depth: number, grp: number) => {
        const r = el.getBoundingClientRect();
        if (r.height < 4 || getComputedStyle(el).display === "none") return;
        const big = el.hasAttribute("data-split") || r.height > vh * 0.85;
        if (depth < 2 && big && el.children.length > 1) {
          for (const c of Array.from(el.children)) take(c as HTMLElement, depth + 1, grp);
          return;
        }
        list.push({ el, grp, sec: s.id });
      };
      Array.from(sec.children).forEach((c, i) => take(c as HTMLElement, 0, i));
      list.forEach((b, i) => {
        b.el.dataset.b = `${s.id}-${i}`;
        b.el.dataset.blabel = `${s.code} · ${b.el.tagName.toLowerCase()} ${String(i + 1).padStart(2, "0")} · pending`;
      });
      blocks[s.id] = list;
    }
    const all = Object.values(blocks).flat();
    const notify = () => window.dispatchEvent(new Event(TOUR_EVENT));

    const build = (b: Block) => {
      if (b.el.classList.contains("built")) return;
      b.el.classList.add("built");
      // Replay the CSS entrances inside the block (they ran while it was hidden).
      for (const a of b.el.getAnimations({ subtree: true })) {
        if (a instanceof CSSAnimation && a.animationName !== "inkin") {
          a.cancel();
          a.play();
        }
      }
    };

    // ---------- cursors, selections, wires ----------
    const layer = layerRef.current!;
    const wires = wiresRef.current!;
    const cursors = new Map<RoleId, { el: HTMLElement; x: number; y: number }>();
    const cursor = (role: RoleId) => {
      let c = cursors.get(role);
      if (c) return c;
      const el = document.createElement("div");
      el.className = "tc";
      el.style.setProperty("--c", roles[role].color);
      el.innerHTML = `<svg width="18" height="22" viewBox="0 0 18 22" aria-hidden="true"><path d="M1 1l15 9.5-6.6 1.6L6.2 20z" fill="var(--c)" stroke="#141311" stroke-width="1.4" stroke-linejoin="round"/></svg><span>${roles[role].name}</span>`;
      layer.appendChild(el);
      c = { el, x: 70, y: innerHeight - 60 };
      el.style.transform = `translate(${c.x}px, ${c.y}px)`;
      cursors.set(role, c);
      return c;
    };
    const moveCursor = async (role: RoleId, x: number, y: number, ms = 560) => {
      const c = cursor(role);
      c.el.classList.add("on");
      const from = `translate(${c.x}px, ${c.y}px)`;
      // A slight arc, like a hand moving across a drawing table.
      const mx = (c.x + x) / 2 + (y - c.y) * 0.12;
      const my = (c.y + y) / 2 - Math.abs(x - c.x) * 0.08;
      const anim = c.el.animate(
        [{ transform: from }, { transform: `translate(${mx}px, ${my}px)`, offset: 0.5 }, { transform: `translate(${x}px, ${y}px)` }],
        { duration: ms / speedRef.current, easing: "cubic-bezier(.65,0,.35,1)", fill: "forwards" },
      );
      c.x = x;
      c.y = y;
      await anim.finished.catch(() => {});
      if (!alive || finished) throw ABORT;
    };

    const clampRect = (r: { left: number; top: number; right: number; bottom: number }) => ({
      left: Math.max(14, r.left - 8),
      top: Math.max(64, r.top - 8),
      right: Math.min(innerWidth - 14, r.right + 8),
      bottom: Math.min(innerHeight - 14, r.bottom + 8),
    });
    const unionRect = (els: HTMLElement[]) => {
      const rs = els.map((e) => e.getBoundingClientRect());
      return {
        left: Math.min(...rs.map((r) => r.left)),
        top: Math.min(...rs.map((r) => r.top)),
        right: Math.max(...rs.map((r) => r.right)),
        bottom: Math.max(...rs.map((r) => r.bottom)),
      };
    };
    const select = (els: HTMLElement[], role: RoleId, label: string) => {
      const r = clampRect(unionRect(els));
      const box = document.createElement("div");
      box.className = "tsel";
      box.style.setProperty("--c", roles[role].color);
      Object.assign(box.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.right - r.left}px`, height: `${r.bottom - r.top}px` });
      const real = unionRect(els);
      box.innerHTML = `<i class="tsel-tag">${label}</i><i class="tsel-dim">${Math.round(real.right - real.left)} × ${Math.round(real.bottom - real.top)}</i>`;
      layer.appendChild(box);
      return box;
    };
    const wire = (from: { x: number; y: number }, to: { x: number; y: number }, role: RoleId) => {
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      const dx = (to.x - from.x) * 0.5;
      p.setAttribute("d", `M${from.x} ${from.y}C${from.x + dx} ${from.y},${to.x - dx} ${to.y},${to.x} ${to.y}`);
      p.setAttribute("stroke", roles[role].color);
      p.setAttribute("class", "twire");
      wires.appendChild(p);
      window.setTimeout(() => p.remove(), 1600);
    };

    // The stamp lands on the last part of the sheet, where the work just ended.
    const lastOf = (sec: string) => blocks[sec]?.[blocks[sec].length - 1]?.el;
    const stamp = (sec: string) => {
      const head = lastOf(sec);
      if (!head) return;
      const s = document.createElement("div");
      s.className = "tstamp";
      s.textContent = `Checked · ${codeOf(sec)}`;
      head.appendChild(s);
      stamps.push(s);
    };

    // ---------- the run ----------
    const pick = (s: TraceStep, used: Set<HTMLElement>): Block[] => {
      const left = (blocks[s.sec] ?? []).filter((b) => !used.has(b.el) && !b.el.classList.contains("built"));
      let out: Block[] = [];
      if (s.grp !== undefined) out = left.filter((b) => b.grp === s.grp);
      else if (s.take === "rest") out = left;
      else if (s.take) out = left.slice(0, s.take);
      out.forEach((b) => used.add(b.el));
      return out;
    };

    // Batches: a step plus the steps that run "with" it.
    const batches: TraceStep[][] = [];
    for (const s of trace) {
      if (s.with && batches.length) batches[batches.length - 1].push(s);
      else batches.push([s]);
    }
    const total = trace.length;
    let done = 0;

    const pointIn = (els: HTMLElement[] | null, sec: string, k: number) => {
      const target = els?.length ? els : [blocks[sec]?.[0]?.el ?? document.getElementById(sec)!];
      const r = clampRect(unionRect(target));
      const x = r.left + Math.min(220, (r.right - r.left) * 0.28) + k * 46;
      const y = r.top + Math.min(90, (r.bottom - r.top) * 0.45) + k * 26;
      return { x: Math.min(innerWidth - 140, x), y: Math.min(innerHeight - 40, y) };
    };

    const rest = (role: RoleId) => {
      if (role !== "lead") window.setTimeout(() => cursors.get(role)?.el.classList.remove("on"), 500);
    };
    const runStep = async (s: TraceStep, picked: Block[], k: number, driver: boolean) => {
      if (!alive || finished || me !== engineSeq) throw ABORT;
      try {
        await work(s, picked, k, driver);
      } finally {
        rest(s.role);
      }
    };
    const work = async (s: TraceStep, picked: Block[], k: number, driver: boolean) => {
      done += 1;
      const n = done;
      setStepNo(n);
      setLog((l) => [...l.slice(-4), { n, role: s.role, text: s.text }]);
      const els = picked.map((b) => b.el);
      const lead = cursor("lead");
      const to = pointIn(s.stamp ? [lastOf(s.sec)!] : els, s.sec, k);
      if (s.role !== "lead") wire({ x: lead.x + 6, y: lead.y + 8 }, to, s.role);
      await moveCursor(s.role, to.x, to.y);

      if (s.stamp) {
        const box = select([lastOf(s.sec)!], s.role, `${roles[s.role].name} · ${codeOf(s.sec)}`);
        await tick(300);
        stamp(s.sec);
        await tick(520);
        box.classList.add("out");
        window.setTimeout(() => box.remove(), 500);
        return;
      }
      if (!els.length) {
        await tick(450);
        return;
      }
      // Work through the picked blocks, following them down the page.
      let i = 0;
      while (i < picked.length) {
        const first = picked[i].el.getBoundingClientRect();
        if (driver && (first.top > innerHeight * 0.62 || first.bottom < 80)) {
          await scrollToY(scrollY + first.top - 120);
          if (!alive || finished) throw ABORT;
        }
        // Everything from here that is on screen is worked on together.
        const chunk: Block[] = [];
        while (i < picked.length) {
          const r = picked[i].el.getBoundingClientRect();
          if (chunk.length && r.top > innerHeight - 60) break;
          chunk.push(picked[i]);
          i += 1;
        }
        const ce = chunk.map((b) => b.el);
        const p = pointIn(ce, s.sec, k);
        await moveCursor(s.role, p.x, p.y, 380);
        const box = select(ce, s.role, `${roles[s.role].name} · ${codeOf(s.sec)}`);
        await tick(240);
        for (const b of chunk) {
          build(b);
          notify();
          await tick(120);
        }
        await tick(300);
        box.classList.add("out");
        window.setTimeout(() => box.remove(), 500);
      }
    };

    const finish = (instant: boolean) => {
      if (finished) return;
      finished = true;
      for (const b of all) b.el.classList.add("built");
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {}
      root.classList.remove("tour-pre");
      setPhase("done");
      window.setTimeout(
        () => {
          root.classList.remove("building");
          notify();
          for (const s of stamps) s.remove();
          layer.replaceChildren();
          wires.replaceChildren();
          if (new URL(location.href).searchParams.has("tour")) {
            const u = new URL(location.href);
            u.searchParams.delete("tour");
            history.replaceState(null, "", u.toString());
          }
        },
        instant ? 0 : 900,
      );
      if (instant) window.scrollTo({ top: 0, behavior: "instant" });
      window.setTimeout(() => setPhase("off"), instant ? 50 : 5200);
    };
    skipRef.current = () => finish(true);

    // While the replay runs, the page scrolls itself.
    const block = (e: Event) => e.preventDefault();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish(true);
      else if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", " ", "Home", "End"].includes(e.key) && !finished) e.preventDefault();
    };
    window.addEventListener("wheel", block, { passive: false });
    window.addEventListener("touchmove", block, { passive: false });
    window.addEventListener("keydown", onKey);

    const run = async () => {
      window.scrollTo({ top: 0, behavior: "instant" });
      root.classList.remove("tour-pre");
      notify();
      setPhase("intro");
      await tick(3000);
      setPhase("run");
      await tick(500);
      for (const batch of batches) {
        const used = new Set<HTMLElement>();
        const picks = batch.map((s) => pick(s, used));
        // Bring the batch's work (or its sheet head) into view first.
        const firstEl = picks.flat()[0]?.el ?? (batch[0].stamp ? lastOf(batch[0].sec) : blocks[batch[0].sec]?.[0]?.el);
        if (firstEl) {
          const r = firstEl.getBoundingClientRect();
          if (r.top < 70 || r.top > innerHeight * 0.55) await scrollToY(scrollY + r.top - 120);
          if (!alive || finished) throw ABORT;
        }
        await Promise.all(batch.map((s, k) => runStep(s, picks[k], k, k === 0)));
      }
      // Issue the set.
      await moveCursor("lead", innerWidth / 2 - 40, innerHeight / 2 + 40, 700);
      setLog((l) => [...l.slice(-4), { n: total + 1, role: "lead", text: "Sheet set issued" }]);
      await scrollToY(0);
      finish(false);
    };
    run().catch((e) => {
      if (e !== ABORT) {
        console.error(e);
        finish(true);
      }
    });

    return () => {
      alive = false;
      finished = true;
      timers.forEach((t) => clearTimeout(t));
      window.removeEventListener("wheel", block);
      window.removeEventListener("touchmove", block);
      window.removeEventListener("keydown", onKey);
      layer.replaceChildren();
      wires.replaceChildren();
      for (const s of stamps) s.remove();
    };
  }, []);

  if (phase === "off") return <TourLayers layerRef={layerRef} wiresRef={wiresRef} />;

  const current = log[log.length - 1];
  return (
    <>
      <TourLayers layerRef={layerRef} wiresRef={wiresRef} />
      {(phase === "intro" || (phase === "run" && stepNo === 0)) && <Intro leaving={phase === "run"} />}
      <aside className={`thud ${phase === "done" ? "thud-done" : ""}`} aria-live="polite" aria-label="Build replay">
        <div className="flex items-center justify-between gap-3">
          <p className="label text-signal">Build replay</p>
          <p className="label tabular-nums text-graphite">
            step {String(stepNo).padStart(2, "0")} / {trace.length}
          </p>
        </div>
        {phase === "done" ? (
          <div className="mt-3">
            <p className="arch-display text-3xl">Sheet set issued.</p>
            <p className="label mt-2 leading-5 text-graphite">
              {trace.length} steps · 6 roles · one Claude Code session.
            </p>
            <button type="button" className="label link-underline mt-3 text-signal" onClick={replayBuild}>
              Replay the build ↺
            </button>
          </div>
        ) : (
          <>
            <p className="mt-3 flex min-h-[2.6rem] items-start gap-2 leading-snug">
              {current ? (
                <>
                  <span className="mt-1.5 size-2 shrink-0 rounded-full" style={{ background: roles[current.role].color }} />
                  <span>
                    <span className="label mr-2" style={{ color: roles[current.role].color }}>
                      {roles[current.role].name}
                    </span>
                    {current.text}
                  </span>
                </>
              ) : (
                <span className="text-graphite">Handing out the brief…</span>
              )}
            </p>
            <div className="mt-3 h-px w-full bg-ink/15">
              <div className="h-px bg-signal transition-[width] duration-500" style={{ width: `${(stepNo / trace.length) * 100}%` }} />
            </div>
            <ol className="mt-3 space-y-1">
              {log.slice(0, -1).map((l) => (
                <li key={l.n} className="label flex gap-2 text-[0.62rem] leading-4 text-graphite normal-case tracking-normal">
                  <span style={{ color: roles[l.role].color }}>{String(l.n).padStart(2, "0")}</span>
                  <span className="truncate">{l.text}</span>
                </li>
              ))}
            </ol>
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-ink/15 pt-3">
              <div className="flex gap-1" role="group" aria-label="Replay speed">
                {[1, 2, 4].map((v) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={speed === v}
                    onClick={() => setSpeed(v)}
                    className={`label px-2 py-1 ${speed === v ? "bg-ink text-paper" : "text-graphite hover:text-ink"}`}
                  >
                    {v}×
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => skipRef.current()} className="label link-underline text-ink">
                Skip · Esc
              </button>
            </div>
            <p className="mt-3 text-[0.7rem] leading-4 text-graphite">
              A replay of how this site was built with Claude Code. The steps are real; cursor paths are drawn to show them.
            </p>
          </>
        )}
      </aside>
    </>
  );
}

function TourLayers({
  layerRef,
  wiresRef,
}: {
  layerRef: React.RefObject<HTMLDivElement | null>;
  wiresRef: React.RefObject<SVGSVGElement | null>;
}) {
  return (
    <>
      <svg ref={wiresRef} aria-hidden className="tour-wires" />
      <div ref={layerRef} aria-hidden className="tour-layer" />
    </>
  );
}

/** Opening sheet: the brief, and the crew it is handed to. */
function Intro({ leaving }: { leaving: boolean }) {
  const crew = roleOrder.filter((r) => r !== "lead");
  const W = 760;
  const H = 300;
  const node = { x: 150, y: H / 2 };
  return (
    <div className={`tintro ${leaving ? "out" : ""}`} role="presentation">
      <div className="mx-auto flex h-full max-w-[1600px] flex-col px-5 py-6 md:px-10">
        <div className="grid grid-cols-12 gap-x-4 border-b border-ink/40 pb-3">
          <p className="label col-span-4 text-signal">Sheet set A-000 — A-601</p>
          <p className="label col-span-4 text-graphite">Build replay</p>
          <p className="label col-span-4 text-right text-graphite">Claude Code · one session</p>
        </div>
        <div className="grid flex-1 grid-cols-12 items-center gap-x-4">
          <div className="col-span-5">
            <p className="arch-display text-[clamp(3rem,7vw,7.5rem)]">
              <span className="block overflow-hidden">
                <span className="rise block">Drafting</span>
              </span>
              <span className="block overflow-hidden">
                <span className="rise block" style={{ animationDelay: "0.1s" }}>
                  the site<span className="text-signal">.</span>
                </span>
              </span>
            </p>
            <p className="fade-up mt-8 max-w-md font-serif text-2xl leading-tight tracking-tight italic" style={{ animationDelay: "0.45s" }}>
              “{brief}”
            </p>
            <p className="label fade-up mt-4 text-graphite" style={{ animationDelay: "0.6s" }}>
              The brief, handed to the crew
            </p>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="col-span-7 h-auto w-full overflow-visible" aria-hidden>
            <rect x={node.x - 118} y={node.y - 26} width={150} height={52} fill="none" stroke="var(--color-ink)" pathLength={1} className="draw" />
            <text x={node.x - 106} y={node.y - 6} className="label" fontSize="10" fill="var(--color-graphite)">
              lead agent
            </text>
            <text x={node.x - 106} y={node.y + 13} fontSize="16" fontWeight={600} fill="var(--color-ink)" style={{ fontFamily: "var(--font-sans)", textTransform: "uppercase" }}>
              {roles.lead.name}
            </text>
            {crew.map((r, i) => {
              const y = 30 + i * ((H - 60) / (crew.length - 1));
              const x = 470;
              const d = `M${node.x + 32} ${node.y}C${node.x + 170} ${node.y},${x - 150} ${y},${x - 14} ${y}`;
              const delay = 0.7 + i * 0.16;
              return (
                <g key={r}>
                  <path d={d} fill="none" stroke={roles[r].color} strokeWidth={1.2} pathLength={1} className="draw" style={{ animationDelay: `${delay}s` }} />
                  <circle cx={x - 6} cy={y} r={4} fill={roles[r].color} className="fade-up" style={{ animationDelay: `${delay + 0.4}s` }} />
                  <g className="fade-up" style={{ animationDelay: `${delay + 0.45}s` }}>
                    <text x={x + 8} y={y + 1} fontSize="17" fontWeight={600} fill="var(--color-ink)" style={{ fontFamily: "var(--font-sans)", textTransform: "uppercase" }}>
                      {roles[r].name}
                    </text>
                    <text x={x + 8} y={y + 17} className="label" fontSize="10" fill="var(--color-graphite)">
                      {roles[r].does}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
        </div>
        <div className="fade-up flex justify-between border-t border-ink/40 pt-3" style={{ animationDelay: "1.2s" }}>
          <p className="label text-graphite">{trace.length} steps · 7 sheets · 6 roles</p>
          <p className="label text-graphite">Esc to skip</p>
        </div>
      </div>
    </div>
  );
}

/** Footer link that runs the replay again (wide screens only, like the replay). */
export function ReplayButton() {
  return (
    <button type="button" onClick={replayBuild} className="link-underline -my-3 hidden py-3 text-left lg:inline-block">
      Replay the build ↺
    </button>
  );
}
