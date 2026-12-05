import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { projects } from "./data/projects";
import posterManifest from "./generated/poster-srcset.json";
import { Language, Project, ThemeVariant } from "./types";
import { flair } from "./data/flair-copy";
import { TermCtx } from "./lib/terminal";
import { shouldBoot } from "./lib/shouldBoot";
import type { PaletteItem } from "./components/CommandPalette";
import HeroTerminal from "./components/HeroTerminal";
import HexField from "./components/HexField";
import "./app.css";
import "./flair.css";

// Code-split (§8): la paleta se abre con Ctrl/⌘+K y el boot puede repetirse
// desde la paleta — ninguno es necesario en la primera pintura.
const BootScreen = lazy(() => import("./components/BootScreen"));
const CommandPalette = lazy(() => import("./components/CommandPalette"));

const EMAIL = "omarpalvel@gmail.com";
const GITHUB_URL = "https://github.com/omarPVP123131";
const LINKEDIN_URL = "https://www.linkedin.com/in/omar-palomares-velasco-b9ab04416/";
const THEME_COLORS: Record<ThemeVariant, string> = {
  phosphor: "#0b0f0d",
  amber: "#141008",
  cyan: "#081114",
  graphite: "#111113",
};
const THEME_ORDER: ThemeVariant[] = ["phosphor", "amber", "cyan", "graphite"];
const isThemeVariant = (value: string | null): value is ThemeVariant =>
  value === "phosphor" || value === "amber" || value === "cyan" || value === "graphite";
const KBD_LABEL =
  typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || "") ? "⌘K" : "Ctrl K";
const CV_PATH: Record<Language, string> = {
  es: "/cv-omar-palomares-velasco-es.pdf",
  en: "/cv-omar-palomares-velasco-en.pdf",
};

/** Fecha de nacimiento: 21 de mayo de 2007. La edad se calcula en render. */
const BIRTH_DATE = new Date(2007, 4, 21);
const computeAge = (now: Date = new Date()): number => {
  let age = now.getFullYear() - BIRTH_DATE.getFullYear();
  const monthDiff = now.getMonth() - BIRTH_DATE.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < BIRTH_DATE.getDate())) age -= 1;
  return age;
};

type Copy = {
  nav: { work: string; approach: string; contact: string };
  cvShort: string;
  availability: string;
  heroRole: string;
  heroHeadline: [string, string];
  heroAccent: string;
  heroBody: string;
  downloadCv: string;
  workCta: string;
  heroMeta: { label: string; value: string }[];
  heroPanelKicker: string;
  heroPanelCaption: string;
  heroPanelLink: string;
  heroPanelSpecs: string[];
  workKicker: string;
  workTitle: string;
  workAside: string;
  workshopKicker: string;
  workshopTitle: string;
  workshopAside: string;
  source: string;
  approachKicker: string;
  approachTitle: string;
  approachBody: string;
  focus: { label: string; detail: string }[];
  eduKicker: string;
  eduItems: string[];
  contactKicker: string;
  contactTitle: string;
  contactBody: string;
  contactCta: string;
  copyEmail: string;
  copiedEmail: string;
  footerNote: string;
  themeLabel: string;
  themeNames: Record<ThemeVariant, string>;
  expandCapture: string;
  closeViewer: string;
  lightboxHint: string;
};

