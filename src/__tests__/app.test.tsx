import { test, expect, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import App from "../App";

beforeEach(() => {
  // Suppress the boot screen; start from a clean language/theme per test.
  window.sessionStorage.setItem("portfolio-boot-seen", "1");
  window.localStorage.removeItem("portfolio-language");
  window.localStorage.removeItem("portfolio-theme");
});

test("renderiza el hero en español por defecto", () => {
  render(<App />);
  expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
  const brand = document.querySelector(".brand-name");
  expect(brand).toHaveTextContent(/PALOMARES/i);
  expect(window.document.documentElement.lang).toMatch(/^es/i);
});

test("el toggle de idioma cambia ES → EN", () => {
  render(<App />);
  expect(window.document.documentElement.lang).toMatch(/^es/i);
  fireEvent.click(screen.getByRole("button", { name: /cambiar a inglés/i }));
  expect(window.document.documentElement.lang).toMatch(/^en/i);
  expect(window.localStorage.getItem("portfolio-language")).toBe("en");
});

test("Ctrl+K abre la paleta y Escape la cierra", async () => {
  render(<App />);
  expect(screen.queryByRole("dialog", { name: /paleta de comandos/i })).not.toBeInTheDocument();

  fireEvent.keyDown(window, { key: "k", ctrlKey: true });
  const palette = await screen.findByRole("dialog", { name: /paleta de comandos/i });
  expect(palette).toBeInTheDocument();

  fireEvent.keyDown(palette, { key: "Escape" });
  await waitFor(() =>
    expect(screen.queryByRole("dialog", { name: /paleta de comandos/i })).not.toBeInTheDocument()
  );
});

test("Tab dentro de la paleta no saca el foco del input (trap)", async () => {
  render(<App />);
  fireEvent.keyDown(window, { key: "k", ctrlKey: true });
  const palette = await screen.findByRole("dialog", { name: /paleta de comandos/i });
  const input = palette.querySelector("input") as HTMLInputElement;
  expect(document.activeElement).toBe(input);

  fireEvent.keyDown(palette, { key: "Tab" });
  expect(document.activeElement).toBe(input);
});

test("la paleta filtra resultados por texto", async () => {
  render(<App />);
  fireEvent.keyDown(window, { key: "k", ctrlKey: true });
  const palette = await screen.findByRole("dialog", { name: /paleta de comandos/i });
  const input = palette.querySelector("input");
  expect(input).not.toBeNull();
  fireEvent.change(input as HTMLInputElement, { target: { value: "colomb" } });
  // Ningún proyecto real contiene "colomb" → estado vacío (i18n)
  expect(palette.textContent?.toLowerCase()).toMatch(/sin resultados|no results|vacío/);
});

test("el lightbox se abre y cierra con Escape devolviendo el foco", async () => {
  render(<App />);
  const expand = screen.getAllByRole("button", { name: /^Ampliar captura:/i })[0];
  (expand as HTMLElement).focus();
  fireEvent.click(expand);

  const dialog = await screen.findByRole("dialog", { name: /.+/ });
  expect(dialog).toBeInTheDocument();

  // foco atrapado dentro del diálogo (botón de cerrar)
  const close = screen.getByRole("button", { name: /cerrar visor/i });
  expect(document.activeElement).toBe(close);

  fireEvent.keyDown(document, { key: "Escape" });
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  expect(document.activeElement).toBe(expand);
});

test("el lightbox cicla el foco con Tab (focus trap)", async () => {
  render(<App />);
  const expand = screen.getAllByRole("button", { name: /^Ampliar captura:/i })[0];
  fireEvent.click(expand);

  const dialog = await screen.findByRole("dialog");
  const close = screen.getByRole("button", { name: /cerrar visor/i });
  expect(document.activeElement).toBe(close);

  // Tab en el último (y único) focusable → vuelve al primero
  fireEvent.keyDown(dialog, { key: "Tab" });
  expect(document.activeElement).toBe(close);

  // Shift+Tab → también cicla al primero
  fireEvent.keyDown(dialog, { key: "Tab", shiftKey: true });
  expect(document.activeElement).toBe(close);
});

test("cada captura real aparece en el documento (proyectos destacados)", () => {
  render(<App />);
  const imgs = document.querySelectorAll("img");
  expect(imgs.length).toBeGreaterThan(0);
  for (const img of Array.from(imgs)) {
    expect(img.getAttribute("src") || img.closest("picture")?.querySelector("source")?.getAttribute("srcset")).toBeTruthy();
  }
});
