#!/usr/bin/env node
// Postbuild (fase 1 SEO/IA): reescribe build/index.html con un <noscript> completo
// del taller (proyectos + contacto + CV) para crawlers que no ejecutan JS, y
// genera build/llms.txt desde los mismos datos. Auto-contenido: se actualiza con
// cada build; no requiere mantenimiento manual.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const buildFile = join(root, "build", "index.html");
const tmp = join(root, "node_modules", ".cache-projects.cjs");

execFileSync(
  join(root, "node_modules", ".bin", "esbuild"),
  ["src/data/projects.ts", "--bundle", "--platform=node", "--format=cjs", "--outfile=" + tmp, "--log-level=warning"],
  { cwd: root, stdio: "inherit" }
);
const require = createRequire(import.meta.url);
const { projects } = require(tmp);
rmSync(tmp, { force: true });

const esc = (t) =>
  String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const SITE = "https://portfolio-react-nine-xi.vercel.app";
const repo = (p) => p.link.replace(/^https?:\/\//, "");

const items = projects
  .map((p) => {
    const status = p.status ? ` — ${p.status.label.es}` : "";
    const specs = (p.spec || []).map(([k, v]) => `${k}: ${v}`).join(" · ");
    return `        <li><strong>${esc(p.title)}</strong>${esc(status)}. ${esc(p.detail.es)}${specs ? ` Specs: ${esc(specs)}.` : ""} <a href="${esc(p.link)}">${esc(repo(p))}</a></li>`;
  })
  .join("\n");

const noscript = `<noscript>
      <style>body{background:#0b0f0d;color:#e7ece3;font-family:system-ui,sans-serif;max-width:720px;margin:auto;padding:24px;line-height:1.55}a{color:#a3e635}h1{font-size:1.6rem;line-height:1.2}h2{font-size:1rem;letter-spacing:.12em;text-transform:uppercase;color:#a3e635}li{margin:10px 0}</style>
      <h1>Omar Palomares Velasco — Desarrollador de sistemas y software</h1>
      <p>Ingeniería en Computación (UAEM — Valle de Chalco). Construyo en Rust: un sistema operativo propio (Portix OS), un lenguaje con compilador propio (Lumen) y software de escritorio real. Contacto: <a href="mailto:omarpalvel@gmail.com">omarpalvel@gmail.com</a> · <a href="https://github.com/omarPVP123131">github.com/omarPVP123131</a> · <a href="https://www.linkedin.com/in/omar-palomares-velasco-b9ab04416/">LinkedIn</a> · CV: <a href="${SITE}/cv-omar-palomares-velasco-es.pdf">ES</a> · <a href="${SITE}/cv-omar-palomares-velasco-en.pdf">EN</a></p>
      <h2>Proyectos</h2>
      <ul>
${items}
      </ul>
      <p lang="en">Software engineer — systems &amp; software in Rust: a from-scratch OS (Portix OS), a self-hosted-compiler language (Lumen) and desktop software. Contact: omarpalvel@gmail.com · github.com/omarPVP123131</p>
    </noscript>`;

let html = readFileSync(buildFile, "utf8");
const START = "<!-- noscript-start -->", END = "<!-- noscript-end -->";
const a = html.indexOf(START), b = html.indexOf(END);
if (a === -1 || b === -1) throw new Error("marcadores noscript no encontrados en build/index.html");
html = html.slice(0, a) + START + "\n    " + noscript + "\n    " + END + html.slice(b + END.length);
writeFileSync(buildFile, html);

const llms = `# Omar Palomares Velasco
Desarrollador de sistemas y software (México · Valle de Chalco). Construye en Rust:
sistemas a bajo nivel, lenguajes y software de escritorio. Stack: Rust, C, x86_64,
no_std, WASM, Python, TypeScript, React, Vite.

## Perfil
- Sitio: ${SITE}/ (ES, con conmutador EN)
- Rol: Systems & software developer (UAEM — Ingeniería en Computación)
- Enfoque: sistemas operativos, lenguajes/compiladores, producto de escritorio

## Proyectos (del mismo projects.ts que sirve el sitio)
${projects.map((p) => `- **${p.title}** — ${p.detail.es} (${repo(p)})`).join("\n")}

## Enlaces
- Portafolio: ${SITE}/
- GitHub: https://github.com/omarPVP123131
- LinkedIn: https://www.linkedin.com/in/omar-palomares-velasco-b9ab04416/
- Email: omarpalvel@gmail.com
- CV (ES): ${SITE}/cv-omar-palomares-velasco-es.pdf
- CV (EN): ${SITE}/cv-omar-palomares-velasco-en.pdf

> Generado en build time desde src/data/projects.ts; lista siempre sincronizada con el sitio.
`;
writeFileSync(join(root, "build", "llms.txt"), llms);
console.log(`gen-noscript: noscript + build/llms.txt generados (${projects.length} proyectos)`);
