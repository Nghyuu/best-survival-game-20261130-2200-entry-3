// Frostbite Ridge — canvas rendering: ridge, weather, creatures, firelight.
// One clear job: draw the whole visible world each frame.

let canvas = null, ctx = null;
let camX = 0, camY = 0;

function initRender() {
  canvas = document.getElementById('game');
  ctx = canvas.getContext('2d');
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
}

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function screenToWorld(sx, sy) {
  return { x: sx + camX, y: sy + camY };
}

function drawWorld(G) {
  const p = G.player, world = G.world;
  const w = canvas.width, h = canvas.height;
  camX = Math.max(0, Math.min(WORLD_W - w, p.x - w / 2));
  camY = Math.max(0, Math.min(WORLD_H - h, p.y - h / 2));
  const day = daylightFactor(G.timeMin);
  const night = isNight(G.timeMin);

  // --- sky-coloured snow ground ---
  const ground = ctx.createLinearGradient(0, 0, 0, h);
  if (day > 0.6) { ground.addColorStop(0, '#dfe9f5'); ground.addColorStop(1, '#c3d4e8'); }
  else if (day > 0.15) { ground.addColorStop(0, '#b9c4dd'); ground.addColorStop(1, '#8fa0c0'); }
  else { ground.addColorStop(0, '#1d2f4d'); ground.addColorStop(1, '#101d33'); }
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.translate(-camX, -camY);

  // snow drifts
  for (const d of world.drifts) {
    if (d.x < camX - 40 || d.x > camX + w + 40 || d.y < camY - 40 || d.y > camY + h + 40) continue;
    ctx.fillStyle = 'rgba(255,255,255,' + d.a + ')';
    ctx.beginPath(); ctx.ellipse(d.x, d.y, d.r * 2.2, d.r, 0, 0, Math.PI * 2); ctx.fill();
  }

  // frozen lake
  const lake = world.lake;
  ctx.fillStyle = night ? '#16324e' : '#9fc6e8';
  ctx.beginPath(); ctx.ellipse(lake.x, lake.y, lake.rx, lake.ry, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(lake.x, lake.y, lake.rx - 12, lake.ry - 9, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = night ? '#9fc6e8' : '#3d6f9e';
  ctx.font = 'bold 15px Verdana, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('❄ Frozen Lake — thin ice, keep off ❄', lake.x, lake.y - 6);

  // rocks
  for (const r of world.rocks) {
    ctx.fillStyle = night ? '#4a5568' : '#7d8aa0';
    ctx.beginPath(); ctx.ellipse(r.x, r.y, 20 * r.s, 13 * r.s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.ellipse(r.x, r.y - 5 * r.s, 14 * r.s, 6 * r.s, 0, 0, Math.PI * 2); ctx.fill();
  }

  // berry bushes (red dots when they still hold berries)
  for (const b of world.bushes) {
    ctx.fillStyle = night ? '#1f3d2a' : '#2e5d3a';
    ctx.beginPath(); ctx.arc(b.x, b.y, 16, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(b.x - 10, b.y + 5, 11, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(b.x + 11, b.y + 4, 10, 0, Math.PI * 2); ctx.fill();
    if (b.berries > 0) {
      ctx.fillStyle = '#e5484d';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath(); ctx.arc(b.x - 12 + i * 6, b.y - 4 + (i % 2) * 8, 3.2, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  // fallen branches
  for (const b of world.branches) {
    if (b.taken) continue;
    ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(b.x - 12, b.y + 6); ctx.lineTo(b.x + 12, b.y - 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(b.x - 6, b.y - 8); ctx.lineTo(b.x + 8, b.y + 8); ctx.stroke();
  }

  // firewood piles
  for (const pile of world.piles) {
    if (pile.wood <= 0) continue;
    ctx.fillStyle = '#7a5230';
    for (let i = 0; i < pile.wood; i++) {
      ctx.fillRect(pile.x - 14 + i * 9, pile.y - 4, 16, 7);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillRect(pile.x - 14, pile.y - 7, 14 + pile.wood * 9, 3);
  }

  // pine trees
  for (const t of world.trees) {
    const sh = t.shake > 0 ? Math.sin(G.now * 40) * t.shake * 4 : 0;
    const s = t.s;
    ctx.fillStyle = '#5d3a22';
    ctx.fillRect(t.x - 3 * s + sh, t.y - 4, 6 * s, 12 * s);
    ctx.fillStyle = night ? '#16382a' : '#1f5c38';
    for (let i = 0; i < 3; i++) {
      const ty = t.y - 14 * s - i * 20 * s;
      const tw = (34 - i * 9) * s;
      ctx.beginPath();
      ctx.moveTo(t.x - tw + sh, ty + 16 * s);
      ctx.lineTo(t.x + sh, ty - 12 * s);
      ctx.lineTo(t.x + tw + sh, ty + 16 * s);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.moveTo(t.x - 12 * s + sh, t.y - 26 * s);
    ctx.lineTo(t.x + sh, t.y - 46 * s);
    ctx.lineTo(t.x + 12 * s + sh, t.y - 26 * s);
    ctx.closePath(); ctx.fill();
    if (t.wood <= 0) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(t.x - 20 * s, t.y - 50 * s, 40 * s, 56 * s); }
  }

  // snow shelters (igloos)
  for (const ig of G.igloos) {
    ctx.fillStyle = '#e8f1fa';
    ctx.beginPath(); ctx.arc(ig.x, ig.y, 46, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#b9d2ea'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(ig.x, ig.y, 46, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.arc(ig.x, ig.y, 30, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#0b1626';
    ctx.beginPath(); ctx.arc(ig.x, ig.y - 2, 11, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#dfe9f5';
    ctx.font = 'bold 12px Verdana, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('⛺ SHELTER', ig.x, ig.y - 56);
  }

  // campfires and signal fires
  for (const f of G.fires) {
    drawFire(f, G.now, night);
  }

  // wolves
  for (const w of G.threats.wolves) drawWolf(w);

  // player
  drawPlayer(p, G.now);

  // helicopter (rescue)
  if (G.heli.active) drawHelicopter(G.heli, G.now);

  // falling snow
  const flakes = G.threats.blizzard.active ? 420 : 130;
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < flakes; i++) {
    const fl = world.flakes[i % world.flakes.length];
    const fx = ((fl.x + G.now * fl.drift + camX * 0.4) % WORLD_W);
    const fy = ((fl.y + G.now * fl.v) % WORLD_H);
    ctx.fillRect(fx, fy, fl.s, fl.s);
  }

  ctx.restore();

  // --- night darkness + firelight ---
  if (day < 0.95) {
    ctx.fillStyle = 'rgba(6,14,32,' + (0.55 * (1 - day)).toFixed(3) + ')';
    ctx.fillRect(0, 0, w, h);
    // warm glow around every lit fire
    for (const f of G.fires) {
      if (!f.lit) continue;
      const sx = f.x - camX, sy = f.y - camY;
      const glow = ctx.createRadialGradient(sx, sy, 10, sx, sy, f.signal ? 320 : 210);
      glow.addColorStop(0, 'rgba(255,170,60,0.34)');
      glow.addColorStop(1, 'rgba(255,170,60,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(sx - 330, sy - 330, 660, 660);
    }
  }

  // aurora at night
  if (night && !G.threats.blizzard.active) {
    const t = G.now * 0.25;
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = 'rgba(80,255,170,' + (0.10 - i * 0.025) + ')';
      ctx.beginPath();
      const baseY = 40 + i * 46;
      ctx.moveTo(0, baseY);
      for (let x = 0; x <= w; x += 40) {
        ctx.lineTo(x, baseY + Math.sin(x / 160 + t + i * 2) * 26 + Math.sin(x / 60 - t) * 10);
      }
      for (let x = w; x >= 0; x -= 40) {
        ctx.lineTo(x, baseY + 34 + Math.sin(x / 160 + t + i * 2) * 26);
      }
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 40; i++) {
      const sx = (i * 173 + 50) % w, sy = (i * 97 + 30) % 130;
      ctx.fillRect(sx, sy, 1.6, 1.6);
    }
  }

  // blizzard whiteout
  if (G.threats.blizzard.active) {
    ctx.fillStyle = 'rgba(230,240,250,0.28)';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) {
      const x = ((i * 211 + G.now * 900) % (w + 200)) - 100;
      const y = (i * 149) % h;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 46, y + 14); ctx.stroke();
    }
    ctx.fillStyle = '#fff'; ctx.font = 'bold 20px Verdana, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('❄ BLIZZARD — warmth is draining! Get to shelter or a fire! ❄', w / 2, 210);
  }

  // vignette
  const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.42, w / 2, h / 2, Math.max(w, h) * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.30)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);

  // hurt flash
  if (p.hurtFlash > 0) {
    ctx.fillStyle = 'rgba(220,40,40,' + (p.hurtFlash * 0.5).toFixed(2) + ')';
    ctx.fillRect(0, 0, w, h);
  }

  // gather prompt
  if (G.nearest) {
    ctx.fillStyle = 'rgba(8,20,36,0.8)';
    ctx.font = 'bold 15px Verdana, sans-serif'; ctx.textAlign = 'center';
    const label = 'E — ' + G.nearest.label;
    const tw = ctx.measureText(label).width;
    ctx.fillRect(w / 2 - tw / 2 - 10, h - 84, tw + 20, 30);
    ctx.fillStyle = '#ffd166';
    ctx.fillText(label, w / 2, h - 63);
  }
}

function drawFire(f, now, night) {
  const flick = Math.sin(now * 11 + f.x) * 2 + Math.sin(now * 23) * 1.5;
  // stone ring
  ctx.fillStyle = '#5a6470';
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(f.x + Math.cos(a) * 20, f.y + Math.sin(a) * 8, 5, 0, Math.PI * 2); ctx.fill();
  }
  // logs
  ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(f.x - 12, f.y + 4); ctx.lineTo(f.x + 12, f.y - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(f.x - 12, f.y - 4); ctx.lineTo(f.x + 12, f.y + 4); ctx.stroke();
  if (f.lit) {
    const hgt = f.signal ? 52 : 34;
    ctx.fillStyle = '#ff7a1a';
    ctx.beginPath();
    ctx.moveTo(f.x - 13, f.y - 2);
    ctx.quadraticCurveTo(f.x - 8 + flick, f.y - hgt, f.x, f.y - hgt - 12 - flick);
    ctx.quadraticCurveTo(f.x + 8 - flick, f.y - hgt, f.x + 13, f.y - 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(f.x - 7, f.y - 2);
    ctx.quadraticCurveTo(f.x - 4, f.y - hgt * 0.55, f.x, f.y - hgt * 0.7);
    ctx.quadraticCurveTo(f.x + 4, f.y - hgt * 0.55, f.x + 7, f.y - 2);
    ctx.closePath(); ctx.fill();
    if (f.signal) {
      // smoke column rising from the signal fire
      ctx.fillStyle = 'rgba(200,200,200,0.45)';
      for (let i = 0; i < 5; i++) {
        const sy = f.y - 70 - i * 26 - ((now * 22 + i * 40) % 26);
        ctx.beginPath(); ctx.arc(f.x + Math.sin(now + i) * 8, sy, 12 + i * 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 13px Verdana, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('🚁 SIGNAL FIRE', f.x, f.y - 150);
    }
  } else {
    ctx.fillStyle = '#9aa5b1'; ctx.font = 'bold 12px Verdana, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('fire is out — press F nearby with wood to stoke', f.x, f.y - 26);
  }
}

function drawWolf(w) {
  const bob = Math.sin(w.anim * 8) * 2;
  const dir = 1;
  ctx.fillStyle = '#5b6470';
  ctx.beginPath(); ctx.ellipse(w.x, w.y + bob, 26, 12, 0, 0, Math.PI * 2); ctx.fill(); // body
  ctx.beginPath(); ctx.arc(w.x + 24 * dir, w.y - 10 + bob, 10, 0, Math.PI * 2); ctx.fill(); // head
  ctx.beginPath(); ctx.moveTo(w.x + 18, w.y - 18 + bob); ctx.lineTo(w.x + 22, w.y - 28 + bob); ctx.lineTo(w.x + 26, w.y - 18 + bob); ctx.fill(); // ear
  ctx.beginPath(); ctx.moveTo(w.x + 28, w.y - 18 + bob); ctx.lineTo(w.x + 32, w.y - 28 + bob); ctx.lineTo(w.x + 36, w.y - 18 + bob); ctx.fill(); // ear
  ctx.fillStyle = '#2c313a';
  ctx.beginPath(); ctx.moveTo(w.x - 24, w.y + 2 + bob); ctx.lineTo(w.x - 38, w.y - 8 + bob); ctx.lineTo(w.x - 34, w.y + 6 + bob); ctx.fill(); // tail
  ctx.fillStyle = '#ffcf3d';
  ctx.beginPath(); ctx.arc(w.x + 27, w.y - 11 + bob, 2.4, 0, Math.PI * 2); ctx.fill(); // eye
  ctx.fillStyle = '#ff5a5a'; ctx.font = 'bold 11px Verdana, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('🐺 WOLF', w.x, w.y - 34 + bob);
}

function drawPlayer(p, now) {
  const bob = p.moving ? Math.sin(now * 12) * 2 : Math.sin(now * 2) * 0.8;
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(p.x, p.y + 14, 16, 6, 0, 0, Math.PI * 2); ctx.fill();
  // legs
  ctx.fillStyle = '#1d2b3a';
  ctx.fillRect(p.x - 9, p.y + 2 + bob, 7, 12);
  ctx.fillRect(p.x + 2, p.y + 2 - bob, 7, 12);
  // red parka body
  ctx.fillStyle = '#d9382b';
  ctx.beginPath(); ctx.ellipse(p.x, p.y - 6, 13, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f5f5f5';
  ctx.fillRect(p.x - 13, p.y - 14, 26, 4); // parka trim
  // head + beanie
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(p.x, p.y - 26, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2f6db3';
  ctx.beginPath(); ctx.arc(p.x, p.y - 28, 10, Math.PI, 0); ctx.fill();
  ctx.fillRect(p.x - 10, p.y - 30, 20, 4);
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(p.x, p.y - 38, 3.5, 0, Math.PI * 2); ctx.fill();
  // face
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath(); ctx.arc(p.x + 4 * p.facing, p.y - 26, 1.6, 0, Math.PI * 2); ctx.fill();
  // axe in hand when swinging
  if (p.swing > 0) {
    const a = -0.9 + (0.35 - p.swing) * 6;
    ctx.save();
    ctx.translate(p.x + 12 * p.facing, p.y - 8);
    ctx.rotate(a * p.facing);
    ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -22); ctx.stroke();
    ctx.fillStyle = '#c0c8d0';
    ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(12, -18); ctx.lineTo(0, -14); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // name tag
  ctx.fillStyle = '#fff'; ctx.font = 'bold 11px Verdana, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('YOU', p.x, p.y - 48);
}

function drawHelicopter(heli, now) {
  const t = Math.min(1, heli.t / 5);
  const x = 1300, y = 900 - (1 - t) * 520;
  const bob = Math.sin(now * 6) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = '#c0392b';
  ctx.beginPath(); ctx.ellipse(0, 0, 52, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#9fc6e8';
  ctx.fillRect(28, -8, 22, 12);
  ctx.fillStyle = '#7a1f16';
  ctx.fillRect(-52, -4, 26, 6);
  ctx.fillStyle = '#333';
  ctx.fillRect(-58, -16, 8, 12);
  ctx.strokeStyle = '#222'; ctx.lineWidth = 4;
  const rot = now * 22;
  ctx.beginPath();
  ctx.moveTo(Math.cos(rot) * 70, -22); ctx.lineTo(-Math.cos(rot) * 70, -22);
  ctx.moveTo(Math.sin(rot) * 70, -22); ctx.lineTo(-Math.sin(rot) * 70, -22);
  ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 13px Verdana, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('RESCUE', 0, 4);
  ctx.restore();
}
