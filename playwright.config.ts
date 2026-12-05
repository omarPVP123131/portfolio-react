import { defineConfig } from "@playwright/test";

// E2E (fase C): jornadas reales contra el build de producción.
// Local:  npx playwright test            (usa Chromium del sistema con CHROMIUM_PATH,
//                                         o el que descarga `npx playwright install chromium`)
// CI:     `npx playwright install --with-deps chromium` antes de `npm run e2e`.
export default defineConfig({
  testDir: "./e2e",
  timeout: 45_000,
  retries: 0,
  workers: 1,
  reporter: process.env.CI ? [["line"], ["list"]] : "list",
  use: {
    baseURL: "http://127.0.0.1:4317",
    launchOptions: process.env.CHROMIUM_PATH
      ? { executablePath: process.env.CHROMIUM_PATH }
      : {},
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run preview -- --port 4317 --strictPort",
    url: "http://127.0.0.1:4317",
    timeout: 60_000,
    reuseExistingServer: !process.env.CI,
  },
  projects: [{ name: "chromium", use: { browserName: "chromium" } }],
});
