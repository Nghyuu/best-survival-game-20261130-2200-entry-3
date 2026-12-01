// Frostbite Ridge — game state, main loop, HUD and screens.
// One clear job: run the game, advance time and meters, win or lose.

let G = null;

function newGame(seed) {
  return {
    mode: 'title',
    seed: seed,
    world: makeWorld(seed),
    player: makePlayer(),
    fires: [], igloos: [],
    threats: makeThreats(),
    day: 1, timeMin: DAY_START_MIN,
    now: 0, lastTs: 0,
    heli: { active: false, t: 0 },
    nearest: null,
    rescuePending: false,
    messages: [],
  };
}

function startGame(g) {
  g.mode = 'play';
  document.getElementById('titleScreen').classList.add('hidden');
  document.getElementById('endScreen').classList.add('hidden');
  document.getElementById('hud').classList.remove('hidden');
  document.getElementById('objective').classList.remove('hidden');
  document.getElementById('actions').classList.remove('hidden');
  ensureAudio();
  logMessage(g, 'Day 1 — gather wood and berries before nightfall.');
  updateHud(g); updateObjective(g);
}

function restartGame(g) {
  const seed = (Math.random() * 1e9) | 0;
  const fresh = newGame(seed);
  fresh.mode = 'play';
  Object.keys(fresh).forEach((k) => { g[k] = fresh[k]; });
  document.getElementById('log').innerHTML = '';
  document.getElementById('endScreen').classList.add('hidden');
  document.getElementById('hud').classList.remove('hidden');
  document.getElementById('objective').classList.remove('hidden');
  document.getElementById('actions').classList.remove('hidden');
  logMessage(g, 'Day 1 — a fresh ridge, a fresh chance.');
  updateHud(g); updateObjective(g);
}

function startRescue(g) {
  if (g.heli.active) return;
  g.heli.active = true; g.heli.t = 0;
  logMessage(g, 'Signal fire lit! The helicopter is on its way!');
}

function endGame(g, won, reason) {
  g.mode = won ? 'win' : 'over';
  const title = document.getElementById('endTitle');
  const text = document.getElementById('endText');
  if (won) {
    title.textContent = '🚁 RESCUED! You survived Frostbite Ridge!';
    text.textContent = 'Three nights on the ridge, and the helicopter found your signal fire at dawn on Day ' + g.day + '. You made it home.';
    playWin();
  } else {
    title.textContent = '❄ You did not survive the ridge';
    text.textContent = reason + ' — you lasted until Day ' + g.day + ', ' + formatClock(g.timeMin) + '. The mountain keeps its secrets. Try again.';
    playLose();
  }
  document.getElementById('endScreen').classList.remove('hidden');
  document.getElementById('status').textContent = title.textContent;
}

function logMessage(g, text) {
  const log = document.getElementById('log');
  const div = document.createElement('div');
  div.textContent = text;
  log.appendChild(div);
  while (log.children.length > 4) log.removeChild(log.firstChild);
  document.getElementById('status').textContent = text;
}

function updateHud(g) {
  const p = g.player;
  document.getElementById('healthBar').style.width = p.health + '%';
  document.getElementById('hungerBar').style.width = p.hunger + '%';
  document.getElementById('warmthBar').style.width = p.warmth + '%';
  document.getElementById('healthVal').textContent = Math.round(p.health);
  document.getElementById('hungerVal').textContent = Math.round(p.hunger);
  document.getElementById('warmthVal').textContent = Math.round(p.warmth);
  document.getElementById('dayLabel').textContent = 'Day ' + g.day + ' / 4';
  document.getElementById('timeLabel').textContent = formatClock(g.timeMin);
  document.getElementById('phaseLabel').textContent = phaseName(g.day, g.timeMin);
  document.getElementById('invWood').textContent = p.wood;
  document.getElementById('invBranch').textContent = p.branches;
  document.getElementById('invBerry').textContent = p.berries;
  document.getElementById('btnEat').disabled = p.berries <= 0;
  document.getElementById('btnFire').disabled = p.wood < COST_FIRE.wood;
  document.getElementById('btnIgloo').disabled = p.wood < COST_IGLOO.wood || p.branches < COST_IGLOO.branches;
  document.getElementById('btnSignal').disabled = p.wood < COST_SIGNAL.wood || p.branches < COST_SIGNAL.branches;
}

