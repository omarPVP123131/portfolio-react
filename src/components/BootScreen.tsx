import React, { useEffect, useState } from "react";
import { flair } from "../data/flair-copy";
import { Language } from "../types";

const KEY = "portfolio-boot-seen";

export const shouldBoot = (): boolean => {
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    if (window.location.hash) return false;
    return window.sessionStorage.getItem(KEY) !== "1";
  } catch {
    return false;
  }
};

export default function BootScreen({
  language,
  projectCount,
  onDone,
}: {
  language: Language;
  projectCount: number;
  onDone: () => void;
}) {
  const lines = [
    "OP.SYS 5.5 · portfolio",
    "[ ok ] loader   fonts · theme · locale",
    `[ ok ] memory   projects.ts · ${projectCount} entries`,
    "[ ok ] vfs      /work /approach /music /contact",
    "[ ok ] desktop  ready",
  ];
  const [shown, setShown] = useState(1);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    let done = false;
    const timers: number[] = [];
    const finish = () => {
      if (done) return;
      done = true;
      try {
        window.sessionStorage.setItem(KEY, "1");
      } catch {
        /* optional */
      }
      setLeaving(true);
      timers.push(window.setTimeout(onDone, 260));
    };
    for (let i = 1; i < lines.length; i += 1) {
      timers.push(window.setTimeout(() => setShown(i + 1), i * 240));
    }
    timers.push(window.setTimeout(finish, lines.length * 240 + 120));
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", finish);
    window.addEventListener("pointerdown", finish);
    return () => {
      document.body.style.overflow = prevOverflow;
      timers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener("keydown", finish);
      window.removeEventListener("pointerdown", finish);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={`boot${leaving ? " is-leaving" : ""}`} aria-hidden="true">
      <pre className="boot-log">
        {lines.slice(0, shown).map((l, i) => (
          <span key={i} className={l.startsWith("[") ? "boot-ok" : "boot-head"}>
            {l}
            {"\n"}
          </span>
        ))}
        <span className="boot-caret" />
      </pre>
      <span className="boot-skip">{flair[language].boot.skip}</span>
    </div>
  );
}
