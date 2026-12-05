import React, { useEffect, useMemo, useRef, useState } from "react";
import { flair } from "../data/flair-copy";
import { Language } from "../types";

export type PaletteItem = {
  id: string;
  group: string;
  label: string;
  hint?: string;
  keywords?: string;
  run: () => void;
};

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function CommandPalette({
  language,
  items,
  onClose,
}: {
  language: Language;
  items: PaletteItem[];
  onClose: () => void;
}) {
  const t = flair[language].palette;
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  const results = useMemo(() => {
    const q = norm(query.trim());
    if (!q) return items;
    return items.filter((it) => norm(`${it.label} ${it.group} ${it.keywords || ""}`).includes(q));
  }, [items, query]);

  useEffect(() => {
    lastFocus.current = document.activeElement as HTMLElement | null;
    inputRef.current?.focus();
    return () => lastFocus.current?.focus?.();
  }, []);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const choose = (it?: PaletteItem) => {
    if (!it) return;
    onClose();
    window.setTimeout(it.run, 30);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (results.length ? (a + 1) % results.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (results.length ? (a - 1 + results.length) % results.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(results[active]);
    } else if (e.key === "Tab") {
      e.preventDefault();
    }
  };

  let lastGroup = "";
  return (
    <div
      className="palette-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="palette" role="dialog" aria-modal="true" aria-label={t.label} onKeyDown={onKeyDown}>
        <input
          ref={inputRef}
          className="palette-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.placeholder}
          aria-label={t.label}
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={results[active] ? `pal-${results[active].id}` : undefined}
          autoComplete="off"
          spellCheck={false}
        />
        <ul className="palette-list" id="palette-list" role="listbox" ref={listRef}>
          {results.length === 0 && <li className="palette-empty">{t.empty}</li>}
          {results.map((it, i) => {
            const header = it.group !== lastGroup;
            lastGroup = it.group;
            return (
              <React.Fragment key={it.id}>
                {header && <li className="palette-group" role="presentation">{it.group}</li>}
                <li
                  id={`pal-${it.id}`}
                  role="option"
                  aria-selected={i === active}
                  className={`palette-item${i === active ? " is-active" : ""}`}
                  onMouseMove={() => setActive(i)}
                  onClick={() => choose(it)}
                >
                  <span>{it.label}</span>
                  {it.hint && <span className="palette-hint-r">{it.hint}</span>}
                </li>
              </React.Fragment>
            );
          })}
        </ul>
        <div className="palette-foot">{t.hint}</div>
      </div>
    </div>
  );
}