function updateObjective(g) {
  const el = document.getElementById('objective');
  const p = g.player;
  let text;
  if (g.day >= WIN_DAY) {
    const hasSignal = g.fires.some((f) => f.signal);
    text = hasSignal ? 'Objective: the helicopter is coming — stay alive until it lands!'
      : 'Objective: DAWN OF DAY 4 — build a signal fire (G) to call the helicopter!';
  } else if (isNight(g.timeMin)) {
    text = 'Objective: survive the night — stay near your fire or shelter. Dawn is coming.';
  } else if (g.fires.length === 0) {
    text = 'Objective: gather 5 wood and build a campfire (B) before nightfall.';
  } else if (g.igloos.length === 0) {
    text = 'Objective: gather 8 wood + 4 branches and build a snow shelter (V).';
  } else {
    text = 'Objective: stock up — berries, wood, branches — and survive night ' + g.day + ' of 3.';
  }
  el.textContent = text;
}

function update(g, dt) {
  g.now += dt;
  g.timeMin += dt * TIME_RATE;
  if (g.timeMin >= 1440) { g.timeMin -= 1440; g.day += 1; logMessage(g, 'Day ' + g.day + ' dawns on the ridge.'); }

  movePlayer(g.player, keys, dt, g.world);

  // tree shake decay
  for (const t of g.world.trees) if (t.shake > 0) t.shake = Math.max(0, t.shake - dt);

  const env = {
    night: isNight(g.timeMin),
    blizzard: g.threats.blizzard.active,
    nearFire: nearLitFire(g.player, g.fires),
    inIgloo: insideIgloo(g.player, g.igloos),
  };
  const alive = updateMeters(g.player, dt, env);
  if (!alive) {
    const cause = g.player.warmth <= 0 ? 'The cold took you — your warmth reached zero'
      : g.player.hunger <= 0 ? 'Starvation — your hunger reached zero'
      : 'Your health gave out on the ridge';
    endGame(g, false, cause);
    return;
  }

  updateFires(g.fires, dt);
  const bite = updateThreats(g.threats, g.player, g.fires, g.day, g.timeMin, dt);
  if (bite && bite.bitten) logMessage(g, 'A wolf bit you! Health -' + WOLF_BITE + '. Swing your axe (Space) or get to a fire!');

  // rescue: dawn of day 4 with a signal fire, or a signal fire built on day 4+
  const hasSignal = g.fires.some((f) => f.signal);
  if (hasSignal && g.day >= WIN_DAY && g.timeMin >= DAWN_MIN && !g.heli.active) startRescue(g);
  if (g.heli.active) {
    g.heli.t += dt;
    if (g.heli.t >= 5) { endGame(g, true, ''); return; }
  }

  g.nearest = nearestGatherable(g.player, g.world);
  updateHud(g);
  updateObjective(g);
}

function loop(ts) {
  requestAnimationFrame(loop);
  if (!G) return;
  const dt = Math.min(0.05, (ts - G.lastTs) / 1000 || 0.016);
  G.lastTs = ts;
  if (G.mode === 'play') update(G, dt);
  else if (G.mode === 'title') { G.now += dt; }
  drawWorld(G);
}

function boot() {
  const params = new URLSearchParams(window.location.search);
  const seed = parseInt(params.get('seed') || '20261201', 10) || 20261201;
  G = newGame(seed);
  initRender();
  initInput(G);
  const shot = params.get('shot');
  if (shot) {
    startGame(G);
    applyShot(G, shot);
  }
  requestAnimationFrame(loop);
}

document.addEventListener('DOMContentLoaded', boot);
