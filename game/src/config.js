// MOTHLIGHT tuning: every number that shapes the game lives here, so a
// balance pass touches one file and nothing else.
export const VIEW = { w: 960, h: 600 };

export const PALETTE = {
  bgTop: '#0a0c1e',
  bgBottom: '#141232',
  star: '#cdd6ff',
  mothBody: '#ffd94d',
  mothWing: '#fff3b0',
  mothGlow: '#ffe27a',
  orb: '#4de3ff',
  orbCore: '#e8fbff',
  shard: '#ff5a3c',
  shardCore: '#ffb199',
  wisp: '#c07bff',
  wispCore: '#ecd9ff',
  nova: '#7dffb0',
  text: '#f2f5ff',
  dim: '#8b98c4',
  danger: '#ff6b5e',
  gold: '#ffd94d',
};

export const MOTH = {
  radius: 14,
  accel: 2600,
  maxSpeed: 420,
  friction: 0.86,
  dashSpeed: 900,
  dashTime: 0.16,
  dashCooldown: 1.4,
  invulnAfterHit: 1.6,
  startLives: 3,
};

export const ORB = {
  radius: 11,
  value: 100,
  quotaBase: 6,
  quotaPerWave: 2,
  drift: 26,
};

export const SHARD = {
  radius: 16,
  baseSpeed: 90,
  speedPerWave: 14,
  baseCount: 5,
  countPerWave: 2,
  maxCount: 26,
  spinMin: -2.2,
  spinMax: 2.2,
};

export const WISP = {
  radius: 13,
  speed: 150,
  speedPerWave: 6,
  firstWave: 3,
  maxCount: 5,
  turn: 3.2,
};

export const SCORING = {
  nearMiss: 25,
  nearMissRadius: 54,
  dashShatter: 50,
  waveClear: 500,
  comboStep: 8,
  maxCombo: 8,
};

export const NOVA = {
  chancePerWave: 0.5,
  radius: 13,
  clearValue: 150,
};

export const PARTICLES = { max: 260, sparkLife: 0.55, trailEvery: 0.016 };
