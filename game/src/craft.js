// Frostbite Ridge — crafting and building: campfire, snow shelter, signal fire.
// One clear job: turn gathered wood and branches into structures.

function hasCost(p, cost) {
  return p.wood >= (cost.wood || 0) && p.branches >= (cost.branches || 0);
}

function payCost(p, cost) {
  p.wood -= cost.wood || 0;
  p.branches -= cost.branches || 0;
}

function buildCampfire(p, fires) {
  if (!hasCost(p, COST_FIRE)) return { ok: false, text: 'Need 5 wood for a campfire.' };
  payCost(p, COST_FIRE);
  const f = { x: p.x + 46 * p.facing, y: p.y + 30, fuel: 60, lit: true, signal: false };
  fires.push(f);
  playBuild();
  return { ok: true, text: 'Campfire built! Warmth restored nearby. Press F to stoke it.', fire: f };
}

function buildIgloo(p, igloos) {
  if (!hasCost(p, COST_IGLOO)) return { ok: false, text: 'Need 8 wood + 4 branches for a snow shelter.' };
  payCost(p, COST_IGLOO);
  const ig = { x: p.x - 60 * p.facing, y: p.y + 40 };
  igloos.push(ig);
  playBuild();
  return { ok: true, text: 'Snow shelter built! Stand inside during blizzards.', igloo: ig };
}

function buildSignalFire(p, fires, day) {
  if (!hasCost(p, COST_SIGNAL)) return { ok: false, text: 'Need 10 wood + 5 branches for a signal fire.' };
  payCost(p, COST_SIGNAL);
  const f = { x: p.x + 60 * p.facing, y: p.y + 44, fuel: 9999, lit: true, signal: true };
  fires.push(f);
  playBuild();
  if (day >= WIN_DAY) return { ok: true, text: 'Signal fire lit! The helicopter is on its way!', fire: f, rescue: true };
  return { ok: true, text: 'Signal fire ready — it will call the helicopter at dawn on Day 4.', fire: f };
}

// Stoke the nearest lit campfire with one wood, refuelling it.
function stokeFire(p, fires) {
  let best = null, bestD = 130;
  for (const f of fires) {
    if (f.signal) continue;
    const d = Math.hypot(p.x - f.x, p.y - f.y);
    if (d < bestD) { bestD = d; best = f; }
  }
  if (!best) return { ok: false, text: 'No campfire close by to stoke.' };
  if (p.wood <= 0) return { ok: false, text: 'No wood left to stoke the fire.' };
  p.wood -= 1; best.fuel = Math.min(120, best.fuel + 40); best.lit = true;
  playBuild();
  return { ok: true, text: 'Fire stoked — it burns bright again.' };
}

function updateFires(fires, dt) {
  for (const f of fires) {
    if (f.signal) continue;
    if (f.lit) {
      f.fuel -= dt;
      if (f.fuel <= 0) { f.lit = false; f.fuel = 0; }
    }
  }
}

function nearLitFire(p, fires) {
  for (const f of fires) {
    if (f.lit && Math.hypot(p.x - f.x, p.y - f.y) < FIRE_RADIUS) return true;
  }
  return false;
}

function insideIgloo(p, igloos) {
  for (const ig of igloos) {
    if (Math.hypot(p.x - ig.x, p.y - ig.y) < IGLOO_RADIUS) return true;
  }
  return false;
}
