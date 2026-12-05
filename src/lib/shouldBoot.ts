// Decisión de arranque: splash solo en primera visita de la sesión, sin
// reduced-motion y sin hash (la paleta enlaza secciones por hash).
const KEY = "portfolio-boot-seen";

export const BOOT_STORAGE_KEY = KEY;

export const shouldBoot = (): boolean => {
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    if (window.location.hash) return false;
    return window.sessionStorage.getItem(KEY) !== "1";
  } catch {
    return false;
  }
};
