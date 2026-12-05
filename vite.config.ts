import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Salida compatible con el despliegue actual (Vercel: outputDirectory "build").
  build: {
    outDir: "build",
    assetsDir: "static",
    sourcemap: false,
  },
  server: {
    host: true,
    port: 3000,
  },
  preview: {
    host: true,
    port: 3000,
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/setupTests.ts"],
    css: false,
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
