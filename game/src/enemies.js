// enemies.js - chasers, weavers, splitters, snipers and the STORM CORE boss.
import { createEnemyBullet } from "./bullets.js";

export function createChaserDrone(x, y, speedScale) {
  return { kind: "chaser", x, y, radius: 17, hp: 2, speed: 118 * speedScale, score: 100, windup: 0, lunging: 0, vx: 0, vy: 0 };
}

export function createWeaverDrone(x, y, speedScale, phase) {
  return { kind: "weaver", x, y, radius: 16, hp: 2, speed: 96 * speedScale, score: 120, phase: phase || 0, windup: 0, vx: 0, vy: 0 };
}

export function createSplitterDrone(x, y, speedScale) {
  return { kind: "splitter", x, y, radius: 24, hp: 4, speed: 72 * speedScale, score: 180, windup: 0, pulse: 0, vx: 0, vy: 0 };
}

export function createSmallDrone(x, y, angle) {
  return { kind: "small", x, y, radius: 11, hp: 1, speed: 150, score: 60, vx: Math.cos(angle) * 160, vy: Math.sin(angle) * 160, windup: 0 };
}

export function createSniperDrone(x, y, speedScale) {
  return { kind: "sniper", x, y, radius: 17, hp: 3, speed: 82 * speedScale, score: 220, aimTimer: 1.4, telegraphing: false, windup: 0, vx: 0, vy: 0 };
}

export function createStormCoreBoss(x, y) {
  return { kind: "boss", x, y, radius: 52, hp: 60, maxHp: 60, speed: 42, score: 2000, burstTimer: 2.2, telegraphTimer: 0, telegraphing: false, windup: 0, vx: 0, vy: 0 };
}

export function spawnSplitterChildren(enemy, enemies) {
  enemies.push(createSmallDrone(enemy.x - 14, enemy.y, Math.PI * 0.75));
  enemies.push(createSmallDrone(enemy.x + 14, enemy.y, Math.PI * 0.25));
}

function steerToward(enemy, targetX, targetY, dt) {
  const angle = Math.atan2(targetY - enemy.y, targetX - enemy.x);
  enemy.vx = Math.cos(angle) * enemy.speed;
  enemy.vy = Math.sin(angle) * enemy.speed;
  enemy.x += enemy.vx * dt;
  enemy.y += enemy.vy * dt;
  return angle;
}

export function updateEnemies(enemies, player, bullets, dt, elapsed) {
  for (const enemy of enemies) {
    const distance = Math.hypot(player.x - enemy.x, player.y - enemy.y);
    if (enemy.kind === "chaser") {
      if (enemy.lunging > 0) {
        enemy.lunging -= dt;
        enemy.x += enemy.vx * dt;
        enemy.y += enemy.vy * dt;
      } else if (distance < 95 && enemy.windup <= 0) {
        enemy.windup = 0.35;
      } else if (enemy.windup > 0) {
        enemy.windup -= dt;
        if (enemy.windup <= 0) {
          const angle = Math.atan2(player.y - enemy.y, player.x - enemy.x);
          enemy.vx = Math.cos(angle) * 360;
          enemy.vy = Math.sin(angle) * 360;
          enemy.lunging = 0.32;
        }
      } else {
        steerToward(enemy, player.x, player.y, dt);
      }
    } else if (enemy.kind === "weaver") {
      const angle = Math.atan2(player.y - enemy.y, player.x - enemy.x);
      const wave = Math.sin(elapsed * 5 + enemy.phase) * 130;
      enemy.vx = Math.cos(angle) * enemy.speed - Math.sin(angle) * wave;
      enemy.vy = Math.sin(angle) * enemy.speed + Math.cos(angle) * wave;
      enemy.x += enemy.vx * dt;
      enemy.y += enemy.vy * dt;
    } else if (enemy.kind === "splitter") {
      enemy.pulse += dt * 4;
      steerToward(enemy, player.x, player.y, dt);
    } else if (enemy.kind === "small") {
      const angle = Math.atan2(player.y - enemy.y, player.x - enemy.x);
      enemy.vx += Math.cos(angle) * 260 * dt;
      enemy.vy += Math.sin(angle) * 260 * dt;
      const speed = Math.hypot(enemy.vx, enemy.vy);
      if (speed > enemy.speed) { enemy.vx = (enemy.vx / speed) * enemy.speed; enemy.vy = (enemy.vy / speed) * enemy.speed; }
      enemy.x += enemy.vx * dt;
      enemy.y += enemy.vy * dt;
    } else if (enemy.kind === "sniper") {
      if (distance < 300) steerToward(enemy, enemy.x - (player.x - enemy.x), enemy.y - (player.y - enemy.y), dt);
      else if (distance > 380) steerToward(enemy, player.x, player.y, dt);
      enemy.aimTimer -= dt;
      enemy.telegraphing = enemy.aimTimer <= 0.7 && enemy.aimTimer > 0;
      if (enemy.aimTimer <= 0) {
        const angle = Math.atan2(player.y - enemy.y, player.x - enemy.x);
        bullets.push(createEnemyBullet(enemy.x, enemy.y, angle, 320));
        enemy.aimTimer = 2.4;
        enemy.telegraphing = false;
      }
    } else if (enemy.kind === "boss") {
      steerToward(enemy, player.x, player.y, dt);
      if (enemy.telegraphing) {
        enemy.telegraphTimer -= dt;
        if (enemy.telegraphTimer <= 0) {
          enemy.telegraphing = false;
          for (let i = 0; i < 16; i += 1) {
            bullets.push(createEnemyBullet(enemy.x, enemy.y, (i / 16) * Math.PI * 2, 210));
          }
          enemy.burstTimer = 3;
        }
      } else {
        enemy.burstTimer -= dt;
        if (enemy.burstTimer <= 0) {
          enemy.telegraphing = true;
          enemy.telegraphTimer = 0.8;
        }
      }
    }
  }
}

export function isEnemyTelegraphing(enemy) {
  return enemy.windup > 0 || enemy.telegraphing === true;
}
