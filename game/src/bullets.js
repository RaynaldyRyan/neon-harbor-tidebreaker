// bullets.js - player shots and enemy shots.
export function createPlayerBullet(x, y, angle) {
  return {
    x, y,
    vx: Math.cos(angle) * 640,
    vy: Math.sin(angle) * 640,
    radius: 5,
    friendly: true,
    life: 1.4,
  };
}

export function createEnemyBullet(x, y, angle, speed) {
  return {
    x, y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    radius: 6,
    friendly: false,
    life: 4,
  };
}

export function updateBullets(bullets, dt, width, height) {
  for (let i = bullets.length - 1; i >= 0; i -= 1) {
    const bullet = bullets[i];
    bullet.x += bullet.vx * dt;
    bullet.y += bullet.vy * dt;
    bullet.life -= dt;
    if (bullet.life <= 0 || bullet.x < -20 || bullet.x > width + 20 || bullet.y < -20 || bullet.y > height + 20) {
      bullets.splice(i, 1);
    }
  }
}

export function drawBullets(ctx, bullets) {
  for (const bullet of bullets) {
    if (bullet.friendly) {
      ctx.fillStyle = "#7df9ff";
      ctx.beginPath();
      ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(bullet.x, bullet.y, 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = "#ff5470";
      ctx.beginPath();
      ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffd6dd";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
}
