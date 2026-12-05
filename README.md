# Omar Palomares Velasco — Portafolio

[![CI](https://github.com/omarPVP123131/portfolio-react/actions/workflows/ci.yml/badge.svg)](https://github.com/omarPVP123131/portfolio-react/actions/workflows/ci.yml)
[![Node 26](https://img.shields.io/badge/node-26-339933)](https://nodejs.org/)
[![React 19](https://img.shields.io/badge/react-19-61dafb)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/typescript-5.x-3178c6)](https://www.typescriptlang.org/)
[![Licencia: todos los derechos reservados](https://img.shields.io/badge/licencia-todos%20los%20derechos%20reservados-lightgrey)](LICENSE)

Portafolio personal, bilingüe (ES/EN), de **Omar Palomares Velasco** — desarrollador de software enfocado en sistemas: sistemas operativos, lenguajes de programación, compiladores y producto real, casi siempre en **Rust**. Valle de Chalco, Valle de México · remoto.

> **English:** Personal bilingual portfolio of Omar Palomares Velasco — a systems-focused software engineer in Mexico. Editorial dark identity, self-hosted type, real captures only, prudent claims. Spanish is the primary reading language; the site toggles ES/EN.

- **Repositorio:** https://github.com/omarPVP123131
- **Estado:** v6.5.0 (2026-12-05). **SEO/IA: prerender SSR en build time** — el HTML de producción ya trae el DOM completo (`renderToString` + `hydrateRoot`, sin Chromium en el postbuild): crawlers sin JS y agentes de IA ven el taller, la terminal y los proyectos, no un `#root` vacío. `<noscript>` completo y `llms.txt` auto-generados desde `projects.ts` (siempre sincronizados); JSON-LD ampliado (Person + WebSite, alumniOf UAEM, inLanguage); `robots.txt` con Allow explícito para GPTBot/OAI-SearchBot/ChatGPT-User/ClaudeBot/PerplexityBot/Google-Extended/CCBot. Hidratación verificada en Chromium (React dev: 0 warnings; con EN/tema en localStorage: consola limpia). Autoplay/reduced-motion decididos tras hidratar; quien vuelve con EN guardado puede ver un flash ES→EN. QA 26/26, E2E 4/4, tests 8/8. v6.4.0 (2026-12-05). **Móvil ≤480 px reequilibrado** (feedback real de OnePlus 8 + captura): insignia en 1 línea, versalitas de-espaciadas (kicker .13em, meta .10em), titulares con text-wrap: balance, .term sin la imagen del Portix (la misma captura aparece en su tarjeta) y welcome completa visible, chips en 1 fila, header más compacto, ritmo +amplio entre secciones. Solo CSS ≤480 px (+ fallback en ≤340 px) — PC y tablet intactos. QA 26/26, E2E 4/4, tests 8/8. v6.3.1: **Móvil/táctil:** la tarjeta destacada de Portix muestra su poster colorido (antes el GIF de boot, casi negro: ~32/255 en todos los frames) y el GIF se reproduce al primer hover/toque; autoplay de GIFs solo con hover fino; la welcome de la terminal más compacta en ≤720 px (img ≤132 px); fallback sólido del header si `backdrop-filter` no existe (WebViews antiguas). Medición honesta del header: 96 px (2 filas), acciones de 44 px — está bien, no se tocó. QA 26/26, E2E 4/4, tests 8/8. v6.3.0:  **Móvil v2:** boot 1160→730 ms (el `.is-booting` pausaba las animaciones de entrada del hero — ahora arranca antes), `fetchPriority=high` en la captura eager, prefetch on-idle de GIFs restringido a effectiveType 4g/desconocido (3g fuera), poster de NetSniffer PNG 343K→WebP 40K, assets totales **8.12→7.82 MB**. QA multi-ancho ampliado: 11 viewports + 2 landscapes × ES/EN = **26 casos** (360/390/412/430/600/820, landscape 844×390 y 915×412). Lighthouse móvil **en vivo** (3 corridas seguidas, 2026-12-05): **100 / 100 / 100 / 100**, LCP 0.9–1.4 s, TBT 30–40 ms, CLS 0.006 (TBT 150 ms y LCP ~2.2 s antes del cambio). Medido con honestidad: math-lab.gif (1.1 MB) re-paletizado dio un archivo **mayor** → se mantiene. Novedades anteriores (v6.2.0): **vitest 5 + jsdom 31 + Vite 7** adoptados (los mayores antes ignorados en Dependabot; la suite sigue 8/8 y el bundle no cambia: 85.4 kB gz; ojo: **node local ≥ 22.22 o 26** para los tests, igual que CI/Vercel — jsdom 31 no corre en node 20). LOMP y Netscope migradas a WebP animado (−0.5 MB en el taller). Novedades anteriores (v6.1.0): **React 18 → 19.3** (con @types/react 19, @testing-library/react 16 + @testing-library/dom, TypeScript 5.9.3; absorbe los bumps menores de Dependabot ya verificados en verde: jest-dom 6.9.1, user-event 14.6.14, playwright-core 1.65.2, typescript 5.9.3). Lighthouse tras React 19: móvil **97/100/100/100** (LCP 2.1 s, TBT 100 ms, CLS 0.008 — −2 pts por el runtime más pesado, sigue > 92) · desktop **100/100/100/100** (LCP 0.6 s). El chunk entry crece 62.9 → 85.75 kB gz por el runtime de React 19; el presupuesto en CI se ajustó explícitamente a 90 kB (cualquier regresión adicional falla el gate). Suite 8/8, QA 10/10. Novedades anteriores (v6.0): **Migración de Create React App a Vite 6 + vitest** (react-scripts eliminado; TypeScript 5.7; build idéntico en peso: entry ~63 kB gz, chunks async de paleta y boot; QA multi-ancho automatizada 10/10 × ES/EN). Lighthouse tras la migración: **móvil 99 / 100 / 100 / 100** (LCP 1.8 s, CLS 0.006) · **desktop 100 / 100 / 100 / 100** (LCP 0.5 s). CI en Node 26 verde (suite de 8 tests, presupuestos de assets/bundle/contraste). En vivo en https://portfolio-react-nine-xi.vercel.app/ — redespliegue automático en cada push a `main`. Novedades anteriores (v5.7): Lighthouse re-medido tras la migración a capturas reales: **móvil 99 / 100 / 100 / 100** · **desktop 100 / 100 / 100 / 100** (Performance / Accesibilidad / Best Practices / SEO), LCP móvil 1.9 s, CLS 0.005. Carga inicial 452 KB → ~506 KB incluidas fuentes con preload. Paquete de mejora (10 puntos): contraste AA en los 4 temas (`--muted-2`), escala tipográfica fluida, preload de fuentes, skeletons de captura, tokens de movimiento (`--dur-1..4`, `--stagger`), densidad móvil y tap-targets ≥ 34 px, `srcset`/`sizes` para posters (640/960/original), code-split de paleta y boot, presupuesto en CI (assets + bundle + contraste + tests) y suite de tests (7/7). Novedades anteriores del paquete v5.6: En vivo en https://portfolio-react-nine-xi.vercel.app/ — redespliegue automático en cada push a `main`. Novedades del paquete: piano retirado, SEO completo (og.png 1200×630, canonical, JSON-LD, `sitemap.xml`), Lighthouse **95 / Accesibilidad 96 / Best Practices 96 / SEO 100**, carga inicial 1134 KB → 452 KB (fuentes hasheadas, WebP animados, eager solo en el primer proyecto), manifest PWA completo (`maskable`, `scope`, `id`), CI (`tsc --noEmit` + build) y Dependabot. Se retiró la sección de música (piano) para enfocar el taller en producto.

---

## Índice

1. [Qué es esto](#qué-es-esto)
2. [Proyectos y criterio editorial](#proyectos-y-criterio-editorial)
3. [Stack](#stack)
4. [Inicio rápido](#inicio-rápido)
5. [Scripts](#scripts)
6. [Estructura del repositorio](#estructura-del-repositorio)
7. [Identidad visual y temas](#identidad-visual-y-temas)
8. [Accesibilidad y calidad](#accesibilidad-y-calidad)
9. [CVs (ES/EN, una página)](#cvs-esen-una-página)
10. [Despliegue](#despliegue)
11. [Privacidad](#privacidad)
12. [Historial del repositorio](#historial-del-repositorio)
13. [Limitaciones conocidas](#limitaciones-conocidas)
14. [Licencia](#licencia)

---

## Qué es esto

Un portafolio de una página (con anclas) que presenta trabajo real, decisiones de ingeniería y evidencia — no promesas:

- **Solo capturas y demos reales.** Ninguna imagen está inventada ni generada. Los GIFs son grabaciones del software funcionando.
- **Afirmaciones prudentes.** Lo que está en desarrollo se etiqueta como tal; lo que es una propuesta documentada se describe como planificación, no como software terminado.
- **Bilingüe de verdad.** Todo el contenido (proyectos, estados, pies de foto, metadatos) existe en ES y EN; el idioma se recuerda en `localStorage`.
- **Sin relleno.** Sin carruseles decorativos, sin contadores animados, sin "skills bars". La tipografía hace el trabajo.
- **Privado por defecto.** Sin analítica, sin píxeles, sin fuentes de terceros.

## Proyectos y criterio editorial

El sitio separa **trabajo seleccionado** (destacado) de **herramientas y experimentos** (laboratorio), y etiqueta el estado cuando aporta contexto honesto:

| Proyecto | Qué es | Estado |
|---|---|---|
| **Portix OS** | Sistema operativo x86_64 desde cero en Rust `no_std`: loader en ensamblador, kernel, memoria, VFS, drivers, escritorio gráfico. ~20,000 líneas. | Completo y arrancable en QEMU |
| **Lumen** | Lenguaje de programación propio con VM, borrow checker y compilador autocompilable; playground WebAssembly (árbol de Pitágoras, ~4,095 segmentos) vía puente LUMEN ↔ JS. ~20,000 líneas. | Playground público |
| **PhotoLab** | Laboratorio del efecto fotoeléctrico: motor de física en Rust→WASM, UI Tauri 2 + Svelte 5, release para Windows | Release descargable |
| **Dualidad Onda-Partícula** | Simulador 3D de doble rendija; cada fotón suma al patrón. Colaboración con Leonardo Miguel Vega Carbajal | Release v1.0.0 |
| **POS Rust** | Punto de venta de escritorio para abarrotes (egui + SQLite, atajos, corte de caja, API local/HTTP) | En uso activo; detalles por verificar directamente |
| **NetSniffer** | Analizador de tráfico IPv4 en Python (captura, filtros, TCP/UDP/ICMP) | Disponible |
| **Zaphyr** | Compilador procedural de tipado estático en Rust, salida ELF/PE | En desarrollo activo, núcleo incompleto |
| **NetScope** | Analizador PCAP/PCAPNG en Rust | Solo propuesta documentada, sin código |

Las notas de los repositorios públicos pueden estar desactualizadas; por eso las cifras (líneas de código, versiones) se cualifican y nunca se presentan como auditadas.

## Stack

- **React 19 + TypeScript** (strict, 5.9) sobre **Vite 7** (dev server + build, `@vitejs/plugin-react`).
- **CSS propio** sin frameworks ni preprocesadores: custom properties, `clamp()`, grid/flex, `@media print`, `@supports (animation-timeline: view())`.
- **Tipografías autoalojadas** (~63 KB latin total): Space Grotesk (texto/display) y JetBrains Mono (metadatos/terminal). Sin Google Fonts ni CDN.
- **Iconos propios** como componentes SVG inline.
- **Sin backend.** El formulario de contacto es `mailto:` + copiar email al portapapeles.
- **PWA ligera:** `manifest.json` oscuro, favicon SVG.
- Node 18+ recomendado.

## Inicio rápido

```bash
npm install        # o npm ci
npm start          # http://localhost:3000
```

Para servir el build estático de producción:

```bash
npm run build
npx serve -s build
```

No hay variables de entorno que configurar: el sitio es estático y no llama a ninguna API.

## Scripts

| Comando | Qué hace |
|---|---|
| `npm start` / `npm run dev` | Servidor de desarrollo Vite (hot reload) en :3000 |
| `npm run build` | Build de producción en `build/` (`tsc --noEmit` + Vite, minificado, assets hasheados) |
| `npm test` | Suite con Testing Library 16 + **vitest** (**8/8**: render, idioma, paleta Ctrl+K/trap Tab, lightbox + focus trap, capturas) |
| `npm run qa` | QA multi-ancho automatizada (Playwright sobre Chromium: 320–1440 px × ES/EN; requiere `/usr/bin/chromium` u opcional `CHROMIUM_PATH`) |
| `npm run preview` | Sirve el build de producción localmente |
| `npm ci` | Instalación limpia y reproducible desde `package-lock.json` |

## Estructura del repositorio

```
├── src/
│   ├── App.tsx            # La aplicación completa (i18n, temas, lightbox, secciones)
│   ├── app.css            # CSS base (tokens, temas, print, responsive)
│   ├── flair.css          # Estilos v5 (terminal, hero, hexdump)
│   ├── data/              # projects.ts (proyectos) + flair-copy.ts + utils
│   ├── components/        # BootScreen, ProjectImage, íconos…
│   ├── fonts/             # Space Grotesk + JetBrains Mono (latin, woff2, hasheadas)
│   └── index.tsx, index.css, types/, lib/
├── public/
│   ├── images/            # Capturas reales (WebP + PNG) y og.png (1200×630)
│   ├── cv-omar-palomares-velasco-{es,en}.pdf
│   ├── manifest.json      # PWA oscuro (maskable, scope, id)
│   ├── robots.txt · sitemap.xml · favicon.svg · logo*.png
│   └── index.html         # Meta/OG/JSON-LD (canonical al dominio en vivo)
├── .github/               # CI (Node, tsc, build) + Dependabot + plantillas
├── build/                 # Salida de producción (gitignored)
└── vercel.json            # Framework Vite, output build/, redespliegue automático
```

## Identidad visual y temas

- **Canvas oscuro fósforo** con **un** acento lima (`#a3e635` familia). "Un acento por pantalla".
- **Tipografía como arquitectura:** display apretado (Space Grotesk 800, `letter-spacing` negativo), metadatos en JetBrains Mono en versalitas monoespaciadas, kickers con prefijo `$` **solo donde la metáfora de terminal es literal** (panel del proyecto estrella y la bitácora "EN DESARROLLO").
- **Editorial grid** con un punto de quiebre deliberado por pantalla (p.ej. bento de casos con el primero a fila completa).
- **4 temas** conmutables desde el footer (persisten): **Fósforo** (lima), **Ámbar**, **Cian**, **Grafito**. El `<meta theme-color>` y el `manifest.json` acompañan.
- **Movimiento con significado:** revelado `animation-timeline: view()` solo con `prefers-reduced-motion: no-preference`; `@media print` fuerza contenido visible; carete parpadeante en el nombre con guarda de reduced-motion.

## Accesibilidad y calidad

Medido sobre el sitio en vivo tras la migración a Vite (Lighthouse 12, Chromium headless, 2026-12-05):

| Categoría | Móvil | Desktop |
|---|---|---|
| Performance | **99** | **100** |
| **Accessibility** | **100** | **100** |
| Best Practices | **100** | **100** |
| SEO | **100** | **100** |

- CLS ≈ 0.005 / 0.015, TBT 50 ms / 0 ms, LCP 1.9 s / 0.4 s.
- Targets táctiles reales ≥ 24 px (dots de tema con caja de 34 px) y ≥ 44 px en nav/acciones.
- Nombres accesibles alineados con el texto visible (WCAG 2.5.3); lightbox con rol de diálogo, cierre con Escape y restauración de foco; skip-link; `:focus-visible` visible; `prefers-reduced-motion` respetado.
- QA multi-ancho con Playwright (320/360/375/390/412/430/600/768/820/1024/1440 + landscape 844×390 y 915×412 × ES/EN = 26 casos): cero desbordes horizontales, cero errores de consola; el alto total de página en 375 px bajó de ~7,360 a ~6,460 px tras la compactación v5.3.
- Contraste mínimo AA en los 4 temas (tokens `--muted-2` por tema).

## CVs (ES/EN, una página)

Los PDFs en `public/` (y `cv/`) son **una página tamaño Carta** cada uno, generados desde `cv/cv-es.html` / `cv/cv-en.html` (mismo sistema visual que el sitio):

```bash
cd cv
/usr/bin/chromium --headless=new --no-sandbox --print-to-pdf=cv-omar-palomares-velasco-es.pdf \
  --no-pdf-header-footer file://$PWD/cv-es.html
```

Los PDF **no se editan a mano**; se edita el HTML y se regenera. El EN es una traducción paralela del ES (misma estructura, mismos datos verificados: UAEM 2026—actualidad, formación dual TESCHA–CECyTEM 2022—2026, sin edad hardcodeada).

## Despliegue

Cualquier hosting estático sirve el contenido de `build/` (Vercel, Netlify, Cloudflare Pages, GitHub Pages). No hay funciones serverless, ni base de datos, ni variables de entorno. El repositorio incluye `vercel.json` (framework Vite, build `npm run build`, salida `build/`): el repo ya está importado: cada push a `main` redespliega solo. En vivo en **https://portfolio-react-nine-xi.vercel.app/**.

## Privacidad

- Sin analítica, cookies de tracking ni peticiones a terceros.
- La edad mostrada se calcula en cliente desde la fecha de nacimiento; no se hardcodea.
- Los CVs viven en Google Drive como archivos **privados**; su publicación queda pendiente de aprobación explícita del autor.
## Historial del repositorio

El repositorio vive en GitHub: https://github.com/omarPVP123131/portfolio-react

El historial se reescribió el 2026-12-05 para dejarlo limpio: un commit inicial
con la v5.5 purgada (sin archivos de trabajo ni secretos), autor
`omarPVP123131 <omarPVP123131@users.noreply.github.com>`. A partir de ahí, cada
cambio es un commit descriptivo sobre `main`. El CI (GitHub Actions, Node 26) presupuesta assets y bundle, verifica contraste
de diseño (4 temas), tipos, tests (vitest) y build en cada push y PR; Dependabot
propone actualizaciones semanales (las mayores incompatibles se ignoran en
`.github/dependabot.yml`).

## Limitaciones conocidas

- **Cobertura de tests mínima (7 pruebas de humo):** verifican render, cambio de
  idioma, paleta (Ctrl+K / Escape / filtrado) y lightbox (apertura, cierre con
  restauración de foco, focus trap). No hay aún pruebas de captura de píxeles ni
  E2E; la QA visual multi-ancho se sigue haciendo manualmente.
- **Boot `OP.SYS`:** el primer arranque de la sesión retrasa ~0.9 s el primer
  contenido significativo por diseño (la firma visual del sitio). Se puede
  saltar con cualquier tecla o clic.
- **0 dependencias sin uso** (EmailJS, framer-motion, swiper, Radix,
  shadcn/tailwind…); se eliminaron en v5.3 junto con `components.json`,
  `tailwind.config.js`, `postcss.config.js` y el helper `cn()`. El grafo de
  dependencias es hoy react + react-dom; el toolchain vive en devDependencies (vite, vitest, typescript).

## Licencia

Todos los derechos reservados. Este es el portafolio personal de Omar Palomares Velasco: el código, los textos, las capturas y los logos son suyos. No se autoriza republicación, redistribución ni uso comercial sin permiso explícito. Los proyectos enlazados tienen sus propias licencias en sus repositorios.
