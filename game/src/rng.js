// Seeded randomness: every postcard layout and difference draw is reproducible
// from its seed, so a level plays the same for everyone and replays are fair.

export function hashSeed(text) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Rng {
  constructor(seedText) {
    this.next = mulberry32(hashSeed(String(seedText)));
  }
  float(min = 0, max = 1) { return min + this.next() * (max - min); }
  int(min, max) { return Math.floor(this.float(min, max + 1)); }
  pick(list) { return list[Math.floor(this.next() * list.length)]; }
  chance(p) { return this.next() < p; }
  shuffle(list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
}

// Draw `count` differences from a scene pool. The pool is ordered roughly
// easy-to-sneaky; early levels bias toward the front, later levels sample
// the whole pool, so difficulty rises even inside one scene.
export function drawDifferences(pool, count, seedText, sneakyBias) {
  const rng = new Rng(seedText);
  const weighted = pool.map((diff, index) => {
    const frontness = 1 - index / Math.max(1, pool.length - 1); // 1 = easiest
    const weight = 0.08 + 2.3 * ((1 - sneakyBias) * frontness + sneakyBias * (1 - frontness));
    return { diff, key: Math.pow(rng.next(), 1 / weight) };
  });
  weighted.sort((a, b) => b.key - a.key);
  return weighted.slice(0, count).map((w) => w.diff);
}
