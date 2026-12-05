#!/usr/bin/env node
// Postbuild (fase 2 SEO/IA): renderiza la app en build time con renderToString
// (sin efectos — markup idéntico al primer render del cliente) e inyecta el
// resultado en #root de build/index.html. hydrateRoot lo adopta sin mismatch.
// Sin Chromium, sin red: 100% determinista (se valida con doble render).
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const buildFile = join(root, "build", "index.html");
const ssrDir = join(root, "build-ssr");
const viteBin = join(root, "node_modules", ".bin", "vite");

execFileSync(viteBin, ["build", "--ssr", "src/entry-server.tsx", "--outDir", "build-ssr", "--emptyOutDir"], {
  cwd: root,
  stdio: "inherit",
});

const { existsSync } = await import("node:fs");
const entryFile = ["entry-server.mjs", "entry-server.js"].map((f) => join(ssrDir, f)).find(existsSync);
if (!entryFile) throw new Error("prerender: no encuentro build-ssr/entry-server.(m)js tras el build SSR");
const mod = await import(pathToFileURL(entryFile).href);
const first = mod.render();
const second = mod.render();
if (first !== second) {
  rmSync(ssrDir, { recursive: true, force: true });
  throw new Error("prerender: render no determinista (dos llamadas difieren) — revisa fecha/aleatorio en el render");
}
for (const probe of ["Portix OS", "Omar Palomares"]) {
  if (!first.includes(probe)) {
    rmSync(ssrDir, { recursive: true, force: true });
    throw new Error(`prerender: el markup SSR no contiene "${probe}" — algo se renderizó vacío`);
  }
}

const html = readFileSync(buildFile, "utf8");
const marker = '<div id="root"></div>';
if (!html.includes(marker)) {
  rmSync(ssrDir, { recursive: true, force: true });
  throw new Error("prerender: build/index.html no contiene <div id=\"root\"></div> (¿cambió el index.html?)");
}
const out = html.replace(marker, `<div id="root">${first}</div>`);
writeFileSync(buildFile, out);
rmSync(ssrDir, { recursive: true, force: true });
console.log(`prerender: build/index.html inyectado con el DOM SSR completo (${(out.length / 1024).toFixed(1)} KB)`);
