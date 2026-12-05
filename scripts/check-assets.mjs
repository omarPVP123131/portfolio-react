#!/usr/bin/env node
// Presupuesto de assets (§9 del plan):
//  - ningún archivo de public/images supera FILE_LIMIT (1.5 MB)
//  - el total de public/images no supera TOTAL_LIMIT (20 MB)
// Excepciones: líneas con `// allow-size: <nombre-exacto> <motivo>` en este archivo.
import { readdirSync, statSync } from "node:fs";
import { join, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const imagesDir = join(root, "public", "images");

const MB = 1024 * 1024;
const FILE_LIMIT = 1.5 * MB;
const TOTAL_LIMIT = 20 * MB;
const ALLOWED_EXT = new Set([".gif", ".webp", ".png", ".jpg", ".jpeg", ".avif", ".svg"]);

// Excepciones documentadas (añadir solo con motivo claro):
const EXCEPTIONS = new Set([
  // "project-example-demo.gif", // motivo: …
]);

const entries = readdirSync(imagesDir)
  .filter((f) => ALLOWED_EXT.has(extname(f).toLowerCase()))
  .map((f) => ({ name: f, size: statSync(join(imagesDir, f)).size }))
  .sort((a, b) => b.size - a.size);

const fmt = (n) => `${(n / MB).toFixed(2)} MB`;
const failures = [];
let total = 0;
for (const { name, size } of entries) {
  total += size;
  if (size > FILE_LIMIT && !EXCEPTIONS.has(name)) {
    failures.push(`archivo demasiado grande: ${name} (${fmt(size)} > 1.5 MB)`);
  }
}
console.log(`check-assets: ${entries.length} archivos, total ${fmt(total)} (límite ${TOTAL_LIMIT / MB} MB)`);
if (total > TOTAL_LIMIT) {
  failures.push(`total demasiado grande: ${fmt(total)} > ${TOTAL_LIMIT / MB} MB`);
}

if (failures.length) {
  console.error("\n✗ Presupuesto de assets excedido:\n - " + failures.join("\n - "));
  process.exit(1);
}
console.log("✓ Presupuesto de assets OK");
