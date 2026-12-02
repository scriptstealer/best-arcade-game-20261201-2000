// The rules: waves, spawning, collisions, combo, scoring and lives. It
// owns the whole game state; render.js only draws what this file holds.
import {
  MOTH, ORB, SHARD, WISP, NOVA, SCORING, VIEW,
} from './config.js';
import {
  makeMoth, makeOrb, makeShard, makeWisp, makeNova, burst,
  updateMoth, updateOrb, updateShard, updateWisp, updateSparks,
} from './entities.js';

export const STATE = { TITLE: 'title', PLAY: 'play', PAUSE: 'pause', OVER: 'over' };

export class World {
  constructor(sounds) {
    this.sounds = sounds;
    this.reset();
    this.best = 0;
  }

  reset() {
    this.state = STATE.TITLE;
    this.score = 0;
    this.lives = MOTH.startLives;
    this.wave = 1;
    this.combo = 0;
    this.collected = 0;
    this.quota = ORB.quotaBase;
    this.moth = makeMoth();
    this.orbs = [];
    this.shards = [];
    this.wisps = [];
    this.nova = null;
    this.sparks = [];
    this.floaters = [];
    this.stars = [];
    for (let i = 0; i < 90; i++) {
      this.stars.push({
        x: Math.random() * VIEW.w,
        y: Math.random() * VIEW.h,
        r: Math.random() * 1.6 + 0.4,
        tw: Math.random() * Math.PI * 2,
        sp: 0.5 + Math.random() * 1.5,
      });
    }
    this.banner = '';
    this.bannerTime = 0;
    this.overReason = '';
    this.shake = 0;
    this.spawnTimer = 0;
    this.wispTimer = 4;
    this.time = 0;
  }

  start() {
    this.reset();
    this.state = STATE.PLAY;
    this.showBanner('WAVE 1 — GATHER THE LIGHT');
    this.fillOrbs();
    this.fillShards();
    this.sounds.start();
  }

  showBanner(text) {
    this.banner = text;
    this.bannerTime = 2.4;
  }

  fillOrbs() {
    while (this.orbs.length < this.quota) this.orbs.push(makeOrb(this.wave));
  }

  fillShards() {
    const want = Math.min(SHARD.maxCount, SHARD.baseCount + SHARD.countPerWave * (this.wave - 1));
    while (this.shards.length < want) this.shards.push(makeShard(this.wave, true));
  }

  quotaFor(wave) {
    return ORB.quotaBase + ORB.quotaPerWave * (wave - 1);
  }

  nextWave() {
    this.wave += 1;
    this.collected = 0;
    this.quota = this.quotaFor(this.wave);
    this.showBanner(`WAVE ${this.wave} — FASTER, DENSER`);
    this.sounds.waveClear();
    this.score += SCORING.waveClear * this.wave;
    this.fillOrbs();
    this.fillShards();
    if (Math.random() < NOVA.chancePerWave && !this.nova) this.nova = makeNova();
  }

  addScore(base, x, y, label) {
    const mult = 1 + Math.floor(this.combo / SCORING.comboStep);
    const capped = Math.min(mult, SCORING.maxCombo);
    const gained = base * capped;
    this.score += gained;
    if (x !== undefined) {
      burst(this.sparks, x, y, '#4de3ff', 8, 140, 0.4, 2.5);
      this.floaters.push({ x, y, text: `+${gained}${capped > 1 ? ' ×' + capped : ''}`, life: 0.9, max: 0.9, label: label || '' });
    }
    return gained;
  }

  update(input, dt) {
    this.time += dt;
    if (this.bannerTime > 0) this.bannerTime -= dt;
    if (this.shake > 0) this.shake -= dt;
    for (const s of this.stars) {
      s.tw += dt * s.sp;
      s.y += 6 * dt;
      if (s.y > VIEW.h) { s.y = -2; s.x = Math.random() * VIEW.w; }
    }
    updateSparks(this.sparks, dt);
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const f = this.floaters[i];
      f.life -= dt;
      f.y -= 34 * dt;
      if (f.life <= 0) this.floaters.splice(i, 1);
    }

    if (this.state !== STATE.PLAY) return;

    const m = this.moth;
    updateMoth(m, input, dt);
    if (m.trail <= 0 && Math.hypot(m.vx, m.vy) > 120) {
      m.trail = 0.016;
      this.sparks.push({
        x: m.x, y: m.y, vx: -m.vx * 0.08, vy: -m.vy * 0.08,
        color: '#ffe27a', life: 0.3, maxLife: 0.3, size: 2,
      });
    }

    // Dash: space, or a mouse click, while the cooldown is ready.
    if ((input.wasPressed(' ') || input.mouse.down) && m.dashCooldown <= 0 && m.dashTime <= 0) {
      const sp = Math.hypot(m.vx, m.vy);
      let dx = 0;
      let dy = -1;
      if (sp > 30) {
        dx = m.vx / sp;
        dy = m.vy / sp;
      }
      m.dashX = dx;
      m.dashY = dy;
      m.dashTime = 0.16;
      m.dashCooldown = 1.4;
      m.invuln = Math.max(m.invuln, 0.22);
      this.sounds.dash();
    }

