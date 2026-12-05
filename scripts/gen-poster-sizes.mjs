#!/usr/bin/env node
// Genera (si faltan) los derivados 640/960 de cada poster `project-*-poster.webp`
// y escribe src/generated/poster-srcset.json con el srcset exacto por archivo.
// Ejecutar tras añadir o reemplazar un poster:  node scripts/gen-poster-sizes.mjs
import { execFileSync } from "node:child_process";
import { readdirSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const imagesDir = join(root, "public/images");
const outFile = join(root, "src/generated/poster-srcset.json");

const sizeOf = (file) =>
  Number(execFileSync("identify", ["-format", "%w", file], { encoding: "utf8" }));

const posters = readdirSync(imagesDir)
  .filter((f) => /^project-[a-z0-9-]+-poster\.webp$/.test(f))
  .sort();

const manifest = {};
for (const file of posters) {
  const full = join(imagesDir, file);
  const base = file.replace(/\.webp$/, "");
  const originalW = sizeOf(full);
  const entries = [];
  for (const w of [640, 960]) {
    const variant = join(imagesDir, `${base}-${w}.webp`);
    if (!existsSync(variant)) {
      execFileSync("magick", [full, "-resize", `${w}x>`, "-quality", "78", variant]);
    }
    const variantW = sizeOf(variant);
    // Las variantes sin `>` no escalan: si no encogió, el descriptor duplicaría al original.
    if (variantW < originalW) entries.push([`/images/${base}-${w}.webp`, variantW]);
  }
  entries.push([`/images/${file}`, originalW]);
  const srcset = entries.map(([url, w]) => `${url} ${w}w`).join(", ");
  manifest[`/images/${file}`] = { srcset, width: originalW };
}

writeFileSync(outFile, JSON.stringify(manifest, null, 2) + "\n");
console.log(`poster-srcset.json: ${Object.keys(manifest).length} posters`);