const copy: Record<Language, Copy> = {
  es: {
    nav: { work: "Trabajo", approach: "Enfoque", contact: "Contacto" },
    cvShort: "CV",
    availability: "Disponible · Remoto · Valle de Chalco, MX",
    heroRole: "DESARROLLADOR DE SISTEMAS Y SOFTWARE",
    heroHeadline: ["Omar Palomares", "Velasco."],
    heroAccent: "Software serio, del arranque a la interfaz.",
    heroBody:
      "Ingeniería en Computación (UAEM — Valle de Chalco). Construyo en Rust: un sistema operativo, un lenguaje con compilador propio y software de escritorio para problemas reales.",
    downloadCv: "Descargar CV",
    workCta: "Ver proyectos",
    heroMeta: [
      { label: "UBICACIÓN", value: "Valle de Chalco, MX · Remoto" },
      { label: "ENFOQUE", value: "Sistemas · Lenguajes · Producto" },
      { label: "STACK", value: "Rust · C · WASM · Python" },
    ],
    heroPanelKicker: "PROYECTO ESTRELLA",
    heroPanelCaption: "Portix OS arrancando su escritorio real.",
    heroPanelLink: "Repositorio",
    heroPanelSpecs: ["x86_64", "no_std", "VFS", "GUI"],
    workKicker: "TRABAJO SELECCIONADO",
    workTitle: "Lo que he construido.",
    workAside: "Cada proyecto enlaza a su código. Las capturas son reales.",
    workshopKicker: "EN DESARROLLO",
    workshopTitle: "También en el taller.",
    workshopAside: "Van por detrás del trabajo destacado: experimentales, en desarrollo o en planificación.",
    source: "Repositorio",
    approachKicker: "ENFOQUE",
    approachTitle: "Pienso como sistema. Construyo como producto.",
    approachBody:
      "Me interesan los problemas que cruzan capas: cómo arranca un kernel, cómo se ejecuta un lenguaje o cómo un modelo físico se convierte en una herramienta que alguien abre y usa. Dejo código y documentación que se entienden — y ninguna afirmación que no pueda sostenerse.",
    focus: [
      { label: "Sistemas", detail: "Arranque, memoria, VFS, kernels — de x86_64 hacia arriba." },
      { label: "Lenguajes", detail: "VM, compiladores y WASM — del lexer al ejecutable." },
      { label: "Producto", detail: "Escritorio real: ciencia, retail e interfaces que se usan." },
    ],
    eduKicker: "FORMACIÓN",
    eduItems: [
      "{age} años · Ingeniería en Computación — UAEM Valle de Chalco · 2026–actualidad",
      "Formación dual TESCHA–CECyTEM · Soporte y Mantenimiento de Equipos de Cómputo",
      "Secundaria — CECyTEM Valle de Chalco · egreso 2021",
    ],
    contactKicker: "CONTACTO",
    contactTitle: "¿Buscas a alguien que construya?",
    contactBody:
      "Abierto a posiciones remotas, prácticas profesionales y colaboraciones donde sistemas y producto se encuentren.",
    contactCta: "Hablemos",
    copyEmail: "Copiar correo",
    copiedEmail: "Copiado ✓",
    footerNote: "Código y documentación que se entienden.",
    themeLabel: "Variante visual",
    themeNames: { phosphor: "Fósforo", amber: "Ámbar", cyan: "Cian", graphite: "Grafito" },
    expandCapture: "Ampliar captura",
    closeViewer: "Cerrar visor",
    lightboxHint: "Captura real · Escape para cerrar",
  },
  en: {
    nav: { work: "Work", approach: "Approach", contact: "Contact" },
    cvShort: "CV",
    availability: "Open to work · Remote · Valle de Chalco, MX",
    heroRole: "SYSTEMS & SOFTWARE DEVELOPER",
    heroHeadline: ["Omar Palomares", "Velasco."],
    heroAccent: "Serious software, from boot to interface.",
    heroBody:
      "Computer Engineering student (UAEM — Valle de Chalco). I build in Rust: an operating system, a language with its own compiler, and desktop software for real problems.",
    downloadCv: "Download résumé",
    workCta: "See the work",
    heroMeta: [
      { label: "LOCATION", value: "Valle de Chalco, MX · Remote" },
      { label: "FOCUS", value: "Systems · Languages · Product" },
      { label: "STACK", value: "Rust · C · WASM · Python" },
    ],
    heroPanelKicker: "FLAGSHIP PROJECT",
    heroPanelCaption: "Portix OS booting its actual desktop.",
    heroPanelLink: "Repository",
    heroPanelSpecs: ["x86_64", "no_std", "VFS", "GUI"],
    workKicker: "SELECTED WORK",
    workTitle: "What I’ve built.",
    workAside: "Every project links to its code. Every capture is real.",
    workshopKicker: "IN PROGRESS",
    workshopTitle: "Also in the workshop.",
    workshopAside: "Behind the featured work: experimental, in development, or in planning.",
    source: "Repository",
    approachKicker: "APPROACH",
    approachTitle: "I think in systems. I ship like a product.",
    approachBody:
      "I’m drawn to problems that cross layers: how a kernel boots, how a language runs, or how a physical model becomes a tool someone opens and uses. I leave behind code and docs people can follow — and no claim I can’t back up.",
    focus: [
      { label: "Systems", detail: "Boot, memory, VFS, kernels — from x86_64 upward." },
      { label: "Languages", detail: "VMs, compilers, and WASM — from lexer to executable." },
      { label: "Product", detail: "Real desktop software: science, retail, and usable UIs." },
    ],
    eduKicker: "EDUCATION",
    eduItems: [
      "{age} · Computer Engineering — UAEM Valle de Chalco · 2026–present",
      "Dual training TESCHA–CECyTEM · Computer Equipment Support & Maintenance",
      "Middle school — CECyTEM Valle de Chalco · graduated 2021",
    ],
    contactKicker: "CONTACT",
    contactTitle: "Looking for someone who builds?",
    contactBody:
      "Open to remote roles, internships, and collaborations where systems meet product.",
    contactCta: "Let’s talk",
    copyEmail: "Copy email",
    copiedEmail: "Copied ✓",
    footerNote: "Code and docs people can follow.",
    themeLabel: "Visual variant",
    themeNames: { phosphor: "Phosphor", amber: "Amber", cyan: "Cyan", graphite: "Graphite" },
    expandCapture: "Expand capture",
    closeViewer: "Close viewer",
    lightboxHint: "Real capture · Escape to close",
  },
};

