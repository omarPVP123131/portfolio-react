#!/usr/bin/env node
// QA multi-ancho: sin overflow horizontal y sin errores de consola/JS, en
// 11 anchos + 2 landscapes × ES/EN. Uso: node scripts/qa-widths.mjs [URL]
// Requiere playwright-core (npm i --no-save playwright-core) y un Chromium
// en /usr/bin/chromium (o CHROMIUM_PATH).
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";

const BASE = process.argv[2] || "http://127.0.0.1:8123/";
const OUT = "/tmp/qa-widths";
mkdirSync(OUT, { recursive: true });

// Anchos clásicos + populares reales (iPhone 12/13/14: 390, iPhone 14/15 Pro Max: 430,
// Pixel: 412, iPhone SE 2ª gen: 375, pequeños: 320/360) + 600/820 intermedios.
const widths = [320, 360, 375, 390, 412, 430, 600, 768, 820, 1024, 1440];
// Orientación landscape en dos móviles comunes (844×390, 915×412).
const landscapes = [
  { width: 844, height: 390 },
  { width: 915, height: 412 },
];
// Prioridad: CHROMIUM_PATH del entorno → Chromium del sistema → el que descarga Playwright.
import { existsSync } from "node:fs";
const executablePath =
  process.env.CHROMIUM_PATH ||
  (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : chromium.executablePath());

const browser = await chromium.launch({
  executablePath,
  args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"],
});

let failures = 0;
// Capturas de los 4 temas a 390 px (iPhone actual) (identidad visual)
for (const theme of ["phosphor", "amber", "cyan", "graphite"]) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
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
  for (const vp of [...widths.map((w) => ({ width: w, height: 900 })), ...landscapes]) {
    const w = vp.width;
    const ctx = await browser.newContext({
      viewport: vp,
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
    const tag = `${lang} ${String(w).padStart(4)}×${vp.height}px`;
    console.log(
      `${tag}  overflow:${overflow >= 0 ? "+" : ""}${overflow}px  errores:${errors.length}${errors.length ? "  → " + errors.slice(0, 2).join(" | ") : ""}  ${ok ? "OK" : "FAIL"}`
    );
    await ctx.close();
  }
}
await browser.close();
console.log(failures ? `\n✗ ${failures} caso(s) con problemas` : "\n✓ QA multi-ancho: sin overflow horizontal ni errores de JS");
process.exit(failures ? 1 : 0);
