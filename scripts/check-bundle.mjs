#!/usr/bin/env node
// Presupuesto del bundle (§9): el chunk main.*.js no debe superar MAIN_LIMIT_KB gzip.
// Uso: node scripts/check-bundle.mjs   (requiere `npm run build` previo)
import { readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const staticDir = join(root, "build", "static");

const MAIN_LIMIT_KB = 75;
const CSS_LIMIT_KB = 15;

const gzipKb = (p) => gzipSync(readFileSync(p)).length / 1024;
const fail = [];

const mains = readdirSync(staticDir).filter((f) => /^(index|main)-[A-Za-z0-9_-]+\.js$/.test(f));
if (mains.length !== 1) fail.push(`se esperaba 1 index|main-*.js, hay ${mains.length}`);
for (const f of mains) {
  const kb = gzipKb(join(staticDir, f));
  console.log(`main: ${f} — ${kb.toFixed(2)} kB gzip (límite ${MAIN_LIMIT_KB} kB)`);
  if (kb > MAIN_LIMIT_KB) fail.push(`${f}: ${kb.toFixed(2)} kB > ${MAIN_LIMIT_KB} kB gzip`);
}

const css = readdirSync(staticDir).filter((f) => f.endsWith(".css"));
for (const f of css) {
  const kb = gzipKb(join(staticDir, f));
  console.log(`css:  ${f} — ${kb.toFixed(2)} kB gzip (límite ${CSS_LIMIT_KB} kB)`);
  if (kb > CSS_LIMIT_KB) fail.push(`${f}: ${kb.toFixed(2)} kB > ${CSS_LIMIT_KB} kB gzip`);
}

if (fail.length) {
  console.error("\n✗ Presupuesto de bundle excedido:\n - " + fail.join("\n - "));
  process.exit(1);
}
console.log("✓ Presupuesto de bundle OK");
