// main.js - game state, loop, scoring, collisions and staged scenes.
import { createInputState, attachInputListeners, wasPressed, clearPressedKeys } from "./input.js";
import { createAudioSynth, ensureAudioContext, toggleMute, playHitSound, playPickupSound, playExplosionSound, playWaveClearSound } from "./audio.js";
import { createPlayer, updatePlayerMovement, updatePlayerFiring, applyDamageToPlayer, repairPlayerHull } from "./player.js";
import { updateEnemies, spawnSplitterChildren, createChaserDrone, createWeaverDrone, createSplitterDrone, createSniperDrone, createStormCoreBoss } from "./enemies.js";
import { buildWaveSpawnQueue, spawnIntervalForWave, createEnemyFromQueueKind, pickEdgeSpawnPoint } from "./waves.js";
import { updateBullets, createPlayerBullet, createEnemyBullet } from "./bullets.js";
import { spawnSalvagePickup, updateSalvagePickups } from "./pickups.js";
import { spawnExplosionParticles, spawnFloatingLabel, updateParticles } from "./particles.js";
import { renderGameFrame, drawTitleScreen, drawGameOverScreen } from "./render.js";

const WIDTH = 1280;
const HEIGHT = 720;
const CLOSE_KILL_DISTANCE = 150;
const COMBO_DECAY_SECONDS = 4;

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const input = createInputState();
const synth = createAudioSynth();

function createFreshGameState() {
  return {
    mode: "title",
    player: createPlayer(WIDTH, HEIGHT),
    enemies: [],
    bullets: [],
    pickups: [],
    particles: [],
    labels: [],
    score: 0,
    wave: 1,
    comboChain: 0,
    comboMultiplier: 1,
    comboTimer: 0,
    bestCombo: 1,
    salvageCount: 0,
    salvageSinceRepair: 0,
    killCount: 0,
    spawnQueue: [],
    spawnTimer: 0,
    spawnIndex: 0,
    bannerTimer: 0,
    damageFlashTimer: 0,
    shakeTimer: 0,
    elapsed: 0,
    muted: false,
    sceneMode: false,
  };
}

let state = createFreshGameState();

function startWave(wave) {
  state.wave = wave;
  state.spawnQueue = buildWaveSpawnQueue(wave);
  state.spawnTimer = 0.4;
  state.bannerTimer = 2;
}

function startNewGame() {
  const muted = state.muted;
  state = createFreshGameState();
  state.muted = muted;
  synth.muted = muted;
  state.mode = "playing";
  startWave(1);
}

function resetCombo() {
  state.comboChain = 0;
  state.comboMultiplier = 1;
  state.comboTimer = 0;
}

function registerKill(enemy) {
  state.killCount += 1;
  state.comboChain += 1;
  state.comboMultiplier = Math.min(8, 1 + Math.floor(state.comboChain / 2));
  state.bestCombo = Math.max(state.bestCombo, state.comboMultiplier);
  state.comboTimer = COMBO_DECAY_SECONDS;
  const distance = Math.hypot(enemy.x - state.player.x, enemy.y - state.player.y);
  const isCloseKill = distance <= CLOSE_KILL_DISTANCE;
  const points = enemy.score * state.comboMultiplier * (isCloseKill ? 2 : 1);
  state.score += points;
  if (isCloseKill) {
    spawnFloatingLabel(state.labels, enemy.x, enemy.y - 24, "CLOSE +" + points, "#ffd23f");
  } else {
    spawnFloatingLabel(state.labels, enemy.x, enemy.y - 24, "+" + points, "#ffffff");
  }
  spawnExplosionParticles(state.particles, enemy.x, enemy.y, "#ffb3c1", 14);
  playExplosionSound(synth);
  if (enemy.kind === "splitter") spawnSplitterChildren(enemy, state.enemies);
  if (state.killCount % 3 === 0) spawnSalvagePickup(state.pickups, enemy.x, enemy.y);
}

function damagePlayer() {
  if (applyDamageToPlayer(state.player)) {
    resetCombo();
    state.damageFlashTimer = 0.45;
    state.shakeTimer = 0.35;
    playHitSound(synth);
    if (state.player.hull <= 0) state.mode = "gameover";
  }
}