function ArrowIcon({ diagonal = true }: { diagonal?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="arrow-icon" fill="none">
      {diagonal ? <path d="M5 15 15 5M6 5h9v9" /> : <path d="M3 10h13m-5-5 5 5-5 5" />}
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="arrow-icon" fill="none">
      <path d="M10 3v11m0 0 4.5-4.5M10 14 5.5 9.5" />
      <path d="M4 17h12" />
    </svg>
  );
}

function ExpandIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="expand-icon" fill="none">
      <path d="M8 4H4v4M12 4h4v4M8 16H4v-4M12 16h4v-4" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="close-icon" fill="none">
      <path d="M6 6l8 8M14 6l-8 8" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="copy-icon" fill="none">
      <rect x="7" y="7" width="9" height="9" rx="1.5" />
      <path d="M4 13V5a1 1 0 0 1 1-1h8" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="copy-icon" fill="none">
      <path d="M4.5 10.5 8.5 14.5 15.5 6.5" />
    </svg>
  );
}

// Hover-to-play: captured animations are real captures; they only play while the
// visitor wants them (hover/focus). ~120 ms delay kills accidental flickers; the
// poster is the static default everywhere (and always for reduced-motion users).
const HOVER_PLAY_DELAY_MS = 120;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const canHoverAndPrefetch = () =>
  typeof navigator !== "undefined" &&
  window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
  !(navigator as unknown as { connection?: { saveData?: boolean; effectiveType?: string } }).connection
    ?.saveData &&
  !/(^|-)(2g|3g)$/.test(
    (navigator as unknown as { connection?: { effectiveType?: string } }).connection?.effectiveType || ""
  );

