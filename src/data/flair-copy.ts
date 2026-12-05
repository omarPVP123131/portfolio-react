import { Language } from "../types";

export const flair: Record<
  Language,
  {
    term: { title: string; label: string; hint: string; input: string; chips: string[]; open: string };
    palette: {
      open: string; placeholder: string; label: string; empty: string; hint: string;
      go: string; projects: string; theme: string; actions: string;
      work: string; approach: string; music: string; contact: string; top: string;
      cv: string; copyEmail: string; langTo: string; replayBoot: string; repo: string; sendMail: string;
    };
    playground: { run: string; loading: string; stop: string };
    music: { kicker: string; title: string; body: string; pianoLabel: string; hint: string; listLabel: string };
    boot: { skip: string };
  }
> = {
  es: {
    term: {
      title: "op.sh — omar@portix:~",
      label: "Terminal interactiva",
      hint: "Escribe un comando o toca uno. help para ver todo.",
      input: "Escribe un comando",
      chips: ["help", "ls", "cat lumen", "neofetch", "music", "cv"],
      open: "Ctrl K",
    },
    palette: {
      open: "Abrir paleta de comandos",
      placeholder: "Ir a… proyecto, sección, tema",
      label: "Paleta de comandos",
      empty: "Sin resultados",
      hint: "↑↓ navegar · Enter ejecutar · Esc cerrar",
      go: "Ir a", projects: "Proyectos", theme: "Tema", actions: "Acciones",
      work: "Trabajo", approach: "Enfoque", music: "Música", contact: "Contacto", top: "Inicio",
      cv: "Descargar CV", copyEmail: "Copiar correo", langTo: "Cambiar a English", replayBoot: "Repetir arranque",
      repo: "Abrir repositorio", sendMail: "Escribir correo",
    },
    playground: { run: "Ejecutar playground", loading: "Cargando playground…", stop: "Detener" },
    music: {
      kicker: "FUERA DEL CÓDIGO",
      title: "También compongo.",
      body: "Escribo música original para piano. Prueba el teclado: A S D F G H J K, o toca las teclas.",
      pianoLabel: "Teclado de piano",
      hint: "Una octava, hecha con Web Audio. Sin archivos de audio.",
      listLabel: "Piezas",
    },
    boot: { skip: "pulsa cualquier tecla para saltar" },
  },
  en: {
    term: {
      title: "op.sh — omar@portix:~",
      label: "Interactive terminal",
      hint: "Type a command or tap one. help lists everything.",
      input: "Type a command",
      chips: ["help", "ls", "cat lumen", "neofetch", "music", "cv"],
      open: "Ctrl K",
    },
    palette: {
      open: "Open command palette",
      placeholder: "Go to… project, section, theme",
      label: "Command palette",
      empty: "No results",
      hint: "↑↓ move · Enter run · Esc close",
      go: "Go to", projects: "Projects", theme: "Theme", actions: "Actions",
      work: "Work", approach: "Approach", music: "Music", contact: "Contact", top: "Top",
      cv: "Download résumé", copyEmail: "Copy email", langTo: "Cambiar a Español", replayBoot: "Replay boot",
      repo: "Open repository", sendMail: "Send email",
    },
    playground: { run: "Run playground", loading: "Loading playground…", stop: "Stop" },
    music: {
      kicker: "OFF THE CLOCK",
      title: "I also compose.",
      body: "I write original piano music. Try the keyboard: A S D F G H J K, or tap the keys.",
      pianoLabel: "Piano keyboard",
      hint: "One octave, made with Web Audio. No audio files.",
      listLabel: "Pieces",
    },
    boot: { skip: "press any key to skip" },
  },
};
