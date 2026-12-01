// Frostbite Ridge — deterministic seeded random numbers.
// One clear job: mulberry32 so a seed always builds the same ridge.

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickRandom(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}