function resolveBulletHits() {
  for (let i = state.bullets.length - 1; i >= 0; i -= 1) {
    const bullet = state.bullets[i];
    if (bullet.friendly) {
      for (let j = state.enemies.length - 1; j >= 0; j -= 1) {
        const enemy = state.enemies[j];
        if (Math.hypot(bullet.x - enemy.x, bullet.y - enemy.y) <= bullet.radius + enemy.radius) {
          state.bullets.splice(i, 1);
          enemy.hp -= 1;
          if (enemy.hp <= 0) {
            state.enemies.splice(j, 1);
            registerKill(enemy);
          }
          break;
        }
      }
    } else if (Math.hypot(bullet.x - state.player.x, bullet.y - state.player.y) <= bullet.radius + state.player.radius) {
      state.bullets.splice(i, 1);
      damagePlayer();
    }
  }
}

function resolveContactAndPickups() {
  for (const enemy of state.enemies) {
    if (Math.hypot(enemy.x - state.player.x, enemy.y - state.player.y) <= enemy.radius + state.player.radius) {
      damagePlayer();
    }
  }
  for (let i = state.pickups.length - 1; i >= 0; i -= 1) {
    const pickup = state.pickups[i];
    if (Math.hypot(pickup.x - state.player.x, pickup.y - state.player.y) <= pickup.radius + state.player.radius + 6) {
      state.pickups.splice(i, 1);
      state.score += 50;
      state.salvageCount += 1;
      state.salvageSinceRepair += 1;
      spawnFloatingLabel(state.labels, pickup.x, pickup.y - 20, "+50", "#ffd23f");
      playPickupSound(synth);
      if (state.salvageSinceRepair >= 8) {
        state.salvageSinceRepair = 0;
        repairPlayerHull(state.player);
        spawnFloatingLabel(state.labels, state.player.x, state.player.y - 34, "HULL +1", "#7df9ff");
      }
    }
  }
}

function updateSpawning(dt) {
  if (state.spawnQueue.length === 0) return;
  state.spawnTimer -= dt;
  if (state.spawnTimer > 0) return;
  state.spawnTimer = spawnIntervalForWave(state.wave);
  const kind = state.spawnQueue.shift();
  const point = pickEdgeSpawnPoint(state.spawnIndex, WIDTH, HEIGHT);
  state.spawnIndex += 1;
  state.enemies.push(createEnemyFromQueueKind(kind, point.x, point.y, state.wave, state.spawnIndex));
}

function updatePlayingState(dt) {
  state.elapsed += dt;
  if (state.bannerTimer > 0) state.bannerTimer -= dt;
  if (state.damageFlashTimer > 0) state.damageFlashTimer -= dt;
  if (state.shakeTimer > 0) state.shakeTimer -= dt;
  if (state.comboTimer > 0) {
    state.comboTimer -= dt;
    if (state.comboTimer <= 0) resetCombo();
  }
  updatePlayerMovement(state.player, input, dt, WIDTH, HEIGHT, synth);
  updatePlayerFiring(state.player, input, state.bullets, dt, synth);
  updateSpawning(dt);
  updateEnemies(state.enemies, state.player, state.bullets, dt, state.elapsed);
  updateBullets(state.bullets, dt, WIDTH, HEIGHT);
  updateSalvagePickups(state.pickups, dt);
  updateParticles(state.particles, state.labels, dt);
  resolveBulletHits();
  resolveContactAndPickups();
  if (state.mode === "playing" && state.spawnQueue.length === 0 && state.enemies.length === 0) {
    playWaveClearSound(synth);
    startWave(state.wave + 1);
  }
}

function handleGlobalKeys() {
  if (wasPressed(input, "m")) state.muted = toggleMute(synth);
  if (wasPressed(input, "r") && (state.mode === "playing" || state.mode === "paused" || state.mode === "gameover")) {
    startNewGame();
    return;
  }
  if (state.mode === "title" && (wasPressed(input, "enter") || input.mouseDown)) {
    ensureAudioContext(synth);
    startNewGame();
    return;
  }
  if (state.mode === "gameover" && input.mouseDown) {
    startNewGame();
    return;
  }
  if ((wasPressed(input, "p") || wasPressed(input, "escape")) && state.mode === "playing") {
    state.mode = "paused";
  } else if ((wasPressed(input, "p") || wasPressed(input, "escape")) && state.mode === "paused") {
    state.mode = "playing";
  }
}

