// Everything the player sees: the starfield, the entities, the HUD and the
// title / pause / game-over screens. It draws the world's state and nothing
// else; it never changes the rules.
import { PALETTE, VIEW, MOTH, SCORING } from './config.js';
import {
  drawMoth, drawOrb, drawShard, drawWisp, drawNova, drawSparks,
} from './entities.js';
import { STATE } from './world.js';

function heart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 10, size / 10);
  ctx.beginPath();
  ctx.moveTo(0, 3);
  ctx.bezierCurveTo(-6, -3, -11, 2, -5, 7);
  ctx.bezierCurveTo(-2, 9.5, 0, 11, 0, 11);
  ctx.bezierCurveTo(0, 11, 2, 9.5, 5, 7);
  ctx.bezierCurveTo(11, 2, 6, -3, 0, 3);
  ctx.closePath();
  ctx.fillStyle = filled ? '#ff5a6e' : 'rgba(255,90,110,0.18)';
  ctx.shadowColor = filled ? '#ff5a6e' : 'transparent';
  ctx.shadowBlur = filled ? 10 : 0;
  ctx.fill();
  ctx.restore();
}

function text(ctx, str, x, y, size, color, align, weight) {
  ctx.save();
  ctx.font = `${weight || 700} ${size}px "Courier New", ui-monospace, monospace`;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color || PALETTE.text;
  ctx.fillText(str, x, y);
  ctx.restore();
}

