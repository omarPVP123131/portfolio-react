import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// Limpieza del DOM entre pruebas (vitest no expone globals por defecto).
afterEach(cleanup);

// jsdom lacks matchMedia / observers / scrollTo — minimal polyfills for the suite.
if (typeof window !== "undefined") {
  // Node >= 22 expone Web Storage propio e invalida window.localStorage en
  // jsdom — polyfill de memoria si falta (o si no tiene API Storage válida).
  const makeStorage = (): Storage => {
    const store = new Map<string, string>();
    return {
      getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
      setItem: (k: string, v: string) => void store.set(k, String(v)),
      removeItem: (k: string) => void store.delete(k),
      clear: () => void store.clear(),
      key: (i: number) => [...store.keys()][i] ?? null,
      get length() {
        return store.size;
      },
    };
  };
  const needsStorage = (name: "localStorage" | "sessionStorage") => {
    try {
      const s = window[name];
      return !s || typeof s.getItem !== "function" || typeof s.setItem !== "function";
    } catch {
      return true;
    }
  };
  for (const name of ["localStorage", "sessionStorage"] as const) {
    if (needsStorage(name)) {
      Object.defineProperty(window, name, { value: makeStorage(), configurable: true, writable: true });
    }
  }

  if (!window.matchMedia) {
    window.matchMedia = ((query: string) =>
      ({
        matches: false,
        media: query,
        onchange: null,
        addListener: () => undefined,
        removeListener: () => undefined,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        dispatchEvent: () => false,
      } as unknown) as MediaQueryList) as typeof window.matchMedia;
  }

  if (!("ResizeObserver" in window)) {
    (window as unknown as Record<string, unknown>).ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
  if (!("IntersectionObserver" in window)) {
    (window as unknown as Record<string, unknown>).IntersectionObserver = class {
      readonly root = null;
      readonly rootMargin = "0px";
      readonly thresholds = [0];
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [] as IntersectionObserverEntry[];
      }
    };
  }
  if (!window.HTMLElement.prototype.scrollIntoView) {
    window.HTMLElement.prototype.scrollIntoView = () => undefined;
  }
  if (!window.scrollTo) {
    (window as unknown as Record<string, unknown>).scrollTo = () => undefined;
  }
}
