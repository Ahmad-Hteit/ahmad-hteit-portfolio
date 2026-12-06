// One-off: converts the private inputs in _input/ into web assets under public/.
// Usage: node scripts/prepare-assets.mjs
import { copyFile, mkdir, access } from "node:fs/promises";
import sharp from "sharp";

const exists = (p) => access(p).then(() => true, () => false);

await mkdir("public/images", { recursive: true });
await mkdir("public/projects", { recursive: true });
if (process.argv.includes("--cv")) await mkdir("public/cv", { recursive: true });

// The CV is published only on request (--cv), after you've checked it has no phone number in it.
if (process.argv.includes("--cv")) {
  if (await exists("_input/cv.pdf")) {
    await copyFile("_input/cv.pdf", "public/cv/Ahmad-Hteit-CV.pdf");
    console.log("cv → public/cv/Ahmad-Hteit-CV.pdf (set profile.cv to this path)");
  } else console.warn("No _input/cv.pdf: keep profile.cv null");
} else {
  console.log("Skipping the CV. Re-run with --cv once _input/cv.pdf has no phone number.");
}

const jobs = [
  ["_input/photo.jpg", "public/images/ahmad.webp", 1200],
  ["_input/avatar", "public/images/avatar.webp", 256],
  ["_input/twowaytech-os-dashbaord.png", "public/projects/twowaytech-os.webp", 1600],
  ["_input/flooringstack-dashboard.png", "public/projects/flooringstack.webp", 1600],
  ["_input/baladiya360-page.png", "public/projects/baladiya360.webp", 1600],
];

for (const [src, out, width] of jobs) {
  if (!(await exists(src))) {
    console.warn("missing", src);
    continue;
  }
  const info = await sharp(src).resize({ width, withoutEnlargement: true }).webp({ quality: 82 }).toFile(out);
  console.log(`${src} → ${out} (${info.width}×${info.height}, ${Math.round(info.size / 1024)} kB)`);
}