export function render(ctx, world, time) {
  ctx.save();
  if (world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * world.shake * 30, (Math.random() - 0.5) * world.shake * 30);
  }

  // Background: vertical gradient + drifting stars.
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  grad.addColorStop(0, PALETTE.bgTop);
  grad.addColorStop(1, PALETTE.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(-20, -20, VIEW.w + 40, VIEW.h + 40);
  for (const s of world.stars) {
    ctx.globalAlpha = 0.25 + Math.abs(Math.sin(s.tw)) * 0.55;
    ctx.fillStyle = PALETTE.star;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (world.state === STATE.TITLE) {
    drawTitle(ctx, world, time);
    ctx.restore();
    return;
  }

  for (const o of world.orbs) drawOrb(ctx, o);
  if (world.nova) drawNova(ctx, world.nova);
  for (const s of world.shards) drawShard(ctx, s);
  for (const w of world.wisps) drawWisp(ctx, w);
  drawMoth(ctx, world.moth, time);
  drawSparks(ctx, world.sparks);

  // Floating score popups.
  for (const f of world.floaters || []) {
    ctx.globalAlpha = Math.max(0, f.life / f.max);
    text(ctx, f.text, f.x, f.y, 15, '#ffe27a', 'center', 700);
  }
  ctx.globalAlpha = 1;

  drawHud(ctx, world);

  if (world.bannerTime > 0) {
    ctx.globalAlpha = Math.min(1, world.bannerTime);
    text(ctx, world.banner, VIEW.w / 2, 108, 26, PALETTE.gold, 'center', 800);
    ctx.globalAlpha = 1;
  }

  if (world.state === STATE.PAUSE) drawPause(ctx, world);
  if (world.state === STATE.OVER) drawGameOver(ctx, world);
  ctx.restore();
}

function drawHud(ctx, world) {
  // Score, big, at the top centre.
  text(ctx, 'SCORE', VIEW.w / 2, 22, 12, PALETTE.dim, 'center', 700);
  text(ctx, String(world.score).padStart(6, '0'), VIEW.w / 2, 46, 30, PALETTE.text, 'center', 800);

  // Lives, top left, as hearts.
  text(ctx, 'LIVES', 24, 22, 12, PALETTE.dim, 'left', 700);
  for (let i = 0; i < MOTH.startLives; i++) {
    heart(ctx, 36 + i * 30, 46, 11, i < world.lives);
  }

  // Wave, top right.
  text(ctx, 'WAVE', VIEW.w - 24, 22, 12, PALETTE.dim, 'right', 700);
  text(ctx, String(world.wave), VIEW.w - 24, 46, 30, PALETTE.text, 'right', 800);

  // Combo meter under the score.
  const mult = 1 + Math.floor(world.combo / SCORING.comboStep);
  const capped = Math.min(mult, SCORING.maxCombo);
  if (world.combo > 0) {
    text(ctx, `COMBO ×${capped}  (${world.combo} orbs)`, VIEW.w / 2, 72, 13, PALETTE.gold, 'center', 700);
  }

  // Dash cooldown, a small bar under the lives.
  const ready = world.moth.dashCooldown <= 0;
  const frac = ready ? 1 : 1 - world.moth.dashCooldown / 1.4;
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(24, 64, 84, 7);
  ctx.fillStyle = ready ? '#7dffb0' : '#4de3ff';
  ctx.fillRect(24, 64, 84 * Math.max(0, Math.min(1, frac)), 7);
  ctx.restore();
  text(ctx, ready ? 'DASH READY' : 'DASH…', 24, 82, 10, PALETTE.dim, 'left', 700);

  // Wave progress: orbs gathered toward the quota.
  const pct = Math.min(1, world.collected / world.quota);
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(VIEW.w - 108, 64, 84, 7);
  ctx.fillStyle = PALETTE.orb;
  ctx.fillRect(VIEW.w - 108, 64, 84 * pct, 7);
  ctx.restore();
  text(ctx, `ORBS ${world.collected}/${world.quota}`, VIEW.w - 24, 82, 10, PALETTE.dim, 'right', 700);
}

function drawTitle(ctx, world, time) {
  // A few decorative orbs and shards drift behind the title.
  const t = time;
  for (let i = 0; i < 5; i++) {
    const x = 120 + i * 180 + Math.sin(t * 0.7 + i) * 20;
    const y = 430 + Math.cos(t * 0.9 + i * 2) * 14;
    ctx.globalAlpha = 0.8;
    ctx.fillStyle = PALETTE.orb;
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawMoth(ctx, { ...world.moth, x: VIEW.w / 2, y: 330, flap: t * 14, invuln: 0 }, time);

  text(ctx, 'M O T H L I G H T', VIEW.w / 2, 130, 64, PALETTE.gold, 'center', 800);
  text(ctx, 'a lumen-moth arcade game', VIEW.w / 2, 178, 18, PALETTE.dim, 'center', 400);
  text(ctx, 'Gather the lumen orbs. Dodge the ember shards.', VIEW.w / 2, 240, 17, PALETTE.text, 'center', 700);
  text(ctx, 'Dash through shards to shatter them — and mind the wisps from wave 3.', VIEW.w / 2, 266, 15, PALETTE.dim, 'center', 400);

  const blink = 0.55 + Math.abs(Math.sin(t * 3)) * 0.45;
  ctx.globalAlpha = blink;
  text(ctx, 'PRESS ENTER OR CLICK TO PLAY', VIEW.w / 2, 500, 22, PALETTE.text, 'center', 800);
  ctx.globalAlpha = 1;
  text(ctx, 'ARROWS / WASD or MOUSE to fly · SPACE dash · P pause · M mute', VIEW.w / 2, 540, 14, PALETTE.dim, 'center', 400);
  if (world.best > 0) text(ctx, `BEST  ${world.best}`, VIEW.w / 2, 574, 14, PALETTE.gold, 'center', 700);
}

function drawPause(ctx, world) {
  ctx.fillStyle = 'rgba(7,8,18,0.72)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  text(ctx, 'PAUSED', VIEW.w / 2, 260, 44, PALETTE.text, 'center', 800);
  text(ctx, 'P to resume · R to restart', VIEW.w / 2, 320, 17, PALETTE.dim, 'center', 400);
}

function drawGameOver(ctx, world) {
  ctx.fillStyle = 'rgba(7,8,18,0.78)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  text(ctx, 'GAME OVER', VIEW.w / 2, 190, 56, PALETTE.danger, 'center', 800);
  text(ctx, world.overReason || 'The light went out.', VIEW.w / 2, 246, 16, PALETTE.dim, 'center', 400);
  text(ctx, 'FINAL SCORE', VIEW.w / 2, 310, 14, PALETTE.dim, 'center', 700);
  text(ctx, String(world.score), VIEW.w / 2, 352, 48, PALETTE.gold, 'center', 800);
  text(ctx, `WAVE REACHED  ${world.wave}    ·    BEST  ${world.best}`, VIEW.w / 2, 410, 16, PALETTE.text, 'center', 700);
  const blink = 0.55 + Math.abs(Math.sin(world.time * 3)) * 0.45;
  ctx.globalAlpha = blink;
  text(ctx, 'PRESS ENTER TO FLY AGAIN', VIEW.w / 2, 480, 20, PALETTE.text, 'center', 800);
  ctx.globalAlpha = 1;
}
