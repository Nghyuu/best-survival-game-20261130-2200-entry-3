// Frostbite Ridge — the mountaineer: movement and the three survival meters.
// One clear job: the player's body, position and meters.

function makePlayer() {
  return {
    x: SPAWN_X, y: SPAWN_Y,
    vx: 0, vy: 0, facing: 1, moving: false,
    health: 100, hunger: 100, warmth: 100,
    wood: 0, branches: 0, berries: 0,
    axeCooldown: 0, swing: 0, hurtFlash: 0,
    target: null, // click-to-move destination {x, y}
  };
}

function movePlayer(p, keys, dt, world) {
  let dx = 0, dy = 0;
  if (keys['arrowleft'] || keys['a']) dx -= 1;
  if (keys['arrowright'] || keys['d']) dx += 1;
  if (keys['arrowup'] || keys['w']) dy -= 1;
  if (keys['arrowdown'] || keys['s']) dy += 1;
  if (dx === 0 && dy === 0 && p.target) {
    const ddx = p.target.x - p.x, ddy = p.target.y - p.y;
    const dist = Math.hypot(ddx, ddy);
    if (dist < 10) { p.target = null; }
    else { dx = ddx / dist; dy = ddy / dist; }
  }
  if (dx !== 0 || dy !== 0) {
    const len = Math.hypot(dx, dy);
    p.x += (dx / len) * PLAYER_SPEED * dt;
    p.y += (dy / len) * PLAYER_SPEED * dt;
    p.facing = dx !== 0 ? (dx > 0 ? 1 : -1) : p.facing;
    p.moving = true;
  } else {
    p.moving = false;
  }
  p.x = Math.max(30, Math.min(WORLD_W - 30, p.x));
  p.y = Math.max(30, Math.min(WORLD_H - 30, p.y));
  // Trees and rocks are solid-ish: push the player out of their trunks.
  for (const t of world.trees) {
    const d = Math.hypot(p.x - t.x, p.y - t.y);
    const min = 14 * t.s + PLAYER_RADIUS;
    if (d < min && d > 0.01) { p.x = t.x + (p.x - t.x) / d * min; p.y = t.y + (p.y - t.y) / d * min; }
  }
  for (const r of world.rocks) {
    const d = Math.hypot(p.x - r.x, p.y - r.y);
    const min = 16 * r.s + PLAYER_RADIUS - 4;
    if (d < min && d > 0.01) { p.x = r.x + (p.x - r.x) / d * min; p.y = r.y + (p.y - r.y) / d * min; }
  }
  if (p.axeCooldown > 0) p.axeCooldown -= dt;
  if (p.swing > 0) p.swing -= dt;
  if (p.hurtFlash > 0) p.hurtFlash -= dt;
}

function clampMeter(v) { return Math.max(0, Math.min(100, v)); }

function updateMeters(p, dt, env) {
  // env: { night, blizzard, nearFire, inIgloo }
  p.hunger = clampMeter(p.hunger - DRAIN_HUNGER * dt);
  let warmDrain = env.night ? DRAIN_WARM_NIGHT : DRAIN_WARM_DAY;
  if (env.blizzard && !env.inIgloo) warmDrain += DRAIN_WARM_BLIZZARD;
  let warmDelta = -warmDrain * dt;
  if (env.nearFire) warmDelta += REGEN_WARM_FIRE * dt;
  if (env.inIgloo) warmDelta += REGEN_WARM_IGLOO * dt;
  p.warmth = clampMeter(p.warmth + warmDelta);
  if (p.warmth <= LOW_METER || p.hunger <= LOW_METER) {
    p.health = clampMeter(p.health - DRAIN_HEALTH_LOW * dt);
  }
  if (p.warmth <= 0 || p.hunger <= 0 || p.health <= 0) return false; // dead
  return true;
}

function eatBerry(p) {
  if (p.berries <= 0) return false;
  p.berries -= 1;
  p.hunger = clampMeter(p.hunger + BERRY_FOOD);
  playEat();
  return true;
}
