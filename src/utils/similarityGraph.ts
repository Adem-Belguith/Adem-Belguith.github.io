import { gaussian, seeded } from "./random";

/**
 * Synthetic corpus for the LegisSearch illustration: unit vectors grouped
 * into topical clusters, plus a few "bridge" articles that sit between two
 * topics. Deterministic, so server and client render the same graph.
 * This is NOT data from the real system.
 */

export type GraphNode = { id: number; x: number; y: number; cluster: number; bridge: boolean; v: number[] };

const DIM = 12;
const CLUSTERS = [
  { x: 20, y: 22 },
  { x: 78, y: 18 },
  { x: 30, y: 74 },
  { x: 80, y: 72 },
];

function unit(v: number[]) {
  const n = Math.hypot(...v) || 1;
  return v.map((x) => x / n);
}

export function buildCorpus(perCluster = 11, bridges = 6, spread = 0.34) {
  const rand = seeded(42);
  const centroids = CLUSTERS.map(() => unit(Array.from({ length: DIM }, () => gaussian(rand))));
  const nodes: GraphNode[] = [];
  CLUSTERS.forEach((c, k) => {
    for (let i = 0; i < perCluster; i++) {
      const v = unit(centroids[k].map((x) => x + gaussian(rand) * spread));
      const a = rand() * Math.PI * 2;
      const r = 4 + rand() * 11;
      nodes.push({ id: nodes.length, x: c.x + Math.cos(a) * r * 1.3, y: c.y + Math.sin(a) * r, cluster: k, bridge: false, v });
    }
  });
  const pairs = [
    [0, 1],
    [0, 2],
    [2, 3],
    [1, 3],
    [0, 3],
    [1, 2],
  ];
  for (let b = 0; b < bridges; b++) {
    const [p, q] = pairs[b % pairs.length];
    const v = unit(centroids[p].map((x, d) => 0.62 * x + 0.62 * centroids[q][d] + gaussian(rand) * spread * 0.8));
    const t = 0.4 + rand() * 0.2;
    nodes.push({
      id: nodes.length,
      x: CLUSTERS[p].x + (CLUSTERS[q].x - CLUSTERS[p].x) * t + gaussian(rand) * 2,
      y: CLUSTERS[p].y + (CLUSTERS[q].y - CLUSTERS[p].y) * t + gaussian(rand) * 2,
      cluster: p,
      bridge: true,
      v,
    });
  }
  return nodes;
}

export function cosine(a: number[], b: number[]) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

export function allPairs(nodes: GraphNode[]) {
  const out: { a: number; b: number; s: number }[] = [];
  for (let i = 0; i < nodes.length; i++)
    for (let j = i + 1; j < nodes.length; j++) out.push({ a: i, b: j, s: cosine(nodes[i].v, nodes[j].v) });
  return out;
}

export function topK(nodes: GraphNode[], id: number, k = 5) {
  return nodes
    .filter((n) => n.id !== id)
    .map((n) => ({ id: n.id, s: cosine(nodes[id].v, n.v) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, k);
}
