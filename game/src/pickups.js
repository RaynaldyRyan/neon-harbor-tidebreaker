// pickups.js - salvage that scores points and repairs the hull.
export function spawnSalvagePickup(pickups, x, y) {
  pickups.push({ x, y, radius: 11, life: 9, pulse: 0 });
}

export function updateSalvagePickups(pickups, dt) {
  for (let i = pickups.length - 1; i >= 0; i -= 1) {
    pickups[i].life -= dt;
    pickups[i].pulse += dt * 5;
    if (pickups[i].life <= 0) pickups.splice(i, 1);
  }
}

export function drawSalvagePickups(ctx, pickups) {
  for (const pickup of pickups) {
    const r = pickup.radius + Math.sin(pickup.pulse) * 2;
    ctx.fillStyle = "#ffd23f";
    ctx.beginPath();
    ctx.arc(pickup.x, pickup.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fff3b0";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#7a4d00";
    ctx.font = "bold 14px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("S", pickup.x, pickup.y + 1);
  }
  ctx.textBaseline = "alphabetic";
}
