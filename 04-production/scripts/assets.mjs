// Copies brand/fonts, brand/sfx and visual-kit into Remotion's public folder.
// visual-kit/game-images: 3840x2160 JPEGs are downsized to 1600 px wide for rendering (macOS sips).
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const project = join(root, "..");
const pub = join(root, "public");

mkdirSync(join(pub, "fonts"), { recursive: true });
for (const f of readdirSync(join(project, "brand", "fonts"))) {
  if (f.endsWith(".ttf")) cpSync(join(project, "brand", "fonts", f), join(pub, "fonts", f));
}
cpSync(join(project, "visual-kit"), join(pub, "kit"), {
  recursive: true,
  filter: (source) => !source.includes(join("visual-kit", "game-images", "")) || source.endsWith("game-images"),
});

const sourceDir = join(project, "visual-kit", "game-images");
const targetDir = join(pub, "kit", "game-images");
if (existsSync(sourceDir)) {
  mkdirSync(targetDir, { recursive: true });
  for (const f of readdirSync(sourceDir).filter((a) => /\.jpe?g$/i.test(a))) {
    const k = join(sourceDir, f);
    const h = join(targetDir, f);
    // Only files used as a photo in the video (PHOTO_FILE, comma-separated list) get 2400 px; the rest stay 1600 px.
    const widthPx = (process.env.PHOTO_FILE ?? "").split(",").includes(f) ? 2400 : 1600;
    if (existsSync(h) && statSync(h).mtimeMs >= statSync(k).mtimeMs && Number(execFileSync("sips", ["-g", "pixelWidth", h]).toString().match(/pixelWidth: (\d+)/)?.[1]) === widthPx) continue;
    rmSync(h, { force: true });
    execFileSync("sips", ["--resampleWidth", String(widthPx), "-s", "formatOptions", "85", k, "--out", h], { stdio: "ignore" });
  }
}
// brand/sfx: sound effects and mascot mumbles (audio files only; the README isn't copied)
const sfxSource = join(project, "brand", "sfx");
if (existsSync(sfxSource)) {
  mkdirSync(join(pub, "kit", "sfx"), { recursive: true });
  for (const f of readdirSync(sfxSource).filter((a) => /\.(mp3|wav|m4a|aac|ogg)$/i.test(a))) cpSync(join(sfxSource, f), join(pub, "kit", "sfx", f));
}
console.log("Assets copied to public/.");
