// Frostbite Ridge — keyboard and mouse input.
// One clear job: track keys, clicks and HUD buttons, call into the game.

const keys = {};

function initInput(G) {
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    keys[k] = true;
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (G.mode !== 'play') return;
    if (k === 'e') doGather(G);
    if (k === 'q') doEat(G);
    if (k === 'b') doBuildFire(G);
    if (k === 'v') doBuildIgloo(G);
    if (k === 'g') doBuildSignal(G);
    if (k === 'f') doStoke(G);
    if (k === ' ') doSwing(G);
  });
  window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

  canvas.addEventListener('mousedown', (e) => {
    if (G.mode !== 'play') return;
    const wpt = screenToWorld(e.clientX, e.clientY);
    const g = nearestGatherable(G.player, G.world);
    if (g && Math.hypot(wpt.x - g.obj.x, wpt.y - g.obj.y) < 70 && g.dist < GATHER_RANGE) {
      doGather(G);
    } else {
      G.player.target = { x: wpt.x, y: wpt.y };
    }
  });

  document.getElementById('btnEat').addEventListener('click', () => doEat(G));
  document.getElementById('btnGather').addEventListener('click', () => doGather(G));
  document.getElementById('btnFire').addEventListener('click', () => doBuildFire(G));
  document.getElementById('btnIgloo').addEventListener('click', () => doBuildIgloo(G));
  document.getElementById('btnSignal').addEventListener('click', () => doBuildSignal(G));
  document.getElementById('btnAxe').addEventListener('click', () => doSwing(G));
  document.getElementById('btnStart').addEventListener('click', () => startGame(G));
  document.getElementById('btnRestart').addEventListener('click', () => restartGame(G));
}

function doGather(G) {
  const r = gather(G.player, G.world);
  if (r) { logMessage(G, r.text); updateHud(G); }
  else logMessage(G, 'Nothing to gather here — move closer to a tree, bush or wood pile.');
}

function doEat(G) {
  if (eatBerry(G.player)) { logMessage(G, 'Ate cloudberries. Hunger +' + BERRY_FOOD + '.'); updateHud(G); }
  else logMessage(G, 'No berries to eat — pick some from a bush first.');
}

function doBuildFire(G) {
  const r = buildCampfire(G.player, G.fires);
  logMessage(G, r.text); updateHud(G);
}

function doBuildIgloo(G) {
  const r = buildIgloo(G.player, G.igloos);
  logMessage(G, r.text); updateHud(G);
}

function doBuildSignal(G) {
  const r = buildSignalFire(G.player, G.fires, G.day);
  logMessage(G, r.text); updateHud(G);
  if (r.rescue) startRescue(G);
}

function doStoke(G) {
  const r = stokeFire(G.player, G.fires);
  logMessage(G, r.text); updateHud(G);
}

function doSwing(G) {
  const hits = swingAxe(G.player, G.threats);
  if (hits > 0) logMessage(G, 'Axe hit! The wolf backs off (' + hits + ' hit' + (hits > 1 ? 's' : '') + ').');
}
