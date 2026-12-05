import { Language, Project, ThemeVariant } from "../types";

export type Line =
  | { kind: "cmd"; text: string }
  | { kind: "out" | "dim" | "err" | "ok"; text: string }
  | { kind: "link"; text: string; href: string }
  | { kind: "img"; project: Project };

export type TermCtx = {
  language: Language;
  projects: Project[];
  theme: ThemeVariant;
  themes: ThemeVariant[];
  themeNames: Record<ThemeVariant, string>;
  setTheme: (theme: ThemeVariant) => void;
  setLanguage: (language: Language) => void;
  downloadCv: () => void;
  goto: (id: string) => void;
  open: (url: string) => void;
  email: string;
  github: string;
  linkedin: string;
};

export const COMMAND_NAMES = [
  "help", "ls", "cat", "open", "whoami", "neofetch", "theme", "lang", "cv", "contact", "music", "goto", "clear",
];

const strip = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export const shortName = (p: Project) => p.slug.split("-")[0];

export const thumbOf = (p: Project): string | undefined => {
  const src = p.posterWebp ?? p.screenshotWebp ?? p.poster ?? p.screenshot;
  return src && !src.toLowerCase().endsWith(".gif") ? src : undefined;
};

export function findProject(projects: Project[], query: string): Project | undefined {
  const q = strip(query.trim());
  if (!q) return undefined;
  return (
    projects.find((p) => shortName(p) === q || p.slug === q) ||
    projects.find((p) => p.slug.startsWith(q) || strip(p.title).replace(/\s/g, "").startsWith(q))
  );
}

/** Slugs and short names usable as the argument of cat/open. */
export const projectNames = (projects: Project[]) => projects.map(shortName);

const SECTIONS: Record<string, string> = {
  top: "top", inicio: "top",
  work: "work", trabajo: "work", proyectos: "work", projects: "work",
  approach: "approach", enfoque: "approach",
  music: "music", musica: "music",
  contact: "contact", contacto: "contact",
};

