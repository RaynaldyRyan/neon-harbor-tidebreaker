// waves.js - escalating wave composition and spawn timing.
import {
  createChaserDrone,
  createWeaverDrone,
  createSplitterDrone,
  createSniperDrone,
  createStormCoreBoss,
} from "./enemies.js";

export function isBossWave(wave) {
  return wave % 5 === 0;
}

export function buildWaveSpawnQueue(wave) {
  const queue = [];
  if (isBossWave(wave)) {
    queue.push("boss");
    const escorts = 2 + Math.floor(wave / 5);
    for (let i = 0; i < escorts; i += 1) queue.push("chaser");
    return queue;
  }
  const chasers = 3 + wave * 2;
  const weavers = wave >= 2 ? wave : 0;
  const splitters = wave >= 3 ? Math.floor(wave / 2) : 0;
  const snipers = wave >= 4 ? Math.floor(wave / 3) : 0;
  for (let i = 0; i < chasers; i += 1) queue.push("chaser");
  for (let i = 0; i < weavers; i += 1) queue.push("weaver");
  for (let i = 0; i < splitters; i += 1) queue.push("splitter");
  for (let i = 0; i < snipers; i += 1) queue.push("sniper");
  return queue;
}

export function spawnIntervalForWave(wave) {
  return Math.max(0.45, 1.25 - wave * 0.09);
}

export function speedScaleForWave(wave) {
  return 1 + (wave - 1) * 0.07;
}

export function createEnemyFromQueueKind(kind, x, y, wave, index) {
  const scale = speedScaleForWave(wave);
  if (kind === "weaver") return createWeaverDrone(x, y, scale, index * 1.3);
  if (kind === "splitter") return createSplitterDrone(x, y, scale);
  if (kind === "sniper") return createSniperDrone(x, y, scale);
  if (kind === "boss") return createStormCoreBoss(x, y);
  return createChaserDrone(x, y, scale);
}

export function pickEdgeSpawnPoint(index, width, height) {
  const side = index % 4;
  const offset = ((index * 137) % 800) + 120;
  if (side === 0) return { x: offset, y: -30 };
  if (side === 1) return { x: width + 30, y: (offset % 560) + 80 };
  if (side === 2) return { x: offset, y: height + 30 };
  return { x: -30, y: (offset % 560) + 80 };
}
