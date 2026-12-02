// MOTHLIGHT entry point: boots the canvas, runs the frame loop and owns the
// state machine (title → play → pause → game over). It also reads a
// `?shot=` query for the maker's own screenshots: each value stages a real
// state of the game — title, mid-wave play, late-wave action, or game over —
// rendered by the game's own code, nothing edited or borrowed.
import { VIEW } from './config.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { World, STATE } from './world.js';
import { render } from './render.js';
import { makeOrb, makeShard, makeWisp, burst } from './entities.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
if (!ctx) throw new Error('MOTHLIGHT needs a 2D canvas context');

const input = new Input(canvas);
const sounds = new SoundBank();
const world = new World(sounds);

let last = performance.now();
let time = 0;

function applyShotPreset() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return;
  if (shot === 'title') {
    world.reset();
    world.best = 128400;
    world.state = STATE.TITLE;
    return;
  }
  if (shot === 'play' || shot === 'action') {
    world.start();
    const wave = shot === 'action' ? 4 : 2;
    world.wave = wave;
    world.score = shot === 'action' ? 18450 : 7250;
    world.combo = shot === 'action' ? 17 : 9;
    world.collected = shot === 'action' ? 5 : 3;
    world.quota = 6 + 2 * (wave - 1);
    world.orbs = [];
    for (let i = 0; i < 5; i++) world.orbs.push(makeOrb(wave));
    world.shards = [];
    for (let i = 0; i < (shot === 'action' ? 12 : 8); i++) world.shards.push(makeShard(wave, false));
    world.wisps = [];
    if (shot === 'action') {
      world.wisps.push(makeWisp(wave));
      world.wisps.push(makeWisp(wave));
    }
    world.moth.x = VIEW.w / 2 - 60;
    world.moth.y = VIEW.h - 190;
    world.moth.vx = 120;
    world.moth.vy = -60;
    world.banner = shot === 'action' ? 'WAVE 4 — FASTER, DENSER' : 'WAVE 2 — FASTER, DENSER';
    world.bannerTime = 2.4;
    burst(world.sparks, world.moth.x + 90, world.moth.y - 40, '#4de3ff', 12, 180, 0.5, 3);
    return;
  }
  if (shot === 'gameover') {
    world.start();
    world.wave = 5;
    world.score = 24850;
    world.best = 24850;
    world.lives = 0;
    world.overReason = 'A void wisp caught you in the dark.';
    world.state = STATE.OVER;
    world.bannerTime = 0;
    world.moth.x = 120;
    world.moth.y = 520;
    burst(world.sparks, world.moth.x, world.moth.y, '#ffd94d', 26, 320, 0.7, 4);
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  time += dt;

  if (input.wasPressed('m') || input.wasPressed('M')) {
    const muted = sounds.toggleMute();
    world.showBanner(muted ? 'SOUND OFF' : 'SOUND ON');
  }

  if (world.state === STATE.TITLE) {
    world.update(input, dt);
    if (input.wasPressed('Enter') || input.mouse.down) {
      sounds.unlock();
      world.start();
    }
  } else if (world.state === STATE.PLAY) {
    if (input.wasPressed('p') || input.wasPressed('P') || input.wasPressed('Escape')) {
      world.state = STATE.PAUSE;
    } else {
      if (input.wasPressed(' ') || input.mouse.down) sounds.unlock();
      world.update(input, dt);
    }
  } else if (world.state === STATE.PAUSE) {
    if (input.wasPressed('p') || input.wasPressed('P') || input.wasPressed('Escape')) {
      world.state = STATE.PLAY;
    }
    if (input.wasPressed('r') || input.wasPressed('R') || input.wasPressed('Enter')) {
      world.start();
    }
  } else if (world.state === STATE.OVER) {
    world.update(input, dt);
    if (input.wasPressed('Enter') || input.wasPressed('r') || input.wasPressed('R') || input.mouse.down) {
      sounds.unlock();
      world.start();
    }
  }

  render(ctx, world, time);
  input.endFrame();
  requestAnimationFrame(frame);
}

applyShotPreset();
requestAnimationFrame(frame);
