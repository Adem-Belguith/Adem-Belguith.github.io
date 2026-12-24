"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { TOUR_DONE, TOUR_EVENT } from "@/animations/gate";
import { MiniAdem, type Mood } from "@/assistant/MiniAdem";
import { count, type Count } from "./count";
import { Opening, usePoke, type Choice } from "./Opening";
import { toolName, toolSvg, toolTip } from "./tools";
import Link from "next/link";
import { brief, crew, findings, fixes, plan, roleOrder, roles, runNo, sheets, trace, type Fix, type RoleId, type TraceStep } from "@/data/buildTrace";

/**
 * Crew replay. On a first visit (motion allowed) the page
 * starts as a set of empty, hatched sheets, and the real crew run recorded
 * in src/data/crewRun.json plays over it: the lead starts the agents, each
 * agent's tool passes over the blocks of the sheets it checked (with its
 * recorded note), every finding that was fixed is flagged by the agent that
 * found it and fixed by the agent that fixed it (with its commit), and the
 * reviewer stamps each sheet. A first visit opens with Mini Adem asking
 * whether to watch (Opening.tsx). `?tour` starts the run without asking. The cursor paths are drawn; the notes,
 * findings and fixes are what the agents recorded.
 *
 * The decision to run is taken by a tiny inline script in layout.tsx before
 * first paint (it adds `building` to <html>), so nothing flashes. This
 * component drives the DOM directly: no re-render per frame.
 */

const ABORT = Symbol("abort");
const SEEN_KEY = "a-toured";
// Only the newest engine may act (React may mount the effect twice in development).
let engineSeq = 0;

