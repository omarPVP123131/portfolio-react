#!/usr/bin/env node
/* Contraste WCAG de los tokens del tema. Falla (exit 1) si un par de texto
   normal no llega a 4.5:1 sobre los fondos donde se usa.
   Uso: node scripts/contrast.mjs [--warn-only] */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const css = readFileSync(join(root, "src", "app.css"), "utf8");

function lum(hex) {
  const n = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255);
  const f = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
const ratio = (fg, bg) => {
  let [L1, L2] = [lum(fg), lum(bg)];
  if (L1 < L2) [L1, L2] = [L2, L1];
  return (L1 + 0.05) / (L2 + 0.05);
};

// Bloques de tema: :root/[data-theme="x"] { ... }
const themeBlocks = [];
for (const m of css.matchAll(/(\[data-theme="([a-z]+)"\]\s*|:root,\s*\[data-theme="phosphor"\]\s*)\{([^}]+)\}/g)) {
  const name = m[2] || "phosphor";
  const tokens = {};
  for (const t of m[3].matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)) tokens[t[1]] = t[2];
  if (tokens.bg) themeBlocks.push({ name, tokens });
}

const TEXT_TOKENS = ["ink", "ink-soft", "muted", "muted-2", "accent", "amber"];
const BG_TOKENS = ["bg", "panel", "panel-2", "panel-3"];
let failures = 0;

for (const { name, tokens } of themeBlocks) {
  for (const fg of TEXT_TOKENS) {
    if (!tokens[fg]) continue;
    for (const bg of BG_TOKENS) {
      if (!tokens[bg]) continue;
      const r = ratio(tokens[fg], tokens[bg]);
      const ok = r >= 4.5;
      if (!ok) failures++;
      console.log(`${ok ? "ok  " : "FAIL"} ${name.padEnd(9)} --${fg.padEnd(9)} on --${bg.padEnd(8)} ${r.toFixed(2)}:1`);
    }
  }
}

if (failures) {
  console.error(`\n${failures} par(es) bajo 4.5:1`);
  process.exit(1);
}
console.log("\nTodos los pares de texto normal ≥ 4.5:1");
