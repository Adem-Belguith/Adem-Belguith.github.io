import type { RoleId } from "@/data/buildTrace";

/**
 * Each kind of agent works with its own drafting tool, drawn as a small SVG
 * (30×30, outlined in sheet black, filled with the agent's colour). The
 * working point of every tool sits near the top-left corner, where a
 * pointer's tip would be, so tools land exactly on what they work on.
 */
const ink = "#141311";

const svg = (body: string, c: string) =>
  `<svg class="tool" width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="${ink}" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" style="--tc:${c}">${body}</svg>`;

const bodies: Record<RoleId, (c: string) => string> = {
  // Folded site plan with a route marked on it.
  lead: (c) =>
    `<path d="M2 6 9 3l8 3 8-3v19l-8 3-8-3-7 3z" fill="${c}"/><path d="M9 3v19M17 6v19" stroke-opacity=".55"/><path d="M4.5 18c2-4 5-1 7-5s5-2 6.5-5" stroke-dasharray="1.6 1.8" stroke-width="1.1"/><circle cx="19.5" cy="8" r="1.4" fill="${ink}"/>`,
  // Reading loupe: the lens is the working point.
  research: (c) =>
    `<path d="M13.5 13.5 25 25" stroke-width="5.5"/><path d="M13.5 13.5 25 25" stroke="${c}" stroke-width="3"/><circle cx="8.5" cy="8.5" r="6.8" fill="${c}" fill-opacity=".35"/><circle cx="8.5" cy="8.5" r="6.8"/><path d="M5.5 6.5a3.6 3.6 0 0 1 3-2.2" stroke="#fff" stroke-opacity=".8"/>`,
  // 45° set square with its cut-out and a ruled edge.
  design: (c) =>
    `<path d="M2 2h24L2 26z" fill="${c}"/><path d="M7.5 7.5h8.5l-8.5 8.5z" fill="${ink}" fill-opacity=".85"/><path d="M6 2v2.4M10 2v3.2M14 2v2.4M18 2v3.2M22 2v2.4" stroke-width="1"/>`,
  // Technical drafting pen: fine nib at the tip.
  build: (c) =>
    `<path d="m7 7 18 18" stroke-width="7.5"/><path d="m7 7 18 18" stroke="${c}" stroke-width="5"/><path d="m10.6 10.6 1.8-1.8" stroke-width="1.1"/><path d="M1.5 1.5 7.8 4.6 4.6 7.8z" fill="${ink}"/><path d="m20 20 1.8-1.8" stroke-width="1.1"/>`,
  // Pencil: sharpened graphite tip, painted body, eraser end.
  copy: (c) =>
    `<path d="m8 8 15 15" stroke-width="7.5"/><path d="m8 8 15 15" stroke="${c}" stroke-width="5"/><path d="M2 2 9.6 5.2 5.2 9.6z" fill="#e8d5b0"/><path d="M2 2 4.8 3.2 3.2 4.8z" fill="${ink}"/><path d="m21.4 24.6 3.2-3.2 2.6 2.6-3.2 3.2z" fill="#f2b8a6"/>`,
  // Rubber stamp: knob, neck, inked base.
  review: (c) =>
    `<circle cx="15" cy="5.5" r="4" fill="${c}"/><path d="M12.8 9h4.4v6.5h-4.4z" fill="${c}"/><path d="M5.5 15.5h19v6h-19z" fill="${c}"/><path d="M5.5 24h19" stroke="${c}" stroke-width="2.4"/><path d="M5.5 24h19" stroke-opacity=".0"/>`,
};

export const toolName: Record<RoleId, string> = {
  lead: "site plan",
  research: "loupe",
  design: "set square",
  build: "technical pen",
  copy: "pencil",
  review: "rubber stamp",
};

/** Where the tool's working point is, from its top-left corner (px). */
export const toolTip: Record<RoleId, { x: number; y: number }> = {
  lead: { x: 3, y: 4 },
  research: { x: 8.5, y: 8.5 },
  design: { x: 2, y: 2 },
  build: { x: 1.5, y: 1.5 },
  copy: { x: 2, y: 2 },
  review: { x: 15, y: 24 },
};

export const toolSvg = (role: RoleId, color: string) => svg(bodies[role](color), color);