function ProjectImage({
  project,
  className,
  alt,
  eager = false,
  autoplay = false,
  sizes,
}: {
  project: Project;
  className?: string;
  alt: string;
  eager?: boolean;
  autoplay?: boolean;
  sizes?: string;
}) {
  const timerRef = useRef<number | null>(null);
  // Autoplay solo con hover fino (desktop): en táctil se muestra el poster —
  // el GIF de Portix es la secuencia de arranque (casi negro) y en un teléfono
  // no hay hover con el que reanudarlo.
  // Determinista (SSR = primer render del cliente): autoplay y reduced-motion se
  // deciden DESPUÉS de hidratar; hasta entonces se muestra el poster estático.
  const [playing, setPlaying] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    setReducedMotion(prefersReducedMotion());
  }, []);
  const animated = project.animated === true && !reducedMotion;
  useEffect(() => {
    if (!autoplay || project.animated !== true || prefersReducedMotion()) return;
    if (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      setPlaying(true);
    }
  }, [autoplay, project.animated]);

  // Prefetch the animation once the page is idle (hover-capable + economical networks only)
  useEffect(() => {
    if (project.animated !== true || !canHoverAndPrefetch() || typeof document === "undefined") return;
    const idle =
      (window as unknown as { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback ??
      ((cb: () => void) => window.setTimeout(cb, 1800));
    const id = idle(() => {
      const link = document.createElement("link");
      link.rel = "prefetch";
      link.as = "image";
      link.href = project.screenshot as string;
      document.head.appendChild(link);
    });
    return () => {
      (window as unknown as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback?.(id);
    };
  }, [project.animated, project.screenshot]);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    []
  );

  const [loaded, setLoaded] = useState(false);
  if (!project.screenshot) return null;

  const poster = project.posterWebp || project.poster || project.screenshot;
  // Animados: poster estático hasta hover/autoplay; reduced-motion SIEMPRE poster.
  const src =
    project.animated === true
      ? animated && playing
        ? project.screenshot
        : poster
      : project.screenshot;
  // srcset solo sobre el frame estático (el GIF/WebP animado pesa demasiado para 640w).
  const staticSrc = src === poster ? src : undefined;
  const srcset = staticSrc && sizes ? (posterManifest as Record<string, { srcset: string }>)[staticSrc]?.srcset : undefined;
  const startPlay = () => {
    if (!animated) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setPlaying(true), HOVER_PLAY_DELAY_MS);
  };
  const stopPlay = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = null;
    setPlaying(false);
  };

  return (
    <picture className="media-picture" onMouseEnter={startPlay} onMouseLeave={stopPlay} onFocus={startPlay} onBlur={stopPlay}>
      {!animated && project.screenshotWebp && <source srcSet={project.screenshotWebp} type="image/webp" />}
      <img
        className={className}
        src={src}
        srcSet={srcset}
        sizes={srcset ? sizes : undefined}
        alt={alt}
        width={project.width}
        height={project.height}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
      />
      {!loaded && <span className="media-skeleton" aria-hidden="true" />}
    </picture>
  );
}

function MediaButton({
  project,
  language,
  onOpen,
}: {
  project: Project;
  language: Language;
  onOpen: (project: Project) => void;
}) {
  const t = copy[language];
  return (
    <button
      type="button"
      className="media-expand"
      onClick={() => onOpen(project)}
      aria-label={`${t.expandCapture}: ${project.title}`}
      title={t.expandCapture}
    >
      <ExpandIcon />
    </button>
  );
}

