/**
 * Icon generator — creates MITRA PNG icons using canvas.
 * Run once with: node generate-icons.js
 * Requires: npm install canvas
 */

const { createCanvas } = require("canvas");
const fs = require("fs");
const path = require("path");

const sizes = [16, 48, 128];
const outDir = path.join(__dirname, "icons");
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);

sizes.forEach((size) => {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext("2d");

  // Background gradient — indigo → violet
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, "#667eea");
  grad.addColorStop(1, "#764ba2");

  // Rounded rectangle background
  const r = size * 0.22;
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.lineTo(size - r, 0);
  ctx.quadraticCurveTo(size, 0, size, r);
  ctx.lineTo(size, size - r);
  ctx.quadraticCurveTo(size, size, size - r, size);
  ctx.lineTo(r, size);
  ctx.quadraticCurveTo(0, size, 0, size - r);
  ctx.lineTo(0, r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Letter "M"
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `bold ${Math.round(size * 0.60)}px Arial`;
  ctx.fillText("M", size / 2, size / 2 + size * 0.02);

  const buffer = canvas.toBuffer("image/png");
  fs.writeFileSync(path.join(outDir, `icon${size}.png`), buffer);
  console.log(`✅ Created icon${size}.png`);
});
