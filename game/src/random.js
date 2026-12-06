// A small seeded random number generator (mulberry32), so decorative details —
// drifting rain, the sway of the sea, the flicker of the lamp — are the same
// for the same seed, and a screenshot can be reproduced exactly.

export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A stable seed from the URL (?seed=) or from the clock when none is given. */
export function seedFromUrl(search) {
  const params = new URLSearchParams(search || '');
  const raw = params.get('seed');
  const n = raw === null ? (Date.now() % 100000) : Number.parseInt(raw, 10);
  return Number.isFinite(n) ? n : 1;
}
