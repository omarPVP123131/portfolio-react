#!/usr/bin/env node
// QA multi-ancho: sin overflow horizontal y sin errores de consola/JS, en
// 5 anchos × ES/EN. Uso: node scripts/qa-widths.mjs [URL]
// Requiere playwright-core (npm i --no-save playwright-core) y un Chromium
// en /usr/bin/chromium (o CHROMIUM_PATH).
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";

const BASE = process.argv[2] || "http://127.0.0.1:8123/";
const OUT = "/tmp/qa-widths";
mkdirSync(OUT, { recursive: true });

const widths = [320, 375, 768, 1024, 1440];
const executablePath = process.env.CHROMIUM_PATH || "/usr/bin/chromium";

const browser = await chromium.launch({
  executablePath,
  args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"],
});

let failures = 0;
// Capturas de los 4 temas a 375 px (identidad visual)
for (const theme of ["phosphor", "amber", "cyan", "graphite"]) {
  const ctx = await browser.newContext({ viewport: { width: 375, height: 900 } });
  await ctx.addInitScript((t) => {
    try {
      sessionStorage.setItem("portfolio-boot-seen", "1");
      localStorage.setItem("portfolio-theme", t);
    } catch { /* ignore */ }
  }, theme);
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/theme-${theme}.png` });
  console.log(`theme ${theme}: captura OK`);
  await ctx.close();
}

for (const lang of ["es", "en"]) {
  for (const w of widths) {
    const ctx = await browser.newContext({
      viewport: { width: w, height: 900 },
      locale: lang === "es" ? "es-MX" : "en-US",
    });
    await ctx.addInitScript((l) => {
      try {
        sessionStorage.setItem("portfolio-boot-seen", "1");
        localStorage.setItem("portfolio-language", l);
      } catch { /* ignore */ }
    }, lang);
    const page = await ctx.newPage();
    const errors = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto(BASE, { waitUntil: "networkidle", timeout: 30000 });
    await page.waitForTimeout(500);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    await page.screenshot({ path: `${OUT}/${lang}-${w}.png` });
    const ok = overflow <= 0 && errors.length === 0;
    if (!ok) failures += 1;
    console.log(
      `${lang} ${String(w).padStart(4)}px  overflow:${overflow >= 0 ? "+" : ""}${overflow}px  errores:${errors.length}${errors.length ? "  → " + errors.slice(0, 2).join(" | ") : ""}  ${ok ? "OK" : "FAIL"}`
    );
    await ctx.close();
  }
}
await browser.close();
console.log(failures ? `\n✗ ${failures} caso(s) con problemas` : "\n✓ QA multi-ancho: sin overflow horizontal ni errores de JS");
process.exit(failures ? 1 : 0);
