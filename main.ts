// main.ts - copies the game and screenshots into the output dir and writes the dossier.
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function failWith(message: string): never {
  console.error("error: " + message);
  process.exit(1);
}

function validateScreenshots(screenshotsDir: string): void {
  const images = readdirSync(screenshotsDir).filter((name) => /\.(jpe?g|png|webp)$/i.test(name));
  if (images.length === 0) failWith("screenshots/ holds no image: the first screenshot is the cover");
  if (images.length > caps.screenshots.max) {
    failWith("screenshots/ holds " + images.length + " images, over the cap of " + caps.screenshots.max);
  }
  for (const name of images) {
    const size = statSync(join(screenshotsDir, name)).size;
    if (size > caps.screenshots.max_bytes) {
      failWith("screenshots/" + name + " is " + size + " bytes, over the cap of " + caps.screenshots.max_bytes);
    }
  }
}

function main(): void {
  const out = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const repoRoot = fileURLToPath(new URL(".", import.meta.url));
  const gameDir = join(repoRoot, "game");
  const screenshotsDir = join(repoRoot, "screenshots");
  if (!existsSync(gameDir)) failWith("game/ directory is missing");
  if (!existsSync(screenshotsDir)) failWith("screenshots/ directory is missing");
  if (!existsSync(join(gameDir, "index.html"))) failWith("game/index.html is missing");
  validateScreenshots(screenshotsDir);
  try {
    mkdirSync(out, { recursive: true });
    cpSync(gameDir, join(out, "game"), { recursive: true });
    cpSync(screenshotsDir, join(out, "screenshots"), { recursive: true });
    const dossier = buildDossier(out, caps);
    writeFileSync(join(out, "dossier.json"), dossier);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    failWith("could not build the dossier: " + detail);
  }
}

main();
