// Render smoke test (used by CI): renders the example content as still images and checks the files.
//   node scripts/smoke.mjs
// The carousel and cheat sheet templates run their own layout checks while rendering (text overflow,
// stickers covering a mascot, buttons running off the card) and fail the render if one trips,
// so this also catches layout regressions, not just crashes. Output goes to output/smoke (gitignored).
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "output", "smoke");
rmSync(out, { recursive: true, force: true });

const run = (cmd, args) => execFileSync(cmd, args, { cwd: root, stdio: "inherit" });
const pngSize = (file) => {
  const b = readFileSync(file);
  if (b.toString("ascii", 1, 4) !== "PNG") throw new Error(`${file} is not a PNG`);
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
};

const checks = [];
const expect = (file, w, h) => checks.push({ file: join(out, file), w, h });

// Templates with built-in layout checks
run("node", ["scripts/produce.mjs", "carousel", "examples/guide-carousel-sample.json", join(out, "carousel"), "--image-only", "--no-music"]);
for (let i = 1; i <= 6; i++) expect(`carousel/card-0${i}.png`, 1080, 1350);
run("node", ["scripts/produce.mjs", "cheat", "examples/fight-cheat.json", join(out, "cheat"), "--image-only", "--no-music"]);
expect("cheat/cheat-sheet.png", 1080, 1350);
run("node", ["scripts/produce.mjs", "cheat", "examples/fight-cheat-safe.json", join(out, "cheat-safe"), "--image-only", "--no-music"]);
expect("cheat-safe/cheat-sheet.png", 1080, 1350);

// Illustration catalogs (every drawing on one page) and a frame of the map list
for (const id of ["IllustrationCatalog", "IllustrationCatalog2"]) {
  run("npx", ["remotion", "still", id, join(out, `${id}.png`), "--log=error"]);
  expect(`${id}.png`, 1080, 1920);
}
run("npx", ["remotion", "still", "MapList", join(out, "MapList.png"), "--frame=150", "--log=error"]);
expect("MapList.png", 1080, 1920);

const failed = [];
for (const c of checks) {
  if (!existsSync(c.file) || statSync(c.file).size < 10_000) {
    failed.push(`${c.file}: missing or empty`);
    continue;
  }
  const [w, h] = pngSize(c.file);
  if (w !== c.w || h !== c.h) failed.push(`${c.file}: ${w}x${h}, expected ${c.w}x${c.h}`);
}
if (failed.length) {
  console.error(`Smoke test FAILED:\n- ${failed.join("\n- ")}`);
  process.exit(1);
}
console.log(`Smoke test passed: ${checks.length} images rendered.`);
