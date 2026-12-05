import React, { useRef, useState } from "react";

type Key = { note: string; freq: number; key: string; black?: boolean; slot: number };

// One octave, C4–C5. `slot` is the white-key index the key sits on (black keys sit on its right edge).
const KEYS: Key[] = [
  { note: "C4", freq: 261.63, key: "a", slot: 0 },
  { note: "C#4", freq: 277.18, key: "w", black: true, slot: 0 },
  { note: "D4", freq: 293.66, key: "s", slot: 1 },
  { note: "D#4", freq: 311.13, key: "e", black: true, slot: 1 },
  { note: "E4", freq: 329.63, key: "d", slot: 2 },
  { note: "F4", freq: 349.23, key: "f", slot: 3 },
  { note: "F#4", freq: 369.99, key: "t", black: true, slot: 3 },
  { note: "G4", freq: 392.0, key: "g", slot: 4 },
  { note: "G#4", freq: 415.3, key: "y", black: true, slot: 4 },
  { note: "A4", freq: 440.0, key: "h", slot: 5 },
  { note: "A#4", freq: 466.16, key: "u", black: true, slot: 5 },
  { note: "B4", freq: 493.88, key: "j", slot: 6 },
  { note: "C5", freq: 523.25, key: "k", slot: 7 },
];

type AudioCtor = typeof AudioContext;

export default function MiniPiano({ label }: { label: string }) {
  const ac = useRef<AudioContext | null>(null);
  const [down, setDown] = useState<Record<string, boolean>>({});

  const flash = (note: string) => {
    setDown((d) => ({ ...d, [note]: true }));
    window.setTimeout(() => setDown((d) => ({ ...d, [note]: false })), 160);
  };

  const play = (k: Key) => {
    flash(k.note);
    try {
      const Ctor: AudioCtor | undefined =
        window.AudioContext || (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext;
      if (!Ctor) return;
      if (!ac.current) ac.current = new Ctor();
      const ctx = ac.current;
      if (ctx.state === "suspended") void ctx.resume();
      const now = ctx.currentTime;
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.exponentialRampToValueAtTime(0.32, now + 0.012);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 1.7);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(3200, now);
      lp.frequency.exponentialRampToValueAtTime(900, now + 1.2);
      lp.connect(master);
      master.connect(ctx.destination);
      [
        { type: "triangle" as OscillatorType, mult: 1, gain: 1 },
        { type: "sine" as OscillatorType, mult: 2, gain: 0.35 },
        { type: "sine" as OscillatorType, mult: 3, gain: 0.12 },
      ].forEach((p) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = p.type;
        osc.frequency.setValueAtTime(k.freq * p.mult, now);
        g.gain.setValueAtTime(p.gain, now);
        osc.connect(g);
        g.connect(lp);
        osc.start(now);
        osc.stop(now + 1.8);
      });
    } catch {
      /* Audio is optional. */
    }
  };

  const onContainerKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const k = KEYS.find((x) => x.key === e.key.toLowerCase());
    if (k) play(k);
  };

  const press = (k: Key) => (
    <button
      key={k.note}
      type="button"
      className={`pkey ${k.black ? "pkey-black" : "pkey-white"}${down[k.note] ? " is-down" : ""}`}
      style={
        k.black
          ? { left: `calc(${(k.slot + 1) * 12.5}% - 4%)` }
          : { left: `${k.slot * 12.5}%` }
      }
      aria-label={k.note}
      onPointerDown={(e) => {
        e.preventDefault();
        play(k);
      }}
      onClick={(e) => {
        // Keyboard activation (Enter/Space) arrives with detail === 0; pointer input already played.
        if (e.detail === 0) play(k);
      }}
    >
      <span aria-hidden="true">{k.key}</span>
    </button>
  );

  return (
    <div className="piano" role="group" aria-label={label} onKeyDown={onContainerKey}>
      {KEYS.filter((k) => !k.black).map(press)}
      {KEYS.filter((k) => k.black).map(press)}
    </div>
  );
}
