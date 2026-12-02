// The things on screen: the moth, the lumen orbs, the ember shards, the
// void wisps, the nova pickup and the sparks they leave behind. Each one
// knows how to move and how to draw itself; the rules live in world.js.
import { MOTH, ORB, SHARD, WISP, NOVA, PALETTE, VIEW } from './config.js';

function rand(min, max) {
  return min + Math.random() * (max - min);
}

export function makeMoth() {
  return {
    kind: 'moth',
    x: VIEW.w / 2,
    y: VIEW.h - 120,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    radius: MOTH.radius,
    flap: 0,
    dashTime: 0,
    dashCooldown: 0,
    dashX: 0,
    dashY: 0,
    invuln: 0,
    trail: 0,
  };
}

export function makeOrb(wave) {
  const margin = 50;
  return {
    kind: 'orb',
    x: rand(margin, VIEW.w - margin),
    y: rand(90, VIEW.h - margin),
    vx: rand(-ORB.drift, ORB.drift),
    vy: rand(-ORB.drift, ORB.drift),
    radius: ORB.radius,
    phase: rand(0, Math.PI * 2),
    pulse: rand(0.8, 1.2),
    wave,
  };
}

export function makeShard(wave, fromTop) {
  const speed = SHARD.baseSpeed + SHARD.speedPerWave * (wave - 1) + rand(0, 40);
  const angle = fromTop
    ? rand(Math.PI * 0.15, Math.PI * 0.85)
    : rand(0, Math.PI * 2);
  return {
    kind: 'shard',
    x: rand(30, VIEW.w - 30),
    y: fromTop ? rand(-40, -10) : rand(30, VIEW.h - 30),
    vx: Math.cos(angle) * speed,
    vy: Math.abs(Math.sin(angle)) * speed + 20,
    radius: SHARD.radius * rand(0.8, 1.25),
    rot: rand(0, Math.PI * 2),
    spin: rand(SHARD.spinMin, SHARD.spinMax),
    nearMissed: false,
    wobble: rand(0, Math.PI * 2),
  };
}

export function makeWisp(wave) {
  const edge = Math.floor(rand(0, 4));
  let x = 0;
  let y = 0;
  if (edge === 0) { x = rand(0, VIEW.w); y = -20; }
  if (edge === 1) { x = VIEW.w + 20; y = rand(0, VIEW.h); }
  if (edge === 2) { x = rand(0, VIEW.w); y = VIEW.h + 20; }
  if (edge === 3) { x = -20; y = rand(0, VIEW.h); }
  return {
    kind: 'wisp',
    x,
    y,
    vx: 0,
    vy: 0,
    radius: WISP.radius,
    speed: WISP.speed + WISP.speedPerWave * (wave - 1),
    phase: rand(0, Math.PI * 2),
  };
}

export function makeNova() {
  return {
    kind: 'nova',
    x: rand(80, VIEW.w - 80),
    y: rand(120, VIEW.h - 80),
    radius: NOVA.radius,
    phase: rand(0, Math.PI * 2),
    life: 9,
  };
}

export function makeSpark(x, y, color, speed, life, size) {
  const a = rand(0, Math.PI * 2);
  const s = rand(speed * 0.3, speed);
  return {
    x, y,
    vx: Math.cos(a) * s,
    vy: Math.sin(a) * s,
    color,
    life: life * rand(0.6, 1),
    maxLife: life,
    size: size * rand(0.6, 1.3),
  };
}

export function burst(list, x, y, color, n, speed, life, size) {
  for (let i = 0; i < n; i++) list.push(makeSpark(x, y, color, speed, life, size));
  if (list.length > 400) list.splice(0, list.length - 400);
}

export function updateMoth(m, input, dt) {
  m.flap += dt * 14;
  m.trail -= dt;
  if (m.invuln > 0) m.invuln -= dt;
  if (m.dashCooldown > 0) m.dashCooldown -= dt;

  if (m.dashTime > 0) {
    m.dashTime -= dt;
    m.vx = m.dashX * MOTH.dashSpeed;
    m.vy = m.dashY * MOTH.dashSpeed;
  } else {
    const mv = input.moveVector();
    if (mv.x !== 0 || mv.y !== 0) {
      m.vx += mv.x * MOTH.accel * dt;
      m.vy += mv.y * MOTH.accel * dt;
      m.angle = Math.atan2(mv.y, mv.x);
      input.mouse.active = false;
    } else if (input.mouse.active) {
      const dx = input.mouse.x - m.x;
      const dy = input.mouse.y - m.y;
      const d = Math.hypot(dx, dy);
      if (d > 8) {
        m.vx += (dx / d) * MOTH.accel * 0.9 * dt;
        m.vy += (dy / d) * MOTH.accel * 0.9 * dt;
        m.angle = Math.atan2(dy, dx);
      }
    }
    const sp = Math.hypot(m.vx, m.vy);
    if (sp > MOTH.maxSpeed) {
      m.vx = (m.vx / sp) * MOTH.maxSpeed;
      m.vy = (m.vy / sp) * MOTH.maxSpeed;
    }
    m.vx *= Math.pow(MOTH.friction, dt * 60);
    m.vy *= Math.pow(MOTH.friction, dt * 60);
  }

  m.x += m.vx * dt;
  m.y += m.vy * dt;
  m.x = Math.max(20, Math.min(VIEW.w - 20, m.x));
  m.y = Math.max(64, Math.min(VIEW.h - 20, m.y));
}

