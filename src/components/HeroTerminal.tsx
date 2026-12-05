import React, { useEffect, useRef, useState } from "react";
import { flair } from "../data/flair-copy";
import { complete, Line, run, TermCtx, thumbOf } from "../lib/terminal";

const welcome = (ctx: TermCtx): Line[] => {
  const hint = flair[ctx.language].term.hint;
  const res = run("cat portix", ctx);
  return [{ kind: "dim", text: hint }, ...(res === "clear" ? [] : res)];
};

export default function HeroTerminal({ ctx }: { ctx: TermCtx }) {
  const t = flair[ctx.language].term;
  const [lines, setLines] = useState<Line[]>(() => welcome(ctx));
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(-1);
  const touched = useRef(false);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Until the visitor interacts, keep the greeting in sync with the site language.
  useEffect(() => {
    if (!touched.current) setLines(welcome(ctx));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctx.language]);

  useEffect(() => {
    if (!touched.current) return;
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  const exec = (raw: string) => {
    touched.current = true;
    const res = run(raw, ctx);
    if (raw.trim()) setHistory((h) => [...h, raw.trim()].slice(-40));
    setCursor(-1);
    setValue("");
    if (res === "clear") setLines([]);
    else if (res.length) setLines((prev) => [...prev, ...res].slice(-80));
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      exec(value);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!history.length) return;
      const next = cursor < 0 ? history.length - 1 : Math.max(0, cursor - 1);
      setCursor(next);
      setValue(history[next]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (cursor < 0) return;
      const next = cursor + 1;
      if (next >= history.length) {
        setCursor(-1);
        setValue("");
      } else {
        setCursor(next);
        setValue(history[next]);
      }
    } else if (e.key === "Tab" && value.trim()) {
      const hit = complete(value, ctx.projects);
      if (hit) {
        e.preventDefault();
        setValue(hit);
      }
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      touched.current = true;
      setLines([]);
    }
  };

  const focusInput = () => {
    const sel = window.getSelection();
    if (sel && sel.toString()) return;
    inputRef.current?.focus({ preventScroll: true });
  };

  return (
    <section className="term" aria-label={t.label}>
      <div className="term-bar">
        <span className="term-title">{t.title}</span>
        <span className="term-key" aria-hidden="true">{t.open}</span>
      </div>
      <div className="term-log" ref={logRef} role="log" aria-live="polite" onClick={focusInput}>
        {lines.map((line, i) => {
          if (line.kind === "img") {
            const p = line.project;
            return (
              <img
                key={i}
                className="term-img"
                src={thumbOf(p)}
                alt={p.screenshotAlt?.[ctx.language] || p.title}
                width={p.width}
                height={p.height}
                loading={p.slug === "portix" ? "eager" : "lazy"}
                decoding="async"
              />
            );
          }
          if (line.kind === "link") {
            return (
              <a key={i} className="term-line term-link" href={line.href} target={line.href.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer">
                {line.text}
              </a>
            );
          }
          if (line.kind === "cmd") {
            return (
              <div key={i} className="term-line term-cmd">
                <span className="term-ps" aria-hidden="true">$</span> {line.text}
              </div>
            );
          }
          return (
            <div key={i} className={`term-line term-${line.kind}`}>
              {line.text}
            </div>
          );
        })}
      </div>
      <div className="term-chips">
        {t.chips.map((c) => (
          <button key={c} type="button" className="term-chip" onClick={() => exec(c)}>
            {c}
          </button>
        ))}
      </div>
      <label className="term-prompt">
        <span className="term-ps" aria-hidden="true">$</span>
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          aria-label={t.input}
          placeholder={t.input}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="send"
        />
      </label>
    </section>
  );
}
