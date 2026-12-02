/** Small seeded PRNG (mulberry32), so server and client render identical "random" visuals. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Approximately normal sample (sum of uniforms). */
export function gaussian(rand: () => number) {
  return (rand() + rand() + rand() + rand() - 2) / 0.8;
}
