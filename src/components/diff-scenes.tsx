"use client";

import type { ReactNode } from "react";
import { sceneOf, type DiffChange } from "@/lib/diff-pro";

type Art = Record<string, (on: boolean) => ReactNode>;
interface SceneDraw { bg: ReactNode; art: Art }

const L = "rgb(0 0 0 / 0.35)";
const W = 0.35;

function starPath(n: number, ro: number, ri: number) {
  let d = "";
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI * i) / n - Math.PI / 2;
    const r = i % 2 ? ri : ro;
    d += `${i ? "L" : "M"}${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`;
  }
  return d + "Z";
}

const Star = ({ c, n = 5, ro = 3, ri = 1.3 }: { c: string; n?: number; ro?: number; ri?: number }) => <path d={starPath(n, ro, ri)} fill={c} stroke={L} strokeWidth={W} strokeLinejoin="round" />;

const Flower = ({ c, mid = "#f6c744", stem = 3.5 }: { c: string; mid?: string; stem?: number }) => (
  <g>
    {stem > 0 && <path d={`M0 0 L0 ${stem}`} stroke="#4f9e5d" strokeWidth="0.6" />}
    {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-1.5" rx="1.1" ry="1.6" fill={c} transform={`rotate(${a})`} />)}
    <circle r="0.9" fill={mid} />
  </g>
);

const Bird = ({ c, wing = "rgb(0 0 0 / 0.18)" }: { c: string; wing?: string }) => (
  <g>
    <path d="M-2.2 -0.2 L-3.8 -1.3 L-3.4 0.6 Z" fill={c} />
    <ellipse rx="2.4" ry="1.7" fill={c} />
    <ellipse cx="-0.4" cy="-0.2" rx="1.3" ry="0.8" fill={wing} />
    <circle cx="2" cy="-1.2" r="1.2" fill={c} />
    <path d="M3 -1.4 L4.3 -1 L3 -0.6 Z" fill="#f6a623" />
    <circle cx="2.3" cy="-1.5" r="0.25" fill="#222" />
  </g>
);

const Fish = ({ c, stripe }: { c: string; stripe?: string }) => (
  <g>
    <path d="M-2.4 0 L-4.2 -1.6 L-4.2 1.6 Z" fill={c} stroke={L} strokeWidth={W} />
    <ellipse rx="3" ry="1.9" fill={c} stroke={L} strokeWidth={W} />
    {stripe && <><path d="M-0.8 -1.8 L-0.8 1.8" stroke={stripe} strokeWidth="0.7" /><path d="M0.8 -1.8 L0.8 1.8" stroke={stripe} strokeWidth="0.7" /></>}
    <circle cx="1.8" cy="-0.4" r="0.35" fill="#222" />
  </g>
);

const Clock = ({ r = 3.6, rim = "#8a5a2e" }: { r?: number; rim?: string }) => (
  <g>
    <circle r={r} fill="#fffdf6" stroke={rim} strokeWidth="0.8" />
    {[0, 90, 180, 270].map((a) => <rect key={a} x="-0.2" y={-r + 0.6} width="0.4" height="0.7" fill="#555" transform={`rotate(${a})`} />)}
    <path d={`M0 0 L${(r * 0.5).toFixed(2)} 0`} stroke="#333" strokeWidth="0.6" strokeLinecap="round" />
    <path d={`M0 0 L0 ${(-r * 0.72).toFixed(2)}`} stroke="#333" strokeWidth="0.4" strokeLinecap="round" />
    <circle r="0.35" fill="#d6453d" />
  </g>
);

const Sun = ({ c = "#f6c744", rays = true, r = 3.4 }: { c?: string; rays?: boolean; r?: number }) => (
  <g>
    {rays && [0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d={`M0 ${-r - 0.8} L0 ${-r - 2}`} stroke={c} strokeWidth="0.7" strokeLinecap="round" transform={`rotate(${a})`} />)}
    <circle r={r} fill={c} />
  </g>
);

const Cloud = ({ c = "#ffffff" }: { c?: string }) => (
  <g fill={c}>
    <ellipse cx="0" cy="0" rx="4" ry="2.2" />
    <ellipse cx="-1.6" cy="-1.2" rx="2" ry="1.8" />
    <ellipse cx="1.3" cy="-1.6" rx="2.2" ry="2" />
  </g>
);

const Balloon = ({ c }: { c: string }) => (
  <g>
    <path d="M0 2.6 Q-0.8 4 0.3 5" stroke="#777" strokeWidth="0.3" fill="none" />
    <ellipse cy="-0.4" rx="2.4" ry="3" fill={c} stroke={L} strokeWidth={W} />
    <path d="M-0.5 2.5 L0.5 2.5 L0 3.1 Z" fill={c} />
    <ellipse cx="-0.9" cy="-1.6" rx="0.5" ry="0.9" fill="#fff" opacity="0.55" />
  </g>
);

const Pot = ({ c = "#c9764a" }: { c?: string }) => <path d="M-2 0 L2 0 L1.5 3 L-1.5 3 Z" fill={c} stroke={L} strokeWidth={W} />;

// ---------------- Parque ----------------

function parkCustom(has: (id: string) => boolean) {
  const line = "rgb(0 0 0 / 0.3)";
  return (
    <>
      <rect width="100" height="75" fill="#d9eefc" />
      <path d="M0 52 Q30 48 60 51 T100 50 L100 75 L0 75 Z" fill="#9fdcb4" />
      <circle cx="88" cy="11" r="6" fill={has("sol") ? "#f28ab2" : "#f6c744"} />
      {!has("nube") && <g fill="#ffffff"><ellipse cx="34" cy="10" rx="8" ry="4" /><ellipse cx="29" cy="12" rx="5" ry="3" /></g>}
      <g transform="translate(56 9)"><path d="M0 -6 L5 0 L0 6 L-5 0 Z" fill={has("cometa") ? "#8fd17f" : "#e2457a"} stroke={line} strokeWidth="0.4" /><path d="M0 6 Q-2 12 2 18" stroke="#7a7a7a" strokeWidth="0.4" fill="none" /></g>
      <rect x="11" y="30" width="5" height="24" fill="#8a5a2e" />
      <circle cx="14" cy="20" r="13" fill="#5bb06a" />
      {!has("manzana") && <circle cx="14" cy="26" r="2.4" fill="#d6453d" />}
      <circle cx="8" cy="16" r="2.2" fill="#d6453d" />
      <circle cx="20" cy="14" r="2.2" fill="#d6453d" />
      <g transform="translate(70 24)" fill={has("mariposa") ? "#7cc6f2" : "#f6a623"}><ellipse cx="-2.4" cy="0" rx="2.4" ry="3.2" /><ellipse cx="2.4" cy="0" rx="2.4" ry="3.2" /><rect x="-0.4" y="-2.5" width="0.8" height="5" fill="#333" /></g>
      <g fill="#ffffff" stroke={line} strokeWidth="0.4">
        <rect x="56" y="46" width="22" height="2" />
        <rect x="56" y="51" width="22" height="2" />
        {[57, 62, 67, 72, 77].map((x) => (has("valla") && x === 72 ? null : <rect key={x} x={x - 1} y="43" width="2" height="12" />))}
      </g>
      {!has("pajaro") && <g transform="translate(56 40)"><ellipse rx="3" ry="2.2" fill="#5e9fd0" /><circle cx="2.4" cy="-1.4" r="1.4" fill="#5e9fd0" /><path d="M3.6 -1.4 L5 -1 L3.6 -0.6 Z" fill="#f6a623" /></g>}
      <rect x="82" y="34" width="16" height="22" fill="#f2c94c" stroke={line} strokeWidth="0.4" />
      <path d="M80 35 L90 26 L100 35 Z" fill="#d6453d" />
      <rect x="87" y="39" width="6" height="6" fill={has("ventana") ? "#f6a623" : "#7cc6f2"} stroke={line} strokeWidth="0.4" />
      <g transform="translate(8 66)"><rect x="-0.8" y="0" width="1.6" height="3" fill="#f4efe4" /><path d="M-3.4 0.4 Q0 -4 3.4 0.4 Z" fill={has("hongo") ? "#a0703f" : "#d6453d"} /></g>
      <g transform="translate(64 64)"><path d="M0 0 L0 6" stroke="#5bb06a" strokeWidth="0.8" />{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-2" rx="1.4" ry="2" fill={has("flor") ? "#5e9fd0" : "#e2457a"} transform={`rotate(${a})`} />)}<circle r="1" fill="#f6c744" /></g>
      <circle cx="80" cy="66" r="3.4" fill={has("pelota") ? "#8fd17f" : "#d6453d"} stroke={line} strokeWidth="0.4" />
      {!has("hueso") && <path d="M51 70 L57 70" stroke="#f5efe4" strokeWidth="1.8" strokeLinecap="round" />}
      <g transform="translate(36 62)" fill={has("banca") ? "#5e9fd0" : "#c0773f"} stroke={line} strokeWidth="0.4">
        <rect x="-5" y="-4" width="10" height="1.4" rx="0.4" />
        <rect x="-5" y="-1.6" width="10" height="1.4" rx="0.4" />
        <rect x="-4.2" y="-0.2" width="1" height="3.6" />
        <rect x="3.2" y="-0.2" width="1" height="3.6" />
      </g>
      <g transform={`translate(44 49)${has("arbusto") ? " scale(1.4)" : ""}`} fill="#4f9e5d"><circle cx="-1.6" cy="0.6" r="1.9" /><circle cx="1.6" cy="0.6" r="1.9" /><circle cx="0" cy="-0.8" r="2.2" /></g>
      {has("globo") && <g transform="translate(26 39)"><Balloon c="#9b7fd4" /></g>}
    </>
  );
}

// ---------------- Cocina ----------------

const cocina: SceneDraw = {
  bg: (
    <>
      <rect width="100" height="75" fill="#fbecd4" />
      <g stroke="#ead2ad" strokeWidth="0.3">{[32, 36, 40, 44].map((y) => <path key={y} d={`M0 ${y} L100 ${y}`} />)}{[6, 18, 30, 42, 54, 66, 78, 90].map((x) => <path key={x} d={`M${x} 30 L${x} 47`} />)}</g>
      <rect x="37" y="3" width="26" height="21" rx="1" fill="#ffffff" />
      <rect x="39" y="5" width="22" height="17" fill="#cfe9fb" />
      <path d="M50 5 L50 22 M39 13.5 L61 13.5" stroke="#ffffff" strokeWidth="0.8" />
      <path d="M44 22 Q47 18 52 20 T61 19 L61 22 Z" fill="#a8d98a" />
      <rect x="36" y="23.5" width="28" height="2" rx="0.5" fill="#d9b08a" />
      <rect x="2" y="25.5" width="35" height="1.6" fill="#a8744b" />
      <path d="M30 0 L30 4.2" stroke="#555" strokeWidth="0.4" />
      <path d="M59 5 L79 5" stroke="#8a8a8a" strokeWidth="0.7" strokeLinecap="round" />
      <path d="M66 5 L66 8" stroke="#8a8a8a" strokeWidth="0.4" />
      <circle cx="74" cy="25.6" r="0.6" fill="#8a8a8a" />
      <rect y="47" width="100" height="4" fill="#b9825a" />
      <rect y="51" width="100" height="14" fill="#e9c7a1" />
      <g stroke="#c99f73" strokeWidth="0.4" fill="none">{[0, 24, 48, 76].map((x) => <rect key={x} x={x + 1} y="52.5" width={x === 48 ? 26 : 22} height="11" rx="0.6" />)}</g>
      <rect x="77" y="45.4" width="18" height="1.8" rx="0.6" fill="#555" />
      {[80, 86, 92].map((x) => <circle key={x} cx={x} cy="55" r="0.9" fill="#555" />)}
      <rect x="36" y="52.6" width="1" height="2" fill="#8a6a4a" />
      <rect y="65" width="100" height="10" fill="#d8b48a" />
      <g fill="#c9a274">{[0, 10, 20, 30, 40, 50, 60, 70, 80, 90].map((x) => <rect key={x} x={x + (x % 20 ? 0 : 5)} y="65" width="5" height="5" />)}{[0, 10, 20, 30, 40, 50, 60, 70, 80, 90].map((x) => <rect key={x} x={x + (x % 20 ? 5 : 0)} y="70" width="5" height="5" />)}</g>
    </>
  ),
  art: {
    reloj: () => <Clock r={4} />,
    maceta: (on) => <g><Pot /><path d="M0 0 L0 -2" stroke="#4f9e5d" strokeWidth="0.5" /><g transform="translate(0 -3) scale(0.8)"><Flower c={on ? "#9b7fd4" : "#e2457a"} stem={0} /></g></g>,
    taza: (on) => <g><path d="M-2.2 0 L2.2 0 L1.9 3.2 L-1.9 3.2 Z" fill={on ? "#5e9fd0" : "#e2457a"} stroke={L} strokeWidth={W} /><path d="M2.1 0.8 Q3.6 1 3.2 2.4 L1.9 2.6" stroke={on ? "#5e9fd0" : "#e2457a"} strokeWidth="0.6" fill="none" /></g>,
    frasco: (on) => on ? null : <g><rect x="-1.8" y="-0.6" width="3.6" height="4" rx="0.6" fill="#f0b45a" stroke={L} strokeWidth={W} opacity="0.95" /><rect x="-2" y="-1.6" width="4" height="1.2" fill="#d6453d" /></g>,
    botella: (on) => on
      ? <g><rect x="-1.6" y="-1.5" width="3.2" height="5" rx="0.4" fill="#7fbf8e" stroke={L} strokeWidth={W} /><rect x="-0.6" y="-3" width="1.2" height="1.6" fill="#7fbf8e" /></g>
      : <g><path d="M-0.6 -3 L0.6 -3 L0.6 -1.6 Q2 -0.8 2 1 L2 3.5 L-2 3.5 L-2 1 Q-2 -0.8 -0.6 -1.6 Z" fill="#7fbf8e" stroke={L} strokeWidth={W} /></g>,
    sarten: () => <g><circle r="3.2" fill="#4a4a4a" /><circle r="2.4" fill="#5e5e5e" /><rect x="2.8" y="-0.5" width="3" height="1" rx="0.4" fill="#8a5a2e" /></g>,
    cuchara: () => <g transform="rotate(-20)"><ellipse cx="0" cy="-1.6" rx="1.2" ry="1.6" fill="#b88a5a" /><rect x="-0.3" y="-0.2" width="0.6" height="3.4" fill="#b88a5a" /></g>,
    tetera: (on) => <g fill={on ? "#7fbf8e" : "#d6453d"} stroke={L} strokeWidth={W}><ellipse cy="1" rx="3.4" ry="2.6" /><path d="M3 0 L5 -1.6 L4.6 -0.6 L3.2 1.4 Z" /><path d="M-3 -0.4 Q-5 1 -3 2.6" fill="none" strokeWidth="0.6" stroke={on ? "#7fbf8e" : "#d6453d"} /><circle cy="-1.8" r="0.7" /></g>,
    pan: (on) => on
      ? <g><circle cy="1" r="2.8" fill="#d9a55a" stroke={L} strokeWidth={W} /><path d="M-1.4 0 L1.4 0" stroke="#b98440" strokeWidth="0.4" /></g>
      : <g><ellipse cy="1.4" rx="4" ry="2" fill="#d9a55a" stroke={L} strokeWidth={W} /><path d="M-2 0.6 L-1 2.2 M0 0.4 L1 2 M2 0.6 L3 2" stroke="#b98440" strokeWidth="0.4" /></g>,
    frutero: (on) => <g><circle cx="-1.6" cy="-0.6" r="1.4" fill="#d6453d" /><circle cx="1.6" cy="-0.6" r="1.4" fill="#f6a623" />{!on && <circle cx="0" cy="-1.8" r="1.4" fill="#8fd17f" />}<path d="M-3.6 0 L3.6 0 Q3 3.6 0 3.6 Q-3 3.6 -3.6 0 Z" fill="#5e9fd0" stroke={L} strokeWidth={W} /></g>,
    galleta: (on) => on ? <g><circle cy="1.5" r="2.2" fill="#c98b4a" stroke={L} strokeWidth={W} /><circle cx="-0.8" cy="1" r="0.35" fill="#5a3a20" /><circle cx="0.8" cy="2" r="0.35" fill="#5a3a20" /><circle cx="0.5" cy="0.6" r="0.3" fill="#5a3a20" /></g> : null,
    olla: (on) => <g><rect x="-4" y="-1.5" width="8" height="5" rx="1" fill={on ? "#5e9fd0" : "#9a9a9a"} stroke={L} strokeWidth={W} /><rect x="-4.6" y="-2.3" width="9.2" height="1" rx="0.4" fill={on ? "#4a86b6" : "#7a7a7a"} /><rect x="-1" y="-3.2" width="2" height="1" rx="0.4" fill="#444" /></g>,
    perilla: (on) => on ? <rect x="-0.6" y="-2.4" width="1.2" height="4.8" rx="0.6" fill="#8a6a4a" /> : <circle r="1.1" fill="#8a6a4a" />,
    trapo: (on) => <g><rect x="-2.4" y="-3.6" width="4.8" height="7" rx="0.4" fill={on ? "#8fd17f" : "#f28ab2"} stroke={L} strokeWidth={W} /><path d="M-2.4 0 L2.4 0 M-2.4 1.6 L2.4 1.6" stroke="#ffffff" strokeWidth="0.5" /></g>,
    plato: (on) => <g><ellipse cy="1.6" rx="4" ry="1.5" fill="#d6453d" stroke={L} strokeWidth={W} />{!on && <path d="M-1.6 0.4 L1.6 0.4" stroke="#f5efe4" strokeWidth="1.1" strokeLinecap="round" />}</g>,
    lampara: () => <g><path d="M-3.4 2.2 L3.4 2.2 L1.6 -2 L-1.6 -2 Z" fill="#f6a623" stroke={L} strokeWidth={W} /><circle cy="2.6" r="0.8" fill="#fff3b0" /></g>,
    abeja: (on) => on ? <g><ellipse rx="1.8" ry="1.2" fill="#f6c744" stroke="#333" strokeWidth="0.25" /><path d="M-0.4 -1.1 L-0.4 1.1 M0.6 -1.1 L0.6 1.1" stroke="#333" strokeWidth="0.4" /><ellipse cx="-0.3" cy="-1.6" rx="0.9" ry="0.6" fill="#ffffff" opacity="0.85" /></g> : null,
  },
};

// ---------------- Playa ----------------

const playa: SceneDraw = {
  bg: (
    <>
      <rect width="100" height="75" fill="#cfeaf8" />
      <rect y="29" width="100" height="19" fill="#5aaed6" />
      <g stroke="#8fd0ef" strokeWidth="0.5" fill="none">{[33, 39, 44].map((y, i) => <path key={y} d={`M${i * 6} ${y} q3 -1.4 6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0`} />)}</g>
      <path d="M0 47 Q20 44 40 47 T80 46 T100 47 L100 75 L0 75 Z" fill="#f3dba0" />
      <g fill="#e3c27e">{[[12, 70], [28, 56], [44, 72], [58, 56], [68, 74], [84, 62], [96, 56], [6, 62]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="0.5" />)}</g>
      <path d="M86 52 L86 59" stroke="#8a5a2e" strokeWidth="0.6" />
    </>
  ),
  art: {
    sol: (on) => <Sun c={on ? "#f6a0b8" : "#f6c744"} />,
    nube: (on) => on ? null : <Cloud />,
    gaviota: () => <g><path d="M-3.6 -0.6 Q-1.8 -2.2 0 0 Q1.8 -2.6 3.6 -1.6" stroke="#4a4a4a" strokeWidth="0.6" fill="none" strokeLinecap="round" /><circle cx="1.2" cy="-0.4" r="0.5" fill="#f6a623" /></g>,
    barco: (on) => <g><path d="M-4.4 1.6 L4.4 1.6 L3 3.6 L-3 3.6 Z" fill="#a8744b" stroke={L} strokeWidth={W} /><path d="M0 1.6 L0 -4" stroke="#6b4a2e" strokeWidth="0.4" /><path d="M0.4 -3.8 L3.8 1.2 L0.4 1.2 Z" fill={on ? "#f6c744" : "#ffffff"} stroke={L} strokeWidth={W} /><path d="M-0.4 -2.6 L-3 1.2 L-0.4 1.2 Z" fill="#e2457a" /></g>,
    boya: (on) => on ? <g><path d="M-2 1.4 L2 1.4 L1.2 -2.2 L-1.2 -2.2 Z" fill="#e2453d" stroke={L} strokeWidth={W} /><rect x="-1.6" y="-0.6" width="3.2" height="0.9" fill="#ffffff" /><circle cy="-2.8" r="0.6" fill="#f6c744" /></g> : null,
    pez: () => <g transform="rotate(-25)"><Fish c="#f6a623" /></g>,
    sombrilla: (on) => <g><path d="M-5 0 Q0 -6 5 0 Z" fill={on ? "#7fbf8e" : "#e2457a"} stroke={L} strokeWidth={W} /><path d="M-1.7 0 Q0 -5.6 1.7 0 Z" fill="#ffffff" opacity="0.85" /></g>,
    castillo: (on) => <g fill="#e2c07a" stroke={L} strokeWidth={W}><rect x="-4.4" y="-1" width="8.8" height="5" />{on ? <><path d="M-4.4 -1 L-2.6 -4 L-0.8 -1 Z" /><path d="M0.8 -1 L2.6 -4 L4.4 -1 Z" /></> : <><rect x="-4.4" y="-3.4" width="2.6" height="2.4" /><rect x="1.8" y="-3.4" width="2.6" height="2.4" /></>}<rect x="-0.8" y="1.4" width="1.6" height="2.6" fill="#b99456" /></g>,
    cubeta: (on) => <g><path d="M-2.6 -1.6 L2.6 -1.6 L2 2.8 L-2 2.8 Z" fill={on ? "#5e9fd0" : "#f6c744"} stroke={L} strokeWidth={W} /><path d="M-2.6 -1.6 Q0 -4.6 2.6 -1.6" stroke="#555" strokeWidth="0.35" fill="none" /></g>,
    pala: () => <g transform="rotate(30)"><rect x="-0.35" y="-3.6" width="0.7" height="4" fill="#5e9fd0" /><path d="M-1.4 0.2 L1.4 0.2 L1 2.8 Q0 3.6 -1 2.8 Z" fill="#e2457a" stroke={L} strokeWidth={W} /></g>,
    estrella: (on) => <Star c={on ? "#e2457a" : "#f6a623"} ro={3.2} ri={1.4} />,
    concha: (on) => on ? null : <g><path d="M-2.6 1.4 L0 -2.2 L2.6 1.4 Q0 2.6 -2.6 1.4 Z" fill="#f7c6c9" stroke={L} strokeWidth={W} /><path d="M0 -2.2 L-1.2 1.8 M0 -2.2 L0 2 M0 -2.2 L1.2 1.8" stroke="#d99aa0" strokeWidth="0.3" /></g>,
    pelota: () => <g><circle r="3.2" fill="#ffffff" stroke={L} strokeWidth={W} /><path d="M0 -3.2 A3.2 3.2 0 0 1 3.2 0 L0 0 Z" fill="#e2457a" /><path d="M0 3.2 A3.2 3.2 0 0 1 -3.2 0 L0 0 Z" fill="#5e9fd0" /></g>,
    cangrejo: () => <g fill="#e2533d"><ellipse rx="2.6" ry="1.7" /><circle cx="3.4" cy="-1.6" r="1.1" /><circle cx="-3" cy="-0.6" r="0.6" /><path d="M-1.6 1.2 L-2.6 2.6 M0 1.6 L0 2.8 M1.6 1.2 L2.6 2.6" stroke="#e2533d" strokeWidth="0.45" /><circle cx="0.8" cy="-1.8" r="0.5" fill="#fff" /><circle cx="0.8" cy="-1.8" r="0.25" fill="#222" /></g>,
    helado: (on) => <g><path d="M-1.6 0 L1.6 0 L0 4 Z" fill="#d9a55a" stroke={L} strokeWidth={W} /><circle cy="-1.2" r="1.9" fill={on ? "#8fd17f" : "#f7b6c8"} /></g>,
  },
};

// ---------------- Mi cuarto ----------------

const cuarto: SceneDraw = {
  bg: (
    <>
      <rect width="100" height="75" fill="#e7e1f6" />
      <rect y="50" width="100" height="25" fill="#d9b48a" />
      <g stroke="#c49a6c" strokeWidth="0.35">{[56, 62, 68].map((y) => <path key={y} d={`M0 ${y} L100 ${y}`} />)}</g>
      <rect y="49" width="100" height="1.4" fill="#ffffff" />
      <rect x="69" y="3" width="22" height="22" rx="1" fill="#ffffff" />
      <rect x="71" y="5" width="18" height="18" fill="#2f4a7a" />
      <circle cx="74" cy="9" r="0.4" fill="#fff" /><circle cx="86" cy="20" r="0.4" fill="#fff" /><circle cx="85" cy="7" r="0.35" fill="#fff" />
      <path d="M44 6 Q52 10 60 6" stroke="#9b7fd4" strokeWidth="0.35" fill="none" />
      <rect x="2" y="30" width="3.2" height="26" rx="0.6" fill="#a8744b" />
      <rect x="2" y="44" width="36" height="9" rx="1.4" fill="#7cb0e6" />
      <rect x="35" y="40" width="3" height="16" rx="0.6" fill="#a8744b" />
      <rect x="42" y="44" width="12" height="12" rx="0.6" fill="#c9905a" />
      <rect x="44" y="48" width="8" height="0.6" fill="#a8744b" />
      <rect x="54" y="28.5" width="13" height="1.4" fill="#a8744b" />
      <rect x="67" y="35.5" width="10" height="1.4" fill="#a8744b" />
    </>
  ),
  art: {
    ventana: (on) => on ? <Star c="#f6c744" ro={3} ri={1.3} /> : <path d="M0.8 -3 A3 3 0 1 0 0.8 3 A2.2 2.2 0 1 1 0.8 -3 Z" fill="#f6e7a1" />,
    cuadro: (on) => <g><rect x="-4.4" y="-3.4" width="8.8" height="6.8" fill="#ffffff" stroke="#a8744b" strokeWidth="0.8" /><path d="M-3.6 2.6 L-1 -1.4 L1 1 L2.4 -0.6 L3.6 2.6 Z" fill={on ? "#9b7fd4" : "#5bb06a"} /><circle cx="2" cy="-2" r="0.8" fill="#f6c744" /></g>,
    lampara: () => <g><path d="M-3 -2 L-3 2 L0 2" stroke="#8a8a8a" strokeWidth="0.5" fill="none" /><path d="M-1 2 L3.4 2 L2.4 -1.4 L0 -1.4 Z" fill="#f6c744" stroke={L} strokeWidth={W} /><rect x="-3.6" y="-2.6" width="1.4" height="5.2" rx="0.4" fill="#8a8a8a" /></g>,
    almohada: (on) => <rect x="-4" y="-2" width="8" height="4" rx="1.6" fill={on ? "#f7c6c9" : "#ffffff"} stroke={L} strokeWidth={W} />,
    osito: (on) => on ? null : <g fill="#c98b4a"><circle cx="-1.8" cy="-2.6" r="1" /><circle cx="1.8" cy="-2.6" r="1" /><circle cy="-1.2" r="2.2" /><ellipse cy="2.2" rx="2.6" ry="2.2" /><circle cx="-0.7" cy="-1.5" r="0.3" fill="#222" /><circle cx="0.7" cy="-1.5" r="0.3" fill="#222" /><ellipse cy="-0.5" rx="0.8" ry="0.55" fill="#f0d2ae" /></g>,
    cobija: (on) => <g><rect x="-3.8" y="-2" width="7.6" height="4" rx="0.6" fill={on ? "#f6a623" : "#e2457a"} /><path d="M-3.8 0 L3.8 0" stroke="#ffffff" strokeWidth="0.5" strokeDasharray="1 0.8" /></g>,
    libro: (on) => <g><rect x="-3.6" y="-3.6" width="1.8" height="7.2" fill="#5e9fd0" /><rect x="-1.6" y="-3" width="1.8" height="6.6" fill={on ? "#8fd17f" : "#e2457a"} /><rect x="0.4" y="-3.8" width="1.6" height="7.4" fill="#f6c744" /><rect x="2.2" y="-2.6" width="1.6" height="6.2" fill="#9b7fd4" transform="rotate(10 3 3.6)" /></g>,
    planta: (on) => <g><g transform="translate(0 1.2)"><Pot c="#e2753d" /></g>{on ? <circle cy="-1.4" r="2.6" fill="#4f9e5d" /> : <g fill="#4f9e5d"><ellipse cx="-1.6" cy="-1.4" rx="0.9" ry="2.4" transform="rotate(-25 -1.6 -1.4)" /><ellipse cy="-2.2" rx="0.9" ry="2.8" /><ellipse cx="1.6" cy="-1.4" rx="0.9" ry="2.4" transform="rotate(25 1.6 -1.4)" /></g>}</g>,
    despertador: () => <g><circle cx="-2.4" cy="-2.6" r="1" fill="#e2453d" /><circle cx="2.4" cy="-2.6" r="1" fill="#e2453d" /><Clock r={3} rim="#e2453d" /></g>,
    alfombra: (on) => <g><ellipse rx="5.6" ry="3" fill={on ? "#7fbf8e" : "#f28ab2"} /><ellipse rx="3.6" ry="1.8" fill="none" stroke="#ffffff" strokeWidth="0.5" /></g>,
    pelota: () => <g><circle r="3" fill="#f6c744" stroke={L} strokeWidth={W} /><path d="M-3 0 Q0 -1.4 3 0 M-1.6 -2.6 Q0 0 -1.6 2.6" stroke="#e2453d" strokeWidth="0.4" fill="none" /></g>,
    cohete: (on) => on ? <g><path d="M0 -4.4 Q2 -2 2 1.6 L-2 1.6 Q-2 -2 0 -4.4 Z" fill="#ffffff" stroke={L} strokeWidth={W} /><circle cy="-1" r="0.8" fill="#5e9fd0" /><path d="M-2 0 L-3.2 3 L-1.6 1.6 Z M2 0 L3.2 3 L1.6 1.6 Z" fill="#e2453d" /><path d="M-1 1.6 L0 3.6 L1 1.6 Z" fill="#f6a623" /></g> : null,
    zapatos: (on) => <g fill="#e2453d" stroke={L} strokeWidth={W}><path d="M-4.4 1.6 L-4.4 -0.8 L-2.6 -0.8 Q-2 0.6 -0.6 0.8 L-0.6 1.6 Z" />{!on && <path d="M0.8 1.6 L0.8 -0.8 L2.6 -0.8 Q3.2 0.6 4.6 0.8 L4.6 1.6 Z" />}</g>,
    bloques: (on) => <g stroke={L} strokeWidth={W}><rect x="-4.2" y="0" width="3.6" height="3.6" fill="#5e9fd0" /><rect x="-0.4" y="0" width="3.6" height="3.6" fill="#f6c744" />{on ? <path d="M-2.4 0 L-0.6 -3.6 L1.2 0 Z" fill="#e2457a" /> : <rect x="-2.4" y="-3.6" width="3.6" height="3.6" fill="#e2457a" />}</g>,
    caja: (on) => <g><rect x="-4" y="-2" width="8" height="5.4" rx="0.5" fill={on ? "#7fbf8e" : "#5e9fd0"} stroke={L} strokeWidth={W} /><rect x="-4.4" y="-3" width="8.8" height="1.4" rx="0.4" fill={on ? "#5ea36e" : "#4a86b6"} /><Star c="#ffffff" ro={1.2} ri={0.5} /></g>,
    guirnalda: (on) => on ? <Star c="#f6c744" ro={2.4} ri={1} /> : null,
  },
};

// ---------------- Granja ----------------

const granja: SceneDraw = {
  bg: (
    <>
      <rect width="100" height="75" fill="#d6eefb" />
      <path d="M0 40 Q20 30 40 38 T80 34 T100 36 L100 75 L0 75 Z" fill="#b6dd96" />
      <path d="M0 50 Q30 46 60 50 T100 49 L100 75 L0 75 Z" fill="#9fd17a" />
      <g stroke="#8bbd66" strokeWidth="0.4">{[56, 62, 68, 73].map((y) => <path key={y} d={`M0 ${y} Q50 ${y - 2} 100 ${y}`} fill="none" />)}</g>
      <rect x="22" y="34" width="4" height="16" fill="#8a5a2e" />
      <circle cx="24" cy="30" r="7.5" fill="#5bb06a" />
      <path d="M44 31 L44 50" stroke="#8a5a2e" strokeWidth="0.8" />
      <path d="M67 18 L83 10 L99 18 Z" fill="#9a2f2a" />
      <rect x="70" y="18" width="26" height="40" fill="#c8453c" />
      <path d="M83 12 L83 10" stroke="#555" strokeWidth="0.4" />
      <g fill="#ffffff" stroke={L} strokeWidth={W}><rect x="54" y="41" width="15" height="1.4" /><rect x="54" y="46" width="15" height="1.4" />{[55, 60, 70].map((x) => <rect key={x} x={x - 0.8} y="39" width="1.6" height="10" />)}</g>
    </>
  ),
  art: {
    sol: (on) => <Sun rays={!on} />,
    nube: () => <g transform="scale(0.8)"><Cloud /></g>,
    pajaros: (on) => <g stroke="#3b3b3b" strokeWidth="0.5" fill="none" strokeLinecap="round"><path d="M-4 0 Q-3 -1.2 -2 0 Q-1 -1.2 0 0" />{!on && <path d="M1 -2 Q2 -3.2 3 -2 Q4 -3.2 5 -2" transform="translate(-1 0)" />}</g>,
    veleta: () => <g><path d="M0 4 L0 -1" stroke="#555" strokeWidth="0.4" /><path d="M-3.4 -1.6 L2.4 -1.6" stroke="#333" strokeWidth="0.5" /><path d="M2.4 -2.8 L4.2 -1.6 L2.4 -0.4 Z" fill="#333" /><path d="M-3.4 -1.6 L-4.4 -2.8 L-2.4 -1.6 L-4.4 -0.4 Z" fill="#333" /></g>,
    ventana: (on) => <g><rect x="-3" y="-3" width="6" height="6" fill={on ? "#f6c744" : "#ffffff"} stroke="#ffffff" strokeWidth="0.6" /><path d="M-3 -3 L3 3 M3 -3 L-3 3" stroke="#ffffff" strokeWidth="0.5" /></g>,
    puerta: (on) => <g><rect x="-4.6" y="-5" width="9.2" height="10" fill="#9a2f2a" stroke="#ffffff" strokeWidth="0.7" />{on ? <path d="M0 -5 L0 5" stroke="#ffffff" strokeWidth="0.7" /> : <path d="M-4.6 -5 L4.6 5 M4.6 -5 L-4.6 5" stroke="#ffffff" strokeWidth="0.7" />}</g>,
    vaca: (on) => <g><rect x="-4" y="1.6" width="1" height="2.6" fill="#ffffff" stroke={L} strokeWidth={W} /><rect x="2" y="1.6" width="1" height="2.6" fill="#ffffff" stroke={L} strokeWidth={W} /><ellipse rx="4.2" ry="2.6" fill="#ffffff" stroke={L} strokeWidth={W} /><ellipse cx="-1.4" cy="-0.6" rx="1.4" ry="1" fill={on ? "#a0703f" : "#333"} /><ellipse cx="1.8" cy="0.8" rx="1" ry="0.8" fill={on ? "#a0703f" : "#333"} /><circle cx="4.2" cy="-1.6" r="1.6" fill="#ffffff" stroke={L} strokeWidth={W} /><ellipse cx="5" cy="-1" rx="0.8" ry="0.6" fill="#f7c6c9" /></g>,
    cerdo: () => <g fill="#f4a9b8"><rect x="-3" y="1.6" width="1" height="2" /><rect x="1.4" y="1.6" width="1" height="2" /><ellipse rx="3.8" ry="2.6" stroke={L} strokeWidth={W} /><circle cx="3.6" cy="-1" r="1.8" stroke={L} strokeWidth={W} /><ellipse cx="5" cy="-0.6" rx="0.7" ry="0.6" fill="#e48a9c" /><path d="M2.8 -2.6 L3.4 -3.6 L4 -2.6 Z" /><circle cx="3.6" cy="-1.6" r="0.25" fill="#222" /><path d="M-3.8 -0.4 Q-5 -1.4 -4.4 0.4" stroke="#e48a9c" strokeWidth="0.4" fill="none" /></g>,
    gallina: (on) => <g fill={on ? "#c98b4a" : "#ffffff"} stroke={L} strokeWidth={W}><ellipse rx="3" ry="2.4" /><circle cx="2.2" cy="-2.2" r="1.3" /><path d="M2 -3.4 L2.4 -4.2 L2.8 -3.4 Z" fill="#e2453d" stroke="none" /><path d="M3.4 -2.2 L4.4 -1.9 L3.4 -1.6 Z" fill="#f6a623" stroke="none" /><path d="M-1 2.2 L-1 3.6 M1 2.2 L1 3.6" stroke="#f6a623" /></g>,
    pollito: (on) => on ? <g fill="#f6d84a"><circle r="1.8" /><circle cx="1.2" cy="-1.6" r="1.1" /><path d="M2.2 -1.7 L3 -1.5 L2.2 -1.2 Z" fill="#f6a623" /><circle cx="1.4" cy="-1.8" r="0.2" fill="#222" /></g> : null,
    tractor: (on) => <g><rect x="-4.4" y="-1.6" width="6.4" height="3" fill={on ? "#5e9fd0" : "#d6453d"} stroke={L} strokeWidth={W} /><rect x="-1.2" y="-4.4" width="3.2" height="3" fill={on ? "#5e9fd0" : "#d6453d"} stroke={L} strokeWidth={W} /><rect x="-0.6" y="-3.8" width="2" height="1.6" fill="#cfe9fb" /><circle cx="-2.6" cy="2.2" r="2" fill="#333" /><circle cx="2.8" cy="2.6" r="1.6" fill="#333" /><circle cx="-2.6" cy="2.2" r="0.7" fill="#bbb" /></g>,
    heno: () => <g><rect x="-3.6" y="-2.4" width="7.2" height="5" rx="1" fill="#e9c45a" stroke={L} strokeWidth={W} /><path d="M-3.6 -0.6 L3.6 -0.6 M-3.6 1.2 L3.6 1.2" stroke="#c9a03a" strokeWidth="0.35" /></g>,
    manzano: (on) => on ? null : <g fill="#d6453d"><circle cx="-3" cy="-2" r="1.1" /><circle cx="2.6" cy="-3" r="1.1" /><circle cx="0" cy="1.4" r="1.1" /><circle cx="3.4" cy="2" r="1.1" /></g>,
    espantapajaros: (on) => <g><path d="M-4.4 0 L4.4 0" stroke="#8a5a2e" strokeWidth="0.8" /><rect x="-2" y="-0.6" width="4" height="4.4" fill="#5e9fd0" /><circle cy="-2.2" r="1.6" fill="#f0d2ae" /><path d="M-2.8 -3.4 L2.8 -3.4 L1.6 -3.6 L1.2 -5.2 L-1.2 -5.2 L-1.6 -3.6 Z" fill={on ? "#5bb06a" : "#a0703f"} stroke={L} strokeWidth={W} /><path d="M-4.4 0 L-5 1 M4.4 0 L5 1" stroke="#e9c45a" strokeWidth="0.5" /></g>,
    cerca: (on) => on ? null : <rect x="-0.8" y="-5" width="1.6" height="10" fill="#ffffff" stroke={L} strokeWidth={W} />,
    calabaza: (on) => <g><ellipse rx="3.4" ry="2.4" fill={on ? "#f6c744" : "#f08a2e"} stroke={L} strokeWidth={W} /><path d="M-1.2 -2.2 Q-1.6 0 -1.2 2.2 M1.2 -2.2 Q1.6 0 1.2 2.2" stroke="rgb(0 0 0 / 0.2)" strokeWidth="0.35" fill="none" /><rect x="-0.3" y="-3.4" width="0.6" height="1.3" fill="#5bb06a" /></g>,
  },
};

// ---------------- Espacio ----------------

const espacio: SceneDraw = {
  bg: (
    <>
      <rect width="100" height="75" fill="#1d2440" />
      <g fill="#ffffff">{[[4, 4], [22, 6], [30, 22], [46, 28], [64, 4], [78, 16], [96, 20], [14, 48], [68, 46], [82, 48], [52, 22], [36, 4], [6, 26], [98, 44]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="0.35" opacity="0.8" />)}</g>
      <path d="M0 62 Q15 56 30 60 T60 58 T100 60 L100 75 L0 75 Z" fill="#8d8aa6" />
      <ellipse cx="48" cy="70" rx="3" ry="1" fill="#77748f" />
      <ellipse cx="88" cy="70" rx="2" ry="0.7" fill="#77748f" />
    </>
  ),
  art: {
    luna: (on) => on ? <circle r="3.8" fill="#f2e7b8" /> : <path d="M1 -3.8 A3.8 3.8 0 1 0 1 3.8 A2.8 2.8 0 1 1 1 -3.8 Z" fill="#f2e7b8" />,
    anillo: (on) => <g><circle r="3.2" fill={on ? "#7fbf8e" : "#e2753d"} /><ellipse rx="5.2" ry="1.4" fill="none" stroke="#f6c744" strokeWidth="0.7" transform="rotate(-15)" /></g>,
    cohete: (on) => <g transform="rotate(30)"><path d="M0 -5.6 Q2.6 -2.6 2.6 2.2 L-2.6 2.2 Q-2.6 -2.6 0 -5.6 Z" fill="#f2f2f2" stroke={L} strokeWidth={W} /><path d="M0 -5.6 Q1.6 -3.8 2 -2.6 L-2 -2.6 Q-1.6 -3.8 0 -5.6 Z" fill={on ? "#5e9fd0" : "#e2453d"} /><circle cy="-0.6" r="1" fill="#7cc6f2" stroke={L} strokeWidth={W} /><path d="M-2.6 0.6 L-4 4 L-2.2 2.2 Z M2.6 0.6 L4 4 L2.2 2.2 Z" fill="#e2453d" /><path d="M-1.2 2.2 L0 5 L1.2 2.2 Z" fill="#f6a623" /></g>,
    fugaz: (on) => on ? <g><path d="M-4 3 L0.8 -0.6" stroke="#f6e7a1" strokeWidth="0.6" strokeLinecap="round" opacity="0.8" /><g transform="translate(1.4 -1.2)"><Star c="#f6c744" ro={1.8} ri={0.8} /></g></g> : null,
    satelite: () => <g><rect x="-1.4" y="-1.4" width="2.8" height="2.8" fill="#bbbbbb" stroke={L} strokeWidth={W} /><rect x="-4.6" y="-0.9" width="3" height="1.8" fill="#5e9fd0" /><rect x="1.6" y="-0.9" width="1.6" height="1.8" fill="#5e9fd0" /><path d="M0 -1.4 L1.6 -3.4" stroke="#bbb" strokeWidth="0.35" /><circle cx="1.8" cy="-3.6" r="0.5" fill="#e2453d" /></g>,
    cometa: (on) => on ? null : <g><path d="M-4 -2 L1.4 0.4" stroke="#7cc6f2" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" /><circle cx="2" cy="0.6" r="1.4" fill="#cdeefe" /></g>,
    ovni: (on) => <g><ellipse cy="-1" rx="2.4" ry="2" fill="#7cc6f2" opacity="0.8" /><ellipse cy="0.6" rx="5" ry="1.6" fill="#a7a7b8" stroke={L} strokeWidth={W} />{[-3, 0, 3].map((x) => <circle key={x} cx={x} cy="0.8" r="0.5" fill={on ? "#8fd17f" : "#f6c744"} />)}</g>,
    astronauta: (on) => <g><rect x="-2.4" y="0" width="4.8" height="4.4" rx="1.2" fill="#f2f2f2" stroke={L} strokeWidth={W} /><circle cy="-1.6" r="2.8" fill="#f2f2f2" stroke={L} strokeWidth={W} /><ellipse cy="-1.6" rx="1.9" ry="1.5" fill={on ? "#f6c744" : "#5e9fd0"} /><path d="M-2.4 1 L-4.4 -0.4 M2.4 1 L4.4 2.4" stroke="#f2f2f2" strokeWidth="1.1" strokeLinecap="round" /></g>,
    bandera: () => <g><path d="M-1.6 4 L-1.6 -4" stroke="#ddd" strokeWidth="0.45" /><path d="M-1.6 -4 L3.2 -3 L-1.6 -1.6 Z" fill="#e2457a" /></g>,
    crater: () => <g><ellipse rx="3.2" ry="1.3" fill="#6d6a86" /><ellipse cy="-0.3" rx="2.2" ry="0.7" fill="#5c5974" /></g>,
    roca: (on) => on ? <path d="M-3.4 2 L-2 -2 L1.6 -2.4 L3.4 2 Z" fill="#6d6a86" stroke={L} strokeWidth={W} /> : <ellipse cy="0.4" rx="3.4" ry="2" fill="#6d6a86" stroke={L} strokeWidth={W} />,
    alien: (on) => <g fill={on ? "#9b7fd4" : "#7fd17f"}><path d="M-1 -3.4 L-1.6 -4.6 M1 -3.4 L1.6 -4.6" stroke={on ? "#9b7fd4" : "#7fd17f"} strokeWidth="0.4" /><circle cy="-1.6" r="2" /><rect x="-1.6" y="0" width="3.2" height="3.4" rx="1" /><circle cy="-1.8" r="0.8" fill="#fff" /><circle cy="-1.8" r="0.4" fill="#222" /></g>,
    estrella: (on) => on ? <Star c="#f6e7a1" n={4} ro={3.2} ri={1} /> : <Star c="#f6e7a1" ro={3.2} ri={1.3} />,
    planetita: () => <circle r="2.4" fill="#e2457a" />,
    rover: (on) => <g><rect x="-3.6" y="-1" width="7.2" height="2.8" rx="0.6" fill="#d9d9e3" stroke={L} strokeWidth={W} />{[-2.4, 0, 2.4].map((x) => <circle key={x} cx={x} cy="2.4" r="1.1" fill="#444" />)}{!on && <><path d="M2 -1 L2 -3.6" stroke="#bbb" strokeWidth="0.4" /><circle cx="2" cy="-3.8" r="0.6" fill="#e2453d" /></>}</g>,
  },
};

// ---------------- Tienda ----------------

const tienda: SceneDraw = {
  bg: (
    <>
      <rect width="100" height="75" fill="#fdf1dc" />
      <rect y="52" width="100" height="23" fill="#e5d3b5" />
      <g fill="#a8744b"><rect x="1" y="21.6" width="98" height="1.6" /><rect x="1" y="43.6" width="98" height="1.6" /><rect x="1" y="9" width="1.4" height="43" /><rect x="97.6" y="9" width="1.4" height="43" /></g>
      <path d="M0 0 L100 0 L100 2.4 L0 2.4 Z" fill="#e2457a" />
      <path d="M50 0 L50 2.6" stroke="#8a8a8a" strokeWidth="0.3" />
      <g stroke={L} strokeWidth={W}><rect x="47" y="12" width="6" height="9" rx="1" fill="#b7d98a" /><rect x="46.6" y="10.6" width="6.8" height="1.6" fill="#8a8a8a" /><rect x="78" y="35" width="3" height="8.4" rx="0.8" fill="#f6a623" /><rect x="83" y="35" width="3" height="8.4" rx="0.8" fill="#9b7fd4" /><rect x="88" y="37" width="8" height="6.4" fill="#e9d0a8" /></g>
      <g stroke="#d9c4a2" strokeWidth="0.3">{[58, 64, 70].map((y) => <path key={y} d={`M0 ${y} L60 ${y}`} />)}</g>
      <rect x="62" y="61" width="26" height="14" fill="#c9905a" />
      <rect x="61" y="60" width="28" height="1.6" fill="#a8744b" />
    </>
  ),
  art: {
    letrero: (on) => <g><rect x="-6" y="-2.6" width="12" height="5.2" rx="1" fill={on ? "#5e9fd0" : "#5bb06a"} stroke={L} strokeWidth={W} /><path d="M-4 0 L4 0" stroke="#ffffff" strokeWidth="0.8" strokeDasharray="1.4 0.7" /></g>,
    manzanas: (on) => <g>{[[-2, 2.4], [2, 2.4], [0, -0.4]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.9" fill={on ? "#8fd17f" : "#d6453d"} stroke={L} strokeWidth={W} />)}</g>,
    botella: (on) => on
      ? <g><rect x="-2" y="-1.4" width="4" height="5.6" rx="0.5" fill="#7cc6f2" stroke={L} strokeWidth={W} /><rect x="-0.7" y="-3" width="1.4" height="1.6" fill="#e2453d" /></g>
      : <path d="M-0.7 -4 L0.7 -4 L0.7 -2 Q2 -1 2 1 L2 4.2 L-2 4.2 L-2 1 Q-2 -1 -0.7 -2 Z" fill="#7cc6f2" stroke={L} strokeWidth={W} />,
    frasco: (on) => <g><rect x="-2.4" y="-1.6" width="4.8" height="5.8" rx="0.8" fill="#f0b45a" stroke={L} strokeWidth={W} /><rect x="-1.8" y="0" width="3.6" height="2" fill="#ffffff" />{!on && <rect x="-2.6" y="-2.8" width="5.2" height="1.4" rx="0.3" fill="#d6453d" />}</g>,
    cereal: () => <g><rect x="-2.4" y="-1.6" width="4.8" height="5.8" fill="#f6c744" stroke={L} strokeWidth={W} /><circle cy="1.2" r="1.3" fill="#e2753d" /></g>,
    pan: (on) => on
      ? <g><rect x="-3" y="0" width="6" height="4" rx="1.6" fill="#d9a55a" stroke={L} strokeWidth={W} /></g>
      : <g><ellipse cy="2.4" rx="4" ry="1.9" fill="#d9a55a" stroke={L} strokeWidth={W} /><path d="M-2 1.6 L-1 3 M0 1.4 L1 2.8 M2 1.6 L3 3" stroke="#b98440" strokeWidth="0.35" /></g>,
    platanos: (on) => <g fill={on ? "#8fcf5a" : "#f6d84a"} stroke={L} strokeWidth={W}><path d="M-3.4 -1 Q-1 4.4 3.4 2 Q-0.6 2.4 -2.4 -1.4 Z" /><path d="M-3 -2 Q0 2.4 3.6 0.4 Q0 0.6 -2 -2.4 Z" /></g>,
    leche: (on) => <g><path d="M-2 -1.6 L0 -3.6 L2 -1.6 L2 4.2 L-2 4.2 Z" fill="#ffffff" stroke={L} strokeWidth={W} /><rect x="-2" y="0.4" width="4" height="2" fill={on ? "#e2457a" : "#5e9fd0"} /></g>,
    queso: (on) => on
      ? <g><circle cy="1.4" r="2.8" fill="#f6c744" stroke={L} strokeWidth={W} /><circle cx="-0.8" cy="0.8" r="0.5" fill="#e3b02c" /></g>
      : <g><path d="M-3.4 4 L3.4 4 L3.4 0.6 L-3.4 -1.6 Z" fill="#f6c744" stroke={L} strokeWidth={W} /><circle cx="-0.8" cy="2" r="0.5" fill="#e3b02c" /><circle cx="1.6" cy="2.8" r="0.4" fill="#e3b02c" /></g>,
    huevos: (on) => <g><rect x="-4" y="1.8" width="8" height="2.4" rx="0.4" fill="#c9a87a" />{[-2.6, 0, 2.6].filter((x) => !(on && x === 0)).map((x) => <ellipse key={x} cx={x} cy="0.8" rx="1.1" ry="1.5" fill="#fffaf0" stroke={L} strokeWidth={W} />)}</g>,
    zanahorias: () => <g>{[-1.4, 1.4].map((y) => <g key={y} transform={`translate(0 ${y + 1})`}><path d="M-3.4 -0.7 L3 0 L-3.4 0.7 Z" fill="#f08a2e" /><path d="M-3.4 0 L-4.4 -0.8 M-3.4 0 L-4.4 0.8" stroke="#5bb06a" strokeWidth="0.45" /></g>)}</g>,
    latas: (on) => <g>{(on ? [-2.6, 0, 2.6] : [-1.3, 1.3]).map((x) => <g key={x}><rect x={x - 1.2} y="-0.4" width="2.4" height="4.6" rx="0.3" fill="#e2453d" stroke={L} strokeWidth={W} /><rect x={x - 1.2} y="1.2" width="2.4" height="1.2" fill="#ffffff" /></g>)}</g>,
    canasta: (on) => <g><path d="M-4.4 -0.6 L4.4 -0.6 L3.4 4 L-3.4 4 Z" fill={on ? "#5e9fd0" : "#c98b4a"} stroke={L} strokeWidth={W} /><path d="M-3.4 -0.6 Q0 -6 3.4 -0.6" stroke={on ? "#4a86b6" : "#a8744b"} strokeWidth="0.6" fill="none" /><path d="M-3.8 1.4 L3.8 1.4" stroke="rgb(0 0 0 / 0.2)" strokeWidth="0.35" /></g>,
    caja: (on) => <g><path d="M-4.6 3 L4.6 3 L3.6 -1.4 L-3.6 -1.4 Z" fill="#8a8a8a" stroke={L} strokeWidth={W} />{on ? <circle cx="1" cy="-3" r="1.8" fill="#8fd17f" stroke={L} strokeWidth={W} /> : <rect x="-1" y="-4.6" width="4.4" height="2.8" fill="#8fd17f" stroke={L} strokeWidth={W} />}{[-2, 0, 2].map((x) => <rect key={x} x={x - 0.6} y="0" width="1.2" height="0.8" fill="#ddd" />)}</g>,
    gato: (on) => on ? <g fill="#f0a24a"><ellipse cy="1.6" rx="2.6" ry="2" /><circle cx="2" cy="-1" r="1.6" /><path d="M1 -2.2 L1.2 -3.4 L2 -2.4 Z M2.4 -2.4 L3.2 -3.4 L3.2 -2 Z" /><path d="M-2.4 1.6 Q-4.4 0 -3.6 -1.6" stroke="#f0a24a" strokeWidth="0.6" fill="none" /><circle cx="2.6" cy="-1.2" r="0.25" fill="#222" /></g> : null,
    flores: (on) => <g><path d="M-2.2 1 L2.2 1 L1.6 4.4 L-1.6 4.4 Z" fill="#8a8a8a" />{[-1.6, 0, 1.6].map((x, i) => <g key={x} transform={`translate(${x} ${-1 - (i % 2) * 1.2}) scale(0.6)`}><Flower c={on ? "#f6c744" : "#e2457a"} mid={on ? "#e2753d" : "#f6c744"} /></g>)}</g>,
  },
};

// ---------------- Salón de clases ----------------

const salon: SceneDraw = {
  bg: (
    <>
      <rect width="100" height="75" fill="#f6efd9" />
      <rect y="52" width="100" height="23" fill="#cfa97a" />
      <rect x="25" y="4" width="50" height="31" rx="0.8" fill="#a8744b" />
      <rect x="26.5" y="5.5" width="47" height="28" fill="#2f6b4f" />
      <rect x="25" y="35" width="50" height="1.6" fill="#a8744b" />
      <path d="M66 29 L72 29" stroke="#ffffff" strokeWidth="0.4" opacity="0.6" />
      <rect x="3" y="8" width="14" height="16" fill="#ffffff" />
      <rect x="4.2" y="9.2" width="11.6" height="13.6" fill="#cfe9fb" />
      <path d="M10 9 L10 23" stroke="#ffffff" strokeWidth="0.6" />
      <rect x="2" y="45" width="14" height="7" fill="#c9905a" />
      <rect x="33" y="44" width="32" height="2" fill="#a8744b" />
      <rect x="35" y="46" width="2" height="8" fill="#a8744b" /><rect x="61" y="46" width="2" height="8" fill="#a8744b" />
      <g fill="#c98b4a"><rect x="3" y="66" width="36" height="2" /><rect x="5" y="68" width="1.6" height="7" /><rect x="35" y="68" width="1.6" height="7" /><rect x="54" y="66" width="34" height="2" /><rect x="56" y="68" width="1.6" height="7" /><rect x="84" y="68" width="1.6" height="7" /></g>
    </>
  ),
  art: {
    casa: (on) => <g stroke="#ffffff" strokeWidth="0.5" fill="none"><rect x="-3.4" y="-0.6" width="6.8" height="4.4" />{on ? <rect x="-3.4" y="-3.8" width="6.8" height="3.2" /> : <path d="M-4.2 -0.6 L0 -4.4 L4.2 -0.6" />}<rect x="-0.8" y="1.4" width="1.6" height="2.4" /></g>,
    solcito: (on) => <g stroke={on ? "#f28ab2" : "#f6e7a1"} strokeWidth="0.5" fill="none"><circle r="2.2" />{[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d="M0 -3 L0 -4.4" transform={`rotate(${a})`} />)}</g>,
    reloj: () => <Clock r={4.2} rim="#5e5e5e" />,
    ventana: (on) => on ? <Bird c="#e2753d" /> : null,
    cartel: (on) => <g><rect x="-3.4" y="-4" width="6.8" height="8" fill="#ffffff" stroke={L} strokeWidth={W} /><circle cx="-1.2" cy="-1.8" r="1.1" fill={on ? "#9b7fd4" : "#e2453d"} /><rect x="0.4" y="-2.6" width="2" height="1.6" fill="#5e9fd0" /><path d="M-2 1 L2.4 1 M-2 2.4 L1.4 2.4" stroke="#999" strokeWidth="0.4" /></g>,
    globo: (on) => <g><path d="M0 2.8 L0 4.6 M-1.6 4.6 L1.6 4.6" stroke="#8a5a2e" strokeWidth="0.6" /><circle cy="-0.4" r="3" fill="#7cc6f2" stroke={L} strokeWidth={W} /><path d="M-1.8 -2 Q-0.4 -1.6 -0.6 0 Q-1.8 1 -1 2 M0.8 -2.6 Q2.2 -1 1.2 0.6" stroke={on ? "#f6a623" : "#5bb06a"} strokeWidth="0.9" fill="none" strokeLinecap="round" /></g>,
    manzana: (on) => <g><circle cy="1" r="2.4" fill={on ? "#8fd17f" : "#d6453d"} stroke={L} strokeWidth={W} /><path d="M0 -1.2 L0.4 -2.4" stroke="#6b4a2e" strokeWidth="0.4" /><ellipse cx="1" cy="-2" rx="0.8" ry="0.4" fill="#5bb06a" /></g>,
    libros: () => <g><rect x="-3.4" y="1.8" width="6.8" height="1.6" fill="#5e9fd0" /><rect x="-3" y="0.2" width="6" height="1.6" fill="#e2457a" /><rect x="-2.6" y="-1.4" width="5.2" height="1.6" fill="#f6c744" /></g>,
    borrador: (on) => on ? null : <g><rect x="-2.6" y="-0.6" width="5.2" height="1.6" fill="#8a5a2e" /><rect x="-2.6" y="1" width="5.2" height="0.8" fill="#dddddd" /></g>,
    lapiz: () => <g transform="rotate(-15)"><rect x="-3.4" y="-0.6" width="5.6" height="1.2" fill="#f6c744" stroke={L} strokeWidth={W} /><path d="M2.2 -0.6 L3.8 0 L2.2 0.6 Z" fill="#f0d2ae" /><rect x="-4" y="-0.6" width="0.7" height="1.2" fill="#f28ab2" /></g>,
    cuaderno: (on) => <g><rect x="-3" y="-2" width="6" height="4" rx="0.3" fill={on ? "#f6a623" : "#9b7fd4"} stroke={L} strokeWidth={W} /><rect x="-3" y="-2" width="0.8" height="4" fill="rgb(0 0 0 / 0.2)" /></g>,
    mochila: (on) => on
      ? <g><rect x="-2.8" y="-3" width="5.6" height="6.4" rx="0.8" fill="#e2453d" stroke={L} strokeWidth={W} /><rect x="-1.8" y="0.4" width="3.6" height="2.2" rx="0.4" fill="#c33b34" /></g>
      : <g><path d="M-2.8 3.4 L-2.8 -0.6 Q-2.8 -3.4 0 -3.4 Q2.8 -3.4 2.8 -0.6 L2.8 3.4 Z" fill="#e2453d" stroke={L} strokeWidth={W} /><rect x="-1.8" y="0.4" width="3.6" height="2.2" rx="0.4" fill="#c33b34" /></g>,
    regla: (on) => on ? null : <g><rect x="-4.2" y="-0.8" width="8.4" height="1.6" fill="#f6e7a1" stroke={L} strokeWidth={W} />{[-3, -1.5, 0, 1.5, 3].map((x) => <path key={x} d={`M${x} -0.8 L${x} 0`} stroke="#777" strokeWidth="0.25" />)}</g>,
    crayones: (on) => <g>{["#5e9fd0", on ? "#9b7fd4" : "#e2453d", "#5bb06a"].map((col, i) => <g key={i} transform={`translate(${(i - 1) * 1.8} 0)`}><rect x="-0.6" y="-1.6" width="1.2" height="3.6" fill={col} /><path d="M-0.6 -1.6 L0 -2.8 L0.6 -1.6 Z" fill={col} /></g>)}</g>,
    papelera: () => <g><path d="M-2.4 -2.6 L2.4 -2.6 L1.8 3 L-1.8 3 Z" fill="#7a8a9a" stroke={L} strokeWidth={W} /><path d="M-1 -1.6 L-0.8 2 M1 -1.6 L0.8 2" stroke="rgb(0 0 0 / 0.2)" strokeWidth="0.3" /></g>,
  },
};

// ---------------- Bajo el mar ----------------

const mar: SceneDraw = {
  bg: (
    <>
      <defs><linearGradient id="dif-mar" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#7cc6ea" /><stop offset="1" stopColor="#2f7fb6" /></linearGradient></defs>
      <rect width="100" height="75" fill="url(#dif-mar)" />
      <g fill="#ffffff" opacity="0.12"><path d="M20 0 L28 0 L14 60 L8 60 Z" /><path d="M60 0 L66 0 L56 60 L50 60 Z" /></g>
      <path d="M0 60 Q25 56 50 60 T100 59 L100 75 L0 75 Z" fill="#e8d39a" />
      <g stroke="#3f9e6a" strokeWidth="1" fill="none" strokeLinecap="round"><path d="M3 62 Q1 56 3 50 T3 40" /><path d="M42 62 Q44 56 42 50" /><path d="M98 60 Q96 54 98 48" /></g>
      <g fill="#ffffff" opacity="0.5"><circle cx="58" cy="22" r="0.6" /><circle cx="59" cy="19" r="0.4" /><circle cx="14" cy="50" r="0.5" /></g>
      <ellipse cx="80" cy="66" rx="2.4" ry="1.2" fill="#b8a171" />
    </>
  ),
  art: {
    pez: () => <Fish c="#f6a623" />,
    pezrayas: (on) => <Fish c="#ffffff" stripe={on ? "#5e9fd0" : "#e2753d"} />,
    medusa: () => <g><path d="M-3 0 Q-3 -3.4 0 -3.4 Q3 -3.4 3 0 Z" fill="#f4a9d8" opacity="0.9" /><path d="M-2 0 Q-2.6 1.6 -2 3 M0 0 Q0.6 1.6 0 3.4 M2 0 Q1.4 1.6 2 3" stroke="#f4a9d8" strokeWidth="0.45" fill="none" /></g>,
    burbujas: (on) => <g fill="none" stroke="#ffffff" strokeWidth="0.4"><circle cx="-1.4" cy="2" r="1.2" /><circle cx="1" cy="-0.4" r="0.9" />{!on && <circle cx="-0.6" cy="-3" r="1.3" />}</g>,
    tortuga: () => <g><ellipse cx="4" cy="-0.4" rx="1.4" ry="1.1" fill="#7fbf8e" /><ellipse cx="-1.6" cy="2" rx="1.2" ry="0.6" fill="#7fbf8e" /><ellipse cx="2" cy="2" rx="1.2" ry="0.6" fill="#7fbf8e" /><path d="M-3.6 0.6 Q0 -5 3.6 0.6 Z" fill="#5a8f4a" stroke={L} strokeWidth={W} /><circle cx="4.4" cy="-0.6" r="0.25" fill="#222" /></g>,
    pulpo: (on) => <g fill={on ? "#9b7fd4" : "#e2453d"}><ellipse cy="-1.4" rx="3" ry="2.8" />{[-2.4, -0.8, 0.8, 2.4].map((x) => <path key={x} d={`M${x} 0.8 Q${x - 0.6} 3 ${x + 0.4} 4.2`} stroke={on ? "#9b7fd4" : "#e2453d"} strokeWidth="0.8" fill="none" strokeLinecap="round" />)}<circle cx="-1" cy="-1.4" r="0.5" fill="#fff" /><circle cx="1" cy="-1.4" r="0.5" fill="#fff" /><circle cx="-1" cy="-1.4" r="0.25" fill="#222" /><circle cx="1" cy="-1.4" r="0.25" fill="#222" /></g>,
    caballito: (on) => <g fill={on ? "#f6c744" : "#f28ab2"}><path d="M0.6 -3.6 Q2.4 -3.4 1.6 -1.8 Q-0.6 -0.6 0.8 1.6 Q1.6 3.4 -0.6 3.6 Q0.4 2.4 -1 1.2 Q-2 -0.4 -0.6 -2 Z" /><path d="M1.6 -3 L3 -2.8 L1.8 -2.4 Z" /><circle cx="0.8" cy="-2.9" r="0.25" fill="#222" /></g>,
    pezglobo: (on) => on ? <g><circle r="2.8" fill="#f6d84a" stroke={L} strokeWidth={W} />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M0 -2.8 L0 -3.6" stroke="#c9a03a" strokeWidth="0.35" transform={`rotate(${a})`} />)}<circle cx="1.2" cy="-0.6" r="0.35" fill="#222" /></g> : null,
    alga: (on) => <g stroke={on ? "#a0703f" : "#3f9e6a"} strokeWidth="1" fill="none" strokeLinecap="round"><path d="M-1.6 4.4 Q-3 1 -1.4 -1.4 T-1.8 -4" /><path d="M1.4 4.4 Q2.8 1.4 1.2 -1 T1.6 -3" /></g>,
    cofre: (on) => <g><rect x="-4" y="-0.6" width="8" height="4.2" fill="#a0703f" stroke={L} strokeWidth={W} />{on ? <path d="M-4 -0.6 L-3 -4.6 L5 -4.6 L4 -0.6 Z" fill="#8a5a2e" stroke={L} strokeWidth={W} /> : <path d="M-4 -0.6 Q0 -4 4 -0.6 Z" fill="#8a5a2e" stroke={L} strokeWidth={W} />}{on && <circle cx="0" cy="-1.2" r="1" fill="#f6c744" />}<rect x="-0.6" y="0.2" width="1.2" height="1.2" fill="#f6c744" /></g>,
    estrella: (on) => <Star c={on ? "#9b7fd4" : "#f6a623"} ro={3.2} ri={1.4} />,
    concha: (on) => on ? <g><path d="M-2.4 1.4 L0 -2 L2.4 1.4 Q0 2.6 -2.4 1.4 Z" fill="#fbd3dd" stroke={L} strokeWidth={W} /><path d="M0 -2 L-1 1.8 M0 -2 L0 2 M0 -2 L1 1.8" stroke="#e3a2b2" strokeWidth="0.3" /></g> : null,
    cangrejo: () => <g fill="#e2533d"><ellipse rx="2.6" ry="1.7" /><circle cx="3.4" cy="-1.6" r="1.1" /><circle cx="-3" cy="-0.6" r="0.6" /><path d="M-1.6 1.2 L-2.6 2.6 M0 1.6 L0 2.8 M1.6 1.2 L2.6 2.6" stroke="#e2533d" strokeWidth="0.45" /><circle cx="0.8" cy="-1.8" r="0.5" fill="#fff" /><circle cx="0.8" cy="-1.8" r="0.25" fill="#222" /></g>,
    coral: (on) => <g stroke={on ? "#f6c744" : "#f2788a"} strokeWidth="1.1" fill="none" strokeLinecap="round"><path d="M0 4.4 L0 -1 M0 1.4 L-2.6 -1.4 L-2.6 -3.4 M0 0 L2.6 -2.4 L2.6 -4" /><path d="M-2.6 -1.4 L-4 -2.6" /></g>,
    ancla: (on) => on ? null : <g stroke="#5e5e5e" strokeWidth="0.7" fill="none" strokeLinecap="round"><circle cy="-3.4" r="0.8" /><path d="M0 -2.6 L0 3.4 M-2 -1.2 L2 -1.2 M-3 1.4 Q0 4.6 3 1.4" /></g>,
  },
};

// ---------------- Bosque ----------------

const bosque: SceneDraw = {
  bg: (
    <>
      <rect width="100" height="75" fill="#dcefe8" />
      <path d="M0 40 L18 22 L34 38 L52 18 L72 36 L88 24 L100 34 L100 75 L0 75 Z" fill="#b5cfe0" />
      <path d="M0 44 Q30 40 60 44 T100 43 L100 75 L0 75 Z" fill="#8fc483" />
      <path d="M44 75 Q50 60 56 52 Q62 46 70 44 L76 44 Q66 48 62 56 Q58 66 60 75 Z" fill="#d9c39a" />
      <rect x="6" y="6" width="8" height="69" fill="#8a5a2e" />
      <ellipse cx="10" cy="30" rx="3.4" ry="4" fill="#5a3a20" />
      <circle cx="10" cy="4" r="9" fill="#4f9e5d" />
      <path d="M14 21 L28 21" stroke="#8a5a2e" strokeWidth="1.2" strokeLinecap="round" />
      <rect x="38" y="10" width="4.4" height="36" fill="#8a5a2e" />
      <circle cx="40" cy="3" r="9" fill="#5bb06a" />
      <rect x="63" y="8" width="4.4" height="38" fill="#8a5a2e" />
      <circle cx="65" cy="2" r="8" fill="#4f9e5d" />
      <path d="M63 29 L54 29" stroke="#8a5a2e" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M74 17 L74 26" stroke="#8a5a2e" strokeWidth="0.8" />
      <g fill="#5bb06a"><circle cx="72" cy="26" r="2" /><circle cx="76" cy="26" r="2" /></g>
      <g fill="#ffffff">{[[30, 52], [88, 50], [56, 72]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="0.6" />)}</g>
    </>
  ),
  art: {
    sol: () => <Sun c="#f6c744" r={3} />,
    pajaro: (on) => <Bird c={on ? "#f6a623" : "#5e9fd0"} />,
    nido: (on) => <g><path d="M-3.6 0 Q0 4 3.6 0 Z" fill="#a0703f" stroke={L} strokeWidth={W} /><ellipse cx="-1.2" cy="-0.4" rx="1" ry="1.3" fill="#cdeefe" />{!on && <ellipse cx="1.2" cy="-0.4" rx="1" ry="1.3" fill="#cdeefe" />}</g>,
    ardilla: () => <g fill="#c06a2e"><path d="M-1.6 1 Q-5 0 -4 -3.6 Q-2.4 -2 -1.2 -0.6 Z" /><ellipse cx="0.4" cy="0.4" rx="1.8" ry="1.6" /><circle cx="2" cy="-1.2" r="1.2" /><path d="M1.6 -2.2 L1.8 -3.2 L2.4 -2.2 Z" /><circle cx="2.4" cy="-1.4" r="0.25" fill="#222" /></g>,
    buho: (on) => <g><ellipse rx="2.8" ry="3.4" fill="#a0703f" /><ellipse cy="1.2" rx="1.8" ry="1.8" fill="#d9b48a" /><path d="M-2.4 -3 L-1.6 -4 L-1 -3 M1 -3 L1.6 -4 L2.4 -3" fill="#a0703f" />{on ? <path d="M-1.8 -1.2 L-0.4 -1.2 M0.4 -1.2 L1.8 -1.2" stroke="#222" strokeWidth="0.4" /> : <><circle cx="-1.1" cy="-1.2" r="0.9" fill="#fff" /><circle cx="1.1" cy="-1.2" r="0.9" fill="#fff" /><circle cx="-1.1" cy="-1.2" r="0.4" fill="#222" /><circle cx="1.1" cy="-1.2" r="0.4" fill="#222" /></>}<path d="M-0.3 -0.2 L0.3 -0.2 L0 0.4 Z" fill="#f6a623" /></g>,
    hongos: (on) => <g>{[[-1.6, 1, 1], [1.8, 1.6, 0.75]].map(([x, y, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><rect x="-0.7" y="0" width="1.4" height="2.4" fill="#f4efe4" /><path d="M-2.6 0.3 Q0 -3.2 2.6 0.3 Z" fill={on ? "#f6c744" : "#d6453d"} /><circle cx="-0.8" cy="-0.8" r="0.35" fill="#fff" /></g>)}</g>,
    zorro: (on) => <g fill={on ? "#a0a0a0" : "#e2753d"}><path d="M-3 0.6 Q-6 -0.4 -5 -2.4 Q-3.6 -0.6 -2 -0.4 Z" /><path d="M-5 -2.4 Q-5.4 -1.6 -4.6 -1.6 Z" fill="#fff" /><ellipse cx="-0.4" cy="0.6" rx="3" ry="1.8" /><circle cx="2.6" cy="-1" r="1.6" /><path d="M1.8 -2.2 L2 -3.6 L2.8 -2.4 Z M3 -2.4 L3.6 -3.6 L3.8 -2.2 Z" /><path d="M3.6 -0.6 L5 -0.6 L3.8 0.2 Z" /><rect x="-2.6" y="1.8" width="0.8" height="2" /><rect x="0.8" y="1.8" width="0.8" height="2" /><circle cx="3" cy="-1.4" r="0.25" fill="#222" /></g>,
    conejo: () => <g fill="#d9d2c6"><ellipse cy="1.2" rx="2.4" ry="2" /><circle cx="1.6" cy="-1" r="1.4" /><ellipse cx="1.2" cy="-3" rx="0.45" ry="1.4" /><ellipse cx="2.2" cy="-3" rx="0.45" ry="1.4" /><circle cx="-2.4" cy="1.2" r="0.7" fill="#ffffff" /><circle cx="2" cy="-1.2" r="0.22" fill="#222" /></g>,
    erizo: () => <g><path d="M-3.4 1.6 L-3 -0.6 L-2.4 0 L-2 -2 L-1.2 -0.8 L-0.6 -2.6 L0.2 -1 L0.8 -2.4 L1.4 -0.6 L2 -1.4 L2.4 1.6 Z" fill="#6b4a2e" /><ellipse cx="2.6" cy="0.8" rx="1.4" ry="1" fill="#d9b48a" /><circle cx="3.8" cy="0.8" r="0.3" fill="#222" /><circle cx="2.8" cy="0.4" r="0.2" fill="#222" /></g>,
    mariposa: (on) => <g fill={on ? "#5e9fd0" : "#f28ab2"}><ellipse cx="-1.8" cy="-0.8" rx="1.8" ry="2.2" /><ellipse cx="1.8" cy="-0.8" rx="1.8" ry="2.2" /><ellipse cx="-1.3" cy="1.6" rx="1.1" ry="1.2" /><ellipse cx="1.3" cy="1.6" rx="1.1" ry="1.2" /><rect x="-0.3" y="-2" width="0.6" height="4.4" fill="#333" /></g>,
    pina: (on) => on ? <g><ellipse rx="1.6" ry="2.4" fill="#a0703f" /><path d="M-1.4 -1 L1.4 -1 M-1.6 0.2 L1.6 0.2 M-1.4 1.4 L1.4 1.4" stroke="#6b4a2e" strokeWidth="0.35" /></g> : null,
    flor: (on) => on ? null : <Flower c="#9b7fd4" />,
    tronco: (on) => on
      ? <g><rect x="-3.6" y="-2" width="7.2" height="4" fill="#a0703f" stroke={L} strokeWidth={W} /><path d="M-2 -2 L-2 2 M1.2 -2 L1.2 2" stroke="#6b4a2e" strokeWidth="0.3" /></g>
      : <g><rect x="-3.6" y="-1.6" width="7.2" height="3.2" rx="1.6" fill="#a0703f" stroke={L} strokeWidth={W} /><ellipse cx="3.6" rx="1" ry="1.6" fill="#d9b48a" /></g>,
    letrero: () => <g><path d="M-3.4 -1.6 L2.2 -1.6 L3.8 0 L2.2 1.6 L-3.4 1.6 Z" fill="#c98b4a" stroke={L} strokeWidth={W} /><path d="M-2 0 L1.4 0" stroke="#6b4a2e" strokeWidth="0.4" /></g>,
    caracol: (on) => <g><path d="M-3 1.6 L2.4 1.6 Q3 0.6 2.4 0 L2.4 -1 M2.4 -1 L2.8 -2 M2.4 -1 L2 -2" stroke="#d9c39a" strokeWidth="0.6" fill="none" /><circle cx="-0.6" cy="-0.2" r="1.9" fill={on ? "#5e9fd0" : "#e2753d"} /><path d="M-0.6 -0.2 m0 -1 a1 1 0 1 1 -0.6 1.4" stroke="rgb(0 0 0 / 0.3)" strokeWidth="0.3" fill="none" /></g>,
  },
};

// ---------------- Ciudad ----------------

const ciudad: SceneDraw = {
  bg: (
    <>
      <rect width="100" height="75" fill="#d5ecfa" />
      <rect x="0" y="16" width="20" height="35" fill="#9fb6cf" />
      <g fill="#f6e7a1">{[[3, 32], [11, 32], [3, 38], [11, 38], [3, 20], [15, 20], [15, 26], [15, 44], [3, 44]].map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="3" height="3" />)}</g>
      <rect x="27" y="14" width="14" height="37" fill="#d9b38c" />
      <path d="M26 14 L34 7 L42 14 Z" fill="#a8744b" />
      <g fill="#ffffff">{[30, 36].map((x) => [32, 40].map((y) => <rect key={`${x}-${y}`} x={x - 1.5} y={y} width="3" height="4" />))}</g>
      <rect x="48" y="28" width="18" height="23" fill="#c98f8f" />
      <path d="M58 28 L58 18" stroke="#555" strokeWidth="0.4" />
      <g fill="#ffffff">{[51, 57, 63].map((x) => <rect key={x} x={x - 1.5} y="32" width="3" height="3" />)}</g>
      <rect x="68" y="30" width="12" height="21" fill="#a9c99b" />
      <rect x="82" y="26" width="18" height="25" fill="#e3c06f" />
      <rect x="85" y="42" width="6" height="9" fill="#a8744b" />
      <rect y="49" width="100" height="7" fill="#d9d4cc" />
      <rect y="56" width="100" height="19" fill="#6f737a" />
      <g fill="#ffffff">{[2, 14, 26, 38, 50, 62, 74, 86, 98].map((x) => <rect key={x} x={x - 2} y="70.5" width="4" height="0.8" />)}</g>
    </>
  ),
  art: {
    avion: () => <g><path d="M-4.4 0 Q-4 -1 3 -1 Q4.6 -1 4.6 0 Q4.6 1 3 1 L-4 1 Z" fill="#ffffff" stroke={L} strokeWidth={W} /><path d="M-0.6 -0.6 L-2.2 -3.4 L-1 -3.4 L1.2 -0.6 Z M-0.4 0.8 L-1.6 3 L-0.6 3 L1.2 0.8 Z" fill="#5e9fd0" /><path d="M-4.4 -0.2 L-4.8 -2.2 L-3.6 -0.6 Z" fill="#e2453d" /></g>,
    nube: (on) => on ? null : <Cloud />,
    globo: (on) => <g><path d="M-3.2 0 Q-3.6 -4.6 0 -4.6 Q3.6 -4.6 3.2 0 L1.2 2.4 L-1.2 2.4 Z" fill={on ? "#5bb06a" : "#e2457a"} stroke={L} strokeWidth={W} /><path d="M0 -4.6 Q-1.6 -1 0 2.4 Q1.6 -1 0 -4.6" fill="#f6c744" /><rect x="-1" y="3.2" width="2" height="1.6" fill="#a8744b" /><path d="M-1.2 2.4 L-1 3.2 M1.2 2.4 L1 3.2" stroke="#777" strokeWidth="0.25" /></g>,
    ventana: (on) => <rect x="-1.5" y="-1.5" width="3" height="3" fill={on ? "#5a6a80" : "#f6e7a1"} />,
    reloj: () => <Clock r={3.6} rim="#5e5e5e" />,
    bandera: (on) => on ? <path d="M0 -4 L4.4 -2.6 L0 -1.2 Z" fill="#5e9fd0" /> : <rect x="0" y="-4" width="4.4" height="2.8" fill="#5e9fd0" />,
    antena: (on) => on ? null : <g stroke="#555" strokeWidth="0.4" fill="none"><path d="M0 2 L0 -3.6" /><path d="M-2 -2.4 L2 -2.4 M-1.4 -1 L1.4 -1" /></g>,
    letrero: (on) => <g><rect x="-4" y="-1.8" width="8" height="3.6" rx="0.6" fill={on ? "#5e9fd0" : "#e2453d"} /><path d="M-2.6 0 L2.6 0" stroke="#ffffff" strokeWidth="0.7" strokeDasharray="1.2 0.6" /></g>,
    semaforo: (on) => <g><path d="M0 2 L0 5" stroke="#444" strokeWidth="0.6" /><rect x="-1.4" y="-4.2" width="2.8" height="6.4" rx="0.6" fill="#333" /><circle cy="-2.8" r="0.8" fill={on ? "#5a2a2a" : "#e2453d"} /><circle cy="-0.8" r="0.8" fill="#5a4a2a" /><circle cy="1.1" r="0.8" fill={on ? "#5bd16a" : "#2a4a2a"} /></g>,
    arbol: () => <g><rect x="-0.5" y="0.6" width="1" height="3" fill="#8a5a2e" /><circle cy="-1" r="2.6" fill="#5bb06a" /></g>,
    farola: (on) => <g><path d="M0 5 L0 -3" stroke="#444" strokeWidth="0.6" />{on ? <circle cy="-3.4" r="1.4" fill="#f6e7a1" stroke="#444" strokeWidth="0.4" /> : <path d="M-1.6 -2.6 L1.6 -2.6 L0.8 -4.4 L-0.8 -4.4 Z" fill="#f6e7a1" stroke="#444" strokeWidth="0.4" />}</g>,
    buzon: (on) => <g><path d="M0 1.6 L0 4.4" stroke="#555" strokeWidth="0.8" /><path d="M-2.4 1.6 L-2.4 -1.2 Q-2.4 -3 0 -3 Q2.4 -3 2.4 -1.2 L2.4 1.6 Z" fill={on ? "#5e9fd0" : "#e2453d"} stroke={L} strokeWidth={W} /><rect x="-1.2" y="-1.2" width="2.4" height="0.5" fill="#333" /></g>,
    auto: () => <g><path d="M-4.8 1.2 L-4.8 -0.6 L-2.6 -0.8 L-1.4 -2.8 L2 -2.8 L3.4 -0.8 L4.8 -0.4 L4.8 1.2 Z" fill="#f6c744" stroke={L} strokeWidth={W} /><path d="M-1 -2.4 L1.6 -2.4 L2.6 -0.9 L-1.8 -0.9 Z" fill="#cfe9fb" /><circle cx="-2.6" cy="1.4" r="1.2" fill="#333" /><circle cx="2.8" cy="1.4" r="1.2" fill="#333" /><circle cx="4.6" cy="0.2" r="0.4" fill="#fff3b0" /></g>,
    bus: (on) => <g><rect x="-5" y="-3.4" width="10" height="5.4" rx="0.8" fill={on ? "#e2753d" : "#5bb06a"} stroke={L} strokeWidth={W} />{[-3.4, -1, 1.4].map((x) => <rect key={x} x={x} y="-2.6" width="1.8" height="1.8" fill="#cfe9fb" />)}<rect x="3.4" y="-2.6" width="1.2" height="3.6" fill="#cfe9fb" /><circle cx="-3" cy="2.2" r="1.1" fill="#333" /><circle cx="3" cy="2.2" r="1.1" fill="#333" /></g>,
    bici: (on) => on ? <g stroke="#e2457a" strokeWidth="0.45" fill="none"><circle cx="-2.6" cy="1.4" r="1.8" stroke="#333" /><circle cx="2.6" cy="1.4" r="1.8" stroke="#333" /><path d="M-2.6 1.4 L-0.6 -1.2 L2 -1.2 L2.6 1.4 M-0.6 -1.2 L0.2 1.4 L2 -1.2 M-0.6 -1.2 L-1 -2.2 M2 -1.2 L1.6 -2.6" /></g> : null,
    hidrante: (on) => <g fill={on ? "#f6c744" : "#e2453d"}><rect x="-1.4" y="-1.6" width="2.8" height="4.6" rx="0.4" /><path d="M-1.6 -1.6 Q0 -3.6 1.6 -1.6 Z" /><rect x="-2.4" y="-0.4" width="4.8" height="1" rx="0.4" /></g>,
  },
};

// ---------------- Fiesta ----------------

const fiesta: SceneDraw = {
  bg: (
    <>
      <rect width="100" height="75" fill="#fdeef3" />
      <g fill="#f7d5e2">{[10, 30, 50, 70, 90].map((x) => [18, 38].map((y) => <circle key={`${x}-${y}`} cx={x + (y === 38 ? 10 : 0)} cy={y} r="0.8" />))}</g>
      <path d="M0 3 Q50 9 100 3" stroke="#a8744b" strokeWidth="0.35" fill="none" />
      {[8, 32, 44, 56, 68, 92].map((x, i) => <path key={x} d={`M${x - 2.2} ${3 + 6 * (1 - ((x - 50) / 50) ** 2) * 0.5} l4.4 0 l-2.2 4 Z`} fill={["#5e9fd0", "#f6c744", "#7fbf8e", "#e2457a", "#9b7fd4", "#f6a623"][i]} />)}
      <path d="M64 5 L64 14" stroke="#777" strokeWidth="0.3" />
      <rect x="24" y="44" width="52" height="2" fill="#ffffff" />
      <path d="M24 46 L76 46 L74 56 L26 56 Z" fill="#9fd8e6" />
      <path d="M24 46 L76 46" stroke="#ffffff" strokeWidth="0.8" strokeDasharray="2 2" />
      <rect y="56" width="100" height="19" fill="#e9d7c0" />
      <g stroke="#d8c2a6" strokeWidth="0.35">{[62, 68, 74].map((y) => <path key={y} d={`M0 ${y} L100 ${y}`} />)}</g>
    </>
  ),
  art: {
    banderin: (on) => <path d="M-2.2 -2.2 L2.2 -2.2 L0 2 Z" fill={on ? "#5bb06a" : "#e2453d"} />,
    banderin2: (on) => on ? null : <path d="M-2.2 -2 L2.2 -2 L0 2.2 Z" fill="#5e9fd0" />,
    globorojo: (on) => <Balloon c={on ? "#f6a623" : "#e2453d"} />,
    globo: () => <g transform="scale(0.85)"><Balloon c="#5e9fd0" /></g>,
    globos: (on) => on ? <Balloon c="#7fbf8e" /> : null,
    pinata: (on) => on
      ? <g><circle r="3.6" fill="#f6c744" stroke={L} strokeWidth={W} /><path d="M-3.6 0 L3.6 0 M-3 -2 L3 -2 M-3 2 L3 2" stroke="#e2457a" strokeWidth="0.6" /><path d="M-1 3.4 L-1.4 5 M1 3.4 L1.4 5" stroke="#5e9fd0" strokeWidth="0.5" /></g>
      : <g><Star c="#f6c744" ro={4.4} ri={2} /><path d="M-1 3 L-1.4 4.8 M1 3 L1.4 4.8" stroke="#5e9fd0" strokeWidth="0.5" /></g>,
    pastel: (on) => <g><rect x="-4.6" y="2" width="9.2" height="4" rx="0.6" fill="#f7b6c8" stroke={L} strokeWidth={W} /><rect x="-3.8" y="-1" width="7.6" height="3" rx="0.6" fill="#fffaf0" stroke={L} strokeWidth={W} /><path d="M-4.6 3.4 Q-3.4 4.2 -2.2 3.4 T0 3.4 T2.2 3.4 T4.6 3.4" stroke="#ffffff" strokeWidth="0.5" fill="none" />{[-2.4, 0, 2.4].filter((x) => !(on && x === 2.4)).map((x) => <g key={x}><rect x={x - 0.35} y="-3.4" width="0.7" height="2.4" fill="#5e9fd0" /><ellipse cx={x} cy="-4" rx="0.4" ry="0.7" fill="#f6a623" /></g>)}</g>,
    vaso: (on) => <g><path d="M-1.8 -2 L1.8 -2 L1.4 3 L-1.4 3 Z" fill={on ? "#7fbf8e" : "#f6a623"} stroke={L} strokeWidth={W} /><path d="M0.6 -2 L1.4 -4" stroke="#e2457a" strokeWidth="0.4" /></g>,
    cupcake: (on) => <g><path d="M-2.2 0.6 L2.2 0.6 L1.6 3.4 L-1.6 3.4 Z" fill="#5e9fd0" stroke={L} strokeWidth={W} /><path d="M-2.6 0.8 Q-2.6 -2.6 0 -2.8 Q2.6 -2.6 2.6 0.8 Z" fill={on ? "#a0703f" : "#f7b6c8"} /><circle cy="-3" r="0.6" fill="#e2453d" /></g>,
    regalo: (on) => <g><rect x="-4" y="-2" width="8" height="6" fill="#9b7fd4" stroke={L} strokeWidth={W} /><rect x="-0.6" y="-2" width="1.2" height="6" fill={on ? "#f6c744" : "#e2457a"} /><path d="M0 -2 Q-3 -5 -2.4 -2 M0 -2 Q3 -5 2.4 -2" stroke={on ? "#f6c744" : "#e2457a"} strokeWidth="0.8" fill="none" /></g>,
    regalo2: (on) => on
      ? <g><circle cy="0.6" r="3" fill="#7fbf8e" stroke={L} strokeWidth={W} /><path d="M-3 0.6 L3 0.6" stroke="#ffffff" strokeWidth="0.8" /></g>
      : <g><rect x="-3" y="-2.4" width="6" height="6" fill="#7fbf8e" stroke={L} strokeWidth={W} /><path d="M0 -2.4 L0 3.6" stroke="#ffffff" strokeWidth="0.8" /></g>,
    gorro: () => <g><path d="M-2.6 3 L0 -3.6 L2.6 3 Z" fill="#5e9fd0" stroke={L} strokeWidth={W} /><path d="M-1.6 0.6 L1.4 -0.4 M-2.2 2 L2 0.8" stroke="#f6c744" strokeWidth="0.6" /><circle cy="-3.8" r="0.8" fill="#f6c744" /></g>,
    osito: (on) => on ? null : <g fill="#c98b4a"><circle cx="-1.8" cy="-2.6" r="1" /><circle cx="1.8" cy="-2.6" r="1" /><circle cy="-1.2" r="2.2" /><ellipse cy="2.2" rx="2.6" ry="2.2" /><circle cx="-0.7" cy="-1.5" r="0.3" fill="#222" /><circle cx="0.7" cy="-1.5" r="0.3" fill="#222" /><path d="M-1.4 0.2 L1.4 0.2" stroke="#e2457a" strokeWidth="0.7" /></g>,
    matraca: () => <g><path d="M-3.6 1.4 L2 -0.4 L2.6 1.2 Z" fill="#f6c744" stroke={L} strokeWidth={W} /><path d="M2 -0.4 Q3.6 -1.6 4.2 -0.2 Q4 1 2.6 1.2" fill="#e2457a" /><path d="M-3.6 1.4 L-4.4 3" stroke="#a8744b" strokeWidth="0.6" /></g>,
    serpentina: (on) => on
      ? <path d="M0 -4 L-2 -2 L2 0 L-2 2 L0 4" stroke="#9b7fd4" strokeWidth="0.7" fill="none" strokeLinejoin="round" />
      : <path d="M0 -4 Q-3 -3 0 -1.4 Q3 0 0 1.4 Q-3 2.8 0 4" stroke="#9b7fd4" strokeWidth="0.7" fill="none" />,
  },
};

// ---------------- Invierno ----------------

const invierno: SceneDraw = {
  bg: (
    <>
      <defs><linearGradient id="dif-inv" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#bcd6ef" /><stop offset="1" stopColor="#e6f0fa" /></linearGradient></defs>
      <rect width="100" height="75" fill="url(#dif-inv)" />
      <path d="M0 40 Q25 34 50 40 T100 38 L100 75 L0 75 Z" fill="#eef5fc" />
      <path d="M0 48 Q30 44 60 49 T100 48 L100 75 L0 75 Z" fill="#fbfdff" />
      <g fill="#ffffff">{[[6, 18], [30, 4], [56, 14], [70, 30], [90, 4], [34, 34], [4, 30], [60, 36]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="0.5" />)}</g>
      <path d="M42 14 L34 40 L50 40 Z" fill="#3f8a5a" />
      <path d="M42 20 L36 32 L48 32 Z" fill="#4f9e5d" />
      <rect x="41" y="40" width="2" height="4" fill="#8a5a2e" />
      <path d="M20 46 L20 24 M20 30 L27 27 M20 36 L14 32" stroke="#7a5a3e" strokeWidth="0.8" strokeLinecap="round" fill="none" />
      <rect x="66" y="20" width="30" height="28" fill="#9a6a45" />
      <g stroke="#7a5236" strokeWidth="0.35">{[25, 30, 35, 40, 45].map((y) => <path key={y} d={`M66 ${y} L96 ${y}`} />)}</g>
      <rect x="75" y="11" width="4" height="7" fill="#7a5236" />
      <path d="M63 21 L81 10 L99 21 Z" fill="#fbfdff" stroke="#d8e4f0" strokeWidth="0.4" />
      <rect x="68" y="33" width="8" height="15" fill="#6b4a2e" />
      <circle cx="74.6" cy="42" r="0.4" fill="#f6c744" />
      <rect x="80" y="28" width="8" height="8" fill="#6b4a2e" />
    </>
  ),
  art: {
    nube: () => <g transform="scale(0.85)"><Cloud c="#ffffff" /></g>,
    humo: (on) => on ? null : <g fill="#d8e0ea"><circle cx="0" cy="1" r="1.4" /><circle cx="1.6" cy="-1" r="1.8" /><circle cx="0.6" cy="-3.4" r="1.4" /></g>,
    ventana: (on) => <g><rect x="-3" y="-3" width="6" height="6" fill={on ? "#9fd6f2" : "#f6c744"} /><path d="M0 -3 L0 3 M-3 0 L3 0" stroke="#6b4a2e" strokeWidth="0.5" /></g>,
    corona: (on) => on ? <g><circle r="2.6" fill="none" stroke="#3f8a5a" strokeWidth="1.2" /><circle cx="0" cy="2.4" r="0.6" fill="#e2453d" /><circle cx="-2" cy="-1.4" r="0.4" fill="#e2453d" /><circle cx="2" cy="-1.4" r="0.4" fill="#e2453d" /></g> : null,
    pino: (on) => on ? <circle r="1.8" fill="#f6c744" stroke={L} strokeWidth={W} /> : <Star c="#f6c744" ro={2.6} ri={1.1} />,
    pajaro: (on) => <Bird c={on ? "#5e9fd0" : "#d6453d"} />,
    muneco: (on) => <g><circle cy="2.4" r="3" fill="#ffffff" stroke="#c9d6e3" strokeWidth="0.4" /><circle cy="-2" r="2.2" fill="#ffffff" stroke="#c9d6e3" strokeWidth="0.4" /><rect x="-2.4" y="-0.4" width="4.8" height="1.1" rx="0.4" fill={on ? "#5bb06a" : "#e2453d"} /><rect x="1" y="0.4" width="1.1" height="2.4" fill={on ? "#5bb06a" : "#e2453d"} /><path d="M0 -2 L1.6 -1.6 L0 -1.4 Z" fill="#f08a2e" /><circle cx="-0.7" cy="-2.6" r="0.25" fill="#222" /><circle cx="0.6" cy="-2.6" r="0.25" fill="#222" /><path d="M-3 2 L-5 0.4 M3 2 L5 0.6" stroke="#7a5a3e" strokeWidth="0.4" /><rect x="-1.6" y="-5.2" width="3.2" height="1.6" fill="#333" /><rect x="-2.2" y="-3.8" width="4.4" height="0.5" fill="#333" /></g>,
    trineo: () => <g><rect x="-4" y="-1.4" width="7" height="1.8" rx="0.4" fill="#d6453d" stroke={L} strokeWidth={W} /><path d="M-4.4 1.6 L3.4 1.6 Q5 1.6 5 0" stroke="#7a5a3e" strokeWidth="0.6" fill="none" /><path d="M-2.6 0.4 L-2.6 1.6 M1.6 0.4 L1.6 1.6" stroke="#7a5a3e" strokeWidth="0.5" /><path d="M3 -1.4 Q4.6 -3 3.8 -4" stroke="#555" strokeWidth="0.35" fill="none" /></g>,
    pinguino: () => <g><ellipse rx="2.4" ry="3.4" fill="#2b2f3a" /><ellipse cx="0.5" cy="0.6" rx="1.5" ry="2.4" fill="#ffffff" /><circle cx="0.8" cy="-1.8" r="0.3" fill="#fff" /><circle cx="0.9" cy="-1.8" r="0.15" fill="#222" /><path d="M1.8 -1.4 L3 -1.1 L1.8 -0.8 Z" fill="#f6a623" /><path d="M-1 3.3 L-0.2 3.6 M0.6 3.3 L1.4 3.6" stroke="#f6a623" strokeWidth="0.6" /></g>,
    guantes: (on) => <g fill={on ? "#9b7fd4" : "#5e9fd0"}><path d="M-4 2 L-4 -1 Q-4 -2.6 -2.6 -2.6 Q-1.2 -2.6 -1.2 -1 L-1.2 2 Z" /><ellipse cx="-4.2" cy="-0.6" rx="0.6" ry="1" /><path d="M1.2 2 L1.2 -1 Q1.2 -2.6 2.6 -2.6 Q4 -2.6 4 -1 L4 2 Z" /><ellipse cx="4.2" cy="-0.6" rx="0.6" ry="1" /></g>,
    bolas: () => <g fill="#ffffff" stroke="#c9d6e3" strokeWidth="0.4"><circle cx="-1.2" cy="1" r="1.6" /><circle cx="1.4" cy="1.2" r="1.4" /><circle cx="0.2" cy="-1" r="1.4" /></g>,
    huellas: (on) => <g fill="#c9d6e3">{(on ? [[-3, 1]] : [[-3, 1], [-0.6, -0.8], [1.8, 1], [4, -0.8]]).map(([x, y]) => <ellipse key={`${x}`} cx={x} cy={y} rx="0.7" ry="1.1" />)}</g>,
    carambanos: (on) => on ? <g fill="#cdeefe" stroke="#9fc6e3" strokeWidth="0.25">{[-3, -1, 1, 3].map((x, i) => <path key={x} d={`M${x - 0.7} -2.4 L${x + 0.7} -2.4 L${x} ${i % 2 ? 1.2 : 2.6} Z`} />)}</g> : null,
    patines: (on) => <g><path d="M-3 -2 L-3 1 L2.6 1 Q3 -0.4 0 -0.6 L0 -2 Z" fill={on ? "#e2457a" : "#ffffff"} stroke="#8a8a8a" strokeWidth="0.35" /><path d="M-3.4 2.2 L3.4 2.2" stroke="#8a8a8a" strokeWidth="0.5" /><path d="M-2 1 L-2 2.2 M1.4 1 L1.4 2.2" stroke="#8a8a8a" strokeWidth="0.35" /></g>,
    copo: (on) => <g stroke="#ffffff" strokeWidth="0.6" strokeLinecap="round">{(on ? [0, 45, 90, 135] : [0, 60, 120]).map((a) => <path key={a} d="M0 -3 L0 3" transform={`rotate(${a})`} />)}{!on && [0, 60, 120, 180, 240, 300].map((a) => <path key={a} d="M-0.8 -2.6 L0 -1.8 L0.8 -2.6" fill="none" transform={`rotate(${a})`} />)}</g>,
  },
};

// ---------------- Jardín ----------------

const jardin: SceneDraw = {
  bg: (
    <>
      <rect width="100" height="75" fill="#d7eefc" />
      <g fill="#ffffff" stroke="#d9d0c0" strokeWidth="0.3">{Array.from({ length: 21 }, (_, i) => i * 5).map((x) => <path key={x} d={`M${x} 46 L${x} 32 L${x + 1.6} 30 L${x + 3.2} 32 L${x + 3.2} 46 Z`} />)}<rect x="0" y="35" width="100" height="1.2" /><rect x="0" y="42" width="100" height="1.2" /></g>
      <rect y="44" width="100" height="31" fill="#8fd07c" />
      <ellipse cx="68" cy="56" rx="14" ry="6" fill="#7cc3e8" stroke="#6aa6c4" strokeWidth="0.4" />
      <path d="M36 40 L52 40 L52 44 L36 44 Z" fill="#9a6b47" />
      <path d="M28 37 L28 44" stroke="#4f9e5d" strokeWidth="0.8" />
      <rect x="65.4" y="30" width="1.2" height="16" fill="#8a5a2e" />
      <g stroke="#7ab86a" strokeWidth="0.4">{[[8, 72], [30, 52], [58, 72], [96, 50], [74, 70]].map(([x, y]) => <path key={`${x}-${y}`} d={`M${x} ${y} l-0.8 -2 M${x} ${y} l0 -2.4 M${x} ${y} l0.8 -2`} />)}</g>
    </>
  ),
  art: {
    arcoiris: (on) => <g fill="none" strokeWidth="1">{[["#e2453d", 5], [on ? "#5e9fd0" : "#f6c744", 4], ["#5bb06a", 3]].map(([col, r]) => <path key={r} d={`M${-Number(r)} 2.6 A${r} ${r} 0 0 1 ${r} 2.6`} stroke={String(col)} />)}</g>,
    sol: (on) => <Sun rays={!on} />,
    abeja: () => <g><ellipse rx="1.8" ry="1.2" fill="#f6c744" stroke="#333" strokeWidth="0.25" /><path d="M-0.4 -1.1 L-0.4 1.1 M0.6 -1.1 L0.6 1.1" stroke="#333" strokeWidth="0.4" /><ellipse cx="-0.3" cy="-1.6" rx="0.9" ry="0.6" fill="#ffffff" opacity="0.85" /><path d="M-1.8 0 L-2.6 0" stroke="#333" strokeWidth="0.35" /><circle cx="1.4" cy="-0.3" r="0.2" fill="#222" /></g>,
    regadera: (on) => <g fill={on ? "#e2753d" : "#5e9fd0"} stroke={L} strokeWidth={W}><rect x="-2.6" y="-1.6" width="4.4" height="4.4" rx="0.5" /><path d="M1.8 -0.6 L4.4 -2.8 L4.6 -2.2 L1.8 0.6 Z" /><path d="M-2.6 -1 Q-4.4 0.6 -2.6 2" fill="none" strokeWidth="0.6" stroke={on ? "#e2753d" : "#5e9fd0"} /></g>,
    pajarera: (on) => <g><path d="M-3.4 -1.4 L0 -4.2 L3.4 -1.4 Z" fill="#d6453d" /><rect x="-2.6" y="-1.4" width="5.2" height="5" fill="#f6c744" stroke={L} strokeWidth={W} />{on ? <rect x="-0.9" y="-0.2" width="1.8" height="1.8" fill="#5a3a20" /> : <circle cy="0.6" r="0.9" fill="#5a3a20" />}</g>,
    girasol: () => <g><path d="M0 2 L0 4.6" stroke="#4f9e5d" strokeWidth="0.6" />{Array.from({ length: 10 }, (_, i) => i * 36).map((a) => <ellipse key={a} cx="0" cy="-2.2" rx="0.8" ry="1.4" fill="#f6c744" transform={`rotate(${a})`} />)}<circle r="1.5" fill="#6b4a2e" /></g>,
    tulipanes: (on) => <g>{[-2.6, 0, 2.6].map((x, i) => <g key={x} transform={`translate(${x} 0)`}><path d="M0 0 L0 3.4" stroke="#4f9e5d" strokeWidth="0.5" /><path d="M-1 0 L-1 -2 L-0.4 -1.2 L0 -2.2 L0.4 -1.2 L1 -2 L1 0 Q0 0.8 -1 0 Z" fill={i === 1 && on ? "#f6c744" : ["#e2453d", "#9b7fd4", "#e2457a"][i]} /></g>)}</g>,
    mariposa: (on) => on ? <g fill="#f6a623"><ellipse cx="-1.6" cy="-0.6" rx="1.6" ry="2" /><ellipse cx="1.6" cy="-0.6" rx="1.6" ry="2" /><ellipse cx="-1.2" cy="1.4" rx="1" ry="1.1" /><ellipse cx="1.2" cy="1.4" rx="1" ry="1.1" /><rect x="-0.3" y="-1.8" width="0.6" height="4" fill="#333" /></g> : null,
    pato: () => <g><ellipse cy="0.8" rx="3" ry="1.6" fill="#ffffff" stroke={L} strokeWidth={W} /><circle cx="2.2" cy="-1.2" r="1.3" fill="#ffffff" stroke={L} strokeWidth={W} /><path d="M3.3 -1.2 L4.6 -0.9 L3.3 -0.6 Z" fill="#f6a623" /><circle cx="2.5" cy="-1.5" r="0.22" fill="#222" /><path d="M-3 0.2 L-4 -0.8 L-2.6 -0.4" fill="#ffffff" stroke={L} strokeWidth={W} /></g>,
    nenufar: (on) => on ? null : <g><path d="M0 0 L3 -1 A3.2 1.8 0 1 1 3 1 Z" fill="#5bb06a" /><g transform="translate(-0.6 -0.6) scale(0.5)"><Flower c="#f7b6c8" stem={0} /></g></g>,
    caracol: (on) => on ? null : <g><path d="M-3 1.6 L2.4 1.6 Q3 0.6 2.4 0 L2.4 -1 M2.4 -1 L2.8 -2 M2.4 -1 L2 -2" stroke="#d9c39a" strokeWidth="0.6" fill="none" /><circle cx="-0.6" cy="-0.2" r="1.9" fill="#c98b4a" /></g>,
    gnomo: (on) => <g><path d="M-2 -0.6 L0 -4.8 L2 -0.6 Z" fill={on ? "#5e9fd0" : "#e2453d"} /><circle cy="0" r="1.2" fill="#f0d2ae" /><path d="M-1.4 0.4 Q0 3.4 1.4 0.4 Z" fill="#ffffff" /><rect x="-1.8" y="1.6" width="3.6" height="2.8" rx="0.6" fill="#5bb06a" /></g>,
    fresas: () => <g><path d="M-1.8 -1 Q0 -1.6 1.8 -1 Q1.6 2.4 0 3 Q-1.6 2.4 -1.8 -1 Z" fill="#e2453d" /><path d="M-1.4 -1.2 L0 -2.4 L1.4 -1.2 Z" fill="#5bb06a" /><g fill="#f6e7a1"><circle cx="-0.6" cy="0.2" r="0.2" /><circle cx="0.6" cy="0.8" r="0.2" /><circle cx="0" cy="1.8" r="0.2" /></g></g>,
    carretilla: (on) => <g><path d="M-4.6 -2 L3.4 -2 L2.4 1.4 L-3.6 1.4 Z" fill={on ? "#f6c744" : "#5bb06a"} stroke={L} strokeWidth={W} /><circle cx="2.6" cy="2.8" r="1.4" fill="#444" /><path d="M-3.6 1.4 L-4 4 M-4.6 -2 L-5.6 -3" stroke="#6b4a2e" strokeWidth="0.5" /><g fill="#9a6b47"><circle cx="-2" cy="-2.4" r="1" /><circle cx="0.4" cy="-2.6" r="1.2" /></g></g>,
    manguera: (on) => on
      ? <path d="M-3.4 2 Q-3.4 -2.4 0 -2.4 Q3.4 -2.4 3.4 2" stroke="#5bb06a" strokeWidth="0.9" fill="none" />
      : <g fill="none" stroke="#5bb06a" strokeWidth="0.9"><circle r="3" /><circle r="1.6" /></g>,
  },
};

// ---------------- Estación de tren ----------------

const tren: SceneDraw = {
  bg: (
    <>
      <rect width="100" height="75" fill="#d8ecfa" />
      <rect y="14" width="100" height="20" fill="#d9a97a" />
      <g stroke="#c48d5e" strokeWidth="0.3">{[18, 22, 26, 30].map((y) => <path key={y} d={`M0 ${y} L100 ${y}`} />)}</g>
      <path d="M40 14 L50 3 L60 14 Z" fill="#a8744b" />
      <rect y="34" width="100" height="24" fill="#e8e1d2" />
      <rect x="4" y="38" width="30" height="16" rx="1.4" fill="#d6453d" />
      <rect x="18" y="33" width="16" height="21" rx="1" fill="#c33b34" />
      <rect x="9" y="35" width="5" height="4" fill="#444" />
      <path d="M2 54 L4 48 L4 54 Z" fill="#555" />
      <rect x="38" y="36" width="46" height="18" rx="1.4" fill="#5e9fd0" />
      <rect x="34" y="47" width="4" height="1.4" fill="#555" />
      {[57, 79].map((x) => <rect key={x} x={x - 2.6} y="41" width="5.2" height="5" rx="0.6" fill="#cfe9fb" />)}
      {[10, 46, 76].map((x) => <g key={x}><circle cx={x} cy="56" r="2.4" fill="#333" /><circle cx={x} cy="56" r="0.8" fill="#aaa" /></g>)}
      <rect y="58" width="100" height="1.4" fill="#7a6a5a" />
      <rect y="59.4" width="100" height="15.6" fill="#cdc6b8" />
      <rect y="59.4" width="100" height="1.2" fill="#f6c744" />
      <path d="M92 42 L92 58" stroke="#444" strokeWidth="0.7" />
    </>
  ),
  art: {
    reloj: () => <Clock r={4.4} rim="#5e5e5e" />,
    nube: (on) => on ? null : <Cloud />,
    pajaro: (on) => on ? <Bird c="#9b7fd4" /> : null,
    letrero: (on) => <g><rect x="-4.6" y="-2" width="9.2" height="4" rx="0.6" fill={on ? "#5bb06a" : "#2f5a8a"} /><path d="M-3 0 L3 0" stroke="#ffffff" strokeWidth="0.8" strokeDasharray="1.2 0.6" /></g>,
    farol: () => <g><path d="M-2 -1.4 L-2 -2.6 L0 -2.6" stroke="#444" strokeWidth="0.4" fill="none" /><rect x="-1.2" y="-2" width="2.4" height="3.4" rx="0.4" fill="#f6e7a1" stroke="#444" strokeWidth="0.4" /></g>,
    humo: (on) => on
      ? <g fill="#e6e6e6"><circle cx="0" cy="2" r="1.4" /><circle cx="0.6" cy="-0.4" r="1.6" /><circle cx="1.2" cy="-2.8" r="1.8" /></g>
      : <g fill="#e6e6e6"><circle cx="0" cy="2" r="1.4" /><circle cx="-1.6" cy="-0.2" r="1.6" /><circle cx="-3" cy="-2.6" r="1.4" /></g>,
    ventana: (on) => <rect x="-2.6" y="-2.4" width="5.2" height="5" rx="0.6" fill={on ? "#f6c744" : "#cfe9fb"} stroke="#ffffff" strokeWidth="0.4" />,
    pasajero: (on) => <g><rect x="-2.6" y="-2.4" width="5.2" height="5" rx="0.6" fill="#cfe9fb" />{on && <g><circle cy="0" r="1.4" fill="#f0d2ae" /><path d="M-1.4 -0.4 Q0 -2.4 1.4 -0.4" fill="#6b4a2e" /><path d="M-1.8 2.6 Q0 1 1.8 2.6 Z" fill="#e2457a" /></g>}</g>,
    vagon: (on) => <rect x="-2.6" y="-2.4" width="5.2" height="5" rx="0.6" fill={on ? "#f7c6c9" : "#cfe9fb"} />,
    rueda: (on) => <g><circle r="2.4" fill="#333" /><circle r="1.6" fill="#aaa" />{on ? <circle r="0.6" fill="#333" /> : <path d="M-1.6 0 L1.6 0 M0 -1.6 L0 1.6" stroke="#333" strokeWidth="0.4" />}</g>,
    maleta: (on) => <g><rect x="-3.4" y="-1.6" width="6.8" height="4.6" rx="0.6" fill={on ? "#5e9fd0" : "#a0703f"} stroke={L} strokeWidth={W} /><path d="M-1.2 -1.6 L-1.2 -2.6 L1.2 -2.6 L1.2 -1.6" stroke="#444" strokeWidth="0.5" fill="none" /><path d="M-3.4 0.6 L3.4 0.6" stroke="rgb(0 0 0 / 0.25)" strokeWidth="0.4" /></g>,
    paraguas: () => <g transform="rotate(25)"><path d="M-3.4 -0.6 Q0 -4.4 3.4 -0.6 Z" fill="#9b7fd4" /><path d="M0 -0.6 L0 3 Q0 3.8 -0.8 3.6" stroke="#444" strokeWidth="0.45" fill="none" /></g>,
    gato: (on) => on ? <g fill="#555"><ellipse cy="1.6" rx="2.4" ry="2" /><circle cx="1.8" cy="-1" r="1.6" /><path d="M0.8 -2.2 L1 -3.4 L1.8 -2.4 Z M2.2 -2.4 L3 -3.4 L3 -2 Z" /><path d="M-2.2 1.6 Q-4.2 0 -3.4 -1.6" stroke="#555" strokeWidth="0.6" fill="none" /><circle cx="2.4" cy="-1.2" r="0.25" fill="#f6c744" /></g> : null,
    bote: (on) => on
      ? <g><rect x="-2.4" y="-2.4" width="4.8" height="5.6" rx="0.4" fill="#5bb06a" stroke={L} strokeWidth={W} /><rect x="-2.8" y="-3.2" width="5.6" height="1" fill="#3f8a5a" /></g>
      : <g><path d="M-2.4 -2.4 L2.4 -2.4 L1.8 3.2 L-1.8 3.2 Z" fill="#5bb06a" stroke={L} strokeWidth={W} /><path d="M-2.8 -2.4 Q0 -4.4 2.8 -2.4 Z" fill="#3f8a5a" /></g>,
    senal: (on) => <g><rect x="-1.4" y="-3.4" width="2.8" height="5.6" rx="0.6" fill="#333" /><circle cy="-1.8" r="0.9" fill={on ? "#5a2a2a" : "#e2453d"} /><circle cy="0.6" r="0.9" fill={on ? "#5bd16a" : "#2a4a2a"} /></g>,
  },
};

/** El dibujo de cada escena (fondo fijo + cambios). El parque es el dibujo de siempre. */
export const SCENE_DRAW: Record<string, SceneDraw | null> = {
  parque: null, cocina, playa, cuarto, granja, espacio, tienda, salon, mar, bosque, ciudad, fiesta, invierno, jardin, tren,
};

function Item({ ch, on, draw }: { ch: DiffChange; on: boolean; draw: (on: boolean) => ReactNode }) {
  const motionKind = ch.kind === "tamano" || ch.kind === "direccion";
  const extra = on && ch.kind === "tamano" ? ` scale(${ch.scale ?? 1.4})` : on && ch.kind === "direccion" ? " scale(-1 1)" : "";
  return <g transform={`translate(${ch.x} ${ch.y})${extra}`}>{draw(motionKind ? false : on)}</g>;
}

/** Dibuja una escena (100×75). `changed` son los cambios que tiene este lado. */
export function SceneArt({ id, changed, className }: { id: string; changed: ReadonlySet<string>; className?: string }) {
  const scene = sceneOf(id);
  const draw = SCENE_DRAW[scene.id];
  return (
    <svg viewBox="0 0 100 75" className={className ?? "absolute inset-0 h-full w-full"} aria-hidden preserveAspectRatio="xMidYMid slice">
      {draw ? (
        <>
          {draw.bg}
          {scene.changes.map((ch) => <Item key={ch.id} ch={ch} on={changed.has(ch.id)} draw={draw.art[ch.id] ?? (() => null)} />)}
        </>
      ) : parkCustom((k) => changed.has(k))}
    </svg>
  );
}
