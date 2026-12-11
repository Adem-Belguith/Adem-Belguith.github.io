import { leadArchitecture, leadOutputs, leadWrappers, type Stage } from "@/data/profile";

// Small-caps text inside the drawing. Set here (not by the shared .label
// size) so every caption fits the box or line drawn for it.
const cap = (size: number) => ({ fontSize: size, letterSpacing: "0.04em" });

const describe = (s: Stage) => `${s.stage}: ${s.says.join(" ")} (${s.tech.join(", ")})`;

/**
 * The EY platform drawn as an architectural plan (desktop only; smaller
 * screens get the stacked Pipeline):
 *  - an orchestration band over the pipeline it runs,
 *  - the main line, six rooms joined by marching connectors,
 *  - a distribution bus down to the three ways it is used,
 *  - the people it serves, fed back from analytics and the app,
 *  - a governance band underneath everything.
 */
const W = 1200;
const pad = 20;
const gap = 26;
const n = leadArchitecture.length;
const bw = (W - pad * 2 - gap * (n - 1)) / n;
const col = (i: number) => pad + i * (bw + gap);
const mid = (i: number) => col(i) + bw / 2;

const ROW = 118; // main line top
const BH = 128; // box height
const BUS = ROW + BH + 40; // distribution bus
const OUT = BUS + 42; // outputs top
const GOV = OUT + BH + 40; // governance band
const H = GOV + 44;

function Room({ x, y, n: no, s, delay, dashed = false }: { x: number; y: number; n: string; s: Stage; delay: number; dashed?: boolean }) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={bw}
        height={BH}
        fill="var(--color-paper-deep)"
        stroke="var(--color-ink)"
        strokeOpacity={0.75}
        strokeDasharray={dashed ? "4 4" : undefined}
        pathLength={dashed ? undefined : 1}
        className={dashed ? undefined : "draw"}
        style={{ animationDelay: `${delay}s` }}
      />
      <text x={x + 12} y={y + 22} className="label" style={cap(12)} fill="var(--color-signal)">
        {no} {s.stage}
      </text>
      {/* What it does, in words */}
      {s.says.map((line, k) => (
        <text key={line} x={x + 12} y={y + 50 + k * 19} fontSize="13.5" fill="var(--color-ink)" style={{ fontFamily: "var(--font-sans)" }}>
          {line}
        </text>
      ))}
      {/* What does it */}
      <path d={`M${x + 12} ${y + 82}h20`} stroke="var(--color-graphite)" strokeOpacity={0.6} />
      {s.tech.map((t, k) => (
        <text key={t} x={x + 12} y={y + 100 + k * 16} fontSize="12" fill="var(--color-graphite)" style={{ fontFamily: "var(--font-sans)" }}>
          {t}
        </text>
      ))}
    </g>
  );
}

/** Dashed connector with moving dashes: data in transit. */
function Flow({ d }: { d: string }) {
  return <path d={d} fill="none" stroke="var(--color-signal)" strokeWidth={1.4} strokeDasharray="6 6" className="march" />;
}

function Band({ x, y, w, text }: { x: number; y: number; w: number; text: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={26} fill="none" stroke="var(--color-graphite)" strokeDasharray="2 4" />
      <text x={x + 12} y={y + 17} className="label" style={cap(10.5)} fill="var(--color-graphite)">
        {text}
      </text>
    </g>
  );
}