export function run(raw: string, ctx: TermCtx): Line[] | "clear" {
  const input = raw.trim();
  if (!input) return [];
  const [head, ...rest] = input.split(/\s+/);
  const cmd = strip(head);
  const arg = rest.join(" ");
  const es = ctx.language === "es";
  const tr = (a: string, b: string) => (es ? a : b);
  const out: Line[] = [{ kind: "cmd", text: input }];

  switch (cmd) {
    case "clear":
    case "cls":
      return "clear";

    case "help":
    case "ayuda":
    case "?": {
      const rows: [string, string][] = [
        ["ls", tr("lista de proyectos", "list projects")],
        ["cat <proyecto>", tr("detalle (ej. cat portix)", "details (e.g. cat portix)")],
        ["open <proyecto>", tr("abre el repositorio", "open the repository")],
        ["whoami · neofetch", tr("quién soy", "who I am")],
        ["theme [nombre]", "fosforo | ambar | cian | grafito"],
        ["lang es|en", tr("cambia el idioma", "switch language")],
        ["cv · contact", tr("CV y contacto", "résumé and contact")],
        ["goto <sección>", "work | approach | music | contact"],
        ["music", tr("la parte que no es código", "the non-code part")],
        ["clear", tr("limpia la pantalla", "clear the screen")],
      ];
      rows.forEach(([a, b]) => out.push({ kind: "out", text: `${a.padEnd(19)}${b}` }));
      out.push({ kind: "dim", text: tr("Tab autocompleta · ↑↓ historial · Ctrl K paleta", "Tab completes · ↑↓ history · Ctrl K palette") });
      return out;
    }

    case "ls":
    case "dir": {
      ctx.projects.forEach((p, i) => {
        out.push({
          kind: "out",
          text: `${String(i + 1).padStart(2, "0")}  ${shortName(p).padEnd(12)}${p.category[ctx.language].toLowerCase()}`,
        });
      });
      out.push({ kind: "dim", text: tr("cat <nombre> para ver el detalle", "cat <name> for details") });
      return out;
    }

    case "cat":
    case "show": {
      if (!arg) {
        out.push({ kind: "err", text: tr("uso: cat <proyecto> — prueba ls", "usage: cat <project> — try ls") });
        return out;
      }
      const p = findProject(ctx.projects, arg);
      if (!p) {
        out.push({ kind: "err", text: tr(`cat: ${arg}: no existe. Prueba ls`, `cat: ${arg}: not found. Try ls`) });
        return out;
      }
      if (thumbOf(p)) out.push({ kind: "img", project: p });
      out.push({ kind: "ok", text: `${p.title}${p.status ? `  [${p.status.label[ctx.language]}]` : ""}` });
      out.push({ kind: "dim", text: p.category[ctx.language].toLowerCase() });
      out.push({ kind: "out", text: p.detail[ctx.language] });
      (p.spec || []).forEach(([k, v]) => out.push({ kind: "out", text: `${k.padEnd(8)}${v}` }));
      out.push({ kind: "link", text: tr("↗ repositorio", "↗ repository"), href: p.link });
      return out;
    }

    case "open":
    case "abrir": {
      const p = findProject(ctx.projects, arg);
      if (!p) {
        out.push({ kind: "err", text: tr("uso: open <proyecto> — prueba ls", "usage: open <project> — try ls") });
        return out;
      }
      ctx.open(p.link);
      out.push({ kind: "ok", text: tr(`abriendo ${p.title}…`, `opening ${p.title}…`) });
      return out;
    }

    case "whoami": {
      out.push({
        kind: "out",
        text: tr(
          "Omar Palomares Velasco — desarrollador de sistemas y software.",
          "Omar Palomares Velasco — systems & software developer."
        ),
      });
      return out;
    }

    case "neofetch": {
      const rows: [string, string][] = [
        ["OS", tr("Portix OS · x86_64 · no_std · ~20k líneas", "Portix OS · x86_64 · no_std · ~20k lines")],
        ["Shell", tr("op.sh (esta terminal)", "op.sh (this terminal)")],
        ["Lang", "Rust · C · WASM · Python"],
        ["Uni", tr("UAEM — Ingeniería en Computación", "UAEM — Computer Engineering")],
        ["Loc", tr("Valle de Chalco, MX · Remoto", "Valle de Chalco, MX · Remote")],
      ];
      out.push({ kind: "ok", text: "omar@portix" });
      out.push({ kind: "dim", text: "-----------" });
      rows.forEach(([k, v]) => out.push({ kind: "out", text: `${k.padEnd(7)}${v}` }));
      return out;
    }

    case "theme":
    case "tema": {
      if (!arg) {
        out.push({ kind: "out", text: tr(`tema actual: ${ctx.themeNames[ctx.theme]}`, `current theme: ${ctx.themeNames[ctx.theme]}`) });
        out.push({ kind: "dim", text: ctx.themes.map((t) => strip(ctx.themeNames[t])).join(" | ") });
        return out;
      }
      const q = strip(arg);
      const found = ctx.themes.find((t) => t === q || strip(ctx.themeNames[t]) === q);
      if (!found) {
        out.push({ kind: "err", text: tr(`tema desconocido: ${arg}`, `unknown theme: ${arg}`) });
        out.push({ kind: "dim", text: ctx.themes.map((t) => strip(ctx.themeNames[t])).join(" | ") });
        return out;
      }
      ctx.setTheme(found);
      out.push({ kind: "ok", text: tr(`tema → ${ctx.themeNames[found]}`, `theme → ${ctx.themeNames[found]}`) });
      return out;
    }

    case "lang":
    case "idioma": {
      const q = strip(arg);
      const next: Language | null = q === "es" || q === "espanol" ? "es" : q === "en" || q === "english" ? "en" : null;
      if (!next) {
        out.push({ kind: "err", text: tr("uso: lang es|en", "usage: lang es|en") });
        return out;
      }
      ctx.setLanguage(next);
      out.push({ kind: "ok", text: next === "es" ? "idioma → español" : "language → English" });
      return out;
    }

    case "cv": {
      ctx.downloadCv();
      out.push({ kind: "ok", text: tr("descargando CV…", "downloading résumé…") });
      return out;
    }

    case "contact":
    case "contacto": {
      out.push({ kind: "link", text: ctx.email, href: `mailto:${ctx.email}` });
      out.push({ kind: "link", text: "github.com/omarPVP123131", href: ctx.github });
      out.push({ kind: "link", text: "linkedin.com/in/omar-palomares-velasco", href: ctx.linkedin });
      return out;
    }

    case "music":
    case "musica": {
      ctx.goto("music");
      out.push({ kind: "ok", text: tr("compongo piano. Bajando al teclado…", "I compose piano. Scrolling to the keyboard…") });
      return out;
    }

    case "goto":
    case "cd": {
      const id = SECTIONS[strip(arg).replace(/^\//, "")];
      if (!id) {
        out.push({ kind: "err", text: tr("secciones: work | approach | music | contact", "sections: work | approach | music | contact") });
        return out;
      }
      ctx.goto(id);
      out.push({ kind: "ok", text: `→ #${id}` });
      return out;
    }

    case "sudo": {
      out.push({
        kind: "err",
        text: tr(
          "omar no figura en sudoers. Este incidente no será reportado a nadie.",
          "omar is not in the sudoers file. This incident will not be reported to anyone."
        ),
      });
      return out;
    }

    case "rm": {
      out.push({
        kind: "err",
        text: tr("rm: sistema de archivos de solo lectura. Buen intento.", "rm: read-only file system. Nice try."),
      });
      return out;
    }

    default:
      out.push({
        kind: "err",
        text: tr(`op.sh: comando no encontrado: ${head}. Escribe help`, `op.sh: command not found: ${head}. Type help`),
      });
      return out;
  }
}

/** Completion for the word being typed: commands first, then project names after cat/open. */
export function complete(value: string, projects: Project[]): string | null {
  const m = value.match(/^(\S*)(\s+(\S*))?$/);
  if (!m) return null;
  const [, word, space, argRaw] = m;
  if (!space) {
    const hit = COMMAND_NAMES.find((c) => c.startsWith(word.toLowerCase()) && c !== word.toLowerCase());
    return hit && word ? hit + " " : null;
  }
  const c = strip(word);
  if (c === "cat" || c === "open" || c === "show" || c === "abrir") {
    const q = strip(argRaw || "");
    const hit = projectNames(projects).find((n) => n.startsWith(q) && n !== q);
    return hit ? `${word} ${hit}` : null;
  }
  return null;
}
