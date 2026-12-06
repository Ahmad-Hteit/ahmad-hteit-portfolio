// One-off: converts the private inputs in _input/ into web assets under public/.
// Usage: node scripts/prepare-assets.mjs
import { mkdir, access, readdir } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import sharp from "sharp";

const exists = (p) => access(p).then(() => true, () => false);

await mkdir("public/images", { recursive: true });
await mkdir("public/projects", { recursive: true });
// The CV is published only on request (--cv). Any single PDF in _input/ is accepted (Windows hides extensions,
// so cv.pdf.pdf or CV.PDF both work). Phone numbers are removed by scripts/redact-cv.mjs on the way.
if (process.argv.includes("--cv")) {
  const pdfs = (await readdir("_input")).filter((f) => /\.pdf$/i.test(f));
  if (pdfs.length === 1) {
    execFileSync(process.execPath, ["scripts/redact-cv.mjs", `_input/${pdfs[0]}`], { stdio: "inherit" });
  } else console.warn(`Expected one PDF in _input/, found ${pdfs.length}: keep profile.cv null`);
} else {
  console.log("Skipping the CV. Re-run with --cv to publish _input/*.pdf (phone numbers are redacted).");
}

const jobs = [
  ["_input/photo.jpg", "public/images/ahmad.webp", 1200],
  ["_input/avatar", "public/images/avatar.webp", 256],
  ["_input/twowaytech-os-dashbaord.png", "public/projects/twowaytech-os.webp", 1600],
  ["_input/flooringstack-dashboard.png", "public/projects/flooringstack.webp", 1600],
  ["_input/baladiya360-page.png", "public/projects/baladiya360.webp", 1600],
];

// About portrait: a tall centre crop at full source height (≈2× the displayed size), quality 85.
if (await exists("_input/photo.jpg")) {
  const meta = await sharp("_input/photo.jpg").metadata();
  const w = Math.round(meta.height * 0.66);
  await sharp("_input/photo.jpg")
    .extract({ left: Math.round((meta.width - w) / 2), top: 0, width: w, height: meta.height })
    .webp({ quality: 85 })
    .toFile("public/images/ahmad-portrait.webp");
  console.log("_input/photo.jpg → public/images/ahmad-portrait.webp");
}

for (const [src, out, width] of jobs) {
  if (!(await exists(src))) {
    console.warn("missing", src);
    continue;
  }
  const info = await sharp(src).resize({ width, withoutEnlargement: true }).webp({ quality: 82 }).toFile(out);
  console.log(`${src} → ${out} (${info.width}×${info.height}, ${Math.round(info.size / 1024)} kB)`);
}