export function SectionDrawing() {
  // Outputs sit under Warehouse, Models and Serve.
  const outCols = [3, 4, 5];
  const users = { x: col(1), w: col(2) + bw - col(1) };
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-labelledby="sec-title">
        <title id="sec-title">
          {`Architecture of the platform. Main line: ${leadArchitecture.map(describe).join(". Then ")}. ` +
            `Used three ways: ${leadOutputs.map(describe).join(". ")}. ` +
            `${leadWrappers.orchestration}. ${leadWrappers.governance}.`}
        </title>

        {/* Overall dimension */}
        <g stroke="var(--color-graphite)" strokeWidth={1}>
          <path d={`M${pad} 14V32M${W - pad} 14V32M${pad} 23H${W - pad}`} />
          <path d={`M${pad} 23l8 -4v8zM${W - pad} 23l-8 -4v8z`} fill="var(--color-graphite)" />
        </g>
        <rect x={W / 2 - 200} y={12} width={400} height={22} fill="var(--color-paper)" />
        <text x={W / 2} y={27} textAnchor="middle" className="label" style={cap(11)} fill="var(--color-graphite)">
          one automated workflow · end to end
        </text>

        {/* Orchestration band over the stages Airflow runs (ingest → serve) */}
        <Band x={col(1)} y={56} w={col(5) + bw - col(1)} text={leadWrappers.orchestration} />
        {[1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M${mid(i)} 82V${ROW}`} stroke="var(--color-graphite)" strokeOpacity={0.5} strokeDasharray="2 3" />
        ))}

        {/* Main line */}
        {leadArchitecture.map((s, i) => (
          <g key={s.stage}>
            <Room x={col(i)} y={ROW} n={String(i + 1).padStart(2, "0")} s={s} delay={i * 0.1} />
            {i < n - 1 && <Flow d={`M${col(i) + bw} ${ROW + BH / 2}H${col(i + 1)}`} />}
          </g>
        ))}

        {/* Distribution: warehouse → analytics; serve → app + automation */}
        <Flow d={`M${mid(3)} ${ROW + BH}V${OUT}`} />
        <Flow d={`M${mid(5)} ${ROW + BH}V${OUT}`} />
        <Flow d={`M${mid(5)} ${BUS}H${mid(4)}V${OUT}`} />
        <circle cx={mid(5)} cy={BUS} r={3} fill="var(--color-signal)" />
        <text x={mid(5) - 14} y={BUS - 8} textAnchor="end" className="label" style={cap(10.5)} fill="var(--color-graphite)">
          API
        </text>

        {leadOutputs.map((s, k) => (
          <Room key={s.stage} x={col(outCols[k])} y={OUT} n={String(n + k + 1).padStart(2, "0")} s={s} delay={0.7 + k * 0.1} />
        ))}

        {/* The people it serves */}
        <rect x={users.x} y={OUT} width={users.w} height={BH} fill="none" stroke="var(--color-ink)" strokeOpacity={0.6} strokeDasharray="4 4" />
        <text x={users.x + 12} y={OUT + 22} className="label" style={cap(11)} fill="var(--color-graphite)">
          Users
        </text>
        <text x={users.x + 12} y={OUT + 52} fontSize="20" fill="var(--color-ink)" style={{ fontFamily: "var(--font-serif)", fontStyle: "italic" }}>
          Social media &amp; content team
        </text>
        <text x={users.x + 12} y={OUT + 78} fontSize="13.5" fill="var(--color-graphite)" style={{ fontFamily: "var(--font-sans)" }}>
          deciding what to publish, and when
        </text>
        <Flow d={`M${col(3)} ${OUT + BH / 2}H${users.x + users.w}`} />
        <path d={`M${users.x + users.w} ${OUT + BH / 2}l9 -4.5v9z`} fill="var(--color-signal)" />
        {/* The web app and the automations reach the same people */}
        <Flow d={`M${mid(5)} ${OUT + BH}V${OUT + BH + 18}H${users.x + users.w / 2}V${OUT + BH}`} />
        <path d={`M${mid(4)} ${OUT + BH}V${OUT + BH + 18}`} fill="none" stroke="var(--color-signal)" strokeWidth={1.4} strokeDasharray="6 6" className="march" />
        <path d={`M${users.x + users.w / 2} ${OUT + BH}l-4.5 9h9z`} fill="var(--color-signal)" />
        <text x={col(0) + 12} y={OUT + 22} className="label" style={cap(11)} fill="var(--color-graphite)">
          legend
        </text>
        <path d={`M${col(0) + 12} ${OUT + 47}h26`} stroke="var(--color-signal)" strokeWidth={1.4} strokeDasharray="6 6" className="march" />
        <text x={col(0) + 46} y={OUT + 51} className="label" style={cap(10)} fill="var(--color-graphite)">
          data in motion
        </text>
        <rect x={col(0) + 12} y={OUT + 64} width={26} height={14} fill="none" stroke="var(--color-graphite)" strokeDasharray="2 4" />
        <text x={col(0) + 46} y={OUT + 75} className="label" style={cap(10)} fill="var(--color-graphite)">
          cross-cutting
        </text>

        {/* Governance band under everything */}
        <Band x={pad} y={GOV} w={W - pad * 2} text={leadWrappers.governance} />
        {/* Ground line */}
        <path d={`M0 ${H - 4}H${W}`} stroke="var(--color-ink)" strokeOpacity={0.35} />
      </svg>
      <figcaption className="label mt-3 text-graphite">
        fig. A-201 — platform, plan view · simplified from the project architecture · client names and data withheld
      </figcaption>
    </figure>
  );
}
