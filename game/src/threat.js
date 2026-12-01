// Frostbite Ridge — threats: stalking wolves and blizzard storms.
// One clear job: spawn, move and attack with wolves; schedule blizzards.

function makeThreats() {
  return {
    wolves: [],
    blizzard: { active: false, t: 0, next: 45 + Math.random() * 30 },
    spawnedTonight: 0,
    howled: false,
  };
}

function spawnWolf(threats, p, day) {
  const angle = Math.random() * Math.PI * 2;
  const dist = 700 + Math.random() * 250;
  const w = {
    x: Math.max(40, Math.min(WORLD_W - 40, p.x + Math.cos(angle) * dist)),
    y: Math.max(40, Math.min(WORLD_H - 40, p.y + Math.sin(angle) * dist)),
    hp: WOLF_HP, state: 'stalk', biteCd: 0, circleDir: Math.random() < 0.5 ? 1 : -1,
    circleAngle: Math.random() * Math.PI * 2, fleeT: 0, anim: Math.random() * 10,
  };
  threats.wolves.push(w);
  return w;
}

function updateThreats(threats, p, fires, day, timeMin, dt) {
  // Wolves appear at dusk and through the night, up to one per day (max 3).
  if ((isDusk(timeMin) || isNight(timeMin)) && threats.spawnedTonight < Math.min(day, 3)) {
    spawnWolf(threats, p, day);
    threats.spawnedTonight += 1;
    if (!threats.howled) { playHowl(); threats.howled = true; }
  }
  if (!isNight(timeMin) && !isDusk(timeMin)) { threats.spawnedTonight = 0; threats.howled = false; }

  for (const w of threats.wolves) {
    w.anim += dt;
    if (w.biteCd > 0) w.biteCd -= dt;
    const d = Math.hypot(p.x - w.x, p.y - w.y);
    const nearFire = fires.some((f) => f.lit && Math.hypot(w.x - f.x, w.y - f.y) < WOLF_FEAR_RADIUS);
    if (w.state === 'flee') {
      w.fleeT -= dt;
      const away = Math.atan2(w.y - p.y, w.x - p.x);
      w.x += Math.cos(away) * 240 * dt;
      w.y += Math.sin(away) * 240 * dt;
      if (w.fleeT <= 0) w.state = 'stalk';
      continue;
    }
    if (nearFire) {
      // Wolves will not close on a lit fire — they circle outside it.
      w.circleAngle += w.circleDir * dt * 0.7;
      const tx = p.x + Math.cos(w.circleAngle) * (WOLF_FEAR_RADIUS + 60);
      const ty = p.y + Math.sin(w.circleAngle) * (WOLF_FEAR_RADIUS + 60);
      const td = Math.hypot(tx - w.x, ty - w.y);
      if (td > 4) { w.x += (tx - w.x) / td * 110 * dt; w.y += (ty - w.y) / td * 110 * dt; }
      continue;
    }
    if (d > 260) {
      w.x += (p.x - w.x) / d * 120 * dt;
      w.y += (p.y - w.y) / d * 120 * dt;
    } else if (d > 55) {
      // Stalk in a slow circle, closing in.
      w.circleAngle += w.circleDir * dt * 0.9;
      const tx = p.x + Math.cos(w.circleAngle) * 150;
      const ty = p.y + Math.sin(w.circleAngle) * 150;
      const td = Math.hypot(tx - w.x, ty - w.y);
      if (td > 4) { w.x += (tx - w.x) / td * 95 * dt; w.y += (ty - w.y) / td * 95 * dt; }
    } else {
      // Close enough to bite.
      if (w.biteCd <= 0) {
        w.biteCd = 1.3;
        p.health = clampMeter(p.health - WOLF_BITE);
        p.hurtFlash = 0.5;
        playHurt();
        return { bitten: true };
      }
    }
  }
  threats.wolves = threats.wolves.filter((w) => w.hp > 0 && Math.hypot(p.x - w.x, p.y - w.y) < 1600);

  // Blizzard scheduling: random storms, more often after day 1.
  const b = threats.blizzard;
  if (b.active) {
    b.t -= dt;
    if (b.t <= 0) { b.active = false; b.next = 50 + Math.random() * 40; }
  } else {
    b.next -= dt;
    if (b.next <= 0 && day >= 1) {
      b.active = true;
      b.t = 14 + Math.random() * 10;
    }
  }
  return null;
}

function swingAxe(p, threats) {
  if (p.axeCooldown > 0) return 0;
  p.axeCooldown = 0.5; p.swing = 0.35;
  playChop();
  let hits = 0;
  for (const w of threats.wolves) {
    const d = Math.hypot(p.x - w.x, p.y - w.y);
    if (d < AXE_RANGE) {
      w.hp -= AXE_DAMAGE;
      hits += 1;
      const away = Math.atan2(w.y - p.y, w.x - p.x);
      w.x += Math.cos(away) * 70; w.y += Math.sin(away) * 70;
      if (w.hp <= 0) { w.state = 'flee'; w.fleeT = 2.5; }
    }
  }
  return hits;
}
