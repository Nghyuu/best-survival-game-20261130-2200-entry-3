// Frostbite Ridge — gathering: chopping wood, picking berries, collecting.
// One clear job: find what is near the player and harvest it.

const GATHER_RANGE = 95;

function nearestGatherable(p, world) {
  let best = null, bestD = GATHER_RANGE;
  const consider = (obj, kind, label) => {
    const d = Math.hypot(p.x - obj.x, p.y - obj.y);
    if (d < bestD) { bestD = d; best = { obj: obj, kind: kind, label: label, dist: d }; }
  };
  for (const t of world.trees) if (t.wood > 0) consider(t, 'tree', 'Chop pine (+2 wood)');
  for (const b of world.bushes) if (b.berries > 0) consider(b, 'bush', 'Pick cloudberries (+3)');
  for (const b of world.branches) if (!b.taken) consider(b, 'branch', 'Collect pine branches (+2)');
  for (const pile of world.piles) if (pile.wood > 0) consider(pile, 'pile', 'Gather firewood (+3)');
  return best;
}

function gather(p, world) {
  const g = nearestGatherable(p, world);
  if (!g) return null;
  if (g.kind === 'tree') {
    g.obj.wood -= 1; g.obj.shake = 0.5;
    p.wood += 2; playChop();
    return { text: '+2 wood (pine chopped)', kind: 'tree' };
  }
  if (g.kind === 'bush') {
    g.obj.berries = 0;
    p.berries += 3; playPick();
    return { text: '+3 cloudberries', kind: 'bush' };
  }
  if (g.kind === 'branch') {
    g.obj.taken = true;
    p.branches += 2; playPick();
    return { text: '+2 pine branches', kind: 'branch' };
  }
  g.obj.wood -= 1;
  p.wood += 3; playChop();
  return { text: '+3 firewood', kind: 'pile' };
}