type Phase = "off" | "hello" | "intro" | "run" | "done";
type Block = { el: HTMLElement; grp: number; sec: string };
type LogLine = { n: number; role: RoleId; who: string; text: string };
type Agent = { id: string; role: RoleId; label: string; el: HTMLElement; x: number; y: number; slot: number };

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
  // The opening scene is in the static page, so its door is drawn before any
  // code has loaded. CSS hides it unless the gate script chose to show it.
  const [phase, setPhase] = useState<Phase>("hello");
  const [speed, setSpeed] = useState(1);
  const [progress, setProgress] = useState({ built: 0, total: 1 });
  const [busy, setBusy] = useState<string[]>([]);
  const [issues, setIssues] = useState({ found: 0, fixed: 0 });
  const [log, setLog] = useState<LogLine[]>([]);
  // Mini Adem has introduced the crew, so the title sheet is not needed.
  const [greeted, setGreeted] = useState(false);
  const [choice, setChoice] = useState<Choice | null>(null);
  const speedRef = useRef(1);
  const skipRef = useRef<() => void>(() => {});
  // The first answer counts, and only once.
  const chooseRef = useRef<(c: Choice, how: Count) => void>(() => {});
  const onChoose = useCallback((c: Choice, alone?: boolean) => {
    chooseRef.current(c, c === "watch" ? "2_chose_watch" : alone ? "5_left_alone" : "3_chose_portfolio");
  }, []);
  const layerRef = useRef<HTMLDivElement>(null);
  const wiresRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("building")) {
      queueMicrotask(() => setPhase("off"));
      return;
    }

    const me = ++engineSeq;
    let alive = true;
    let finished = false;
    const live = () => alive && !finished && me === engineSeq;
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
      if (!live()) throw ABORT;
    };
    const later = (ms: number, fn: () => void) => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
    };

    const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
    const scrollToY = (y: number) =>
      new Promise<void>((res) => {
        const max = document.documentElement.scrollHeight - innerHeight;
        const to = Math.max(0, Math.min(max, y));
        const from = scrollY;
        const d = to - from;
        if (Math.abs(d) < 4) return res();
        const dur = Math.min(1300, Math.max(420, Math.abs(d) * 0.5)) / speedRef.current;
        const t0 = performance.now();
        const step = (t: number) => {
          if (!live()) return res();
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
    let builtCount = 0;

    // Each agent's recorded check on a sheet takes an even, in-order share
    // of that sheet's blocks: the agent's tool passes over them as it fills.
    const stepOf = new Map<HTMLElement, TraceStep>();
    for (const sh of sheets) {
      const list = blocks[sh.id] ?? [];
      const work = trace.filter((s) => s.sec === sh.id && !s.stamp);
      const pool = work.length ? work : trace.filter((s) => s.sec === sh.id);
      list.forEach((b, i) => {
        const s = pool[Math.min(pool.length - 1, Math.floor((i * pool.length) / list.length))];
        if (s) stepOf.set(b.el, s);
      });
    }
    const fallback = (sec: string): TraceStep => ({ sec, agent: "lead", role: "lead", text: `Sheet ${codeOf(sec)}` });

    // ---------- the crew ----------
    const layer = layerRef.current!;
    const wires = wiresRef.current!;
    const agents: Agent[] = crew.map((c, i) => {
      const el = document.createElement("div");
      el.className = "tc";
      el.style.setProperty("--c", roles[c.role].color);
      el.dataset.tool = c.role;
      el.innerHTML = `${toolSvg(c.role, roles[c.role].color)}<span>${c.label}</span>`;
      layer.appendChild(el);
      const x = 60 + (i % 7) * 34;
      const y = innerHeight - 40 - Math.floor(i / 7) * 26;
      const t = toolTip[c.role];
      el.style.transform = `translate(${x - t.x}px, ${y - t.y}px)`;
      return { ...c, el, x, y, slot: i };
    });
    const lead = agents.find((a) => a.role === "lead") ?? agents[0];
    const byRole = (role: RoleId) => agents.filter((a) => a.role === role);
    const agentById = (id: string) => agents.find((a) => a.id === id) ?? lead;
    const working = new Set<string>();
    const syncBusy = () => setBusy([...working]);

    // Positions are the tool's working point (pen nib, loupe lens, stamp face).
    const moveAgent = async (a: Agent, x: number, y: number, ms = 520, easing = "cubic-bezier(.65,0,.35,1)", arc = true) => {
      a.el.classList.add("on");
      const t = toolTip[a.role];
      const at = (px: number, py: number) => `translate(${px - t.x}px, ${py - t.y}px)`;
      // A slight arc, like a hand moving across a drawing table.
      const mx = (a.x + x) / 2 + (arc ? (y - a.y) * 0.12 : 0);
      const my = (a.y + y) / 2 - (arc ? Math.abs(x - a.x) * 0.08 : 0);
      const anim = a.el.animate(
        [{ transform: at(a.x, a.y) }, { transform: at(mx, my), offset: 0.5 }, { transform: at(x, y) }],
        { duration: ms / speedRef.current, easing, fill: "forwards" },
      );
      a.x = x;
      a.y = y;
      await anim.finished.catch(() => {});
      if (!live()) throw ABORT;
    };

    type R = { left: number; top: number; right: number; bottom: number };
    const clampRect = (r: R): R => ({
      left: Math.max(14, r.left - 8),
      top: Math.max(64, r.top - 8),
      right: Math.min(innerWidth - 14, r.right + 8),
      bottom: Math.min(innerHeight - 14, r.bottom + 8),
    });
    const rectOf = (el: HTMLElement): R => el.getBoundingClientRect();
    const select = (el: HTMLElement, role: RoleId, label: string) => {
      const real = rectOf(el);
      const r = clampRect(real);
      const box = document.createElement("div");
      box.className = "tsel";
      box.style.setProperty("--c", roles[role].color);
      Object.assign(box.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.right - r.left}px`, height: `${r.bottom - r.top}px` });
      box.innerHTML = `<i class="tsel-tag">${label}</i><i class="tsel-dim">${Math.round(real.right - real.left)} × ${Math.round(real.bottom - real.top)}</i>`;
      layer.appendChild(box);
      return box;
    };
    const drop = (box: HTMLElement) => {
      box.classList.add("out");
      later(500, () => box.remove());
    };
    // A bright scan line sweeps the block as it is inked.
    const sweep = (el: HTMLElement, role: RoleId) => {
      const r = clampRect(rectOf(el));
      const s = document.createElement("div");
      s.className = "tscan";
      s.style.setProperty("--c", roles[role].color);
      s.style.setProperty("--w", `${r.right - r.left}px`);
      Object.assign(s.style, { left: `${r.left}px`, top: `${r.top}px`, height: `${r.bottom - r.top}px`, animationDuration: `${900 / speedRef.current}ms` });
      layer.appendChild(s);
      later(1000, () => s.remove());
    };
    const wire = (from: { x: number; y: number }, to: { x: number; y: number }, role: RoleId) => {
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      const dx = (to.x - from.x) * 0.5;
      p.setAttribute("d", `M${from.x} ${from.y}C${from.x + dx} ${from.y},${to.x - dx} ${to.y},${to.x} ${to.y}`);
      p.setAttribute("stroke", roles[role].color);
      p.setAttribute("class", "twire");
      wires.appendChild(p);
      later(1600, () => p.remove());
    };

    const build = (b: Block, role: RoleId) => {
      if (b.el.classList.contains("built")) return;
      sweep(b.el, role);
      b.el.classList.add("built");
      // Replay the CSS entrances inside the block (they ran while it was hidden).
      for (const a of b.el.getAnimations({ subtree: true })) {
        if (a instanceof CSSAnimation && a.animationName !== "inkin") {
          a.cancel();
          a.play();
        }
      }
      builtCount += 1;
      setProgress({ built: builtCount, total: all.length });
      notify();
    };

    // ---------- log ----------
    let n = 0;
    const logged = new Set<TraceStep>();
    const say = (who: Agent, text: string) => {
      n += 1;
      const line = { n, role: who.role, who: who.label, text };
      setLog((l) => [...l.slice(-5), line]);
    };

    const lastOf = (sec: string) => blocks[sec]?.[blocks[sec].length - 1]?.el;
    const stamp = (el: HTMLElement, sec: string) => {
      const s = document.createElement("div");
      s.className = "tstamp";
      s.textContent = `Checked · ${codeOf(sec)}`;
      el.appendChild(s);
      stamps.push(s);
    };

    // Where an agent rests its cursor inside a block: spread out so a
    // crowd of agents never stacks up on one spot.
    const spot = (el: HTMLElement, a: Agent, k: number) => {
      const r = clampRect(rectOf(el));
      const w = r.right - r.left;
      const h = r.bottom - r.top;
      const x = r.left + Math.min(w - 120, 40 + ((k * 137 + a.slot * 53) % Math.max(60, w * 0.6)));
      const y = r.top + Math.min(h - 24, 26 + ((k * 61 + a.slot * 29) % Math.max(30, h * 0.6)));
      return { x: Math.max(20, Math.min(innerWidth - 140, x)), y: Math.max(70, Math.min(innerHeight - 40, y)) };
    };

    // ---------- review catches a real problem, build fixes it ----------
    const shownFix = new Set<Fix>();
    let found = 0;
    let fixedN = 0;
    const note = (box: HTMLElement, role: RoleId, text: string) => {
      const r = box.getBoundingClientRect();
      const nb = document.createElement("div");
      nb.className = "tnote";
      nb.style.setProperty("--c", roles[role].color);
      nb.textContent = text;
      Object.assign(nb.style, {
        left: `${Math.max(16, Math.min(innerWidth - 340, r.left + 14))}px`,
        top: `${Math.max(70, Math.min(innerHeight - 110, r.top + 26))}px`,
      });
      layer.appendChild(nb);
      return nb;
    };
    const find = (sel: string) => {
      try {
        return document.querySelector(sel) as HTMLElement | null;
      } catch {
        return null;
      }
    };
    // The agent that recorded the finding flags it, the one that fixed it fixes it.
    const repair = async (f: Fix, fallbackEl: HTMLElement) => {
      const el = find(f.target) ?? fallbackEl;
      const rv = agentById(f.finder);
      const bd = agentById(f.fixer);
      working.add(rv.id);
      working.add(bd.id);
      syncBusy();
      try {
        const p = spot(el, rv, 1);
        await moveAgent(rv, p.x, p.y, 420);
        const box = select(el, "review", `${rv.label} · finding`);
        box.classList.add("bad");
        const nb = note(box, "review", `${rv.label} found · ${f.found}`);
        say(rv, `Found: ${f.found}`);
        found += 1;
        setIssues({ found, fixed: fixedN });
        await tick(1300);
        const q = spot(el, bd, 2);
        wire({ x: rv.x + 6, y: rv.y + 8 }, q, "build");
        await moveAgent(bd, q.x, q.y, 420);
        await ride(bd, el, () => sweep(el, "build"));
        box.classList.remove("bad");
        box.classList.add("good");
        box.style.setProperty("--c", roles.build.color);
        const tag = box.querySelector(".tsel-tag");
        if (tag) tag.textContent = `${bd.label} · fixed · ${f.commit}`;
        nb.style.setProperty("--c", roles.build.color);
        nb.textContent = `Fixed · ${f.fixed} · commit ${f.commit}`;
        say(bd, `Fixed: ${f.fixed} (${f.commit})`);
        fixedN += 1;
        setIssues({ found, fixed: fixedN });
        await tick(1200);
        drop(box);
        drop(nb);
      } finally {
        working.delete(rv.id);
        working.delete(bd.id);
        syncBusy();
      }
    };
    const checkFixes = async (b: Block) => {
      for (const f of fixes) {
        if (shownFix.has(f) || f.sec !== b.sec) continue;
        const t = find(f.target);
        if (t && b.el.contains(t)) {
          shownFix.add(f);
          await repair(f, b.el);
        }
      }
    };
    // Findings outside any block of their sheet (the top bar, say) are shown
    // once the sheet is drawn.
    const leftoverFixes = async (sec: string, at: HTMLElement) => {
      for (const f of fixes) {
        if (shownFix.has(f) || f.sec !== sec) continue;
        shownFix.add(f);
        const t = find(f.target);
        const r = t?.getBoundingClientRect();
        const inView = r && r.height > 0 && r.bottom > 0 && r.top < innerHeight;
        await repair(f, inView ? t! : at);
      }
    };

    // The tool sets down at the block's left edge and rides the ink line
    // across it while the block fills in: the pen draws, the pencil writes,
    // the set square slides like a ruler, the loupe reads.
    const ride = async (a: Agent, el: HTMLElement, act: () => void) => {
      const r = clampRect(rectOf(el));
      const y0 = Math.max(72, Math.min(innerHeight - 40, r.top + 10));
      a.el.classList.add("working");
      await moveAgent(a, r.left + 2, y0, 240);
      act();
      await moveAgent(a, Math.max(r.left + 40, Math.min(r.right - 4, innerWidth - 150)), y0, 900, "cubic-bezier(0.16,1,0.3,1)", false);
      a.el.classList.remove("working");
    };

    // One agent works through its share of the blocks on screen.
    const job = async (a: Agent, share: Block[], k: number) => {
      working.add(a.id);
      a.el.classList.remove("idle");
      syncBusy();
      try {
        await tick(k * 90);
        for (const b of share) {
          const s = stepOf.get(b.el) ?? fallback(b.sec);
          if (!logged.has(s)) {
            logged.add(s);
            say(a, s.text);
          }
          const to = spot(b.el, a, k);
          wire({ x: lead.x + 6, y: lead.y + 8 }, to, a.role);
          await moveAgent(a, to.x, to.y);
          const box = select(b.el, a.role, `${a.label} · ${codeOf(b.sec)}`);
          await tick(200);
          await ride(a, b.el, () => build(b, a.role));
          drop(box);
          await checkFixes(b);
        }
      } finally {
        working.delete(a.id);
        a.el.classList.add("idle");
        syncBusy();
      }
    };

    const visible = (b: Block) => {
      const r = rectOf(b.el);
      return r.top < innerHeight - 70 && r.bottom > 70;
    };

    const runSheet = async (sec: string) => {
      const list = blocks[sec] ?? [];
      if (!list.length) return;
      // Bring the sheet head into view; the lead opens the sheet.
      const head = list[0].el;
      const hr = rectOf(head);
      if (hr.top < 70 || hr.top > innerHeight * 0.45) await scrollToY(scrollY + hr.top - 110);
      if (!live()) throw ABORT;
      const sh = sheets.find((s) => s.id === sec);
      const hp = spot(head, lead, 0);
      await moveAgent(lead, hp.x, hp.y, 480);
      lead.el.classList.add("working");
      later(1400, () => lead.el.classList.remove("working"));
      say(lead, `Open sheet ${sh?.code} · ${sh?.name}`);

      // Work in screens: every block in view gets an agent, all at once.
      for (;;) {
        const left = list.filter((b) => !b.el.classList.contains("built"));
        if (!left.length) break;
        let onScreen = left.filter(visible).slice(0, 7);
        if (!onScreen.length) {
          await scrollToY(scrollY + rectOf(left[0].el).top - 110);
          if (!live()) throw ABORT;
          onScreen = left.filter(visible).slice(0, 7);
          if (!onScreen.length) onScreen = [left[0]];
        }
        const shares = new Map<Agent, Block[]>();
        for (const b of onScreen) {
          const a = agentById((stepOf.get(b.el) ?? fallback(sec)).agent);
          shares.set(a, [...(shares.get(a) ?? []), b]);
        }
        // Agents with nothing to build this screen read ahead: research
        // scans what is still pending, so the whole crew is seen at work.
        const idle = byRole("research").filter((a) => !shares.has(a));
        const scouts = idle.slice(0, 1).map(async (a) => {
          const next = left.filter((b) => !onScreen.includes(b))[0] ?? onScreen[onScreen.length - 1];
          if (!visible(next)) return;
          const p = spot(next.el, a, 3);
          await moveAgent(a, p.x, p.y, 700).catch(() => {});
        });
        await Promise.all([...[...shares].map(([a, share], k) => job(a, share, k)), ...scouts]);
        // Ease the next screen into view.
        const rest = list.filter((b) => !b.el.classList.contains("built"));
        if (rest.length) {
          await scrollToY(scrollY + rectOf(rest[0].el).top - 110);
          if (!live()) throw ABORT;
        }
      }

      const last = lastOf(sec)!;
      const lr = rectOf(last);
      if (lr.bottom > innerHeight - 20 || lr.top < 60) await scrollToY(scrollY + lr.top - innerHeight * 0.35);
      if (!live()) throw ABORT;
      await leftoverFixes(sec, last);

      // The reviewer whose scope holds this sheet stamps it with its recorded check.
      const checker = trace.find((s) => s.sec === sec && s.stamp);
      if (!checker) return;
      const r1 = agentById(checker.agent);
      working.add(r1.id);
      syncBusy();
      const p1 = spot(last, r1, 1);
      await moveAgent(r1, p1.x, p1.y);
      say(r1, checker.text);
      const box = select(last, "review", `${r1.label} · ${codeOf(sec)}`);
      r1.el.classList.add("working");
      await tick(380);
      stamp(last, sec);
      await tick(680);
      r1.el.classList.remove("working");
      drop(box);
      working.delete(r1.id);
      syncBusy();
    };

    // ---------- the finale: the crew gathers and the set is issued ----------
    const finale = async () => {
      await scrollToY(0);
      if (!live()) throw ABORT;
      const cx = innerWidth / 2;
      const cy = innerHeight / 2;
      const ring = agents.filter((a) => a !== lead);
      await Promise.all([
        moveAgent(lead, cx - 9, cy - 11, 700),
        ...ring.map((a, i) => {
          const t = (i / ring.length) * Math.PI * 2 - Math.PI / 2;
          return moveAgent(a, cx + Math.cos(t) * Math.min(230, innerWidth * 0.36) - 9, cy + Math.sin(t) * 150 - 11, 800);
        }),
      ]);
      ring.forEach((a) => wire({ x: lead.x + 6, y: lead.y + 8 }, { x: a.x + 6, y: a.y + 8 }, a.role));
      const s = document.createElement("div");
      s.className = "tissued";
      s.innerHTML = `<b>Checked</b><i>Run ${runNo} · ${agents.length} agents · ${trace.length} checks · ${fixes.length} fixes</i>`;
      layer.appendChild(s);
      say(lead, `Run ${runNo} done: ${findings.length} findings, ${fixes.length} fixes`);
      await tick(1500);
    };

    // While the replay runs, the page scrolls itself; scrolling is handed back in finish().
    // On the opening scene a scroll means "show me the page".
    let greeting = false;
    const pass = () => {
      greeting = false;
      chooseRef.current("portfolio", "4_scrolled_past");
    };
    const skip = () => {
      if (finished) return;
      count(greeting ? "4_scrolled_past" : "6_replay_skipped");
      finish(true);
    };
    const block = (e: Event) => {
      e.preventDefault();
      if (!greeting) return;
      // A finger always moves a little during a tap, so wait for a real swipe.
      if (e instanceof WheelEvent || Math.abs((e as TouchEvent).touches[0].clientY - touchY) > 40) pass();
    };
    let touchY = 0;
    const onTouch = (e: TouchEvent) => {
      touchY = e.touches[0].clientY;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") skip();
      // Space presses the buttons there.
      else if (greeting && e.key === " ") return;
      else if (greeting && ["ArrowDown", "PageDown", "End"].includes(e.key)) pass();
      else if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", " ", "Home", "End"].includes(e.key)) e.preventDefault();
    };
    const release = () => {
      window.removeEventListener("wheel", block);
      window.removeEventListener("touchmove", block);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("keydown", onKey);
    };
    const finish = (instant: boolean) => {
      if (finished) return;
      finished = true;
      release();
      for (const b of all) b.el.classList.add("built");
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {}
      root.classList.remove("tour-pre");
      setPhase("done");
      setProgress({ built: all.length, total: all.length });
      working.clear();
      syncBusy();
      layer.classList.add("tour-out");
      window.setTimeout(
        () => {
          root.classList.remove("building");
          // The blocks are on the page already, so their own entrance must not run again.
          for (const b of all)
            for (const a of b.el.getAnimations()) if (a instanceof CSSAnimation && a.effect?.getComputedTiming().iterations !== Infinity) a.finish();
          notify();
          for (const s of stamps) s.remove();
          layer.replaceChildren();
          layer.classList.remove("tour-out");
          wires.replaceChildren();
          if (new URL(location.href).searchParams.has("tour")) {
            const u = new URL(location.href);
            u.searchParams.delete("tour");
            history.replaceState(null, "", u.toString());
          }
        },
        instant ? 0 : 700,
      );
      if (instant) window.scrollTo({ top: 0, behavior: "instant" });
      else {
        window.dispatchEvent(new Event(TOUR_DONE));
        count("7_replay_finished");
      }
      window.setTimeout(() => setPhase("off"), instant ? 50 : 5200);
    };

    skipRef.current = skip;

    window.addEventListener("wheel", block, { passive: false });
    window.addEventListener("touchmove", block, { passive: false });
    window.addEventListener("touchstart", onTouch, { passive: true });
    window.addEventListener("keydown", onKey);

    const run = async () => {
      window.scrollTo({ top: 0, behavior: "instant" });
      const replay = new URL(location.href).searchParams.has("tour");
      if (!replay) {
        greeting = true;
        count("1_opening_shown");
        setGreeted(true);
        setPhase("hello");
        const picked = await new Promise<Choice>((res) => {
          chooseRef.current = (c, how) => {
            chooseRef.current = () => {};
            count(how);
            res(c);
          };
          const early = (window as { __choice?: Choice }).__choice;
          if (early) onChoose(early);
        });
        if (!live()) throw ABORT;
        greeting = false;
        setChoice(picked);
        if (picked === "portfolio") {
          // The page is drawn behind the scene, which then lifts away.
          for (const b of all) b.el.classList.add("built");
          root.classList.remove("tour-pre");
          await tick(1450);
          return finish(true);
        }
        root.classList.remove("tour-pre");
        notify();
        setProgress({ built: 0, total: all.length });
        await tick(1950);
      }
      root.classList.remove("tour-pre");
      notify();
      setProgress({ built: 0, total: all.length });
      setIssues({ found: 0, fixed: 0 });
      if (replay) {
        setPhase("intro");
        await tick(3400);
      }
      setPhase("run");
      // The lead reads out its plan and starts the agents, all at once.
      const narrow = innerWidth < 760;
      await moveAgent(lead, narrow ? 40 : 120, 140, 400);
      say(lead, plan[0] ?? "Plan the run");
      const others = agents.filter((a) => a !== lead);
      await Promise.all(
        others.map(async (a, i) => {
          await tick(i * 60);
          wire({ x: lead.x + 6, y: lead.y + 8 }, { x: a.x + 6, y: a.y + 8 }, a.role);
          await moveAgent(a, narrow ? 30 + (i % 3) * innerWidth * 0.3 : 180 + (i % 4) * 130, 220 + Math.floor(i / (narrow ? 3 : 4)) * 70, 600);
        }),
      );
      for (const p of plan.slice(1, 3)) {
        say(lead, p);
        await tick(500);
      }
      for (const s of sheets) await runSheet(s.id);
      await finale();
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
      release();
      layer.replaceChildren();
      wires.replaceChildren();
      for (const s of stamps) s.remove();
    };
  }, [onChoose]);

  if (phase === "off") return <TourLayers layerRef={layerRef} wiresRef={wiresRef} />;

  if (phase === "hello")
    return (
      <>
        <TourLayers layerRef={layerRef} wiresRef={wiresRef} />
        <Opening choice={choice} onChoose={onChoose} />
      </>
    );

  const current = log[log.length - 1];
  const pct = Math.round((progress.built / progress.total) * 100);
  return (
    <>
      <TourLayers layerRef={layerRef} wiresRef={wiresRef} />
      {!greeted && (phase === "intro" || (phase === "run" && log.length === 0)) && <Intro leaving={phase === "run"} />}
      <aside className={`thud ${phase === "done" ? "thud-done" : ""}`} aria-live="polite" aria-label="Build replay">
        {/* At the end he leaves the panel, because he walks onto the cover. */}
        {phase !== "done" && <Foreman line={current} />}
        <div className="flex items-center justify-between gap-3">
          <p className="label text-signal">Crew run {runNo}</p>
          <p className="label tabular-nums text-graphite">
            {progress.built} / {progress.total} blocks · {pct}%
          </p>
        </div>
        {/* The crew: a light per agent, lit while it works. */}
        <div className="mt-3 flex items-center gap-1.5" aria-label={`${busy.length} of ${crew.length} agents working`}>
          {crew.map((c) => (
            <span
              key={c.id}
              title={`${c.label} · ${toolName[c.role]}`}
              className="flex flex-1 justify-center transition-[opacity,transform] duration-300 [&>svg]:size-5"
              style={{
                opacity: busy.includes(c.id) || phase === "done" ? 1 : 0.28,
                transform: busy.includes(c.id) ? "translateY(-2px) scale(1.15)" : "none",
              }}
              dangerouslySetInnerHTML={{ __html: toolSvg(c.role, roles[c.role].color) }}
            />
          ))}
        </div>
        <p className="label mt-1.5 flex justify-between text-[0.6rem] text-graphite">
          <span>{crew.length} agents</span>
          <span className="tabular-nums">{busy.length} working now</span>
        </p>
        <p className="label mt-1 flex justify-between text-[0.6rem] tabular-nums text-graphite">
          <span>
            findings shown <span style={{ color: roles.review.color }}>{issues.found}</span>
          </span>
          <span>
            fixes <span style={{ color: roles.build.color }}>{issues.fixed}</span> / {fixes.length}
          </span>
        </p>
        {phase === "done" ? (
          <div className="mt-3">
            <p className="arch-display text-3xl">Run {runNo} checked.</p>
            <p className="label mt-2 leading-5 text-graphite">
              {crew.length} real agents · {trace.length} checks · {findings.length} findings · {fixes.length} fixes, each its own commit.
            </p>
            <div className="mt-3 flex gap-5">
              <button type="button" className="label link-underline text-signal" onClick={replayBuild}>
                Replay ↺
              </button>
              <Link href="/build" className="label link-underline text-ink">
                See every step →
              </Link>
            </div>
          </div>
        ) : (
          <>
            <p className="mt-3 flex min-h-[2.6rem] items-start gap-2 leading-snug max-md:h-[3.9rem] max-md:overflow-hidden max-md:text-sm">
              {current ? (
                <>
                  <span className="mt-1.5 size-2 shrink-0 rounded-full" style={{ background: roles[current.role].color }} />
                  <span>
                    <span className="label mr-2" style={{ color: roles[current.role].color }}>
                      {current.who}
                    </span>
                    {current.text}
                  </span>
                </>
              ) : (
                <span className="text-graphite">Starting the agents…</span>
              )}
            </p>
            <div className="mt-3 h-px w-full bg-ink/15">
              <div className="h-px bg-signal transition-[width] duration-500" style={{ width: `${pct}%` }} />
            </div>
            <ol className="mt-3 space-y-1 max-md:hidden">
              {log.slice(0, -1).map((l) => (
                <li key={l.n} className="flex gap-2 text-[0.68rem] leading-4 text-graphite">
                  <span className="label shrink-0 text-[0.58rem]" style={{ color: roles[l.role].color }}>
                    {l.who}
                  </span>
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
              <button type="button" onClick={() => skipRef.current()} className="label cursor-pointer bg-signal px-3 py-2 text-paper transition-colors hover:bg-ink">
                Skip<span className="max-md:hidden"> · Esc</span>
              </button>
            </div>
            <p className="mt-3 text-[0.7rem] leading-4 text-graphite max-md:hidden">
              A replay of crew run {runNo}: real Claude Code agents checking this site. The notes, findings and fixes are what they
              recorded, while the cursor paths are drawn.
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

/** Mini Adem on top of the panel, following what his crew does. */
function Foreman({ line }: { line?: LogLine }) {
  const [poked, poke] = usePoke(1800);
  let act: { mood: Mood; line: string } = { mood: "idle", line: "" };
  if (poked) act = poked;
  else if (!line) act = { mood: "pointing", line: "Go, team!" };
  else if (line.text.startsWith("Found:")) act = { mood: "dizzy", line: "Oh no, a mistake!" };
  else if (line.text.startsWith("Fixed:")) act = { mood: "jumping", line: "Fixed!" };
  else if (line.role === "lead") act = { mood: "pointing", line: "Over here!" };
  else if (line.role === "review") act = { mood: "answering", line: "" };
  return (
    <button type="button" className="foreman" aria-label="Poke Mini Adem" onClick={poke}>
      <MiniAdem crop="full" mood={act.mood} flip={act.mood === "pointing"} watch className="w-full" />
      {act.line && (
        <span key={act.line} className="foreman-bubble" aria-hidden>
          {act.line}
        </span>
      )}
    </button>
  );
}

/** Opening sheet: the brief, and the crew it is handed to, agent by agent. */
function Intro({ leaving }: { leaving: boolean }) {
  const kinds = roleOrder.filter((r) => r !== "lead");
  const W = 700;
  const H = 330;
  const node = { x: 150, y: H / 2 };
  return (
    <div className={`tintro ${leaving ? "out" : ""}`} role="presentation">
      <div className="mx-auto flex h-full max-w-[1600px] flex-col px-5 py-6 md:px-10">
        <div className="grid grid-cols-12 gap-x-4 border-b border-ink/40 pb-3">
          <p className="label col-span-7 text-signal md:col-span-4">Crew run {runNo} · A-000 — A-601</p>
          <p className="label col-span-5 text-right text-graphite md:col-span-4 md:text-left">Replay of a real run</p>
          <p className="label col-span-4 text-right text-graphite max-md:hidden">Agents defined in .claude/agents</p>
        </div>
        <div className="grid flex-1 grid-cols-12 items-center gap-x-4 max-md:content-center max-md:gap-y-10">
          <div className="col-span-12 md:col-span-5">
            <p className="arch-display text-[clamp(3rem,7vw,7.5rem)]">
              <span className="block [overflow-x:visible] [overflow-y:clip]">
                <span className="rise block">Checking</span>
              </span>
              <span className="block [overflow-x:visible] [overflow-y:clip]">
                <span className="rise block" style={{ animationDelay: "0.1s" }}>
                  the set<span className="text-signal">.</span>
                </span>
              </span>
            </p>
            <p className="fade-up mt-8 max-w-md font-serif text-2xl leading-tight tracking-tight italic" style={{ animationDelay: "0.45s" }}>
              “{brief}”
            </p>
            <p className="label fade-up mt-4 text-graphite" style={{ animationDelay: "0.6s" }}>
              The brief, handed to {crew.length} real agents
            </p>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="col-span-12 h-auto w-full overflow-visible md:col-span-7" aria-hidden>
            <rect x={node.x - 118} y={node.y - 26} width={150} height={52} fill="none" stroke="var(--color-ink)" pathLength={1} className="draw" />
            <text x={node.x - 106} y={node.y - 6} className="label" fontSize="10" fill="var(--color-graphite)">
              main session
            </text>
            <g transform={`translate(${node.x - 118} ${node.y - 64})`} dangerouslySetInnerHTML={{ __html: toolSvg("lead", roles.lead.color) }} />
            <text x={node.x - 106} y={node.y + 13} fontSize="16" fontWeight={600} fill="var(--color-ink)" style={{ fontFamily: "var(--font-sans)", textTransform: "uppercase" }}>
              {roles.lead.name}
            </text>
            {kinds.map((r, i) => {
              const y = 30 + i * ((H - 60) / (kinds.length - 1));
              const x = 400;
              const d = `M${node.x + 32} ${node.y}C${node.x + 150} ${node.y},${x - 150} ${y},${x - 42} ${y}`;
              const delay = 0.6 + i * 0.14;
              const team = crew.filter((c) => c.role === r);
              return (
                <g key={r}>
                  <path d={d} fill="none" stroke={roles[r].color} strokeWidth={1.2} pathLength={1} className="draw" style={{ animationDelay: `${delay}s` }} />
                  <g transform={`translate(${x - 36} ${y - 17})`}>
                    <g className="fade-up" style={{ animationDelay: `${delay + 0.35}s` }} dangerouslySetInnerHTML={{ __html: toolSvg(r, roles[r].color) }} />
                  </g>
                  <g className="fade-up" style={{ animationDelay: `${delay + 0.4}s` }}>
                    <text x={x + 8} y={y + 1} fontSize="16" fontWeight={600} fill="var(--color-ink)" style={{ fontFamily: "var(--font-sans)", textTransform: "uppercase" }}>
                      {roles[r].name}
                    </text>
                    <text x={x + 8} y={y + 19} className="label" fontSize="10" fill="var(--color-graphite)">
                      {toolName[r]} · {roles[r].agentFile}.md
                    </text>
                  </g>
                  {/* The agents of this kind, spawned one by one. */}
                  {team.map((a, k) => (
                    <g key={a.id} className="fade-up" style={{ animationDelay: `${delay + 0.6 + k * 0.12}s` }}>
                      <rect x={x + 130 + k * 32} y={y - 12} width={26} height={16} fill="none" stroke={roles[r].color} />
                      <text x={x + 143 + k * 32} y={y + 0.5} textAnchor="middle" className="label" fontSize="9" fill={roles[r].color}>
                        {String(k + 1).padStart(2, "0")}
                      </text>
                    </g>
                  ))}
                </g>
              );
            })}
          </svg>
        </div>
        <div className="fade-up flex justify-between border-t border-ink/40 pt-3" style={{ animationDelay: "1.2s" }}>
          <p className="label text-graphite">
            {crew.length} agents · {sheets.length} sheets · {trace.length} checks · {findings.length} findings
          </p>
          <p className="label text-graphite"><span className="max-md:hidden">Esc to skip</span></p>
        </div>
      </div>
    </div>
  );
}

/** Footer link that runs the replay again (any screen, like the replay). */
export function ReplayButton() {
  return (
    <button type="button" onClick={replayBuild} className="label link-underline inline-block cursor-pointer py-0.5 text-left transition-colors hover:text-signal">
      Replay the build ↺
    </button>
  );
}