export function updateOrb(o, dt) {
  o.phase += dt * 3;
  o.x += o.vx * dt;
  o.y += o.vy * dt;
  if (o.x < 30 || o.x > VIEW.w - 30) o.vx *= -1;
  if (o.y < 80 || o.y > VIEW.h - 30) o.vy *= -1;
}

export function updateShard(s, dt) {
  s.rot += s.spin * dt;
  s.wobble += dt * 2;
  s.x += s.vx * dt + Math.sin(s.wobble) * 12 * dt;
  s.y += s.vy * dt;
  if (s.x < -40) s.x = VIEW.w + 30;
  if (s.x > VIEW.w + 40) s.x = -30;
  if (s.y > VIEW.h + 50) {
    s.y = -30;
    s.x = rand(30, VIEW.w - 30);
    s.nearMissed = false;
  }
}

export function updateWisp(w, moth, dt) {
  w.phase += dt * 4;
  const dx = moth.x - w.x;
  const dy = moth.y - w.y;
  const d = Math.hypot(dx, dy) || 1;
  const want = Math.atan2(dy, dx);
  const cur = Math.atan2(w.vy, w.vx);
  let diff = want - cur;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  const turn = Math.max(-WISP.turn * dt, Math.min(WISP.turn * dt, diff));
  const next = cur + turn;
  w.vx = Math.cos(next) * w.speed;
  w.vy = Math.sin(next) * w.speed;
  w.x += w.vx * dt;
  w.y += w.vy * dt;
}

export function updateSparks(list, dt) {
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    p.life -= dt;
    if (p.life <= 0) {
      list.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.98;
    p.vy *= 0.98;
  }
}

// ---- drawing ----

export function drawMoth(ctx, m, time) {
  ctx.save();
  ctx.translate(m.x, m.y);
  if (m.invuln > 0 && Math.floor(time * 14) % 2 === 0) ctx.globalAlpha = 0.35;
  const flap = Math.sin(m.flap) * 0.9;
  ctx.rotate(m.angle + Math.PI / 2);

  ctx.shadowColor = PALETTE.mothGlow;
  ctx.shadowBlur = 18;
  ctx.fillStyle = PALETTE.mothWing;
  // Wings flap around the body.
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.rotate(side * (0.5 + flap * 0.45));
    ctx.beginPath();
    ctx.ellipse(side * 11, -4, 12, 7, side * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.shadowBlur = 0;
  // Body.
  ctx.fillStyle = PALETTE.mothBody;
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head + eyes.
  ctx.fillStyle = '#3a2c00';
  ctx.beginPath();
  ctx.arc(0, -11, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(-1.8, -12, 1.2, 0, Math.PI * 2);
  ctx.arc(1.8, -12, 1.2, 0, Math.PI * 2);
  ctx.fill();
  // Antennae.
  ctx.strokeStyle = PALETTE.mothWing;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-2, -14);
  ctx.quadraticCurveTo(-7, -22, -10, -20);
  ctx.moveTo(2, -14);
  ctx.quadraticCurveTo(7, -22, 10, -20);
  ctx.stroke();
  ctx.restore();
}

export function drawOrb(ctx, o) {
  const r = o.radius * (1 + Math.sin(o.phase) * 0.15) * o.pulse;
  ctx.save();
  ctx.shadowColor = PALETTE.orb;
  ctx.shadowBlur = 16;
  ctx.fillStyle = PALETTE.orb;
  ctx.beginPath();
  ctx.arc(o.x, o.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = PALETTE.orbCore;
  ctx.beginPath();
  ctx.arc(o.x, o.y, r * 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawShard(ctx, s) {
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(s.rot);
  ctx.shadowColor = PALETTE.shard;
  ctx.shadowBlur = 12;
  ctx.fillStyle = PALETTE.shard;
  ctx.beginPath();
  const r = s.radius;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 - Math.PI / 2;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = PALETTE.shardCore;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawWisp(ctx, w) {
  const wob = Math.sin(w.phase) * 3;
  ctx.save();
  ctx.translate(w.x, w.y + wob);
  ctx.shadowColor = PALETTE.wisp;
  ctx.shadowBlur = 16;
  ctx.fillStyle = PALETTE.wisp;
  ctx.beginPath();
  ctx.arc(0, 0, w.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = PALETTE.wispCore;
  ctx.beginPath();
  ctx.arc(-4, -3, 3.5, 0, Math.PI * 2);
  ctx.arc(4, -3, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a0a4d';
  ctx.beginPath();
  ctx.arc(-4, -3, 1.6, 0, Math.PI * 2);
  ctx.arc(4, -3, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawNova(ctx, n) {
  const r = n.radius * (1 + Math.sin(n.phase) * 0.2);
  ctx.save();
  ctx.translate(n.x, n.y);
  ctx.rotate(n.phase * 0.6);
  ctx.shadowColor = PALETTE.nova;
  ctx.shadowBlur = 20;
  ctx.fillStyle = PALETTE.nova;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rr = i % 2 === 0 ? r * 1.3 : r * 0.55;
    const px = Math.cos(a) * rr;
    const py = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawSparks(ctx, list) {
  for (const p of list) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
