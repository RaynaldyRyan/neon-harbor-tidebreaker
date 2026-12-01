// particles.js - explosion sparks and floating score labels.
export function spawnExplosionParticles(particles, x, y, color, count) {
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2 + (i % 3) * 0.21;
    const speed = 60 + (i % 5) * 34;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.55,
      maxLife: 0.55,
      color,
      size: 3 + (i % 3),
    });
  }
}

export function spawnFloatingLabel(labels, x, y, text, color) {
  labels.push({ x, y, text, color, life: 1.1 });
}

export function updateParticles(particles, labels, dt) {
  for (let i = particles.length - 1; i >= 0; i -= 1) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.92;
    p.vy *= 0.92;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
  for (let i = labels.length - 1; i >= 0; i -= 1) {
    labels[i].y -= 34 * dt;
    labels[i].life -= dt;
    if (labels[i].life <= 0) labels.splice(i, 1);
  }
}

export function drawParticles(ctx, particles, labels) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
  ctx.font = "bold 20px Arial, sans-serif";
  ctx.textAlign = "center";
  for (const label of labels) {
    ctx.globalAlpha = Math.min(1, label.life);
    ctx.fillStyle = label.color;
    ctx.fillText(label.text, label.x, label.y);
  }
  ctx.globalAlpha = 1;
}
