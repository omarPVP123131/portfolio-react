import React from "react";

const TEXT = "OMAR PALOMARES VELASCO // PORTIX OS // LUMEN // ZAPHYR // RUST // WASM // ";

function build(rows: number): string {
  let s = 0x2f6e2b1;
  const rnd = () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s & 255;
  };
  const out: string[] = [];
  let t = 0;
  for (let r = 0; r < rows; r += 1) {
    const bytes: number[] = [];
    for (let i = 0; i < 16; i += 1) {
      if (r === 0) bytes.push([0x7f, 0x45, 0x4c, 0x46, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0][i]);
      else if (r % 3 === 1) bytes.push(TEXT.charCodeAt(t++ % TEXT.length));
      else bytes.push(rnd());
    }
    const hex = bytes.map((b) => b.toString(16).padStart(2, "0")).join(" ");
    const ascii = bytes.map((b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : ".")).join("");
    out.push(`${(0x1000 + r * 16).toString(16).padStart(8, "0")}  ${hex.slice(0, 23)}  ${hex.slice(24)}  |${ascii}|`);
  }
  return out.join("\n");
}

const DUMP = build(26);

export default function HexField({ className = "" }: { className?: string }) {
  return (
    <div className={`hexfield ${className}`} data-dump={DUMP} aria-hidden="true" />
  );
}
