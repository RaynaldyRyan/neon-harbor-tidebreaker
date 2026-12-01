// hud.js - score, hearts, wave, combo, dash and salvage readouts.
import { DASH_COOLDOWN_SECONDS } from "./player.js";

function drawHeart(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.bezierCurveTo(-14, -4, -8, -14, 0, -6);
  ctx.bezierCurveTo(8, -14, 14, -4, 0, 8);
  ctx.closePath();
  if (filled) {
    ctx.fillStyle = "#ff5470";
    ctx.fill();
    ctx.strokeStyle = "#ffd6dd";
  } else {
    ctx.fillStyle = "rgba(255,84,112,0.12)";
    ctx.fill();
    ctx.strokeStyle = "#8a4a5a";
  }
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

export function drawHud(ctx, state) {
  const width = 1280;
  ctx.textBaseline = "alphabetic";

  for (let i = 0; i < state.player.maxHull; i += 1) {
    drawHeart(ctx, 42 + i * 34, 44, i < state.player.hull);
  }
  ctx.font = "bold 15px Arial, sans-serif";
  ctx.fillStyle = "#9fd8ff";
  ctx.textAlign = "left";
  ctx.fillText("HULL", 26, 76);

  ctx.textAlign = "center";
  ctx.font = "bold 16px Arial, sans-serif";
  ctx.fillStyle = "#9fd8ff";
  ctx.fillText("SCORE", width / 2, 38);
  ctx.font = "bold 40px Arial, sans-serif";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(String(state.score), width / 2, 78);

  const comboWidth = 180;
  const comboX = width / 2 - comboWidth / 2;
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.fillRect(comboX, 88, comboWidth, 10);
  ctx.fillStyle = state.comboMultiplier > 1 ? "#ffd23f" : "#5b7a8c";
  ctx.fillRect(comboX, 88, comboWidth * Math.max(0, state.comboTimer / 4), 10);
  ctx.font = "bold 18px Arial, sans-serif";
  ctx.fillStyle = "#ffd23f";
  ctx.fillText("COMBO x" + state.comboMultiplier, width / 2, 120);

  ctx.textAlign = "right";
  ctx.font = "bold 16px Arial, sans-serif";
  ctx.fillStyle = "#9fd8ff";
  ctx.fillText("WAVE", width - 26, 38);
  ctx.font = "bold 40px Arial, sans-serif";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(String(state.wave), width - 26, 78);

  const dashReady = state.player.dashCooldown <= 0;
  const dashFraction = dashReady ? 1 : 1 - state.player.dashCooldown / DASH_COOLDOWN_SECONDS;
  ctx.textAlign = "left";
  ctx.font = "bold 15px Arial, sans-serif";
  ctx.fillStyle = "#9fd8ff";
  ctx.fillText("DASH", 26, 654);
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.fillRect(26, 662, 150, 12);
  ctx.fillStyle = dashReady ? "#7df9ff" : "#3d7a8c";
  ctx.fillRect(26, 662, 150 * Math.max(0, Math.min(1, dashFraction)), 12);
  ctx.font = "bold 13px Arial, sans-serif";
  ctx.fillStyle = dashReady ? "#7df9ff" : "#9fd8ff";
  ctx.fillText(dashReady ? "READY [SHIFT]" : "CHARGING", 26, 692);

  ctx.textAlign = "right";
  ctx.font = "bold 15px Arial, sans-serif";
  ctx.fillStyle = "#9fd8ff";
  ctx.fillText("SALVAGE", width - 26, 654);
  ctx.font = "bold 30px Arial, sans-serif";
  ctx.fillStyle = "#ffd23f";
  ctx.fillText(String(state.salvageCount), width - 26, 690);

  if (state.muted) {
    ctx.textAlign = "center";
    ctx.font = "bold 14px Arial, sans-serif";
    ctx.fillStyle = "#9fd8ff";
    ctx.fillText("MUTED [M]", width / 2, 706);
  }
}
