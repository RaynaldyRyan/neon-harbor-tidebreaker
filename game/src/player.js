// player.js - the harbor skiff: movement, dash, firing, damage.
import { readMoveVector, isFireHeld, wasPressed } from "./input.js";
import { createPlayerBullet } from "./bullets.js";
import { playShootSound, playDashSound } from "./audio.js";

export const DASH_COOLDOWN_SECONDS = 1.6;

export function createPlayer(width, height) {
  return {
    x: width / 2,
    y: height / 2,
    radius: 16,
    speed: 285,
    aimAngle: 0,
    fireTimer: 0,
    dashTimer: 0,
    dashCooldown: 0,
    dashDirectionX: 1,
    dashDirectionY: 0,
    invulnerableTimer: 0,
    hull: 3,
    maxHull: 5,
    dashing: false,
  };
}

export function updatePlayerMovement(player, input, dt, width, height, synth) {
  const move = readMoveVector(input);
  player.aimAngle = Math.atan2(input.mouseY - player.y, input.mouseX - player.x);

  if (wasPressed(input, "shift") && player.dashCooldown <= 0) {
    const dashX = move.x !== 0 || move.y !== 0 ? move.x : Math.cos(player.aimAngle);
    const dashY = move.x !== 0 || move.y !== 0 ? move.y : Math.sin(player.aimAngle);
    player.dashDirectionX = dashX;
    player.dashDirectionY = dashY;
    player.dashTimer = 0.18;
    player.dashCooldown = DASH_COOLDOWN_SECONDS;
    player.dashing = true;
    player.invulnerableTimer = Math.max(player.invulnerableTimer, 0.28);
    playDashSound(synth);
  }

  if (player.dashTimer > 0) {
    player.dashTimer -= dt;
    player.x += player.dashDirectionX * 880 * dt;
    player.y += player.dashDirectionY * 880 * dt;
    if (player.dashTimer <= 0) player.dashing = false;
  } else {
    player.x += move.x * player.speed * dt;
    player.y += move.y * player.speed * dt;
  }

  player.x = Math.max(player.radius, Math.min(width - player.radius, player.x));
  player.y = Math.max(player.radius, Math.min(height - player.radius, player.y));
  if (player.dashCooldown > 0) player.dashCooldown -= dt;
  if (player.invulnerableTimer > 0) player.invulnerableTimer -= dt;
}

export function updatePlayerFiring(player, input, bullets, dt, synth) {
  player.fireTimer -= dt;
  if (isFireHeld(input) && player.fireTimer <= 0) {
    player.fireTimer = 0.125;
    const muzzleX = player.x + Math.cos(player.aimAngle) * 20;
    const muzzleY = player.y + Math.sin(player.aimAngle) * 20;
    bullets.push(createPlayerBullet(muzzleX, muzzleY, player.aimAngle));
    playShootSound(synth);
  }
}

export function applyDamageToPlayer(player) {
  if (player.invulnerableTimer > 0 || player.dashing) return false;
  player.hull -= 1;
  player.invulnerableTimer = 1;
  return true;
}

export function repairPlayerHull(player) {
  if (player.hull < player.maxHull) player.hull += 1;
}