    for (const o of this.orbs) updateOrb(o, dt);
    for (const s of this.shards) updateShard(s, dt);
    for (const w of this.wisps) updateWisp(w, m, dt);
    if (this.nova) {
      this.nova.phase += dt * 3;
      this.nova.life -= dt;
      if (this.nova.life <= 0) this.nova = null;
    }

    // Spawn pressure: shards trickle in as the wave goes on.
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.shards.length < Math.min(SHARD.maxCount, SHARD.baseCount + SHARD.countPerWave * (this.wave - 1)) + 3) {
      this.shards.push(makeShard(this.wave, true));
      this.spawnTimer = 2.2;
    }
    // Wisps hunt from wave 3.
    if (this.wave >= WISP.firstWave) {
      this.wispTimer -= dt;
      if (this.wispTimer <= 0 && this.wisps.length < Math.min(WISP.maxCount, this.wave - 1)) {
        this.wisps.push(makeWisp(this.wave));
        this.wispTimer = 5;
      }
    }

    this.collide();
  }

  collide() {
    const m = this.moth;
    const dashing = m.dashTime > 0;

    // Orbs: collect, grow the combo, pay the multiplier.
    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const o = this.orbs[i];
      if (Math.hypot(o.x - m.x, o.y - m.y) < o.radius + m.radius + 4) {
        this.orbs.splice(i, 1);
        this.combo += 1;
        this.collected += 1;
        this.addScore(ORB.value, o.x, o.y);
        burst(this.sparks, o.x, o.y, '#4de3ff', 14, 200, 0.5, 3);
        this.sounds.pickup(this.combo);
        if (this.collected >= this.quota) this.nextWave();
      }
    }

    // Nova: clears the whole screen of danger.
    if (this.nova && Math.hypot(this.nova.x - m.x, this.nova.y - m.y) < this.nova.radius + m.radius + 4) {
      const cleared = this.shards.length + this.wisps.length;
      for (const s of this.shards) burst(this.sparks, s.x, s.y, '#ff5a3c', 10, 220, 0.5, 3);
      for (const w of this.wisps) burst(this.sparks, w.x, w.y, '#c07bff', 10, 220, 0.5, 3);
      this.shards = [];
      this.wisps = [];
      this.score += cleared * NOVA.clearValue;
      this.floaters.push({ x: this.nova.x, y: this.nova.y, text: `NOVA! +${cleared * NOVA.clearValue}`, life: 1.2, max: 1.2, label: '' });
      this.nova = null;
      this.sounds.nova();
      this.fillShards();
    }

    // Shards: a dash shatters them; a touch costs a life.
    for (let i = this.shards.length - 1; i >= 0; i--) {
      const s = this.shards[i];
      const d = Math.hypot(s.x - m.x, s.y - m.y);
      if (dashing && d < s.radius + m.radius + 10) {
        this.shards.splice(i, 1);
        this.score += SCORING.dashShatter;
        burst(this.sparks, s.x, s.y, '#ff8a5c', 16, 260, 0.5, 3.5);
        this.floaters.push({ x: s.x, y: s.y, text: `SHATTER +${SCORING.dashShatter}`, life: 0.8, max: 0.8, label: '' });
        this.sounds.shatter();
        continue;
      }
      if (!s.nearMissed && !dashing && m.invuln <= 0 && d < SCORING.nearMissRadius + s.radius && d > s.radius + m.radius) {
        s.nearMissed = true;
        this.score += SCORING.nearMiss;
        this.floaters.push({ x: m.x, y: m.y - 26, text: `CLOSE! +${SCORING.nearMiss}`, life: 0.7, max: 0.7, label: '' });
        this.sounds.nearMiss();
      }
      if (d < s.radius + m.radius - 2) {
        if (dashing || m.invuln > 0) continue;
        this.shards.splice(i, 1);
        this.hit('An ember shard clipped your wing.');
      }
    }

    // Wisps: no dash-shatter, only dodge — they are the late-game threat.
    for (let i = this.wisps.length - 1; i >= 0; i--) {
      const w = this.wisps[i];
      const d = Math.hypot(w.x - m.x, w.y - m.y);
      if (dashing && d < w.radius + m.radius + 10) {
        this.wisps.splice(i, 1);
        this.score += SCORING.dashShatter * 2;
        burst(this.sparks, w.x, w.y, '#c07bff', 16, 260, 0.5, 3.5);
        this.sounds.shatter();
        continue;
      }
      if (d < w.radius + m.radius - 2 && m.invuln <= 0) {
        this.wisps.splice(i, 1);
        this.hit('A void wisp caught you in the dark.');
      }
    }
  }

  hit(reason) {
    this.lives -= 1;
    this.combo = 0;
    this.moth.invuln = 1.6;
    this.shake = 0.35;
    this.overReason = reason;
    burst(this.sparks, this.moth.x, this.moth.y, '#ffd94d', 26, 320, 0.7, 4);
    burst(this.sparks, this.moth.x, this.moth.y, '#ff5a3c', 14, 240, 0.5, 3);
    this.sounds.hit();
    if (this.lives <= 0) {
      this.state = STATE.OVER;
      this.best = Math.max(this.best, this.score);
      this.sounds.gameOver();
    }
  }
}