function ProjectCard({
  project,
  language,
  index,
  onOpen,
  eager = false,
}: {
  project: Project;
  language: Language;
  index: number;
  onOpen: (project: Project) => void;
  eager?: boolean;
}) {
  const t = copy[language];
  const flip = index % 2 === 1;
  const [running, setRunning] = useState(false);
  const pg = flair[language].playground;
  return (
    <article className={`case${flip ? " case-flip" : ""}`}>
      <div className="case-media">
        {running && project.playgroundUrl ? (
          <iframe
            className="case-playground"
            src={project.playgroundUrl}
            title={`${project.title} playground`}
            sandbox="allow-scripts allow-same-origin allow-popups"
            allow="fullscreen"
          />
        ) : (
          <ProjectImage
            project={project}
            className="case-shot"
            alt={project.screenshotAlt?.[language] || ""}
            eager={eager}
            autoplay={eager}
            sizes="(max-width: 720px) 100vw, (max-width: 1100px) 60vw, 660px"
          />
        )}
        {project.playgroundUrl && (
          <button type="button" className="case-run" onClick={() => setRunning((r) => !r)}>
            {running ? `■ ${pg.stop}` : `▶ ${pg.run}`}
          </button>
        )}
        {!running && <MediaButton project={project} language={language} onOpen={onOpen} />}
      </div>
      <div className="case-body">
        <span className="case-ghost" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
        <div className="case-meta">
          <span className="case-number">{String(index + 1).padStart(2, "0")}</span>
          <span className="case-category">{project.category[language]}</span>
          {project.status && (
            <span className={`status status-${project.status.tone}`}>{project.status.label[language]}</span>
          )}
        </div>
        <h3>{project.title}</h3>
        <p className="case-detail">{project.detail[language]}</p>
        {project.credit && (
          <p className="case-credit">
            <span aria-hidden="true">↳</span> {project.credit[language]}
          </p>
        )}
        {project.spec ? (
          <dl className="spec">
            {project.spec.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="case-tech">{project.tags.join(" · ")}</p>
        )}
        <div className="case-foot">
          <a className="text-link" href={project.link} target="_blank" rel="noreferrer">
            {t.source}
            <ArrowIcon />
          </a>
          {project.secondaryLink && (
            <a className="text-link text-link-accent" href={project.secondaryLink.href} target="_blank" rel="noreferrer">
              {project.secondaryLink.label[language]}
              <DownloadIcon />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

function App() {
  // Determinista para que el HTML prerenderizado hidrate sin mismatch: el
  // primer render siempre usa "es"/"phosphor" (el SSR no puede leer localStorage).
  // Las preferencias guardadas se aplican DESPUÉS de hidratar (useEffect abajo).
  const [language, setLanguage] = useState<Language>("es");
  const [theme, setTheme] = useState<ThemeVariant>("phosphor");
  const [lightbox, setLightbox] = useState<Project | null>(null);
  const [emailCopied, setEmailCopied] = useState(false);
  // El HTML prerenderizado (fase prerender) debe coincidir byte a byte con el
  // primer render del cliente → el arranque se decide DESPUÉS de hidratar.
  const [booting, setBooting] = useState<boolean>(false);
  useEffect(() => {
    if (shouldBoot()) setBooting(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Preferencias guardadas → aplicar tras hidratar (el SSR renderiza defaults).
  useEffect(() => {
    try {
      if (window.localStorage.getItem("portfolio-language") === "en") setLanguage("en");
      const savedTheme = window.localStorage.getItem("portfolio-theme");
      if (isThemeVariant(savedTheme)) setTheme(savedTheme);
    } catch {
      /* sin localStorage → defaults */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const addrRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const t = copy[language];
  const age = computeAge();
  const eduItems = t.eduItems.map((item) => item.replace("{age}", String(age)));
  const cvHref = CV_PATH[language];
  const cvName = language === "es" ? "cv-omar-palomares-velasco-es.pdf" : "cv-omar-palomares-velasco-en.pdf";
  const featuredProjects = projects.filter((p) => p.section === "featured");
  const moreProjects = projects.filter((p) => p.section === "more");

  const openLightbox = useCallback((project: Project) => {
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    setLightbox(project);
  }, []);
  const closeLightbox = useCallback(() => setLightbox(null), []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title =
      language === "es"
        ? "Omar Palomares Velasco — Desarrollador de sistemas y software"
        : "Omar Palomares Velasco — Systems & software developer";
    const description =
      language === "es"
        ? "Ingeniería en Computación y desarrollador Rust: sistema operativo, lenguaje con compilador propio y software de escritorio real."
        : "Computer Engineering student and Rust developer: an operating system, a language with its own compiler, and real desktop software.";
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", document.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", description);
    try {
      window.localStorage.setItem("portfolio-language", language);
    } catch {
      /* Storage is optional. */
    }
  }, [language]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLORS[theme]);
    try {
      window.localStorage.setItem("portfolio-theme", theme);
    } catch {
      /* Storage is optional. */
    }
  }, [theme]);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const bar = progressRef.current;
      if (!bar) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? window.scrollY / max : 0;
      bar.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
      if (addrRef.current) {
        addrRef.current.textContent = `0x${Math.round(window.scrollY).toString(16).toUpperCase().padStart(4, "0")}`;
      }
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!lightbox) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeLightbox();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    closeButtonRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      lastFocusedRef.current?.focus?.();
    };
  }, [lightbox, closeLightbox]);

  useEffect(
    () => () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    },
    []
  );

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setEmailCopied(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setEmailCopied(false), 1800);
    } catch {
      setEmailCopied(false);
    }
  }, []);

  const downloadCv = useCallback(() => {
    const a = document.createElement("a");
    a.href = cvHref;
    a.download = cvName;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }, [cvHref, cvName]);

  const goto = useCallback((id: string) => {
    const el = id === "top" ? document.getElementById("top") : document.getElementById(id);
    el?.scrollIntoView({ block: "start" });
  }, []);

  const openUrl = useCallback((url: string) => {
    window.open(url, "_blank", "noopener,noreferrer");
  }, []);

  const termCtx: TermCtx = {
    language,
    projects,
    theme,
    themes: THEME_ORDER,
    themeNames: t.themeNames,
    setTheme,
    setLanguage,
    downloadCv,
    goto,
    open: openUrl,
    email: EMAIL,
    github: GITHUB_URL,
    linkedin: LINKEDIN_URL,
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Cursor spotlight on project cards (sets --mx/--my; the CSS does the rest).
  useEffect(() => {
    const list = document.querySelector<HTMLElement>(".case-list");
    if (!list) return undefined;
    const onMove = (event: PointerEvent) => {
      const card = (event.target as HTMLElement).closest<HTMLElement>(".case");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - r.left}px`);
      card.style.setProperty("--my", `${event.clientY - r.top}px`);
    };
    list.addEventListener("pointermove", onMove);
    return () => list.removeEventListener("pointermove", onMove);
  }, []);

  const fp = flair[language].palette;
  const paletteItems: PaletteItem[] = [
    { id: "go-top", group: fp.go, label: fp.top, run: () => goto("top") },
    { id: "go-work", group: fp.go, label: fp.work, keywords: "proyectos projects", run: () => goto("work") },
    { id: "go-approach", group: fp.go, label: fp.approach, keywords: "about", run: () => goto("approach") },
    { id: "go-contact", group: fp.go, label: fp.contact, keywords: "email", run: () => goto("contact") },
    ...projects.map((p) => ({
      id: `p-${p.slug}`,
      group: fp.projects,
      label: p.title,
      hint: fp.repo,
      keywords: `${p.category[language]} ${p.tags.join(" ")}`,
      run: () => openUrl(p.link),
    })),
    ...THEME_ORDER.map((id) => ({
      id: `t-${id}`,
      group: fp.theme,
      label: t.themeNames[id],
      keywords: id,
      run: () => setTheme(id),
    })),
    { id: "a-cv", group: fp.actions, label: fp.cv, run: downloadCv },
    { id: "a-mail", group: fp.actions, label: fp.sendMail, run: () => { window.location.href = `mailto:${EMAIL}`; } },
    { id: "a-copy", group: fp.actions, label: fp.copyEmail, run: () => void handleCopyEmail() },
    { id: "a-lang", group: fp.actions, label: fp.langTo, keywords: "idioma language", run: () => setLanguage(language === "es" ? "en" : "es") },
    {
      id: "a-boot",
      group: fp.actions,
      label: fp.replayBoot,
      run: () => {
        try {
          window.sessionStorage.removeItem("portfolio-boot-seen");
        } catch {
          /* optional */
        }
        window.scrollTo(0, 0);
        setBooting(true);
      },
    },
  ];

  const handleLightboxKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab") return;
    const dialog = lightboxRef.current;
    if (!dialog) return;
    const focusable = Array.from(
      dialog.querySelectorAll<HTMLElement>('button, [href], [tabindex]:not([tabindex="-1"])')
    ).filter((node) => !node.hasAttribute("disabled") && node.tabIndex !== -1);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement as HTMLElement | null;
    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div className={`portfolio-shell${booting ? " is-booting" : ""}`}>
      {booting && <Suspense fallback={null}><BootScreen language={language} projectCount={projects.length} onDone={() => setBooting(false)} /></Suspense>}
      <div className="scroll-progress" ref={progressRef} aria-hidden="true" />
      <div className="addr-readout" ref={addrRef} aria-hidden="true">0x0000</div>
      <a className="skip-link" href="#main">
        {language === "es" ? "Saltar al contenido" : "Skip to content"}
      </a>

      <header className="site-header">
        <div className="header-inner">
          <a
            href="#top"
            className="brand"
          >
            <span className="brand-mark">OP<span>.</span></span>
            <span className="brand-name">OMAR&nbsp;PALOMARES</span>
          </a>
          <nav className="site-nav" aria-label={language === "es" ? "Navegación" : "Navigation"}>
            <a href="#work">{t.nav.work}</a>
            <a href="#approach">{t.nav.approach}</a>
            <a href="#contact">{t.nav.contact}</a>
          </nav>
          <div className="header-actions">
            <button
              type="button"
              className="palette-trigger"
              onClick={() => setPaletteOpen(true)}
              aria-label={fp.open}
              title={fp.open}
            >
              <span aria-hidden="true">{KBD_LABEL}</span>
            </button>
            <button
              type="button"
              className="language-toggle"
              onClick={() => setLanguage(language === "es" ? "en" : "es")}
              title={language === "es" ? "Cambiar a inglés" : "Switch to English"}
            >
              <span className={language === "es" ? "language-active" : ""}>ES</span>
              <i aria-hidden="true" />
              <span className={language === "en" ? "language-active" : ""}>EN</span>
              <span className="sr-only">{language === "es" ? "Cambiar a inglés" : "Switch to English"}</span>
            </button>
            <a className="cv-button" href={cvHref} download={cvName}>
              {t.cvShort}
              <DownloadIcon />
            </a>
          </div>
        </div>
      </header>

      <main id="main">
        <section id="top" className="hero-section">
          <HexField className="hexfield-hero" />
          <div className="hero-grid page-width">
            <div className="hero-copy">
              <p className="availability">
                <span className="availability-dot" aria-hidden="true" />
                {t.availability}
              </p>
              <h1 className="hero-name">
                <span>{t.heroHeadline[0]}</span>
                <span>{t.heroHeadline[1]}</span>
              </h1>
              <p className="hero-role">{t.heroRole}</p>
              <p className="hero-accent">{t.heroAccent}</p>
              <p className="hero-body">{t.heroBody}</p>
              <div className="hero-actions">
                <a className="btn btn-primary" href={cvHref} download={cvName}>
                  {t.downloadCv}
                  <DownloadIcon />
                </a>
                <a className="btn btn-ghost" href="#work">
                  {t.workCta}
                  <ArrowIcon diagonal={false} />
                </a>
              </div>
              <dl className="hero-meta">
                {t.heroMeta.map((item) => (
                  <div key={item.label} className="hero-meta-item">
                    <dt>{item.label}</dt>
                    <dd>{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <aside className="hero-showcase" aria-label={flair[language].term.label}>
              <HeroTerminal ctx={termCtx} />
            </aside>
          </div>
        </section>

        <section id="work" className="work-section section-shell">
          <div className="section-head">
            <div>
              <p className="kicker"><span className="addr" aria-hidden="true">0x1000</span>{t.workKicker}</p>
              <h2>{t.workTitle}</h2>
            </div>
            <p className="section-aside">{t.workAside}</p>
          </div>
          <div className="case-list">
            {featuredProjects.map((project, i) => (
              <ProjectCard
                key={project.slug}
                project={project}
                language={language}
                index={projects.indexOf(project)}
                onOpen={openLightbox}
                eager={i === 0}
              />
            ))}
          </div>

          <div className="workshop-block">
            <div className="section-head section-head-compact">
              <div>
                <p className="kicker kicker--cmd"><span className="addr" aria-hidden="true">0x2000</span>{t.workshopKicker}</p>
                <h3>{t.workshopTitle}</h3>
              </div>
              <p className="section-aside">{t.workshopAside}</p>
            </div>
            <ul className="workshop-list">
              {moreProjects.map((project, index) => (
                <li key={project.slug} className="workshop-row">
                  <span className="workshop-index">{String(index + 1).padStart(2, "0")}</span>
                  <a
                    className="workshop-main"
                    href={project.link}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span className="workshop-titleline">
                      <span className="workshop-title">{project.title}</span>
                      {project.status && (
                        <span className={`status status-${project.status.tone}`}>{project.status.label[language]}</span>
                      )}
                    </span>
                    <span className="workshop-detail">{project.detail[language]}</span>
                  </a>
                  {project.screenshot && (
                    <button
                      type="button"
                      className="workshop-thumb"
                      onClick={() => openLightbox(project)}
                      aria-label={`${t.expandCapture}: ${project.title}`}
                      title={t.expandCapture}
                    >
                      <ProjectImage
                        project={project}
                        className="workshop-thumb-img"
                        alt={project.screenshotAlt?.[language] || project.title}
                        sizes="96px"
                      />
                    </button>
                  )}
                  <span className="workshop-arrow" aria-hidden="true">
                    <ArrowIcon />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="approach" className="approach-section">
          <div className="approach-inner section-shell">
            <p className="kicker"><span className="addr" aria-hidden="true">0x3000</span>{t.approachKicker}</p>
            <div className="approach-layout">
              <h2>{t.approachTitle}</h2>
              <div>
                <p className="approach-body">{t.approachBody}</p>
                <div className="focus-grid">
                  {t.focus.map((item, index) => (
                    <div className="focus-card" key={item.label}>
                      <span className="focus-index">0{index + 1}</span>
                      <strong>{item.label}</strong>
                      <span className="focus-detail">{item.detail}</span>
                    </div>
                  ))}
                </div>
                <div className="edu-block">
                  <p className="edu-kicker">{t.eduKicker}</p>
                  <ul className="edu-list">
                    {eduItems.map((item) => (
                      <li key={item} suppressHydrationWarning>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="contact" className="contact-section section-shell">
          <HexField className="hexfield-contact" />
          <p className="kicker"><span className="addr" aria-hidden="true">0x4000</span>{t.contactKicker}</p>
          <h2>{t.contactTitle}</h2>
          <p className="contact-body">{t.contactBody}</p>
          <div className="contact-actions">
            <a className="btn btn-primary btn-large" href={`mailto:${EMAIL}`}>
              {t.contactCta}
              <ArrowIcon />
            </a>
            <a className="btn btn-ghost btn-large" href={cvHref} download={cvName}>
              {t.downloadCv}
              <DownloadIcon />
            </a>
            <button
              type="button"
              className={`btn btn-ghost btn-large btn-copy${emailCopied ? " is-copied" : ""}`}
              onClick={handleCopyEmail}
              aria-live="polite"
            >
              {emailCopied ? t.copiedEmail : t.copyEmail}
              {emailCopied ? <CheckIcon /> : <CopyIcon />}
            </button>
          </div>
          <ul className="contact-links">
            <li><a href={`mailto:${EMAIL}`}>omarpalvel@gmail.com</a></li>
            <li><a href={GITHUB_URL} target="_blank" rel="noreferrer">github.com/omarPVP123131</a></li>
            <li><a href={LINKEDIN_URL} target="_blank" rel="noreferrer">linkedin.com/in/omar-palomares-velasco</a></li>
          </ul>
          <footer className="site-footer">
            <div className="footer-left">
              <a className="footer-brand" href="#top">OP<span>.</span></a>
              <span suppressHydrationWarning>© {new Date().getFullYear()} Omar Palomares Velasco</span>
              <span className="footer-note">{t.footerNote}</span>
            </div>
            <div className="footer-right">
              <div className="theme-picker theme-picker-footer" role="group" aria-label={t.themeLabel} title={t.themeLabel}>
                <span className="theme-picker-label">{t.themeLabel}</span>
                {THEME_ORDER.map((id) => {
                  const active = id === theme;
                  const label = t.themeNames[id];
                  return (
                    <button
                      key={id}
                      type="button"
                      className={`theme-dot theme-dot-${id}${active ? " is-active" : ""}`}
                      onClick={() => setTheme(id)}
                      aria-pressed={active}
                      aria-label={label}
                      title={label}
                    />
                  );
                })}
              </div>
              <a className="back-to-top" href="#top">
                {language === "es" ? "Arriba" : "Top"} ↑
              </a>
            </div>
          </footer>
        </section>
      </main>

      {paletteOpen && (
        <Suspense fallback={null}><CommandPalette language={language} items={paletteItems} onClose={() => setPaletteOpen(false)} /></Suspense>
      )}

      {lightbox && (
        <div
          className="lightbox"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeLightbox();
          }}
        >
          <div
            className="lightbox-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lightbox-title"
            ref={lightboxRef}
            onKeyDown={handleLightboxKeyDown}
          >
            <div className="lightbox-bar">
              <span id="lightbox-title">{lightbox.title}</span>
              <button
                type="button"
                className="lightbox-close"
                ref={closeButtonRef}
                onClick={closeLightbox}
                aria-label={t.closeViewer}
              >
                <CloseIcon />
              </button>
            </div>
            <ProjectImage
              project={lightbox}
              className="lightbox-img"
              alt={lightbox.screenshotAlt?.[language] || lightbox.title}
              eager
              autoplay
              sizes="(max-width: 720px) 100vw, 1100px"
            />
            <p className="lightbox-caption">{t.lightboxHint}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
