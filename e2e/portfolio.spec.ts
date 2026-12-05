import { test, expect } from "@playwright/test";

// Jornadas E2E del portafolio. Todas locales al build (sin llamadas externas).

test("el hero carga en español sin errores de JS", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator(".hero-name")).toBeVisible();
  expect(errors).toEqual([]);
});

test("una captura se abre en el lightbox y cierra con Escape", async ({ page }) => {
  // El hash salta la pantalla de arranque (shouldBoot lo desactiva con hash).
  await page.goto("/#work");
  const expand = page.getByRole("button", { name: /^Ampliar captura:/i }).first();
  await expand.click();

  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("img")).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
});

test("Ctrl+K abre la paleta, filtra y cierra con Escape", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Control+k");

  const dialog = page.getByRole("dialog", { name: /paleta/i });
  await expect(dialog).toBeVisible();

  await page.keyboard.type("portix");
  await expect(dialog).toContainText(/Portix/i);

  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
});

test("el CTA principal descarga el CV en PDF", async ({ page }) => {
  await page.goto("/");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("link", { name: /descargar cv/i }).first().click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/\.pdf$/i);
});
