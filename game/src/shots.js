// Frostbite Ridge — deterministic demo scenes for screenshots.
// One clear job: ?shot=day|night|storm|dawn sets up a readable scene of the real game.

function applyShot(G, name) {
  const p = G.player;
  p.wood = 12; p.branches = 8; p.berries = 5;
  p.health = 92; p.hunger = 74; p.warmth = 68;
  if (name === 'day') {
    G.day = 1; G.timeMin = 620; // 10:20, bright morning
    p.x = 1180; p.y = 860;
    // stand next to a pine so the "E — Chop pine" prompt shows
    let nearTree = null, nearD = 1e9;
    for (const t of G.world.trees) {
      const d = Math.hypot(t.x - p.x, t.y - p.y);
      if (d < nearD) { nearD = d; nearTree = t; }
    }
    if (nearTree) { p.x = nearTree.x + 62; p.y = nearTree.y + 42; }
    G.fires.push({ x: p.x + 150, y: p.y + 60, fuel: 80, lit: true, signal: false });
    G.threats.blizzard.active = false;
    logMessage(G, '+3 firewood — camp is coming together.');
  } else if (name === 'night') {
    G.day = 2; G.timeMin = 1380; // 23:00, aurora night
    p.x = 1240; p.y = 880;
    G.fires.push({ x: p.x + 110, y: p.y + 50, fuel: 90, lit: true, signal: false });
    G.igloos.push({ x: p.x - 170, y: p.y + 70 });
    const w = spawnWolf(G.threats, p, 2);
    w.x = p.x + 330; w.y = p.y - 90;
    G.threats.spawnedTonight = 1;
    logMessage(G, 'A wolf is circling the campfire…');
  } else if (name === 'storm') {
    G.day = 3; G.timeMin = 1140; // 19:00, dusk blizzard
    p.x = 1260; p.y = 870;
    p.warmth = 54; p.health = 78; p.hunger = 58;
    G.fires.push({ x: p.x + 120, y: p.y + 55, fuel: 70, lit: true, signal: false });
    G.igloos.push({ x: p.x - 160, y: p.y + 80 });
    const w = spawnWolf(G.threats, p, 3);
    w.x = p.x + 260; w.y = p.y + 130;
    G.threats.spawnedTonight = 2;
    G.threats.blizzard.active = true; G.threats.blizzard.t = 18;
    logMessage(G, 'Blizzard! Warmth is draining — get to shelter!');
  } else if (name === 'dawn') {
    G.day = 4; G.timeMin = 390; // 06:30, rescue dawn
    p.x = 1300; p.y = 900;
    p.warmth = 81; p.health = 88; p.hunger = 66;
    G.fires.push({ x: p.x + 130, y: p.y + 60, fuel: 9999, lit: true, signal: true });
    G.igloos.push({ x: p.x - 180, y: p.y + 70 });
    G.heli.active = true; G.heli.t = -0.5; // still descending when the screenshot is taken
    logMessage(G, 'Signal fire lit! The helicopter is coming!');
  }
  updateHud(G);
  updateObjective(G);
}