function buildCoverScene() {
  const scene = createFreshGameState();
  scene.sceneMode = true;
  scene.mode = "playing";
  scene.wave = 3;
  scene.score = 3420;
  scene.comboChain = 6;
  scene.comboMultiplier = 4;
  scene.comboTimer = 2.8;
  scene.bestCombo = 4;
  scene.salvageCount = 5;
  scene.player.x = 430;
  scene.player.y = 400;
  scene.player.aimAngle = -0.35;
  const chaser = createChaserDrone(545, 355, 1.1);
  chaser.windup = 0.2;
  scene.enemies.push(chaser);
  scene.enemies.push(createWeaverDrone(760, 250, 1.1, 1.2));
  const splitter = createSplitterDrone(920, 430, 1.1);
  splitter.pulse = 1.1;
  scene.enemies.push(splitter);
  const sniper = createSniperDrone(1010, 200, 1.1);
  sniper.telegraphing = true;
  sniper.aimTimer = 0.4;
  scene.enemies.push(sniper);
  scene.enemies.push(createChaserDrone(300, 220, 1.1));
  scene.bullets.push(createPlayerBullet(475, 385, -0.35));
  scene.bullets.push(createPlayerBullet(505, 374, -0.35));
  scene.bullets.push(createPlayerBullet(535, 363, -0.35));
  spawnSalvagePickup(scene.pickups, 620, 470);
  spawnSalvagePickup(scene.pickups, 350, 520);
  spawnSalvagePickup(scene.pickups, 840, 320);
  spawnFloatingLabel(scene.labels, 560, 330, "CLOSE +160", "#ffd23f");
  spawnExplosionParticles(scene.particles, 560, 360, "#ffb3c1", 10);
  return scene;
}

function buildBossScene() {
  const scene = createFreshGameState();
  scene.sceneMode = true;
  scene.mode = "playing";
  scene.wave = 5;
  scene.score = 8750;
  scene.comboChain = 4;
  scene.comboMultiplier = 3;
  scene.comboTimer = 2.2;
  scene.bestCombo = 5;
  scene.salvageCount = 11;
  scene.player.x = 380;
  scene.player.y = 470;
  scene.player.aimAngle = -0.45;
  scene.player.dashing = true;
  scene.player.dashDirectionX = -0.8;
  scene.player.dashDirectionY = 0.6;
  scene.player.dashCooldown = 0.8;
  scene.player.hull = 2;
  const boss = createStormCoreBoss(850, 310);
  boss.telegraphing = true;
  boss.telegraphTimer = 0.5;
  boss.hp = 38;
  scene.enemies.push(boss);
  scene.enemies.push(createChaserDrone(1040, 500, 1.2));
  scene.enemies.push(createWeaverDrone(660, 180, 1.2, 0.7));
  scene.bullets.push(createPlayerBullet(420, 452, -0.45));
  scene.bullets.push(createPlayerBullet(455, 436, -0.45));
  scene.bullets.push(createEnemyBullet(760, 360, 2.6, 210));
  spawnSalvagePickup(scene.pickups, 520, 560);
  spawnFloatingLabel(scene.labels, 390, 425, "DASH!", "#7df9ff");
  return scene;
}

function buildTitleScene() {
  const scene = createFreshGameState();
  scene.sceneMode = true;
  scene.mode = "title";
  return scene;
}

function buildGameOverScene() {
  const scene = createFreshGameState();
  scene.sceneMode = true;
  scene.mode = "gameover";
  scene.score = 12450;
  scene.wave = 7;
  scene.bestCombo = 8;
  scene.comboMultiplier = 1;
  scene.salvageCount = 14;
  scene.player.hull = 0;
  return scene;
}

function buildSceneFromQuery() {
  const sceneName = new URLSearchParams(window.location.search).get("scene");
  if (sceneName === "cover") return buildCoverScene();
  if (sceneName === "boss") return buildBossScene();
  if (sceneName === "title") return buildTitleScene();
  if (sceneName === "gameover") return buildGameOverScene();
  return null;
}

const stagedScene = buildSceneFromQuery();
if (stagedScene) state = stagedScene;

attachInputListeners(input, canvas, () => ensureAudioContext(synth));

let lastTimestamp = 0;
function runGameLoop(timestamp) {
  const dt = Math.min(0.033, lastTimestamp ? (timestamp - lastTimestamp) / 1000 : 0.016);
  lastTimestamp = timestamp;
  if (!state.sceneMode) {
    handleGlobalKeys();
    if (state.mode === "playing") updatePlayingState(dt);
    else updateParticles(state.particles, state.labels, dt);
    clearPressedKeys(input);
  }
  if (state.mode === "title") drawTitleScreen(ctx, state);
  else if (state.mode === "gameover") drawGameOverScreen(ctx, state);
  else renderGameFrame(ctx, state);
  requestAnimationFrame(runGameLoop);
}

requestAnimationFrame(runGameLoop);
