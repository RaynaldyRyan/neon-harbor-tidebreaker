// render.js - harbor background, sprites, title, banner and game-over screens.
import { drawHud } from "./hud.js";
import { drawBullets } from "./bullets.js";
import { drawSalvagePickups } from "./pickups.js";
import { drawParticles } from "./particles.js";
import { isEnemyTelegraphing } from "./enemies.js";

export function drawHarborBackground(ctx, width, height) {
  ctx.fillStyle = "#071a2c";
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "rgba(70,150,200,0.14)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= width; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
  }
  for (let y = 0; y <= height; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
  }
  ctx.fillStyle = "#0b2a44";
  ctx.fillRect(0, 0, width, 18);
  ctx.fillRect(0, height - 18, width, 18);
  ctx.fillRect(0, 0, 18, height);
  ctx.fillRect(width - 18, 0, 18, height);
  const buoys = [[180, 150], [1090, 170], [220, 560], [1060, 540], [640, 640]];
  for (const [bx, by] of buoys) {
    ctx.fillStyle = "#ffd23f";
    ctx.beginPath(); ctx.arc(bx, by, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,210,63,0.4)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(bx, by, 15, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = "rgba(125,249,255,0.25)";
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, width - 40, height - 40);
}

export function drawPlayerSkiff(ctx, player) {
  if (player.invulnerableTimer > 0 && !player.dashing && Math.floor(player.invulnerableTimer * 12) % 2 === 0) {
    ctx.globalAlpha = 0.45;
  }
  if (player.dashing) {
    ctx.strokeStyle = "rgba(125,249,255,0.7)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(player.x - player.dashDirectionX * 64, player.y - player.dashDirectionY * 64);
    ctx.lineTo(player.x, player.y);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(player.aimAngle);
  ctx.fillStyle = "#22d3ee";
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.lineTo(-14, -13);
  ctx.lineTo(-8, 0);
  ctx.lineTo(-14, 13);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#e0fbff";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#0b2a44";
  ctx.beginPath(); ctx.arc(2, 0, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;
}

export function drawEnemyDrone(ctx, enemy, player) {
  const flashing = isEnemyTelegraphing(enemy);
  ctx.save();
  ctx.translate(enemy.x, enemy.y);
  if (enemy.kind === "chaser") {
    ctx.fillStyle = flashing ? "#ffffff" : "#ff5470";
    ctx.beginPath();
    ctx.moveTo(18, 0); ctx.lineTo(-12, -14); ctx.lineTo(-12, 14); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#ffd6dd"; ctx.lineWidth = 3; ctx.stroke();
  } else if (enemy.kind === "weaver") {
    ctx.fillStyle = flashing ? "#ffffff" : "#c084fc";
    ctx.beginPath();
    ctx.moveTo(0, -18); ctx.lineTo(15, 0); ctx.lineTo(0, 18); ctx.lineTo(-15, 0); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#f3e8ff"; ctx.lineWidth = 3; ctx.stroke();
  } else if (enemy.kind === "splitter") {
    const r = enemy.radius + Math.sin(enemy.pulse || 0) * 3;
    ctx.fillStyle = flashing ? "#ffffff" : "#fb923c";
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ffedd5"; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = "#7c2d12"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
  } else if (enemy.kind === "small") {
    ctx.fillStyle = "#fda4af";
    ctx.beginPath(); ctx.arc(0, 0, enemy.radius, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ffe4e6"; ctx.lineWidth = 2; ctx.stroke();
  } else if (enemy.kind === "sniper") {
    ctx.fillStyle = enemy.telegraphing ? "#ffffff" : "#facc15";
    ctx.fillRect(-14, -14, 28, 28);
    ctx.strokeStyle = "#fef9c3"; ctx.lineWidth = 3; ctx.strokeRect(-14, -14, 28, 28);
    ctx.fillStyle = "#713f12";
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
  } else if (enemy.kind === "boss") {
    if (enemy.telegraphing) {
      ctx.strokeStyle = "#ff5470";
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, 0, enemy.radius + 26, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "rgba(255,84,112,0.5)";
      ctx.beginPath(); ctx.arc(0, 0, enemy.radius + 48, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = enemy.telegraphing ? "#ffffff" : "#ef4444";
    ctx.beginPath(); ctx.arc(0, 0, enemy.radius, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#fecaca"; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = "#450a0a";
    ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fca5a5";
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 15px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("STORM CORE", 0, -enemy.radius - 26);
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    ctx.fillRect(-60, -enemy.radius - 10, 120, 8);
    ctx.fillStyle = "#ff5470";
    ctx.fillRect(-60, -enemy.radius - 10, 120 * Math.max(0, enemy.hp / enemy.maxHp), 8);
  }
  ctx.restore();

  if (enemy.kind === "sniper" && enemy.telegraphing && player) {
    ctx.strokeStyle = "rgba(250,204,21,0.85)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(enemy.x, enemy.y);
    ctx.lineTo(player.x, player.y);
    ctx.stroke();
  }
}

export function drawDamageFlash(ctx, width, height, flashTimer) {
  if (flashTimer <= 0) return;
  ctx.strokeStyle = "rgba(255,40,70," + Math.min(0.9, flashTimer * 2) + ")";
  ctx.lineWidth = 18;
  ctx.strokeRect(9, 9, width - 18, height - 18);
}

export function drawWaveBanner(ctx, state) {
  if (state.bannerTimer <= 0) return;
  ctx.textAlign = "center";
  ctx.font = "bold 54px Arial, sans-serif";
  ctx.fillStyle = "#ffffff";
  const text = state.wave % 5 === 0 ? "WAVE " + state.wave + " - STORM CORE" : "WAVE " + state.wave;
  ctx.fillText(text, 640, 340);
  ctx.font = "bold 20px Arial, sans-serif";
  ctx.fillStyle = "#9fd8ff";
  ctx.fillText("Clear the harbor", 640, 378);
}

export function drawTitleScreen(ctx, state) {
  drawHarborBackground(ctx, 1280, 720);
  drawHud(ctx, state);
  ctx.textAlign = "center";
  ctx.font = "bold 64px Arial, sans-serif";
  ctx.fillStyle = "#7df9ff";
  ctx.fillText("NEON HARBOR", 640, 250);
  ctx.font = "bold 40px Arial, sans-serif";
  ctx.fillStyle = "#ffd23f";
  ctx.fillText("TIDEBREAKER", 640, 302);
  ctx.font = "22px Arial, sans-serif";
  ctx.fillStyle = "#ffffff";
  ctx.fillText("Pilot the last harbor skiff and break every drone wave.", 640, 352);
  ctx.font = "20px Arial, sans-serif";
  ctx.fillStyle = "#cfeeff";
  ctx.fillText("Move: WASD / Arrows    Aim: Mouse    Fire: Hold Mouse or Space", 640, 402);
  ctx.fillText("Dash: Shift    Pause: P / Esc    Restart: R    Mute: M", 640, 436);
  ctx.font = "bold 26px Arial, sans-serif";
  ctx.fillStyle = "#ffffff";
  ctx.fillText("Click or press Enter to start", 640, 500);
  ctx.font = "17px Arial, sans-serif";
  ctx.fillStyle = "#9fd8ff";
  ctx.fillText("Close kills score double. Collect salvage to repair your hull.", 640, 540);
}

export function drawGameOverScreen(ctx, state) {
  drawHarborBackground(ctx, 1280, 720);
  drawHud(ctx, state);
  ctx.textAlign = "center";
  ctx.font = "bold 64px Arial, sans-serif";
  ctx.fillStyle = "#ff5470";
  ctx.fillText("GAME OVER", 640, 250);
  ctx.font = "bold 20px Arial, sans-serif";
  ctx.fillStyle = "#9fd8ff";
  ctx.fillText("FINAL SCORE", 640, 310);
  ctx.font = "bold 72px Arial, sans-serif";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(String(state.score), 640, 384);
  ctx.font = "bold 24px Arial, sans-serif";
  ctx.fillStyle = "#cfeeff";
  ctx.fillText("WAVE REACHED: " + state.wave, 640, 446);
  ctx.fillText("BEST COMBO: x" + state.bestCombo, 640, 486);
  ctx.font = "bold 24px Arial, sans-serif";
  ctx.fillStyle = "#ffd23f";
  ctx.fillText("Press R or click to restart", 640, 548);
}

export function drawPausedOverlay(ctx) {
  ctx.fillStyle = "rgba(4,18,31,0.72)";
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = "center";
  ctx.font = "bold 48px Arial, sans-serif";
  ctx.fillStyle = "#ffffff";
  ctx.fillText("PAUSED", 640, 350);
  ctx.font = "20px Arial, sans-serif";
  ctx.fillStyle = "#9fd8ff";
  ctx.fillText("Press P or Esc to resume", 640, 392);
}

export function renderGameFrame(ctx, state) {
  ctx.save();
  if (state.shakeTimer > 0) {
    const shake = state.shakeTimer * 14;
    ctx.translate(Math.sin(state.elapsed * 70) * shake, Math.cos(state.elapsed * 61) * shake);
  }
  drawHarborBackground(ctx, 1280, 720);
  drawSalvagePickups(ctx, state.pickups);
  for (const enemy of state.enemies) drawEnemyDrone(ctx, enemy, state.player);
  drawBullets(ctx, state.bullets);
  drawPlayerSkiff(ctx, state.player);
  drawParticles(ctx, state.particles, state.labels);
  ctx.restore();
  drawDamageFlash(ctx, 1280, 720, state.damageFlashTimer);
  drawHud(ctx, state);
  drawWaveBanner(ctx, state);
  if (state.mode === "paused") drawPausedOverlay(ctx);
}
