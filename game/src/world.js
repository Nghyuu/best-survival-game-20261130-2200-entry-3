// Frostbite Ridge — world generation: terrain, trees, rocks, food, lake.
// One clear job: build the ridge from a seed and answer "what is the time of day".

function makeWorld(seed) {
  const rng = mulberry32(seed);
  const world = {
    seed: seed,
    lake: { x: 2050, y: 480, rx: 270, ry: 150 },
    trees: [], rocks: [], bushes: [], branches: [], piles: [],
    drifts: [], flakes: [],
  };
  const farFromSpawn = (x, y) => Math.hypot(x - SPAWN_X, y - SPAWN_Y) > 170;
  const farFromLake = (x, y) => Math.hypot((x - world.lake.x) / 300, (y - world.lake.y) / 180) > 1.15;

  for (let i = 0; i < 78; i++) {
    const x = 70 + rng() * (WORLD_W - 140), y = 70 + rng() * (WORLD_H - 140);
    if (farFromSpawn(x, y) && farFromLake(x, y)) world.trees.push({ x: x, y: y, s: 0.75 + rng() * 0.75, wood: 3, shake: 0 });
  }
  for (let i = 0; i < 34; i++) {
    const x = 60 + rng() * (WORLD_W - 120), y = 60 + rng() * (WORLD_H - 120);
    if (farFromSpawn(x, y) && farFromLake(x, y)) world.rocks.push({ x: x, y: y, s: 0.7 + rng() * 0.9 });
  }
  for (let i = 0; i < 16; i++) {
    const x = 90 + rng() * (WORLD_W - 180), y = 90 + rng() * (WORLD_H - 180);
    if (farFromSpawn(x, y) && farFromLake(x, y)) world.bushes.push({ x: x, y: y, berries: 3 });
  }
  for (let i = 0; i < 18; i++) {
    const x = 90 + rng() * (WORLD_W - 180), y = 90 + rng() * (WORLD_H - 180);
    if (farFromSpawn(x, y) && farFromLake(x, y)) world.branches.push({ x: x, y: y, taken: false });
  }
  for (let i = 0; i < 14; i++) {
    const x = 90 + rng() * (WORLD_W - 180), y = 90 + rng() * (WORLD_H - 180);
    if (farFromSpawn(x, y) && farFromLake(x, y)) world.piles.push({ x: x, y: y, wood: 3 });
  }
  for (let i = 0; i < 260; i++) {
    world.drifts.push({ x: rng() * WORLD_W, y: rng() * WORLD_H, r: 3 + rng() * 14, a: 0.05 + rng() * 0.10 });
  }
  for (let i = 0; i < 220; i++) {
    world.flakes.push({ x: rng() * WORLD_W, y: rng() * WORLD_H, s: 1 + rng() * 2.2, v: 12 + rng() * 26, drift: (rng() - 0.5) * 18 });
  }
  return world;
}

// Daylight factor 0 (deep night) .. 1 (full day), with dawn/dusk ramps.
function daylightFactor(timeMin) {
  if (timeMin >= DAWN_MIN + 60 && timeMin < DUSK_MIN - 60) return 1;
  if (timeMin >= NIGHT_MIN || timeMin < DAWN_MIN - 60) return 0;
  if (timeMin >= DAWN_MIN - 60 && timeMin < DAWN_MIN + 60) return (timeMin - (DAWN_MIN - 60)) / 120;
  return 1 - (timeMin - (DUSK_MIN - 60)) / 120; // dusk ramp
}

function isNight(timeMin) { return timeMin >= NIGHT_MIN || timeMin < DAWN_MIN; }
function isDusk(timeMin) { return timeMin >= DUSK_MIN && timeMin < NIGHT_MIN; }

function phaseName(day, timeMin) {
  if (isNight(timeMin)) return 'Night — stay warm, stay near fire';
  if (isDusk(timeMin)) return 'Dusk — wolves are coming out';
  if (timeMin < 600) return 'Morning — gather before dark';
  if (timeMin < DUSK_MIN) return 'Afternoon — gather and build';
  return 'Dawn — a new day on the ridge';
}

function formatClock(timeMin) {
  const h = Math.floor(timeMin / 60) % 24;
  const m = Math.floor(timeMin % 60);
  return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
}
