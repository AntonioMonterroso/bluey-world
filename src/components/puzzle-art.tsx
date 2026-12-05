import type { ComponentType } from "react";
import type { PuzzleImageId } from "@/lib/puzzles-pro";
import { cn } from "@/lib/utils";

const INK = "#3d2f2b";
const N = "none";
const G = "#5fb35a";
const GD = "#3f8a3a";
const WOOD = "#8a5a3b";

type XY = { x: number; y: number; s?: number };
const at = (x: number, y: number, s = 1) => `translate(${x} ${y}) scale(${s})`;

function Cloud({ x, y, s = 1 }: XY) {
  return <path transform={at(x, y, s)} fill="#fff" d="M-10 3 Q-11 -2 -6 -2 Q-5 -7 0 -6 Q4 -9 7 -4 Q11 -4 11 1 Q11 3 9 3 Z" />;
}
function Sun({ x, y, r = 7 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <g stroke="#e9a821" strokeWidth={1.2}>
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i * Math.PI) / 4;
          return <line key={i} x1={x + Math.cos(a) * (r + 2)} y1={y + Math.sin(a) * (r + 2)} x2={x + Math.cos(a) * (r + 5)} y2={y + Math.sin(a) * (r + 5)} />;
        })}
      </g>
      <circle cx={x} cy={y} r={r} fill="#f8cf3f" />
      <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.25} fill="#fde58a" stroke={N} />
    </g>
  );
}
function Tree({ x, y, s = 1, c = G, fruit }: XY & { c?: string; fruit?: string }) {
  return (
    <g transform={at(x, y, s)}>
      <rect x={-1.6} y={-10} width={3.2} height={10} fill={WOOD} />
      <path fill={c} d="M-9 -12 Q-11 -20 -4 -21 Q0 -27 5 -21 Q11 -20 9 -12 Q8 -8 0 -9 Q-8 -8 -9 -12 Z" />
      {fruit && [[-4, -15], [3, -19], [5, -13], [-1, -12]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={1.1} fill={fruit} stroke={N} />)}
    </g>
  );
}
function Pine({ x, y, s = 1, snow = false, c = "#3e8f5a" }: XY & { snow?: boolean; c?: string }) {
  return (
    <g transform={at(x, y, s)}>
      <rect x={-1.5} y={0} width={3} height={4} fill={WOOD} />
      <path fill={c} d="M0 -26 L-6 -16 L-3 -16 L-9 -7 L-5 -7 L-11 2 L11 2 L5 -7 L9 -7 L3 -16 L6 -16 Z" />
      {snow && <path fill="#fff" d="M0 -26 L-4 -19 Q0 -17 4 -19 Z M-6 -10 Q-1 -8 4 -10 L3 -12 Q0 -11 -4 -12 Z M-9 -1 Q0 1 9 -1 L7 -3 Q0 -1 -7 -3 Z" />}
    </g>
  );
}
function Flower({ x, y, c, s = 1 }: XY & { c: string }) {
  return (
    <g transform={at(x, y, s)}>
      <path d="M0 0 L0 -8 M0 -4 Q2 -6 3 -5" stroke={GD} fill={N} />
      {Array.from({ length: 5 }, (_, i) => {
        const a = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        return <circle key={i} cx={Math.cos(a) * 2} cy={-9 + Math.sin(a) * 2} r={1.6} fill={c} />;
      })}
      <circle cx={0} cy={-9} r={1.2} fill="#f8cf3f" />
    </g>
  );
}
function Tuft({ x, y }: XY) {
  return <path d={`M${x - 2} ${y} q1 -3 2 -4 M${x} ${y} l0 -4.5 M${x + 2} ${y} q-1 -3 -2 -4`} stroke={GD} fill={N} />;
}
function Tufts({ pts }: { pts: [number, number][] }) {
  return <>{pts.map(([x, y], i) => <Tuft key={i} x={x} y={y} />)}</>;
}
function Fence({ y, x0 = -2, x1 = 102, step = 8, c = "#f1e2c4" }: { y: number; x0?: number; x1?: number; step?: number; c?: string }) {
  const posts: number[] = [];
  for (let x = x0; x <= x1; x += step) posts.push(x);
  return (
    <g fill={c}>
      <rect x={x0} y={y + 2} width={x1 - x0} height={2} />
      <rect x={x0} y={y + 7} width={x1 - x0} height={2} />
      {posts.map((x) => <path key={x} d={`M${x} ${y + 12} L${x} ${y} L${x + 1.5} ${y - 2} L${x + 3} ${y} L${x + 3} ${y + 12} Z`} />)}
    </g>
  );
}
function Bird({ x, y, s = 1 }: XY) {
  return <path transform={at(x, y, s)} d="M-3 0 q1.5 -2 3 0 q1.5 -2 3 0" fill={N} />;
}
function Star5({ x, y, r = 2, c = "#ffe38a", stroke = true }: { x: number; y: number; r?: number; c?: string; stroke?: boolean }) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    return `${(x + Math.cos(a) * rr).toFixed(2)},${(y + Math.sin(a) * rr).toFixed(2)}`;
  }).join(" ");
  return <polygon points={pts} fill={c} stroke={stroke ? undefined : N} />;
}
function Stars({ pts, c = "#fff3c4" }: { pts: [number, number, number?][]; c?: string }) {
  return <g stroke={N} fill={c}>{pts.map(([x, y, r = 0.6], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g>;
}
function Fish({ x, y, c, s = 1, flip = false }: XY & { c: string; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path fill={c} d="M4 0 L8.5 -3.5 L8 0 L8.5 3.5 Z" />
      <ellipse cx={0} cy={0} rx={5} ry={3.2} fill={c} />
      <path d="M1 -3 Q2 0 1 3" fill={N} />
      <circle cx={-2.6} cy={-0.7} r={0.7} fill={INK} stroke={N} />
    </g>
  );
}
function Bubbles({ pts }: { pts: [number, number, number][] }) {
  return <g fill="#d8f1ff" fillOpacity={0.35} stroke="#e8f8ff" strokeWidth={0.5}>{pts.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g>;
}
function Balloon({ x, y, c, s = 1 }: XY & { c: string }) {
  return (
    <g transform={at(x, y, s)}>
      <path d="M0 8 Q-2 13 0 17 Q2 21 0 26" fill={N} strokeWidth={0.4} />
      <ellipse cx={0} cy={0} rx={6} ry={7.5} fill={c} />
      <path d="M-1.2 9 L0 7.4 L1.2 9 Z" fill={c} />
      <ellipse cx={-2.2} cy={-3} rx={1.2} ry={2.2} fill="#fff" fillOpacity={0.6} stroke={N} />
    </g>
  );
}
function Leaf({ x, y, r = 0, s = 1, c = G }: XY & { r?: number; c?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d="M0 0 Q7 -7 16 0 Q7 7 0 0 Z" fill={c} />
      <path d="M1 0 L14 0 M5 0 L8 -3 M9 0 L12 -2.5 M5 0 L8 3 M9 0 L12 2.5" stroke={GD} strokeWidth={0.4} fill={N} />
    </g>
  );
}
function Windows({ x, y, cols, rows, w = 3, h = 4, gx = 2, gy = 2.5, on = "#ffd76a", off = "#9bb7d9" }: { x: number; y: number; cols: number; rows: number; w?: number; h?: number; gx?: number; gy?: number; on?: string; off?: string }) {
  const out = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push(<rect key={`${r}-${c}`} x={x + c * (w + gx)} y={y + r * (h + gy)} width={w} height={h} fill={(r * 7 + c * 3 + x) % 4 === 0 ? off : on} strokeWidth={0.3} />);
  return <>{out}</>;
}
function Butterfly({ x, y, a, b, s = 1, r = 0 }: XY & { a: string; b: string; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d="M0 0 Q-7 -9 -9 -3 Q-9 1 0 0 Z M0 0 Q7 -9 9 -3 Q9 1 0 0 Z" fill={a} />
      <path d="M0 0 Q-6 7 -3 7 Q0 6 0 0 Z M0 0 Q6 7 3 7 Q0 6 0 0 Z" fill={b} />
      <circle cx={-5} cy={-3} r={1.2} fill="#fff" stroke={N} />
      <circle cx={5} cy={-3} r={1.2} fill="#fff" stroke={N} />
      <path d="M0 -3 L0 5 M0 -3 Q-1 -6 -2.5 -7 M0 -3 Q1 -6 2.5 -7" fill={N} strokeWidth={0.8} />
    </g>
  );
}
function Bunting({ y, colors }: { y: number; colors: string[] }) {
  return (
    <g>
      <path d={`M-2 ${y} Q50 ${y + 8} 102 ${y}`} fill={N} />
      {Array.from({ length: 12 }, (_, i) => {
        const x = 2 + i * 8.5, yy = y + 4 * (1 - ((x - 50) / 52) ** 2) - 0.5;
        return <path key={i} d={`M${x - 3} ${yy} L${x + 3} ${yy} L${x} ${yy + 6} Z`} fill={colors[i % colors.length]} />;
      })}
    </g>
  );
}
function Confetti({ pts, colors }: { pts: [number, number][]; colors: string[] }) {
  return <g stroke={N}>{pts.map(([x, y], i) => (i % 3 === 0 ? <circle key={i} cx={x} cy={y} r={0.9} fill={colors[i % colors.length]} /> : <rect key={i} x={x} y={y} width={1.6} height={0.8} transform={`rotate(${(i * 37) % 180} ${x} ${y})`} fill={colors[i % colors.length]} />))}</g>;
}
function Gift({ x, y, w, h, c, ribbon, dots }: { x: number; y: number; w: number; h: number; c: string; ribbon: string; dots?: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={c} />
      {dots && Array.from({ length: Math.floor(w / 4) * Math.floor(h / 4) }, (_, i) => <circle key={i} cx={x + 2 + (i % Math.floor(w / 4)) * 4} cy={y + 2 + Math.floor(i / Math.floor(w / 4)) * 4} r={0.6} fill={dots} stroke={N} />)}
      <rect x={x + w / 2 - 1.2} y={y} width={2.4} height={h} fill={ribbon} />
      <rect x={x - 1} y={y - 3} width={w + 2} height={4} fill={c} />
      <rect x={x + w / 2 - 1.2} y={y - 3} width={2.4} height={4} fill={ribbon} />
      <path d={`M${x + w / 2} ${y - 3} q-5 -5 -6 -1 q0 2 6 1 q5 -5 6 -1 q0 2 -6 1`} fill={ribbon} />
    </g>
  );
}
function Fern({ x, y, s = 1, r = 0, c = "#4c9a4a" }: XY & { r?: number; c?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d="M0 0 Q2 -10 0 -20" fill={N} stroke={GD} />
      {Array.from({ length: 6 }, (_, i) => {
        const yy = -3 - i * 3, l = 6 - i * 0.7;
        return <path key={i} d={`M0.5 ${yy} q${l / 2} -2 ${l} -1 q-${l / 2} 2 -${l} 1 Z M0 ${yy} q-${l / 2} -2 -${l} -1 q${l / 2} 2 ${l} 1 Z`} fill={c} strokeWidth={0.4} />;
      })}
    </g>
  );
}
function Rock({ x, y, s = 1, c = "#a3a1ab" }: XY & { c?: string }) {
  return <path transform={at(x, y, s)} d="M-6 0 Q-7 -4 -3 -5 Q0 -8 4 -5 Q7 -4 6 0 Z" fill={c} />;
}
function Waves({ y, c = "#ffffff", n = 7, dx = 0 }: { y: number; c?: string; n?: number; dx?: number }) {
  return <g fill={N} stroke={c} strokeWidth={0.7}>{Array.from({ length: n }, (_, i) => <path key={i} d={`M${dx + i * 15} ${y + (i % 2) * 4} q2 -2 4 0 q2 -2 4 0`} />)}</g>;
}
function Bg({ sky, ground, at: y, hill }: { sky: string; ground: string; at: number; hill?: string }) {
  return (
    <g stroke={N}>
      <rect x={-1} y={-1} width={102} height={102} fill={sky} />
      {hill && <path d={`M-2 ${y + 2} Q20 ${y - 14} 45 ${y - 2} Q70 ${y - 16} 102 ${y - 3} L102 ${y + 4} L-2 ${y + 4} Z`} fill={hill} />}
      <rect x={-1} y={y} width={102} height={102 - y} fill={ground} />
    </g>
  );
}

// ── Granja ──
function Granero() {
  return (
    <>
      <Bg sky="#bfe4fb" ground="#86c96f" at={58} hill="#a9d98b" />
      <Sun x={86} y={14} />
      <Cloud x={20} y={14} s={1.2} />
      <Cloud x={56} y={9} />
      <Bird x={40} y={20} /><Bird x={46} y={17} s={0.8} />
      <Tree x={12} y={60} s={1.3} fruit="#e8473f" />
      <rect x={74} y={26} width={12} height={36} fill="#c9ced6" />
      <path d="M74 26 Q80 18 86 26 Z" fill="#9aa3b0" />
      <path d="M74 34 L86 34 M74 42 L86 42 M74 50 L86 50" fill={N} strokeWidth={0.4} />
      <rect x={30} y={32} width={40} height={32} fill="#d9473f" />
      <path d="M27 34 L50 17 L73 34 Z" fill="#a8322d" />
      <path d="M33 36 L33 62 M67 36 L67 62" stroke="#f4e3c3" strokeWidth={1.2} />
      <rect x={45} y={23} width={10} height={8} fill="#f4e3c3" />
      <path d="M45 23 L55 31 M55 23 L45 31" fill={N} />
      <rect x={41} y={45} width={18} height={19} fill="#f4e3c3" />
      <path d="M41 45 L59 64 M59 45 L41 64 M50 45 L50 64" fill={N} stroke="#b8402f" strokeWidth={1} />
      <Fence y={66} />
      <g fill="#f0c95a">
        <rect x={6} y={80} width={16} height={10} rx={2} /><rect x={14} y={72} width={14} height={9} rx={2} />
      </g>
      <path d="M8 84 L20 84 M9 87 L19 87 M16 76 L26 76" fill={N} stroke="#c99a2e" />
      <Flower x={70} y={92} c="#f27aa8" /><Flower x={78} y={95} c="#fff" /><Flower x={88} y={91} c="#b37ae8" />
      <Tufts pts={[[35, 90], [48, 96], [58, 86], [94, 82], [30, 98], [62, 97]]} />
    </>
  );
}
function Vaca() {
  return (
    <>
      <Bg sky="#cde9fb" ground="#8fd07a" at={52} hill="#b4e09a" />
      <Cloud x={14} y={12} /><Cloud x={46} y={18} s={0.8} /><Cloud x={80} y={10} s={1.2} />
      <rect x={78} y={36} width={16} height={14} fill="#d9473f" /><path d="M76 37 L86 29 L96 37 Z" fill="#a8322d" /><rect x={83} y={42} width={6} height={8} fill="#f4e3c3" />
      <Tree x={10} y={52} fruit="#f6a03c" /><Tree x={62} y={50} s={0.8} />
      <Fence y={44} x0={-2} x1={60} />
      <g>
        <path d="M70 56 Q78 52 76 62" fill={N} strokeWidth={1} />
        <circle cx={76} cy={63} r={1.5} fill={INK} />
        {[38, 45, 60, 67].map((x) => <rect key={x} x={x} y={66} width={4} height={14} fill="#fff" />)}
        {[38, 45, 60, 67].map((x) => <rect key={`h${x}`} x={x} y={78} width={4} height={3} fill="#5a4038" />)}
        <ellipse cx={53} cy={62} rx={20} ry={11} fill="#fff" />
        <path d="M45 54 Q50 52 52 57 Q50 62 44 60 Z M60 60 Q66 56 68 62 Q64 68 59 65 Z M38 64 Q42 64 41 69 Q37 70 35 67 Z" fill="#3d2f2b" stroke={N} />
        <ellipse cx={58} cy={72} rx={4} ry={2.4} fill="#f6a7b8" />
        <ellipse cx={28} cy={54} rx={9} ry={8} fill="#fff" />
        <path d="M21 47 Q17 44 19 50 M35 47 Q39 44 37 50" fill="#f5e6c8" />
        <ellipse cx={20} cy={50} rx={3} ry={1.6} fill="#fff" /><ellipse cx={36} cy={50} rx={3} ry={1.6} fill="#fff" />
        <ellipse cx={28} cy={60} rx={7} ry={4.5} fill="#f6a7b8" />
        <circle cx={25.5} cy={60} r={0.9} fill={INK} /><circle cx={30.5} cy={60} r={0.9} fill={INK} />
        <circle cx={24.5} cy={53} r={1.1} fill={INK} /><circle cx={31.5} cy={53} r={1.1} fill={INK} />
        <path d="M31 48 Q34 45 33 50" fill="#3d2f2b" stroke={N} />
      </g>
      <Flower x={12} y={92} c="#f6d14a" /><Flower x={20} y={88} c="#fff" /><Flower x={84} y={92} c="#f27aa8" /><Flower x={92} y={86} c="#fff" />
      <Tufts pts={[[6, 80], [30, 92], [46, 88], [66, 94], [76, 84], [96, 97], [52, 98]]} />
      <Butterfly x={86} y={68} a="#f6a03c" b="#f6d14a" s={0.5} r={-12} />
    </>
  );
}
function Gallinas() {
  const chick = (x: number, y: number, f = false) => (
    <g key={`${x}${y}`} transform={`translate(${x} ${y}) scale(${f ? -1 : 1} 1)`}>
      <ellipse cx={0} cy={0} rx={4} ry={3.4} fill="#ffe25a" />
      <circle cx={-3} cy={-3.5} r={2.6} fill="#ffe25a" />
      <path d="M-5.4 -3.8 L-7.2 -3 L-5.4 -2.6 Z" fill="#f39a2b" />
      <circle cx={-3.6} cy={-4} r={0.5} fill={INK} stroke={N} />
      <path d="M-1 3 L-1 5 M1.5 3 L1.5 5" fill={N} stroke="#f39a2b" />
    </g>
  );
  return (
    <>
      <Bg sky="#d6eefc" ground="#c9a46b" at={60} hill="#9bd282" />
      <rect x={-1} y={56} width={102} height={6} fill="#9bd282" stroke={N} />
      <Sun x={88} y={12} r={6} />
      <Cloud x={50} y={12} />
      <rect x={4} y={24} width={30} height={34} fill="#e6b06a" />
      <path d="M1 26 L19 12 L37 26 Z" fill="#b2503d" />
      <path d="M4 32 L34 32 M4 40 L34 40 M4 48 L34 48" fill={N} stroke="#c48e4c" />
      <path d="M14 58 L14 46 Q19 40 24 46 L24 58 Z" fill="#5a4038" />
      <path d="M24 58 L40 66" fill={N} stroke={WOOD} strokeWidth={2} />
      <Tree x={80} y={58} s={1.2} fruit="#e8473f" />
      <Fence y={48} x0={38} x1={70} step={7} />
      <g>
        <path d="M66 62 Q74 52 72 66" fill="#e7823c" />
        <ellipse cx={60} cy={68} rx={12} ry={9} fill="#fff7ea" />
        <path d="M54 66 Q60 62 66 68 Q60 74 54 70 Z" fill="#f0dcc0" />
        <circle cx={48} cy={58} r={6} fill="#fff7ea" />
        <path d="M45 52 Q46 48 48 51 Q49 47 51 51 Q53 49 52 54 Z" fill="#e8473f" />
        <path d="M43 58 L39 59.5 L43 61 Z" fill="#f39a2b" />
        <path d="M45 62 Q44 65 46 64" fill="#e8473f" />
        <circle cx={46.5} cy={57} r={0.9} fill={INK} stroke={N} />
        <path d="M57 77 L56 82 M63 77 L64 82 M54 82 L58 82 M62 82 L66 82" fill={N} stroke="#f39a2b" strokeWidth={0.9} />
      </g>
      {chick(32, 78)}{chick(42, 88, true)}{chick(76, 84)}{chick(88, 76, true)}{chick(18, 90)}
      <g fill="#f6d36a" stroke={N}>{[[30, 70], [36, 74], [44, 80], [70, 90], [82, 88], [50, 92], [24, 82], [60, 96], [90, 94], [10, 76]].map(([x, y]) => <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={0.9} ry={0.5} />)}</g>
      <Tufts pts={[[6, 66], [94, 64], [26, 98], [70, 72], [96, 88]]} />
    </>
  );
}

// ── Mar ──
function Velero() {
  return (
    <>
      <Bg sky="#a9dcfa" ground="#3a8fd0" at={56} />
      <rect x={-1} y={56} width={102} height={4} fill="#5aa7e0" stroke={N} />
      <Sun x={18} y={16} />
      <Cloud x={50} y={12} s={1.2} /><Cloud x={82} y={22} />
      <Bird x={62} y={28} /><Bird x={70} y={24} s={0.8} /><Bird x={36} y={32} s={0.7} />
      <path d="M78 57 Q86 48 98 57 Z" fill="#f0d99a" />
      <path d="M88 52 Q89 42 87 36" fill={N} stroke={WOOD} strokeWidth={1.4} />
      <path d="M87 36 Q80 34 78 39 Q83 36 87 37 Q90 31 96 33 Q90 35 88 37 Q94 38 95 43 Q90 38 87 37 Q84 42 80 44 Q83 39 87 37 Z" fill="#3f9a4a" />
      <path d="M48 20 L48 62" fill={N} strokeWidth={1.2} />
      <path d="M49 22 L49 58 L70 58 Z" fill="#fff" />
      <path d="M47 24 L47 58 L30 58 Z" fill="#ffe7a8" />
      <path d="M49 40 L62 49 M49 48 L66 54" fill={N} stroke="#e8473f" strokeWidth={1} />
      <path d="M48 20 L55 22 L48 24 Z" fill="#e8473f" />
      <path d="M26 60 L72 60 L66 70 L32 70 Z" fill="#d9473f" />
      <path d="M29 64 L69 64" fill={N} stroke="#fff" strokeWidth={1.2} />
      <circle cx={40} cy={66} r={1.2} fill="#fff" /><circle cx={50} cy={66} r={1.2} fill="#fff" /><circle cx={60} cy={66} r={1.2} fill="#fff" />
      <Waves y={74} n={7} />
      <Waves y={86} n={7} dx={7} />
      <Waves y={96} n={7} />
      <g transform="translate(14 84) rotate(-25)"><Fish x={0} y={0} c="#f6a03c" /></g>
      <path d="M8 88 q3 -3 6 0" fill={N} stroke="#fff" />
      <g><rect x={84} y={74} width={6} height={8} rx={2} fill="#e8473f" /><rect x={84} y={77} width={6} height={2} fill="#fff" /><path d="M87 74 L87 70" fill={N} /></g>
    </>
  );
}
function FondoMar() {
  return (
    <>
      <g stroke={N}>
        <rect x={-1} y={-1} width={102} height={35} fill="#4aa3dc" />
        <rect x={-1} y={33} width={102} height={34} fill="#3389c7" />
        <rect x={-1} y={66} width={102} height={36} fill="#2672ae" />
        <path d="M10 -1 L22 -1 L40 80 L28 80 Z M50 -1 L58 -1 L70 70 L62 70 Z M80 -1 L86 -1 L96 60 L90 60 Z" fill="#fff" fillOpacity={0.1} />
      </g>
      <path d="M-2 84 Q20 78 40 84 Q65 90 102 82 L102 102 L-2 102 Z" fill="#f0d99a" />
      <g fill="#e6c47e" stroke={N}>{[[10, 92], [30, 96], [55, 93], [78, 97], [90, 90], [45, 99]].map(([x, y]) => <circle key={`${x}`} cx={x} cy={y} r={0.8} />)}</g>
      <path d="M8 86 Q4 76 9 68 Q14 60 9 50 M14 86 Q18 74 13 64 Q9 56 15 46" fill={N} stroke="#3f9a4a" strokeWidth={2.2} />
      <path d="M90 84 Q95 72 90 62 Q86 54 91 44 M84 86 Q80 76 85 68" fill={N} stroke="#4fb35a" strokeWidth={2.2} />
      <path d="M30 86 L30 76 M30 80 L25 72 M30 78 L35 70 M25 72 L23 68 M35 70 L37 66 M30 76 L30 70" fill={N} stroke="#f27a8c" strokeWidth={2.4} />
      <path d="M66 88 Q62 78 68 74 Q72 78 70 88 Z M70 88 Q74 80 78 82 Q78 86 74 88 Z" fill="#f6a03c" />
      <Star5 x={48} y={90} r={4} c="#f68a5a" />
      <path d="M56 96 Q58 90 62 96 Z" fill="#fbd3e0" />
      <Fish x={30} y={30} c="#f6d14a" s={1.3} />
      <Fish x={68} y={22} c="#f27a8c" flip />
      <Fish x={56} y={50} c="#8fd0f0" s={1.1} flip />
      <Fish x={22} y={58} c="#b37ae8" s={0.9} />
      <Fish x={80} y={40} c="#f6a03c" s={0.8} />
      <Fish x={42} y={68} c="#7bd389" s={0.8} flip />
      <Bubbles pts={[[36, 22, 1.2], [38, 16, 0.8], [62, 44, 1], [64, 38, 0.7], [16, 40, 1.4], [88, 14, 1], [90, 8, 0.7], [50, 8, 1]]} />
      <path d="M74 64 q4 -6 8 0 q-4 6 -8 0 Z M76 58 l0 6 M80 58 l0 6" fill="#f6c7d8" strokeWidth={0.5} />
    </>
  );
}
function Faro() {
  return (
    <>
      <g stroke={N}>
        <rect x={-1} y={-1} width={102} height={22} fill="#ffc28a" />
        <rect x={-1} y={20} width={102} height={20} fill="#ffd8a8" />
        <rect x={-1} y={39} width={102} height={20} fill="#ffe9c6" />
      </g>
      <circle cx={76} cy={58} r={12} fill="#f8a64a" />
      <Bg sky="transparent" ground="#3c7fc0" at={58} />
      <rect x={60} y={58} width={32} height={1.5} fill="#f8c77a" stroke={N} />
      <Waves y={66} n={7} /><Waves y={78} n={7} dx={6} /><Waves y={92} n={7} />
      <Cloud x={70} y={16} /><Cloud x={88} y={30} s={0.8} />
      <Bird x={58} y={26} /><Bird x={64} y={30} s={0.8} />
      <path d="M-2 102 L-2 70 Q8 60 20 66 Q34 60 46 72 Q54 80 52 102 Z" fill="#8e8a99" />
      <path d="M6 80 Q12 76 18 80 M30 78 Q36 74 42 80 M14 92 Q22 88 30 94" fill={N} stroke="#6d6979" />
      <path d="M22 66 L26 22 L38 22 L42 66 Z" fill="#fff" />
      <path d="M23.4 50 L40.6 50 L41.4 60 L22.6 60 Z M24.8 32 L39.2 32 L39.9 41 L24.1 41 Z" fill="#e8473f" />
      <rect x={24} y={12} width={16} height={10} fill="#ffe38a" />
      <path d="M24 12 L40 12 M28 12 L28 22 M32 12 L32 22 M36 12 L36 22" fill={N} />
      <path d="M22 12 L32 4 L42 12 Z" fill="#e8473f" />
      <rect x={21} y={21} width={22} height={2.4} fill="#5a4038" />
      <path d="M40 15 L100 4 L100 24 Z" fill="#fff6b0" fillOpacity={0.55} stroke={N} />
      <rect x={30} y={56} width={4} height={10} fill="#5a4038" />
      <path d="M70 70 L84 70 L81 74 L73 74 Z" fill="#fff" /><path d="M77 70 L77 62 L82 69 Z" fill="#f6d14a" />
    </>
  );
}

// ── Espacio ──
const SPACE_STARS: [number, number, number?][] = [[5, 8], [14, 30, 0.9], [22, 12], [33, 40], [8, 52, 0.9], [18, 72], [6, 90, 0.8], [30, 86], [44, 6, 0.9], [52, 24], [60, 46], [70, 8], [78, 30, 0.9], [92, 14], [88, 46], [96, 64], [72, 92], [84, 80, 0.9], [48, 94], [60, 70], [40, 60, 0.5], [26, 56, 0.5], [94, 96, 0.5], [12, 42, 0.5]];
function Cohete() {
  return (
    <>
      <rect x={-1} y={-1} width={102} height={102} fill="#1d2350" stroke={N} />
      <Stars pts={SPACE_STARS} />
      <Star5 x={84} y={20} r={2.4} /><Star5 x={14} y={64} r={2} /><Star5 x={36} y={20} r={1.6} />
      <g transform="translate(18 20)">
        <ellipse cx={0} cy={0} rx={15} ry={4} fill={N} stroke="#f6d14a" strokeWidth={1.6} />
        <circle cx={0} cy={0} r={9} fill="#f6a03c" />
        <path d="M-8 -3 Q0 -5 8 -3 M-9 2 Q0 0 9 2" fill={N} stroke="#d9772a" strokeWidth={1.4} />
        <path d="M-15 0 A15 4 0 0 0 15 0" fill={N} stroke="#f6d14a" strokeWidth={1.6} />
      </g>
      <circle cx={84} cy={84} r={14} fill="#d7d3e6" />
      <circle cx={78} cy={80} r={3} fill="#bdb7d1" /><circle cx={89} cy={90} r={4} fill="#bdb7d1" /><circle cx={90} cy={77} r={2} fill="#bdb7d1" />
      <path d="M60 10 L74 4" fill={N} stroke="#fff" strokeWidth={0.6} /><circle cx={60} cy={10} r={1.4} fill="#fff" />
      <g transform="translate(52 56) rotate(30)">
        <path d="M-6 16 Q0 34 6 16 Z" fill="#f6a03c" stroke={N} />
        <path d="M-3.5 16 Q0 27 3.5 16 Z" fill="#ffe25a" stroke={N} />
        <path d="M-8 6 L-14 18 L-6 16 Z M8 6 L14 18 L6 16 Z" fill="#e8473f" />
        <path d="M-8 18 L-8 -8 Q0 -30 8 -8 L8 18 Z" fill="#f4f4f8" />
        <path d="M-6.4 -14 Q0 -30 6.4 -14 Z" fill="#e8473f" />
        <circle cx={0} cy={-3} r={4} fill="#7cc6f2" />
        <circle cx={-1.2} cy={-4.2} r={1.1} fill="#fff" stroke={N} />
        <path d="M-8 8 L8 8" fill={N} />
        <rect x={-2} y={18} width={4} height={2} fill="#8d8aa0" />
      </g>
      <g fill="#fff" fillOpacity={0.7} stroke={N}><circle cx={30} cy={84} r={3} /><circle cx={24} cy={90} r={2} /><circle cx={36} cy={90} r={2.4} /></g>
      <circle cx={68} cy={38} r={4} fill="#7bd389" /><path d="M65 37 Q68 35 71 38" fill={N} stroke="#4fa35a" />
    </>
  );
}
function Planetas() {
  return (
    <>
      <rect x={-1} y={-1} width={102} height={102} fill="#241b4a" stroke={N} />
      <Stars pts={SPACE_STARS} />
      <g fill={N} stroke="#6a5fa0" strokeWidth={0.4} strokeDasharray="1.5 1.5">
        <ellipse cx={-10} cy={50} rx={40} ry={40} /><ellipse cx={-10} cy={50} rx={58} ry={58} /><ellipse cx={-10} cy={50} rx={78} ry={78} /><ellipse cx={-10} cy={50} rx={98} ry={98} />
      </g>
      <circle cx={-10} cy={50} r={28} fill="#f8b23a" />
      <circle cx={-10} cy={50} r={22} fill="#fbd04e" stroke={N} />
      <circle cx={26} cy={30} r={3} fill="#c4b4a4" />
      <circle cx={42} cy={70} r={6} fill="#4a9be0" />
      <path d="M38 67 Q41 65 43 68 Q41 71 38 70 Z M44 72 Q47 71 47 74 Q45 75 44 72 Z" fill="#6fc76a" stroke={N} />
      <circle cx={50} cy={26} r={4.5} fill="#e0673f" /><circle cx={49} cy={25} r={1} fill="#b7472a" stroke={N} />
      <circle cx={66} cy={72} r={11} fill="#e8b27a" />
      <path d="M56 68 Q66 66 76 68 M55.5 73 Q66 75 76.5 73 M58 78 Q66 79 74 78" fill={N} stroke="#c98a52" strokeWidth={1.6} />
      <ellipse cx={69} cy={74} rx={2.4} ry={1.4} fill="#c9573f" stroke={N} />
      <g transform="translate(84 28) rotate(-18)">
        <circle cx={0} cy={0} r={8} fill="#f0d08a" />
        <path d="M-7 -2 Q0 -4 7 -2" fill={N} stroke="#d3ac5e" />
        <ellipse cx={0} cy={0} rx={15} ry={3.5} fill={N} stroke="#e4c27a" strokeWidth={1.8} />
      </g>
      <circle cx={90} cy={88} r={5} fill="#8fd3e8" />
      <circle cx={20} cy={90} r={2.4} fill="#7a7fd0" />
      <Star5 x={30} y={10} r={1.8} /><Star5 x={74} y={10} r={1.4} /><Star5 x={92} y={58} r={1.6} />
    </>
  );
}
function Luna() {
  return (
    <>
      <rect x={-1} y={-1} width={102} height={102} fill="#15193d" stroke={N} />
      <Stars pts={SPACE_STARS} />
      <circle cx={78} cy={22} r={11} fill="#4a9be0" />
      <path d="M70 18 Q74 12 80 16 Q78 22 72 22 Z M80 26 Q86 24 87 28 Q83 32 79 30 Z" fill="#6fc76a" stroke={N} />
      <path d="M71 26 Q78 30 85 20" fill={N} stroke="#fff" strokeOpacity={0.6} />
      <Star5 x={24} y={14} r={2} /><Star5 x={50} y={30} r={1.4} />
      <path d="M-2 64 Q20 56 45 62 Q70 54 102 60 L102 102 L-2 102 Z" fill="#c9c6d6" />
      <g fill="#aeaac0">
        <ellipse cx={14} cy={74} rx={7} ry={2.4} /><ellipse cx={70} cy={90} rx={10} ry={3} /><ellipse cx={86} cy={70} rx={5} ry={1.6} /><ellipse cx={38} cy={94} rx={6} ry={2} /><ellipse cx={50} cy={72} rx={3} ry={1} />
      </g>
      <path d="M26 72 L26 40" fill={N} strokeWidth={1} />
      <path d="M26 40 L40 40 L40 50 L26 50 Z" fill="#e8473f" />
      <path d="M26 43 L40 43 M26 47 L40 47" fill={N} stroke="#fff" strokeWidth={1} />
      <Star5 x={31} y={45} r={2} c="#fff" />
      <g>
        <path d="M56 70 L52 80 M76 70 L80 80 M60 72 L58 80 M72 72 L74 80" fill={N} strokeWidth={1} />
        <path d="M50 80 L56 80 M76 80 L82 80" fill={N} strokeWidth={1.2} />
        <path d="M54 58 L78 58 L80 72 L52 72 Z" fill="#f6d14a" />
        <path d="M58 58 L60 46 L72 46 L74 58 Z" fill="#e4e4ee" />
        <rect x={62} y={49} width={8} height={5} rx={2} fill="#7cc6f2" />
        <path d="M66 46 L66 40 M66 40 L70 38" fill={N} />
        <path d="M56 64 L76 64" fill={N} stroke="#d39e2a" />
      </g>
      <Rock x={92} y={84} s={0.8} /><Rock x={8} y={90} s={0.7} c="#b2aec4" />
      <path d="M30 82 l1 1 m2 0 l1 1 m2 -1 l1 1" fill={N} stroke="#8f8aa6" />
    </>
  );
}

// ── Ciudad ──
function Noche() {
  return (
    <>
      <g stroke={N}>
        <rect x={-1} y={-1} width={102} height={34} fill="#262b66" />
        <rect x={-1} y={32} width={102} height={40} fill="#353c86" />
      </g>
      <Stars pts={[[6, 6], [18, 14], [30, 4], [44, 12], [58, 6], [70, 16], [92, 6], [96, 22], [10, 26], [40, 26]]} />
      <path d="M84 10 A9 9 0 1 0 90 24 A7 7 0 1 1 84 10 Z" fill="#fff1b0" />
      <rect x={2} y={34} width={16} height={56} fill="#4b4f8c" /><Windows x={4} y={38} cols={3} rows={8} />
      <rect x={18} y={22} width={18} height={68} fill="#5c5fa8" /><path d="M18 22 L27 14 L36 22 Z" fill="#4b4f8c" /><Windows x={20} y={26} cols={3} rows={10} w={3.4} />
      <rect x={36} y={42} width={14} height={48} fill="#6b4f8c" /><Windows x={38} y={46} cols={2} rows={7} w={4} gx={2} />
      <rect x={50} y={28} width={20} height={62} fill="#46508f" /><rect x={58} y={18} width={4} height={10} fill="#46508f" /><circle cx={60} cy={17} r={1} fill="#e8473f" stroke={N} /><Windows x={52} y={32} cols={4} rows={9} w={3} gx={1.6} />
      <rect x={70} y={38} width={14} height={52} fill="#5a4a90" /><Windows x={72} y={42} cols={2} rows={7} w={4} />
      <rect x={84} y={30} width={18} height={60} fill="#4b4f8c" /><Windows x={86} y={34} cols={3} rows={9} />
      <rect x={-1} y={84} width={102} height={18} fill="#3a3a4a" stroke={N} />
      <rect x={-1} y={82} width={102} height={3} fill="#8d8a9c" />
      <path d="M2 93 L10 93 M18 93 L26 93 M34 93 L42 93 M50 93 L58 93 M66 93 L74 93 M82 93 L90 93" fill={N} stroke="#ffe38a" strokeWidth={1} />
      {[14, 46, 78].map((x) => (
        <g key={x}>
          <path d={`M${x} 82 L${x} 66 Q${x} 63 ${x + 3} 63`} fill={N} stroke="#22223a" strokeWidth={1} />
          <circle cx={x + 3.5} cy={64.5} r={1.6} fill="#ffe38a" />
          <path d={`M${x + 1} 66 L${x - 3} 82 L${x + 10} 82 L${x + 6} 66 Z`} fill="#ffe38a" fillOpacity={0.15} stroke={N} />
        </g>
      ))}
      <g>
        <rect x={24} y={90} width={18} height={6} rx={2} fill="#e8473f" />
        <path d="M27 90 L30 86 L37 86 L40 90 Z" fill="#9bd0f0" />
        <circle cx={28} cy={96} r={1.8} fill="#22223a" /><circle cx={38} cy={96} r={1.8} fill="#22223a" />
        <circle cx={42} cy={92} r={0.8} fill="#ffe38a" stroke={N} />
      </g>
    </>
  );
}
function Calle() {
  const shop = (x: number, wall: string, awn: string, item: string) => (
    <g key={x}>
      <rect x={x} y={26} width={32} height={50} fill={wall} />
      <rect x={x + 3} y={30} width={26} height={10} fill={item} />
      <path d={`M${x - 1} 44 L${x + 33} 44 L${x + 33} 50 L${x - 1} 50 Z`} fill="#fff" />
      {[0, 1, 2, 3].map((k) => <path key={k} d={`M${x - 1 + k * 8.5} 44 L${x + 3.25 + k * 8.5} 44 L${x + 3.25 + k * 8.5} 50 L${x - 1 + k * 8.5} 50 Z`} fill={awn} />)}
      <path d={`M${x - 1} 50 q2.1 3 4.25 0 q2.1 3 4.25 0 q2.1 3 4.25 0 q2.1 3 4.25 0 q2.1 3 4.25 0 q2.1 3 4.25 0 q2.1 3 4.25 0 q2.1 3 4.25 0`} fill={awn} />
      <rect x={x + 3} y={56} width={14} height={14} fill="#bfe4fb" />
      <rect x={x + 21} y={56} width={8} height={20} fill="#8a5a3b" />
      <circle cx={x + 27} cy={66} r={0.7} fill="#f6d14a" />
    </g>
  );
  return (
    <>
      <rect x={-1} y={-1} width={102} height={30} fill="#bfe4fb" stroke={N} />
      <Cloud x={18} y={10} /><Cloud x={70} y={8} s={1.2} /><Bird x={46} y={14} />
      {shop(1, "#f6d9a8", "#e8473f", "#f2b45a")}
      {shop(34, "#c8e6c9", "#3f9a4a", "#f27aa8")}
      {shop(67, "#c9d8f6", "#3b6fc4", "#8a5a3b")}
      <g stroke={N}>
        <circle cx={10} cy={35} r={2.4} fill="#f2c27a" /><circle cx={16} cy={35} r={2.4} fill="#e7a64e" /><circle cx={22} cy={35} r={2.4} fill="#f2c27a" />
        <circle cx={41} cy={35} r={2} fill="#fff" /><circle cx={47} cy={35} r={2} fill="#f6d14a" /><circle cx={53} cy={35} r={2} fill="#b37ae8" /><circle cx={59} cy={35} r={2} fill="#fff" />
        <rect x={72} y={31} width={4} height={8} fill="#e8473f" /><rect x={77} y={31} width={3} height={8} fill="#f6d14a" /><rect x={81} y={31} width={4} height={8} fill="#3f9a4a" /><rect x={86} y={31} width={3} height={8} fill="#fff" /><rect x={90} y={31} width={4} height={8} fill="#3b6fc4" />
      </g>
      <rect x={-1} y={76} width={102} height={10} fill="#ddd3c4" />
      <path d="M10 76 L8 86 M24 76 L22 86 M38 76 L36 86 M52 76 L50 86 M66 76 L64 86 M80 76 L78 86 M94 76 L92 86" fill={N} stroke="#bfb3a1" />
      <rect x={-1} y={86} width={102} height={16} fill="#5d5d6e" stroke={N} />
      <path d="M4 94 L14 94 M24 94 L34 94 M44 94 L54 94 M64 94 L74 94 M84 94 L94 94" fill={N} stroke="#fff" strokeWidth={1.2} />
      <g>
        <rect x={56} y={68} width={8} height={8} fill="#c9824a" />
        <path d="M60 68 Q52 60 56 56 Q60 52 64 56 Q68 60 60 68 Z" fill={G} />
        <circle cx={58} cy={60} r={0.9} fill="#f27aa8" stroke={N} /><circle cx={62} cy={58} r={0.9} fill="#f6d14a" stroke={N} />
      </g>
      <g fill={N} strokeWidth={0.9}>
        <circle cx={80} cy={82} r={3.4} /><circle cx={92} cy={82} r={3.4} />
        <path d="M80 82 L85 76 L92 82 M85 76 L90 76 M84 75 L87 75 M85 76 L86 82" stroke="#3b6fc4" />
      </g>
    </>
  );
}
function Puente() {
  return (
    <>
      <Bg sky="#ffe0b8" ground="#3e8bc9" at={66} />
      <rect x={-1} y={-1} width={102} height={24} fill="#ffc8a0" stroke={N} />
      <Sun x={50} y={16} r={6} />
      <Cloud x={14} y={12} /><Cloud x={84} y={14} s={0.9} />
      <g stroke={N}>
        <rect x={0} y={42} width={8} height={24} fill="#c7a6d8" /><rect x={9} y={36} width={7} height={30} fill="#b79ad0" /><rect x={17} y={46} width={10} height={20} fill="#d0b4e0" />
        <rect x={72} y={40} width={9} height={26} fill="#c7a6d8" /><rect x={82} y={34} width={7} height={32} fill="#b79ad0" /><rect x={90} y={44} width={11} height={22} fill="#d0b4e0" />
      </g>
      <Windows x={1.5} y={45} cols={2} rows={4} w={2} h={2.4} gx={1.4} gy={2} on="#fff5d6" off="#e6d6ef" />
      <Windows x={83.5} y={38} cols={2} rows={5} w={1.6} h={2.4} gx={1.2} gy={2} on="#fff5d6" off="#e6d6ef" />
      <path d="M-2 56 L102 56 L102 61 L-2 61 Z" fill="#e8473f" />
      <rect x={22} y={22} width={6} height={44} fill="#e8473f" /><rect x={72} y={22} width={6} height={44} fill="#e8473f" />
      <path d="M22 30 L28 30 M22 40 L28 40 M72 30 L78 30 M72 40 L78 40" fill={N} stroke="#b3332c" strokeWidth={1} />
      <path d="M-2 52 Q14 46 25 24 Q50 62 75 24 Q86 46 102 52" fill={N} stroke="#b3332c" strokeWidth={1} />
      <g stroke="#b3332c" strokeWidth={0.4}>{[31, 37, 43, 50, 57, 63, 69].map((x) => { const t = (x - 25) / 50; return <line key={x} x1={x} y1={24 + 76 * t * (1 - t)} x2={x} y2={56} />; })}</g>
      <Waves y={72} n={7} /><Waves y={84} n={7} dx={6} /><Waves y={96} n={7} />
      <g>
        <path d="M38 78 L62 78 L58 84 L42 84 Z" fill="#fff" />
        <rect x={44} y={73} width={10} height={5} fill="#f6d14a" />
        <rect x={50} y={68} width={2} height={5} fill={INK} />
      </g>
      <Bird x={36} y={10} /><Bird x={62} y={8} s={0.8} />
    </>
  );
}

// ── Selva ──
function Tucan() {
  return (
    <>
      <rect x={-1} y={-1} width={102} height={102} fill="#2f7a4a" stroke={N} />
      <Leaf x={-4} y={10} r={20} s={1.6} c="#4fa35a" /><Leaf x={70} y={4} r={150} s={1.4} c="#3f9a4a" /><Leaf x={84} y={40} r={200} s={1.5} c="#5fb35a" />
      <Leaf x={-6} y={60} r={-20} s={1.8} c="#5fb35a" /><Leaf x={50} y={-4} r={60} s={1.2} c="#6cc46a" /><Leaf x={100} y={80} r={190} s={1.8} c="#4fa35a" />
      <Leaf x={20} y={96} r={-40} s={1.5} c="#3f9a4a" /><Leaf x={60} y={102} r={-70} s={1.4} c="#6cc46a" />
      <path d="M20 -2 Q24 20 18 40 M40 -2 Q36 14 42 28" fill={N} stroke="#7aa64a" strokeWidth={1.2} />
      <Leaf x={18} y={40} r={100} s={0.5} c="#7bd389" /><Leaf x={42} y={28} r={70} s={0.5} c="#7bd389" />
      <path d="M-2 70 Q40 64 102 72 L102 77 Q40 70 -2 76 Z" fill="#8a5a3b" />
      <g>
        <path d="M44 70 L40 82 L46 80 L48 70 Z" fill="#22222e" />
        <ellipse cx={50} cy={56} rx={10} ry={15} fill="#22222e" />
        <ellipse cx={53} cy={50} rx={6} ry={8} fill="#fff4c8" />
        <ellipse cx={53} cy={56} rx={5} ry={2} fill="#e8473f" stroke={N} />
        <circle cx={52} cy={42} r={7} fill="#22222e" />
        <path d="M57 38 Q78 36 80 44 Q76 48 57 46 Z" fill="#f6a03c" />
        <path d="M57 42 Q70 41 80 44" fill={N} />
        <path d="M72 38 Q78 38 80 44 Q76 42 72 42 Z" fill="#e8473f" />
        <path d="M57 38 Q60 37 62 38 L62 46 Q60 46 57 46 Z" fill="#7bd389" />
        <circle cx={53} cy={40} r={2.6} fill="#5ac0e8" /><circle cx={53} cy={40} r={1.1} fill="#22222e" stroke={N} />
        <path d="M48 70 L48 74 M53 70 L53 74" fill={N} stroke="#5ac0e8" strokeWidth={1.2} />
      </g>
      <g>
        <path d="M14 34 q-4 -4 0 -6 q4 2 0 6 q4 -4 6 0 q-2 4 -6 0 q4 4 0 6 q-4 -2 0 -6 q-4 4 -6 0 q2 -4 6 0 Z" fill="#f27a8c" />
        <circle cx={14} cy={34} r={1.2} fill="#f6d14a" />
        <path d="M86 62 q-4 -4 0 -6 q4 2 0 6 q4 -4 6 0 q-2 4 -6 0 q4 4 0 6 q-4 -2 0 -6 q-4 4 -6 0 q2 -4 6 0 Z" fill="#f6a03c" />
        <circle cx={86} cy={62} r={1.2} fill="#f6d14a" />
      </g>
      <Butterfly x={28} y={20} a="#5ac0e8" b="#3b6fc4" s={0.6} r={10} />
      <Butterfly x={80} y={88} a="#f6d14a" b="#f6a03c" s={0.5} r={-20} />
    </>
  );
}
function Cascada() {
  return (
    <>
      <rect x={-1} y={-1} width={102} height={22} fill="#bfe8f6" stroke={N} />
      <path d="M58 20 A14 14 0 0 1 86 20" fill={N} stroke="#f27a8c" strokeWidth={1.4} />
      <path d="M60 20 A12 12 0 0 1 84 20" fill={N} stroke="#f6d14a" strokeWidth={1.4} />
      <path d="M62 20 A10 10 0 0 1 82 20" fill={N} stroke="#7bd389" strokeWidth={1.4} />
      <path d="M-2 14 L36 18 L34 80 L-2 84 Z" fill="#6b8f6a" />
      <path d="M64 18 L102 12 L102 84 L66 80 Z" fill="#5e8360" />
      <path d="M4 30 L18 28 M8 44 L26 42 M2 60 L20 60 M72 30 L90 26 M76 48 L96 46 M70 64 L92 62" fill={N} stroke="#4f6f50" strokeWidth={0.8} />
      <path d="M34 18 L66 18 L68 76 L32 76 Z" fill="#8fd3f0" />
      <path d="M40 20 L40 74 M46 22 L46 70 M52 20 L52 76 M58 22 L58 72 M63 20 L63 74" fill={N} stroke="#fff" strokeWidth={1} strokeDasharray="6 3" />
      <rect x={-1} y={76} width={102} height={26} fill="#3e8bc9" stroke={N} />
      <ellipse cx={50} cy={78} rx={22} ry={4} fill="#fff" />
      <g fill="#fff" stroke={N}><circle cx={30} cy={76} r={2.4} /><circle cx={70} cy={76} r={2.6} /><circle cx={40} cy={74} r={2} /><circle cx={60} cy={73} r={2} /></g>
      <Waves y={88} n={7} /><Waves y={97} n={7} dx={6} />
      <Leaf x={-4} y={20} r={30} s={1.1} c="#4fa35a" /><Leaf x={104} y={22} r={150} s={1.1} c="#4fa35a" />
      <Fern x={8} y={84} s={1.2} r={-10} /><Fern x={92} y={84} s={1.2} r={12} /><Fern x={22} y={84} s={0.8} r={8} />
      <Leaf x={-6} y={94} r={-10} s={1.2} c="#5fb35a" /><Leaf x={106} y={96} r={190} s={1.2} c="#5fb35a" />
      <circle cx={14} cy={38} r={1.6} fill="#f27a8c" /><circle cx={86} cy={36} r={1.6} fill="#f6d14a" /><circle cx={80} cy={56} r={1.6} fill="#f27a8c" />
      <Bird x={20} y={8} /><Bird x={28} y={12} s={0.7} />
    </>
  );
}
function Rana() {
  return (
    <>
      <rect x={-1} y={-1} width={102} height={102} fill="#3f8fa0" stroke={N} />
      <path d="M-2 -2 L102 -2 L102 18 Q50 26 -2 16 Z" fill="#7cc48a" />
      <path d="M6 18 L6 -2 M10 18 L12 0 M90 20 L92 -2 M96 20 L94 2" fill={N} stroke="#3f8a3a" strokeWidth={1.4} />
      <ellipse cx={92} cy={4} rx={1.6} ry={4} fill="#8a5a3b" /><ellipse cx={11} cy={2} rx={1.6} ry={4} fill="#8a5a3b" />
      <g fill={N} stroke="#8fd0dc" strokeWidth={0.6}><ellipse cx={20} cy={40} rx={8} ry={2} /><ellipse cx={80} cy={34} rx={10} ry={2.4} /><ellipse cx={16} cy={90} rx={9} ry={2} /><ellipse cx={86} cy={92} rx={8} ry={2} /></g>
      <path d="M50 76 m-36 0 a36 16 0 1 0 72 0 a36 16 0 1 0 -72 0 Z M50 76 L84 70 L86 78 Z" fill="#5fb35a" fillRule="evenodd" />
      <path d="M50 76 L22 70 M50 76 L30 88 M50 76 L60 90 M50 76 L76 86 M50 76 L44 62" fill={N} stroke="#3f8a3a" strokeWidth={0.6} />
      <g>
        <ellipse cx={50} cy={66} rx={15} ry={10} fill="#8bd46a" />
        <ellipse cx={50} cy={70} rx={9} ry={5} fill="#d8f0b0" />
        <circle cx={42} cy={54} r={5.5} fill="#8bd46a" /><circle cx={58} cy={54} r={5.5} fill="#8bd46a" />
        <circle cx={42} cy={53} r={3.4} fill="#fff" /><circle cx={58} cy={53} r={3.4} fill="#fff" />
        <circle cx={43} cy={53.5} r={1.6} fill={INK} stroke={N} /><circle cx={57} cy={53.5} r={1.6} fill={INK} stroke={N} />
        <path d="M43 62 Q50 67 57 62" fill={N} />
        <ellipse cx={40} cy={62} rx={2} ry={1.2} fill="#f6a7b8" stroke={N} /><ellipse cx={60} cy={62} rx={2} ry={1.2} fill="#f6a7b8" stroke={N} />
        <path d="M36 72 Q30 76 32 80 L38 79 M64 72 Q70 76 68 80 L62 79" fill="#8bd46a" />
      </g>
      <g>
        <path d="M20 40 Q16 32 20 30 Q22 34 22 38 Q24 30 28 30 Q28 36 24 40 Z" fill="#f6a7d0" />
        <path d="M80 44 Q76 36 80 34 Q82 38 82 42 Q84 34 88 34 Q88 40 84 44 Z" fill="#fbd3e0" />
        <ellipse cx={22} cy={41} rx={6} ry={1.6} fill="#5fb35a" /><ellipse cx={82} cy={45} rx={6} ry={1.6} fill="#5fb35a" />
      </g>
      <g transform="translate(70 22) rotate(-15)">
        <path d="M0 0 L14 0" fill={N} stroke="#3b6fc4" strokeWidth={1.4} />
        <ellipse cx={5} cy={-3} rx={4} ry={1.6} fill="#d8f1ff" fillOpacity={0.8} /><ellipse cx={5} cy={3} rx={4} ry={1.6} fill="#d8f1ff" fillOpacity={0.8} />
        <ellipse cx={9} cy={-3} rx={3.4} ry={1.4} fill="#d8f1ff" fillOpacity={0.8} /><ellipse cx={9} cy={3} rx={3.4} ry={1.4} fill="#d8f1ff" fillOpacity={0.8} />
      </g>
      <g><rect x={6} y={58} width={3} height={6} fill="#f4e3c3" /><path d="M2 58 Q7.5 50 13 58 Z" fill="#e8473f" /><circle cx={6} cy={55} r={0.8} fill="#fff" stroke={N} /></g>
      <ellipse cx={30} cy={26} rx={6} ry={2.4} fill="#5fb35a" /><ellipse cx={64} cy={96} rx={7} ry={2.4} fill="#5fb35a" />
    </>
  );
}

// ── Cocina ──
function Tiles({ y0, y1, c, line }: { y0: number; y1: number; c: string; line: string }) {
  const out = [];
  for (let y = y0; y < y1; y += 8) out.push(<path key={`h${y}`} d={`M-1 ${y} L101 ${y}`} />);
  for (let x = 0; x < 101; x += 8) out.push(<path key={`v${x}`} d={`M${x} ${y0} L${x} ${y1}`} />);
  return <g><rect x={-1} y={y0} width={102} height={y1 - y0} fill={c} stroke={N} /><g stroke={line} strokeWidth={0.4} fill={N}>{out}</g></g>;
}
function Pastel() {
  return (
    <>
      <Tiles y0={-1} y1={66} c="#fdf1e2" line="#efd8bc" />
      <rect x={6} y={6} width={30} height={24} fill="#bfe4fb" /><path d="M21 6 L21 30 M6 18 L36 18" fill={N} stroke="#fff" strokeWidth={1.2} />
      <Cloud x={16} y={12} s={0.5} /><Sun x={30} y={11} r={2.4} />
      <path d="M4 4 Q10 18 6 32 L4 32 Z M38 4 Q32 18 36 32 L38 32 Z" fill="#f27a8c" />
      <rect x={2} y={2} width={38} height={3} fill={WOOD} />
      <path d="M60 4 L94 4" fill={N} strokeWidth={1} />
      <g>
        <path d="M66 4 L66 14" fill={N} /><ellipse cx={66} cy={18} rx={3} ry={4} fill="#c9ced6" />
        <path d="M76 4 L76 16" fill={N} /><path d="M73 16 L79 16 L78 24 L74 24 Z" fill="#c9ced6" />
        <path d="M86 4 L86 12" fill={N} /><circle cx={86} cy={16} r={4} fill="#f6a03c" /><rect x={85} y={20} width={2} height={6} fill={WOOD} />
      </g>
      <rect x={-1} y={66} width={102} height={36} fill="#c9905a" stroke={N} />
      <rect x={-1} y={64} width={102} height={4} fill="#e0aa6e" />
      <path d="M-1 80 L101 80 M-1 92 L101 92 M30 68 L30 80 M70 80 L70 92 M50 92 L50 102" fill={N} stroke="#a8743f" />
      <ellipse cx={50} cy={66} rx={26} ry={4} fill="#fff" />
      <path d="M30 48 L70 48 L70 64 L30 64 Z" fill="#f6a7c4" />
      <path d="M30 52 Q35 56 40 52 Q45 56 50 52 Q55 56 60 52 Q65 56 70 52 L70 48 L30 48 Z" fill="#fff" />
      <path d="M34 34 L66 34 L66 48 L34 48 Z" fill="#fff4dc" />
      <path d="M34 37 Q38 41 42 37 Q46 41 50 37 Q54 41 58 37 Q62 41 66 37 L66 34 L34 34 Z" fill="#f27a8c" />
      <path d="M30 58 L70 58" fill={N} stroke="#e8669a" strokeWidth={1.2} />
      {[38, 46, 54, 62].map((x) => <circle key={x} cx={x} cy={32} r={2.2} fill="#e8473f" />)}
      {[38, 46, 54, 62].map((x) => <path key={`s${x}`} d={`M${x} 30 Q${x + 1} 26 ${x + 3} 25`} fill={N} stroke={GD} />)}
      <g>
        <path d="M8 62 L18 62 L16 70 L10 70 Z" fill="#7cc6f2" /><path d="M7 62 Q13 52 19 62 Z" fill="#fff4dc" /><circle cx={13} cy={55} r={1.4} fill="#e8473f" />
        <path d="M82 62 L92 62 L90 70 L84 70 Z" fill="#f6d14a" /><path d="M81 62 Q87 52 93 62 Z" fill="#f6a7c4" /><circle cx={87} cy={55} r={1.4} fill="#e8473f" />
      </g>
      <g stroke={N}>{[[34, 44, "#7cc6f2"], [44, 42, "#f6d14a"], [56, 44, "#7bd389"], [64, 42, "#b37ae8"]].map(([x, y, c]) => <rect key={`${x}`} x={x as number} y={y as number} width={2} height={0.8} fill={c as string} />)}</g>
    </>
  );
}
function Frutas() {
  const checks = [];
  for (let r = 0; r < 6; r++) for (let c = 0; c < 13; c++) if ((r + c) % 2 === 0) checks.push(<rect key={`${r}-${c}`} x={c * 8} y={56 + r * 8} width={8} height={8} fill="#e8473f" fillOpacity={0.75} />);
  return (
    <>
      <rect x={-1} y={-1} width={102} height={58} fill="#fbe7c6" stroke={N} />
      <path d="M-1 10 L101 10 M-1 20 L101 20 M-1 30 L101 30 M-1 40 L101 40 M-1 50 L101 50" fill={N} stroke="#f3d6a8" strokeWidth={0.6} />
      <rect x={6} y={20} width={30} height={3} fill={WOOD} />
      <path d="M10 20 L12 12 L18 12 L20 20 Z" fill="#c9824a" /><path d="M15 12 Q10 4 8 8 M15 12 Q16 2 20 6 M15 12 Q22 6 22 10" fill={N} stroke={GD} strokeWidth={1.2} />
      <rect x={24} y={10} width={8} height={10} rx={1.5} fill="#bfe4fb" /><rect x={24} y={8} width={8} height={2.4} fill="#e8473f" />
      <rect x={64} y={6} width={30} height={22} fill="#fff" /><path d="M64 6 L94 6 L94 28 L64 28 Z M79 6 L79 28 M64 17 L94 17" fill={N} stroke="#8a5a3b" strokeWidth={1.2} />
      <rect x={66} y={8} width={12} height={8} fill="#bfe4fb" stroke={N} /><rect x={80} y={8} width={12} height={8} fill="#bfe4fb" stroke={N} /><rect x={66} y={18} width={12} height={9} fill="#a9d98b" stroke={N} /><rect x={80} y={18} width={12} height={9} fill="#a9d98b" stroke={N} />
      <rect x={-1} y={56} width={102} height={46} fill="#fff" stroke={N} />
      <g stroke={N}>{checks}</g>
      <g>
        <path d="M22 50 Q32 18 50 20 Q68 18 78 50" fill={N} stroke="#a8743f" strokeWidth={2.4} />
        <path d="M14 50 L86 50 L78 84 L22 84 Z" fill="#d49a5a" />
        <path d="M16 58 L84 58 M18 66 L82 66 M20 74 L80 74" fill={N} stroke="#a8743f" />
        <path d="M28 50 L30 84 M40 50 L41 84 M52 50 L52 84 M64 50 L63 84 M76 50 L74 84" fill={N} stroke="#a8743f" strokeWidth={0.6} />
        <ellipse cx={50} cy={50} rx={36} ry={3} fill="#c48a4a" />
      </g>
      <circle cx={30} cy={44} r={7} fill="#e8473f" /><path d="M30 37 L31 33" fill={N} strokeWidth={0.8} /><Leaf x={31} y={35} r={-30} s={0.3} />
      <path d="M38 42 Q50 52 64 40 Q62 46 50 49 Q40 48 38 42 Z" fill="#f6d14a" />
      <path d="M40 38 Q52 48 66 36 Q64 42 52 45 Q42 44 40 38 Z" fill="#fbe064" />
      <circle cx={68} cy={44} r={7} fill="#f6a03c" /><circle cx={66} cy={42} r={0.6} fill="#d9772a" stroke={N} /><circle cx={70} cy={46} r={0.6} fill="#d9772a" stroke={N} />
      <g fill="#8a5ac9">{[[52, 30], [56, 30], [54, 34], [50, 34], [58, 34], [52, 38], [56, 38], [54, 42]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={2.2} />)}</g>
      <path d="M54 28 L54 24 Q56 22 58 23" fill={N} stroke={GD} />
      <path d="M78 44 Q74 36 78 30 Q82 36 78 44 Z" fill="#a8d468" /><path d="M78 30 L78 27" fill={N} />
      <circle cx={10} cy={92} r={5} fill="#e8473f" /><Leaf x={10} y={87} r={-50} s={0.3} />
      <path d="M86 90 Q92 84 96 92 Q92 98 86 90 Z" fill="#f6d14a" />
    </>
  );
}
function Panes() {
  return (
    <>
      <rect x={-1} y={-1} width={102} height={102} fill="#d49a5a" stroke={N} />
      <path d="M10 -1 L10 101 M30 -1 L30 101 M50 -1 L50 101 M70 -1 L70 101 M90 -1 L90 101" fill={N} stroke="#c48a4a" strokeWidth={0.6} />
      <rect x={-1} y={-1} width={102} height={10} fill="#8a5a3b" />
      <path d="M30 2 L70 2 L70 8 L30 8 Z" fill="#fff4dc" />
      <path d="M36 5 L64 5" fill={N} stroke="#c9824a" strokeWidth={1.2} strokeDasharray="3 2" />
      {[34, 64, 94].map((y) => <rect key={y} x={-1} y={y} width={102} height={4} fill="#8a5a3b" />)}
      {[10, 30, 50, 70, 90].map((x) => <g key={x}><path d={`M${x - 8} 34 Q${x} 20 ${x + 8} 34 Z`} fill="#e7a64e" /><path d={`M${x - 3} 26 L${x - 1} 30 M${x + 1} 24 L${x + 3} 29`} fill={N} stroke="#b9772f" /></g>)}
      {[0, 1, 2, 3].map((k) => (
        <g key={k} transform={`translate(${12 + k * 25} 58)`}>
          <path d="M-10 0 Q-12 -4 -6 -8 Q0 -14 6 -8 Q12 -4 10 0 Q0 3 -10 0 Z" fill="#f0b45e" />
          <path d="M-6 -8 L-4 -1 M0 -11 L0 -1 M6 -8 L4 -1" fill={N} stroke="#c9824a" />
        </g>
      ))}
      <g>
        <path d="M2 92 L22 76 L26 80 L6 94 Z" fill="#e0a050" /><path d="M8 88 l3 2 M13 84 l3 2 M18 80 l3 2" fill={N} stroke="#b9772f" />
        <path d="M24 92 L44 76 L48 80 L28 94 Z" fill="#e7a64e" /><path d="M30 88 l3 2 M35 84 l3 2 M40 80 l3 2" fill={N} stroke="#b9772f" />
      </g>
      <g transform="translate(66 86)">
        <path d="M-10 6 Q-14 -6 0 -6 Q14 -6 10 6 Q4 0 0 6 Q-4 0 -10 6 Z" fill="#c98a42" />
        <circle cx={-5} cy={-2} r={0.6} fill="#fff" stroke={N} /><circle cx={3} cy={-3} r={0.6} fill="#fff" stroke={N} /><circle cx={6} cy={1} r={0.6} fill="#fff" stroke={N} />
      </g>
      <g transform="translate(88 86)">
        <path d="M-8 4 Q-10 -6 0 -6 Q10 -6 8 4 Z" fill="#f6c27a" />
        <circle cx={0} cy={-2} r={1.6} fill="#e8473f" />
      </g>
    </>
  );
}

// ── Invierno ──
const SNOW: [number, number, number?][] = [[8, 8, 0.9], [20, 18], [34, 6, 0.8], [46, 20], [60, 10, 0.9], [74, 4], [88, 16, 0.9], [96, 30], [12, 34], [28, 40, 0.8], [70, 34], [84, 44, 0.9], [52, 36], [4, 54], [94, 58, 0.8]];
function Muneco() {
  return (
    <>
      <Bg sky="#cfe6f8" ground="#f3f8ff" at={62} hill="#e6f0fb" />
      <Pine x={10} y={62} s={1.2} snow /><Pine x={90} y={60} s={1.4} snow /><Pine x={78} y={62} s={0.8} snow />
      <rect x={18} y={48} width={14} height={12} fill="#e8a35a" /><path d="M16 49 L25 42 L34 49 Z" fill="#fff" /><rect x={22} y={52} width={4} height={4} fill="#ffe38a" />
      <Stars pts={SNOW} c="#fff" />
      <g>
        <circle cx={52} cy={80} r={15} fill="#fff" />
        <circle cx={52} cy={56} r={11} fill="#fff" />
        <circle cx={52} cy={37} r={8.5} fill="#fff" />
        <rect x={45} y={24} width={14} height={8} fill="#3d2f5a" /><rect x={42} y={31} width={20} height={2.6} fill="#3d2f5a" /><rect x={45} y={28} width={14} height={2} fill="#e8473f" stroke={N} />
        <circle cx={49} cy={36} r={1.1} fill={INK} /><circle cx={55} cy={36} r={1.1} fill={INK} />
        <path d="M52 38 L60 40 L52 40.5 Z" fill="#f6a03c" />
        <path d="M48 42 Q52 44 56 42" fill={N} />
        <path d="M43 45 Q52 49 61 45 L61 48 Q52 52 43 48 Z" fill="#e8473f" />
        <path d="M56 48 L58 58 L62 57 L59 47 Z" fill="#e8473f" />
        <path d="M57 52 L61 51 M58 55 L61.5 54" fill={N} stroke="#fff" strokeWidth={0.6} />
        {[54, 60, 76, 84].map((y) => <circle key={y} cx={52} cy={y} r={1.2} fill={INK} />)}
        <path d="M42 56 L30 48 M34 50.5 L31 46 M62 56 L74 48 M70 50.5 L74 46" fill={N} stroke={WOOD} strokeWidth={1.2} />
      </g>
      <g fill="#dbe8f6" stroke={N}><ellipse cx={20} cy={86} rx={10} ry={2} /><ellipse cx={82} cy={84} rx={12} ry={2.4} /><ellipse cx={34} cy={96} rx={8} ry={1.6} /></g>
      <path d="M80 96 L94 96 M82 92 L82 96 M92 92 L92 96 M78 92 Q86 88 96 92" fill={N} stroke="#e8473f" strokeWidth={1.2} />
      <Star5 x={14} y={74} r={2} c="#fff" /><Star5 x={86} y={72} r={1.6} c="#fff" />
    </>
  );
}
function Cabana() {
  return (
    <>
      <Bg sky="#5d6fb0" ground="#eef4fd" at={64} hill="#dfe9f8" />
      <rect x={-1} y={-1} width={102} height={18} fill="#4a5a9c" stroke={N} />
      <circle cx={84} cy={14} r={7} fill="#fff4c4" /><circle cx={81} cy={12} r={1.4} fill="#f0e2a8" stroke={N} />
      <Stars pts={[[10, 6], [24, 12], [40, 4], [56, 10], [66, 22], [94, 30], [8, 30], [30, 26]]} />
      <Stars pts={SNOW.slice(0, 10).map(([x, y]) => [x, y + 30, 0.7])} c="#fff" />
      <Pine x={8} y={66} s={1.3} snow c="#2f6b4a" /><Pine x={92} y={66} s={1.3} snow c="#2f6b4a" /><Pine x={80} y={64} s={0.9} snow c="#2f6b4a" />
      <g>
        <rect x={56} y={24} width={6} height={14} fill="#8d6a5a" />
        <path d="M59 22 Q54 16 60 12 Q66 8 62 2" fill={N} stroke="#dfe3f2" strokeWidth={2.4} />
        <rect x={24} y={40} width={50} height={28} fill="#a0683c" />
        {[44, 50, 56, 62].map((y) => <path key={y} d={`M24 ${y} L74 ${y}`} fill={N} stroke="#7d4f2c" />)}
        <path d="M20 42 L49 24 L78 42 Z" fill="#7d4f2c" />
        <path d="M18 43 Q20 38 26 38 L49 23 L72 38 Q78 38 80 43 Q72 40 66 42 Q58 38 50 42 Q42 38 34 42 Q26 40 18 43 Z" fill="#fff" />
        <rect x={30} y={48} width={10} height={9} fill="#ffd76a" /><path d="M35 48 L35 57 M30 52.5 L40 52.5" fill={N} />
        <rect x={60} y={48} width={10} height={9} fill="#ffd76a" /><path d="M65 48 L65 57 M60 52.5 L70 52.5" fill={N} />
        <rect x={44} y={52} width={10} height={16} fill="#5a3a2a" /><circle cx={52} cy={60} r={0.8} fill="#f6d14a" />
        <circle cx={49} cy={46} r={2.4} fill="#3f8a3a" /><circle cx={49} cy={46} r={1} fill="#a0683c" stroke={N} />
      </g>
      <Fence y={70} x0={-2} x1={30} step={7} c="#c9a07a" />
      <Fence y={70} x0={70} x1={102} step={7} c="#c9a07a" />
      <g>
        <path d="M34 90 L56 90 Q60 90 60 86" fill={N} stroke="#e8473f" strokeWidth={1.2} />
        <rect x={36} y={84} width={18} height={4} fill="#e8473f" />
        <path d="M38 88 L38 90 M52 88 L52 90" fill={N} />
      </g>
      <g fill="#dbe6f6" stroke={N}><ellipse cx={14} cy={92} rx={10} ry={2} /><ellipse cx={80} cy={94} rx={12} ry={2} /></g>
    </>
  );
}
function Pinguinos() {
  const peng = (x: number, y: number, s: number, f = false) => (
    <g key={x} transform={`translate(${x} ${y}) scale(${f ? -s : s} ${s})`}>
      <path d="M-3 12 L-6 14 L-1 14 Z M3 12 L6 14 L1 14 Z" fill="#f6a03c" />
      <ellipse cx={0} cy={0} rx={8} ry={13} fill="#26263a" />
      <ellipse cx={0} cy={3} rx={5.4} ry={9.4} fill="#fff" />
      <path d="M-7 -2 Q-12 4 -8 8 M7 -2 Q12 4 8 8" fill="#26263a" />
      <circle cx={-2.4} cy={-7} r={1.6} fill="#fff" stroke={N} /><circle cx={2.4} cy={-7} r={1.6} fill="#fff" stroke={N} />
      <circle cx={-2.2} cy={-6.8} r={0.8} fill={INK} stroke={N} /><circle cx={2.2} cy={-6.8} r={0.8} fill={INK} stroke={N} />
      <path d="M-1.6 -4.6 L0 -2 L1.6 -4.6 Z" fill="#f6a03c" />
      <ellipse cx={-4} cy={-3} rx={1.2} ry={0.7} fill="#f6a7b8" stroke={N} /><ellipse cx={4} cy={-3} rx={1.2} ry={0.7} fill="#f6a7b8" stroke={N} />
    </g>
  );
  return (
    <>
      <rect x={-1} y={-1} width={102} height={46} fill="#cdeaf8" stroke={N} />
      <circle cx={80} cy={14} r={7} fill="#fff5c6" />
      <Cloud x={24} y={12} /><Cloud x={56} y={20} s={0.8} />
      <path d="M-2 46 L8 26 L16 34 L26 22 L36 46 Z" fill="#f2f9ff" /><path d="M8 26 L12 46 M26 22 L24 46" fill={N} stroke="#c6dff2" />
      <path d="M62 46 L72 30 L80 36 L88 24 L102 46 Z" fill="#e6f2fc" /><path d="M72 30 L76 46 M88 24 L86 46" fill={N} stroke="#c6dff2" />
      <rect x={-1} y={44} width={102} height={16} fill="#3a7fc0" stroke={N} />
      <Waves y={50} n={7} c="#bfe0f6" />
      <path d="M-2 58 Q30 54 60 60 Q80 56 102 58 L102 102 L-2 102 Z" fill="#f2f9ff" />
      <path d="M10 70 L30 68 M60 74 L84 72 M24 88 L44 90 M70 92 L92 90" fill={N} stroke="#d4e6f6" />
      {peng(28, 74, 1.1)}{peng(52, 78, 1.25, true)}{peng(74, 82, 0.7)}
      <g transform="translate(84 66) rotate(-10)"><Fish x={0} y={0} c="#8fd0f0" s={0.7} /></g>
      <path d="M8 92 Q12 86 18 92 Q12 96 8 92 Z" fill="#bcd9f0" />
      <Stars pts={[[40, 10], [10, 30, 0.8], [92, 34], [50, 36, 0.7], [16, 64], [90, 98, 0.8], [6, 84]]} c="#fff" />
    </>
  );
}

// ── Parque ──
function Columpios() {
  return (
    <>
      <Bg sky="#bfe4fb" ground="#8fd07a" at={60} hill="#a9d98b" />
      <Sun x={88} y={12} r={6} />
      <Cloud x={20} y={12} /><Cloud x={54} y={8} s={1.1} />
      <Tree x={8} y={62} s={1.4} /><Tree x={94} y={60} s={1.1} fruit="#f6a03c" />
      <g>
        <path d="M18 80 L26 26 L34 80 M54 80 L62 26 L70 80" fill={N} stroke="#e8473f" strokeWidth={2} />
        <path d="M24 26 L64 26" fill={N} stroke="#3b6fc4" strokeWidth={2.4} />
        <path d="M34 26 L34 62 M42 26 L42 62 M48 26 L46 58 M56 26 L54 58" fill={N} strokeWidth={0.6} />
        <rect x={32} y={62} width={12} height={2.6} fill="#f6d14a" />
        <rect x={44} y={58} width={12} height={2.6} fill="#7bd389" />
      </g>
      <g>
        <path d="M76 82 L76 48 L84 48 L84 82" fill={N} stroke="#8a5a3b" strokeWidth={1.4} />
        <path d="M77 54 L83 54 M77 60 L83 60 M77 66 L83 66 M77 72 L83 72 M77 78 L83 78" fill={N} stroke="#8a5a3b" />
        <rect x={74} y={45} width={12} height={4} fill="#3b6fc4" />
        <path d="M86 48 Q92 50 94 66 Q96 78 102 82 L98 86 Q90 80 88 66 Q86 54 84 52 Z" fill="#f6a03c" />
      </g>
      <g>
        <path d="M6 84 L36 84 L36 96 L6 96 Z" fill="#f0d99a" />
        <path d="M6 84 L36 84 M6 96 L36 96 M6 84 L6 96 M36 84 L36 96" fill={N} stroke={WOOD} strokeWidth={1.6} />
        <path d="M12 88 L16 88 L15 94 L13 94 Z" fill="#e8473f" /><path d="M12 88 Q14 85 16 88" fill={N} />
        <path d="M22 92 Q26 86 30 92 Z" fill="#e6c47e" />
      </g>
      <circle cx={58} cy={90} r={5} fill="#fff" /><path d="M53 90 Q58 86 63 90 M58 85 L58 95" fill={N} stroke="#e8473f" />
      <Flower x={44} y={98} c="#f27aa8" /><Flower x={70} y={96} c="#fff" /><Flower x={92} y={94} c="#b37ae8" />
      <Tufts pts={[[10, 72], [48, 72], [66, 86], [86, 90], [30, 70], [96, 100]]} />
    </>
  );
}
function Patos() {
  const duck = (x: number, y: number, s: number, c: string, f = false) => (
    <g key={x} transform={`translate(${x} ${y}) scale(${f ? -s : s} ${s})`}>
      <path d="M-8 0 Q-8 -6 0 -5 Q6 -5 8 -10 Q10 -2 8 2 Q0 6 -8 0 Z" fill={c} />
      <circle cx={-6} cy={-8} r={4} fill={c} />
      <path d="M-10 -8 L-13 -7 L-10 -6 Z" fill="#f6a03c" />
      <circle cx={-7} cy={-9} r={0.7} fill={INK} stroke={N} />
      <path d="M-3 -2 Q1 -4 4 -1" fill={N} />
    </g>
  );
  return (
    <>
      <Bg sky="#c9e9fb" ground="#8fd07a" at={42} />
      <Cloud x={20} y={10} /><Cloud x={74} y={14} s={1.2} /><Bird x={48} y={12} />
      <Tree x={10} y={44} s={1.3} /><Tree x={34} y={42} s={1} c="#4fa35a" /><Tree x={66} y={42} s={1.2} /><Tree x={90} y={44} s={1} c="#4fa35a" fruit="#f27aa8" />
      <ellipse cx={50} cy={72} rx={52} ry={22} fill="#4a9be0" />
      <g fill={N} stroke="#bfe0f6" strokeWidth={0.6}><ellipse cx={30} cy={66} rx={6} ry={1.4} /><ellipse cx={66} cy={80} rx={8} ry={1.6} /><ellipse cx={50} cy={60} rx={5} ry={1.2} /><ellipse cx={80} cy={64} rx={4} ry={1} /></g>
      {duck(36, 70, 1.2, "#fff")}{duck(56, 76, 0.8, "#ffe25a")}{duck(66, 78, 0.7, "#ffe25a")}{duck(74, 62, 1, "#fff", true)}
      <g fill="#5fb35a"><ellipse cx={18} cy={82} rx={5} ry={2} /><ellipse cx={88} cy={84} rx={6} ry={2} /><ellipse cx={14} cy={66} rx={4} ry={1.4} /></g>
      <path d="M90 82 q-2 -3 0 -4 q2 1 0 4 Z" fill="#f6a7d0" />
      <path d="M2 94 L2 72 M5 94 L6 74 M8 94 L7 76 M96 94 L96 72 M93 94 L92 76" fill={N} stroke={GD} strokeWidth={1.2} />
      <ellipse cx={2} cy={70} rx={1.4} ry={3} fill="#8a5a3b" /><ellipse cx={96} cy={70} rx={1.4} ry={3} fill="#8a5a3b" />
      <path d="M-2 96 Q30 90 60 98 L60 102 L-2 102 Z" fill="#e6c98a" />
      <g>
        <rect x={68} y={44} width={20} height={2.4} fill="#c9824a" /><rect x={68} y={48} width={20} height={2.4} fill="#c9824a" />
        <path d="M70 50 L70 56 M86 50 L86 56" fill={N} stroke={INK} strokeWidth={1} />
      </g>
      <Flower x={22} y={50} c="#fff" s={0.8} /><Flower x={50} y={48} c="#f27aa8" s={0.8} /><Flower x={92} y={52} c="#f6d14a" s={0.8} />
    </>
  );
}
function Picnic() {
  const checks = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2 === 0) checks.push(<rect key={`${r}-${c}`} x={14 + c * 9} y={62 + r * 7} width={9} height={7} fill="#e8473f" fillOpacity={0.8} />);
  return (
    <>
      <Bg sky="#bfe4fb" ground="#8fd07a" at={50} hill="#a9d98b" />
      <Sun x={14} y={14} />
      <Cloud x={46} y={10} /><Cloud x={84} y={30} s={0.8} />
      <g transform="translate(76 16) rotate(20)">
        <path d="M0 -10 L7 0 L0 10 L-7 0 Z" fill="#f6d14a" /><path d="M0 -10 L0 10 M-7 0 L7 0" fill={N} />
        <path d="M0 10 Q-4 16 0 20 Q4 24 -2 30 Q-6 36 -2 40" fill={N} strokeWidth={0.5} />
        <path d="M-2 18 l-2 1 l2 1 Z M1 26 l-2 1 l2 1 Z" fill="#e8473f" />
      </g>
      <Tree x={88} y={52} s={1.6} fruit="#e8473f" /><Tree x={6} y={52} s={1} />
      <rect x={14} y={62} width={72} height={28} fill="#fff" />
      <g stroke={N}>{checks}</g>
      <rect x={14} y={62} width={72} height={28} fill={N} />
      <g>
        <path d="M22 66 L42 66 L40 80 L24 80 Z" fill="#d49a5a" /><path d="M24 66 Q32 56 40 66" fill={N} stroke="#a8743f" strokeWidth={1.6} />
        <path d="M23 71 L41 71 M24 76 L40 76" fill={N} stroke="#a8743f" />
        <path d="M48 74 L60 74 L54 68 Z" fill="#f6e4b0" /><path d="M48 74 L60 74 L54 71 Z" fill="#7bd389" stroke={N} />
        <path d="M64 82 A8 8 0 0 1 80 82 Z" fill="#e8473f" /><path d="M64 82 A8 8 0 0 1 80 82" fill={N} stroke="#7bd389" strokeWidth={1.6} />
        <g fill={INK} stroke={N}><circle cx={70} cy={79} r={0.5} /><circle cx={74} cy={78} r={0.5} /><circle cx={72} cy={80.5} r={0.5} /></g>
        <rect x={62} y={64} width={6} height={10} rx={1.4} fill="#f6a03c" /><rect x={63} y={66} width={4} height={3} fill="#fff" stroke={N} />
        <circle cx={30} cy={84} r={2.4} fill="#e8473f" /><circle cx={36} cy={86} r={2.4} fill="#7bd389" />
      </g>
      <Flower x={6} y={96} c="#f27aa8" /><Flower x={94} y={96} c="#fff" /><Flower x={52} y={98} c="#b37ae8" s={0.8} />
      <Tufts pts={[[10, 60], [40, 56], [60, 58], [24, 96], [74, 98], [96, 70]]} />
      <Butterfly x={48} y={36} a="#f27aa8" b="#f6d14a" s={0.6} />
    </>
  );
}

// ── Jardín ──
function Flores() {
  const sunflower = (x: number, y: number, s: number) => (
    <g key={x} transform={at(x, y, s)}>
      <path d="M0 0 L0 -30" fill={N} stroke={GD} strokeWidth={1.4} />
      <Leaf x={0} y={-12} r={-30} s={0.5} /><Leaf x={0} y={-18} r={-150} s={0.5} />
      {Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx={0} cy={-38} rx={2} ry={5} transform={`rotate(${i * 30} 0 -32)`} fill="#f6c73a" />)}
      <circle cx={0} cy={-32} r={4.4} fill="#7a4a2a" />
    </g>
  );
  const tulip = (x: number, y: number, c: string) => (
    <g key={`t${x}`} transform={at(x, y)}>
      <path d="M0 0 L0 -14" fill={N} stroke={GD} strokeWidth={1} />
      <Leaf x={0} y={-4} r={-60} s={0.4} />
      <path d="M-3.4 -14 L-3.4 -20 L-1.6 -17.6 L0 -21 L1.6 -17.6 L3.4 -20 L3.4 -14 Q0 -11 -3.4 -14 Z" fill={c} />
    </g>
  );
  return (
    <>
      <Bg sky="#d6eefc" ground="#6cbf5f" at={46} hill="#8fd07a" />
      <Sun x={86} y={12} r={6} /><Cloud x={24} y={12} /><Cloud x={56} y={20} s={0.8} />
      {sunflower(14, 70, 1)}{sunflower(84, 66, 1.1)}{sunflower(50, 58, 0.8)}
      {[[28, 74, "#e8473f"], [36, 70, "#f6a7d0"], [62, 74, "#b37ae8"], [70, 70, "#f6a03c"], [8, 86, "#f27aa8"], [94, 88, "#e8473f"]].map(([x, y, c]) => tulip(x as number, y as number, c as string))}
      {[[20, 94, "#fff"], [32, 90, "#f6d14a"], [44, 96, "#f27aa8"], [56, 88, "#7cc6f2"], [68, 96, "#fff"], [80, 92, "#b37ae8"], [40, 82, "#fff"], [76, 82, "#f27aa8"]].map(([x, y, c]) => <Flower key={`${x}-${y}`} x={x as number} y={y as number} c={c as string} />)}
      <g transform="translate(36 40)">
        <ellipse cx={0} cy={0} rx={4} ry={3} fill="#f6d14a" />
        <path d="M-1.4 -2.8 L-1.4 2.8 M1.4 -2.8 L1.4 2.8" fill={N} strokeWidth={1.2} />
        <ellipse cx={-1} cy={-4} rx={2.4} ry={1.6} fill="#fff" fillOpacity={0.85} /><ellipse cx={2} cy={-4} rx={2.4} ry={1.6} fill="#fff" fillOpacity={0.85} />
        <path d="M4 0 l2 0" fill={N} />
      </g>
      <path d="M40 40 q6 -4 10 2 q4 6 10 0" fill={N} strokeDasharray="1 1.4" strokeWidth={0.5} />
      <Butterfly x={70} y={34} a="#f6a03c" b="#e8473f" s={0.5} r={14} />
    </>
  );
}
function Mariposas() {
  return (
    <>
      <rect x={-1} y={-1} width={102} height={102} fill="#e3f4d6" stroke={N} />
      <rect x={-1} y={-1} width={102} height={30} fill="#d1ecf8" stroke={N} />
      <Cloud x={20} y={10} /><Cloud x={78} y={8} s={1.1} />
      <path d="M-2 40 Q10 24 24 34 Q36 22 50 34 Q64 22 76 34 Q90 22 102 36 L102 50 L-2 50 Z" fill="#8fd07a" />
      <rect x={-1} y={48} width={102} height={54} fill="#a8dc8c" stroke={N} />
      <path d="M-2 102 Q10 78 26 88 Q40 74 56 88 Q72 76 86 88 Q96 80 102 86 L102 102 Z" fill="#6cbf5f" />
      {[[10, 96, "#fff"], [22, 92, "#f27aa8"], [40, 96, "#f6d14a"], [62, 94, "#fff"], [78, 96, "#b37ae8"], [92, 92, "#f27aa8"], [50, 86, "#e8473f"], [32, 84, "#fff"], [86, 82, "#f6d14a"]].map(([x, y, c]) => <Flower key={`${x}-${y}`} x={x as number} y={y as number} c={c as string} s={1.1} />)}
      <Butterfly x={28} y={30} a="#f6a03c" b="#e8473f" s={1.6} r={-10} />
      <Butterfly x={70} y={50} a="#7cc6f2" b="#3b6fc4" s={1.9} r={12} />
      <Butterfly x={20} y={66} a="#f6d14a" b="#f6a03c" s={1.1} r={20} />
      <Butterfly x={86} y={22} a="#f6a7d0" b="#b37ae8" s={1} r={-20} />
      <Butterfly x={48} y={14} a="#b37ae8" b="#f27aa8" s={0.8} r={6} />
      <path d="M36 40 q6 -6 12 0 q6 6 12 0" fill={N} strokeDasharray="1 1.4" strokeWidth={0.5} />
      <Tufts pts={[[6, 60], [44, 62], [60, 70], [94, 66], [34, 74]]} />
    </>
  );
}
function Huerto() {
  return (
    <>
      <Bg sky="#cfe9fb" ground="#a0683c" at={44} hill="#8fd07a" />
      <rect x={-1} y={40} width={102} height={5} fill="#8fd07a" stroke={N} />
      <Sun x={14} y={12} r={6} /><Cloud x={46} y={12} /><Cloud x={80} y={18} s={0.8} />
      <Fence y={30} x0={-2} x1={60} step={7} />
      <g>
        <path d="M78 44 L78 14 M70 22 L86 22" fill={N} stroke={WOOD} strokeWidth={1.6} />
        <circle cx={78} cy={12} r={5} fill="#f0d99a" /><path d="M72 9 L84 9 L82 4 L74 4 Z" fill="#c9824a" /><path d="M70 9 L86 9" fill={N} strokeWidth={1} />
        <circle cx={76} cy={12} r={0.7} fill={INK} stroke={N} /><circle cx={80} cy={12} r={0.7} fill={INK} stroke={N} /><path d="M76 14.5 Q78 16 80 14.5" fill={N} />
        <path d="M71 18 L85 18 L83 32 L73 32 Z" fill="#3b6fc4" /><rect x={75} y={22} width={4} height={4} fill="#f6d14a" />
        <path d="M70 22 l-2 2 M86 22 l2 2" fill={N} stroke="#f0d99a" />
      </g>
      {[54, 68, 82, 96].map((y) => <path key={y} d={`M-2 ${y} Q50 ${y - 4} 102 ${y}`} fill={N} stroke="#7d4f2c" strokeWidth={1.4} />)}
      {[8, 22, 36, 50].map((x) => (
        <g key={`c${x}`}>
          <path d={`M${x - 2} 52 L${x} 60 L${x + 2} 52 Z`} fill="#f6a03c" />
          <path d={`M${x} 52 L${x - 3} 46 M${x} 52 L${x} 45 M${x} 52 L${x + 3} 46`} fill={N} stroke={GD} strokeWidth={1.2} />
        </g>
      ))}
      {[66, 82, 96].map((x) => <g key={`k${x}`}><circle cx={x} cy={49} r={5} fill="#8fd07a" /><path d={`M${x - 3} 49 Q${x} 45 ${x + 3} 49 M${x} 45 L${x} 53`} fill={N} stroke="#5fb35a" /></g>)}
      {[12, 34, 56].map((x) => (
        <g key={`t${x}`}>
          <path d={`M${x} 80 L${x} 60`} fill={N} stroke={WOOD} strokeWidth={1.2} />
          <Leaf x={x} y={70} r={-30} s={0.5} /><Leaf x={x} y={66} r={-150} s={0.5} />
          <circle cx={x - 3} cy={72} r={2.4} fill="#e8473f" /><circle cx={x + 3} cy={66} r={2.4} fill="#e8473f" /><circle cx={x + 2} cy={76} r={2} fill="#f6a03c" />
        </g>
      ))}
      <g>
        <ellipse cx={82} cy={78} rx={10} ry={7} fill="#f6a03c" />
        <path d="M76 73 Q74 78 76 84 M82 71 L82 85 M88 73 Q90 78 88 84" fill={N} stroke="#d9772a" />
        <path d="M82 71 L83 67" fill={N} stroke={GD} strokeWidth={1.4} /><Leaf x={83} y={68} r={-20} s={0.4} />
      </g>
      <g>
        <path d="M14 98 L30 98 L28 88 L16 88 Z" fill="#7cc6f2" />
        <path d="M28 90 L38 84" fill={N} stroke="#7cc6f2" strokeWidth={1.6} />
        <path d="M16 90 Q10 92 14 96" fill={N} strokeWidth={1} />
      </g>
      <g fill="#8fd07a">{[[44, 98], [60, 99], [70, 98], [94, 98]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx={3} ry={1.6} />)}</g>
    </>
  );
}

// ── Fiesta ──
const PARTY = ["#e8473f", "#f6d14a", "#7cc6f2", "#7bd389", "#b37ae8", "#f6a03c", "#f27aa8"];
const CONF: [number, number][] = [[8, 30], [16, 46], [26, 22], [34, 58], [44, 36], [56, 52], [64, 24], [74, 44], [86, 30], [94, 52], [12, 70], [30, 80], [52, 72], [70, 86], [90, 74], [40, 92], [82, 96], [6, 90], [60, 94], [22, 60]];
function Globos() {
  return (
    <>
      <rect x={-1} y={-1} width={102} height={102} fill="#fdeef4" stroke={N} />
      <path d="M-1 20 L101 20 M-1 40 L101 40 M-1 60 L101 60 M-1 80 L101 80" fill={N} stroke="#f8d9e6" strokeWidth={4} />
      <Bunting y={2} colors={PARTY} />
      <Confetti pts={CONF} colors={PARTY} />
      <Balloon x={20} y={34} c="#e8473f" s={1.3} />
      <Balloon x={38} y={24} c="#f6d14a" s={1.2} />
      <Balloon x={56} y={32} c="#7cc6f2" s={1.4} />
      <Balloon x={76} y={22} c="#7bd389" s={1.2} />
      <Balloon x={88} y={44} c="#b37ae8" s={1.1} />
      <Balloon x={10} y={56} c="#f6a03c" s={1} />
      <Balloon x={46} y={52} c="#f27aa8" s={1} />
      <Balloon x={70} y={58} c="#e8473f" s={0.9} />
      <rect x={-1} y={86} width={102} height={16} fill="#c9905a" stroke={N} />
      <Gift x={30} y={80} w={14} h={12} c="#7cc6f2" ribbon="#e8473f" dots="#fff" />
      <Gift x={58} y={82} w={12} h={10} c="#f6d14a" ribbon="#b37ae8" />
      <path d="M80 90 L86 76 L92 90 Z" fill="#7bd389" /><circle cx={86} cy={76} r={1.4} fill="#f6d14a" /><path d="M82 86 L90 86" fill={N} stroke="#fff" />
    </>
  );
}
function Pinata() {
  return (
    <>
      <Bg sky="#bfe4fb" ground="#8fd07a" at={70} />
      <Cloud x={70} y={10} />
      <path d="M-2 4 Q20 0 40 4 L40 14 Q20 10 -2 14 Z" fill="#4fa35a" />
      <path d="M-2 -2 L4 -2 L4 70 L-2 70 Z" fill={WOOD} />
      <Leaf x={4} y={6} r={10} s={1} c="#5fb35a" /><Leaf x={20} y={4} r={-10} s={1} c="#6cc46a" />
      <path d="M30 6 L50 26" fill={N} strokeWidth={0.8} />
      <Bunting y={30} colors={PARTY} />
      <g transform="translate(52 36)">
        {[0, 72, 144, 216, 288].map((a, i) => <path key={a} d="M-3 -8 L0 -20 L3 -8 Z" transform={`rotate(${a})`} fill={PARTY[i]} />)}
        <circle cx={0} cy={0} r={10} fill="#f27aa8" />
        <path d="M-10 -2 L10 -2 M-10 2 L10 2" fill={N} stroke="#fff" strokeWidth={1.2} />
        {[0, 72, 144, 216, 288].map((a, i) => <path key={`t${a}`} d="M0 -20 Q2 -16 -1 -14" transform={`rotate(${a})`} fill={N} stroke={PARTY[(i + 3) % 7]} strokeWidth={0.8} />)}
        <path d="M-6 10 L-8 24 M0 10 L0 26 M6 10 L8 24" fill={N} stroke="#f6d14a" strokeWidth={1.2} />
      </g>
      <g stroke={N}>
        {[[30, 62, "#e8473f"], [40, 70, "#7cc6f2"], [64, 66, "#f6d14a"], [72, 74, "#b37ae8"], [48, 78, "#f6a03c"]].map(([x, y, c]) => (
          <g key={`${x}`} transform={`translate(${x} ${y})`}><rect x={-2.4} y={-1.4} width={4.8} height={2.8} rx={1} fill={c as string} /><path d="M-2.4 0 L-4 -1.4 L-4 1.4 Z M2.4 0 L4 -1.4 L4 1.4 Z" fill={c as string} /></g>
        ))}
      </g>
      <g>
        <rect x={60} y={84} width={34} height={3} fill="#fff" /><path d="M64 87 L62 98 M90 87 L92 98" fill={N} strokeWidth={1} />
        <path d="M68 84 L68 76 L86 76 L86 84 Z" fill="#f6a7c4" /><path d="M68 78 Q77 82 86 78 L86 76 L68 76 Z" fill="#fff" />
        <path d="M77 76 L77 71" fill={N} /><path d="M77 71 Q75 69 77 67 Q79 69 77 71 Z" fill="#f6a03c" />
      </g>
      <Confetti pts={CONF.filter((_, i) => i % 2 === 0).map(([x, y]) => [x, y + 8])} colors={PARTY} />
      <Flower x={10} y={96} c="#f27aa8" /><Flower x={22} y={90} c="#fff" /><Flower x={44} y={96} c="#b37ae8" />
      <Tufts pts={[[6, 80], [34, 86], [52, 92], [96, 80]]} />
    </>
  );
}
function Regalos() {
  return (
    <>
      <rect x={-1} y={-1} width={102} height={102} fill="#e9e4fb" stroke={N} />
      {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${i * 8} -1 L${i * 8} 66`} fill={N} stroke="#ddd5f6" strokeWidth={3} />)}
      <Bunting y={4} colors={PARTY} />
      <path d="M-2 22 Q25 32 50 22 Q75 32 102 22" fill={N} stroke="#7bd389" strokeWidth={2} />
      {[12, 30, 50, 70, 88].map((x, i) => <circle key={x} cx={x} cy={x === 50 ? 22 : 26 - Math.abs(x - 50) * 0.04} r={1.8} fill={PARTY[i]} />)}
      <rect x={-1} y={66} width={102} height={36} fill="#c9905a" stroke={N} />
      <path d="M-1 70 L101 70" fill={N} stroke="#a8743f" />
      <Gift x={8} y={46} w={22} h={22} c="#e8473f" ribbon="#f6d14a" dots="#fff" />
      <Gift x={34} y={52} w={18} h={16} c="#7cc6f2" ribbon="#fff" />
      <Gift x={38} y={36} w={12} h={12} c="#b37ae8" ribbon="#f6d14a" />
      <Gift x={56} y={42} w={20} h={26} c="#7bd389" ribbon="#e8473f" dots="#f6d14a" />
      <Gift x={80} y={54} w={14} h={14} c="#f6d14a" ribbon="#3b6fc4" />
      <g transform="translate(20 86)"><path d="M-6 6 L0 -8 L6 6 Z" fill="#f27aa8" /><path d="M-3 0 L3 0 M-4.6 3 L4.6 3" fill={N} stroke="#fff" /><circle cx={0} cy={-8} r={1.6} fill="#f6d14a" /></g>
      <g transform="translate(78 86)"><path d="M-6 6 L0 -8 L6 6 Z" fill="#7cc6f2" /><circle cx={-1} cy={1} r={0.8} fill="#fff" stroke={N} /><circle cx={2} cy={-2} r={0.8} fill="#fff" stroke={N} /><circle cx={0} cy={-8} r={1.6} fill="#e8473f" /></g>
      <path d="M36 88 L50 82 L52 86 Q46 90 36 92 Z" fill="#f6d14a" /><path d="M50 82 Q56 80 60 84" fill={N} stroke="#e8473f" />
      <Confetti pts={CONF} colors={PARTY} />
    </>
  );
}

// ── Dinosaurios ──
function Cuello() {
  return (
    <>
      <Bg sky="#ffe2b0" ground="#a8c86a" at={66} hill="#c9b47a" />
      <rect x={-1} y={-1} width={102} height={20} fill="#ffcf8e" stroke={N} />
      <path d="M70 56 L82 34 L88 34 L100 56 Z" fill="#9a7a6a" /><path d="M82 34 Q85 28 88 34" fill="#e0673f" /><path d="M84 30 Q80 22 86 16 Q92 12 88 6" fill={N} stroke="#c9bfb8" strokeWidth={2.4} />
      <Sun x={18} y={12} r={6} />
      <g transform="translate(30 10)"><path d="M0 0 L-6 -3 L-3 0 L-6 3 Z M0 0 L6 -3 L3 0 L6 3 Z" fill="#8a6aa0" /><circle cx={0} cy={0} r={1.4} fill="#8a6aa0" /><path d="M0 -1 L3 -3" fill={N} /></g>
      <g transform="translate(54 6) scale(0.7)"><path d="M0 0 L-6 -3 L-3 0 L-6 3 Z M0 0 L6 -3 L3 0 L6 3 Z" fill="#8a6aa0" /><circle cx={0} cy={0} r={1.4} fill="#8a6aa0" /></g>
      <Fern x={6} y={68} s={1.4} r={-10} /><Fern x={96} y={68} s={1.3} r={10} />
      <g transform="translate(10 30)"><path d="M0 36 Q2 20 0 4" fill={N} stroke={WOOD} strokeWidth={2} /><Leaf x={0} y={4} r={-160} s={0.9} c="#4fa35a" /><Leaf x={0} y={4} r={-20} s={0.9} c="#4fa35a" /><Leaf x={0} y={4} r={-90} s={0.8} c="#5fb35a" /></g>
      <g>
        <path d="M68 74 Q86 72 96 82 Q84 80 70 80 Z" fill="#7bbf6a" />
        {[36, 44, 60, 68].map((x) => <rect key={x} x={x} y={74} width={6} height={14} rx={1.6} fill="#6aae5a" />)}
        <ellipse cx={52} cy={70} rx={22} ry={13} fill="#7bbf6a" />
        <path d="M36 66 Q30 40 40 24 Q44 20 48 24 Q42 40 46 62 Z" fill="#7bbf6a" />
        <ellipse cx={44} cy={22} rx={7} ry={4.6} fill="#7bbf6a" />
        <circle cx={41} cy={21} r={1} fill={INK} stroke={N} />
        <path d="M38 24 Q41 26 44 24.4" fill={N} />
        <g fill="#5a9e4a" stroke={N}><circle cx={50} cy={64} r={2.4} /><circle cx={58} cy={68} r={2} /><circle cx={64} cy={62} r={1.6} /><circle cx={44} cy={72} r={1.6} /><circle cx={40} cy={44} r={1.4} /><circle cx={41} cy={34} r={1.2} /></g>
        <ellipse cx={52} cy={76} rx={14} ry={4} fill="#c7e6a6" stroke={N} />
      </g>
      <ellipse cx={86} cy={92} rx={12} ry={4} fill="#5ab0d8" />
      <Rock x={16} y={88} /><Rock x={64} y={96} s={0.7} c="#b8a89a" />
      <Fern x={30} y={100} s={0.8} r={-6} /><Fern x={74} y={102} s={0.8} r={8} />
      <path d="M8 96 l2 -1 l2 1 M20 98 l2 -1 l2 1" fill={N} stroke="#7d6a4a" />
    </>
  );
}
function Volcan() {
  return (
    <>
      <g stroke={N}>
        <rect x={-1} y={-1} width={102} height={25} fill="#ff9a6a" />
        <rect x={-1} y={23} width={102} height={25} fill="#ffb98a" />
        <rect x={-1} y={47} width={102} height={25} fill="#ffd4a8" />
      </g>
      <g fill="#8e8590" stroke={N}><circle cx={50} cy={14} r={8} /><circle cx={42} cy={10} r={6} /><circle cx={60} cy={8} r={7} /><circle cx={52} cy={4} r={6} /><circle cx={34} cy={4} r={4} /><circle cx={68} cy={16} r={4} /></g>
      <path d="M8 74 L40 26 L60 26 L92 74 Z" fill="#7a5a4a" />
      <path d="M40 26 Q50 22 60 26 L56 34 Q52 44 48 34 Q44 40 42 32 Z" fill="#f6a03c" />
      <path d="M42 30 Q38 40 34 50 Q32 56 36 58 Q38 50 44 36 Z M58 30 Q62 44 68 54 Q70 58 66 60 Q62 50 56 36 Z" fill="#e8473f" />
      <path d="M22 52 L30 50 M66 46 L74 48 M28 62 L40 60" fill={N} stroke="#5e4436" />
      <g stroke={N}><circle cx={36} cy={16} r={2} fill="#f6a03c" /><circle cx={64} cy={20} r={1.6} fill="#e8473f" /><circle cx={44} cy={8} r={1.4} fill="#f6d14a" /><circle cx={58} cy={2} r={1.4} fill="#f6a03c" /></g>
      <rect x={-1} y={72} width={102} height={30} fill="#9cb86a" stroke={N} />
      <Fern x={4} y={80} s={1.4} r={-8} /><Fern x={96} y={82} s={1.4} r={8} /><Fern x={84} y={102} s={1} />
      <g>
        <path d="M20 90 Q22 80 30 80 Q36 78 38 84 L44 80 L42 86 Q40 92 34 92 L30 96 L28 92 L24 96 L22 92 Z" fill="#e0a14a" />
        <circle cx={41} cy={82} r={0.6} fill={INK} stroke={N} />
        <path d="M26 82 L28 79 L30 82 L32 79 L34 82" fill="#c9573f" />
      </g>
      <g>
        <path d="M54 92 Q56 84 64 84 L72 86 Q76 82 78 84 Q78 90 72 90 L70 94 L68 90 L62 90 L60 94 L58 90 Q54 92 50 96 Z" fill="#8fbf5a" />
        <circle cx={76} cy={85} r={0.6} fill={INK} stroke={N} />
      </g>
      <Rock x={46} y={100} s={0.8} c="#7a6a6a" /><Rock x={12} y={100} s={0.7} c="#8a7a6a" />
    </>
  );
}
function Huevos() {
  const egg = (x: number, y: number, c: string, spot: string, r = 0) => (
    <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}>
      <ellipse cx={0} cy={0} rx={7} ry={9} fill={c} />
      <g fill={spot} stroke={N}><circle cx={-2} cy={-4} r={1.4} /><circle cx={3} cy={0} r={1.8} /><circle cx={-3} cy={4} r={1.2} /><circle cx={2} cy={-6} r={0.8} /></g>
    </g>
  );
  return (
    <>
      <Bg sky="#ffe8c2" ground="#b8c97a" at={50} hill="#a0c07a" />
      <Sun x={84} y={12} r={6} /><Cloud x={30} y={14} /><Cloud x={60} y={8} s={0.7} />
      <g transform="translate(14 22)"><path d="M0 30 Q2 16 0 4" fill={N} stroke={WOOD} strokeWidth={2} /><Leaf x={0} y={4} r={-160} s={0.8} c="#4fa35a" /><Leaf x={0} y={4} r={-20} s={0.8} c="#4fa35a" /><Leaf x={0} y={4} r={-90} s={0.7} c="#5fb35a" /></g>
      <Fern x={92} y={54} s={1.2} r={8} /><Fern x={70} y={52} s={0.9} />
      <ellipse cx={50} cy={78} rx={34} ry={12} fill="#c9a05a" />
      <path d="M18 76 Q30 70 40 76 M58 74 Q70 70 82 78 M22 84 Q34 90 48 86 M54 88 Q66 92 80 84 M30 72 L36 80 M64 72 L70 82 M44 74 L48 82" fill={N} stroke="#8a6a3a" />
      {egg(34, 68, "#f4f0e4", "#7bbf6a", -10)}{egg(66, 68, "#e6f0fb", "#7cc6f2", 12)}{egg(42, 76, "#fbe6d0", "#f6a03c")}
      <g>
        <path d="M50 78 Q50 62 58 62 Q66 62 66 78 Z" fill="#fff4e0" />
        <path d="M50 70 L53 67 L56 71 L59 66 L62 71 L66 68" fill={N} />
        <ellipse cx={58} cy={58} rx={7} ry={6} fill="#8fd07a" />
        <circle cx={56} cy={56} r={1.2} fill={INK} stroke={N} /><circle cx={61} cy={56} r={1.2} fill={INK} stroke={N} />
        <path d="M55 60 Q58 62 61 60" fill={N} />
        <path d="M54 52 L55 49 L57 52 L58.5 48.5 L60 52 L62 50 L62 53" fill="#6aae5a" />
        <path d="M48 52 L52 54" fill={N} strokeWidth={0.6} />
        <path d="M50 78 L52 74 L55 77 L58 73 L61 77 L64 74 L66 78 Z" fill="#fff4e0" />
      </g>
      <g fill="#7d6a4a" stroke={N}>{[[12, 92], [16, 96], [86, 92], [90, 96], [24, 98], [80, 98]].map(([x, y]) => <path key={`${x}`} d={`M${x} ${y} l-1.4 -2 M${x} ${y} l0 -2.4 M${x} ${y} l1.4 -2`} stroke="#7d6a4a" />)}</g>
      <Rock x={8} y={66} s={0.8} /><Rock x={94} y={68} s={0.7} c="#b8a89a" />
      <Tufts pts={[[20, 58], [80, 60], [50, 96], [36, 98], [64, 98]]} />
    </>
  );
}

// ── Transportes ──
function Tren() {
  const wagon = (x: number, c: string) => (
    <g key={x}>
      <rect x={x} y={62} width={18} height={14} rx={1.4} fill={c} />
      <rect x={x + 3} y={65} width={5} height={5} fill="#fff4dc" /><rect x={x + 10} y={65} width={5} height={5} fill="#fff4dc" />
      <circle cx={x + 4} cy={78} r={2.6} fill="#3d3d4a" /><circle cx={x + 14} cy={78} r={2.6} fill="#3d3d4a" />
      <path d={`M${x + 18} 72 L${x + 21} 72`} fill={N} strokeWidth={1} />
    </g>
  );
  return (
    <>
      <Bg sky="#bfe4fb" ground="#8fd07a" at={60} hill="#a9d98b" />
      <Sun x={88} y={12} r={6} /><Cloud x={40} y={10} /><Bird x={62} y={18} />
      <Tree x={8} y={60} s={1.2} /><Tree x={30} y={58} s={0.9} fruit="#e8473f" /><Pine x={92} y={58} s={1} /><Tree x={74} y={58} s={1} />
      <g fill="#fff" stroke="#e1e6ee"><circle cx={70} cy={40} r={4} /><circle cx={77} cy={34} r={5} /><circle cx={84} cy={26} r={6} /><circle cx={92} cy={18} r={4.6} /></g>
      <rect x={-1} y={80} width={102} height={4} fill="#9a8a7a" />
      {Array.from({ length: 13 }, (_, i) => <rect key={i} x={i * 8} y={81} width={3} height={6} fill={WOOD} />)}
      <path d="M-1 82 L101 82" fill={N} stroke="#6a6a78" strokeWidth={1} />
      {wagon(2, "#f6d14a")}{wagon(22, "#7cc6f2")}
      <g>
        <rect x={42} y={58} width={22} height={18} fill="#e8473f" />
        <rect x={62} y={50} width={12} height={26} fill="#e8473f" />
        <rect x={60} y={46} width={16} height={4} fill="#3d3d4a" />
        <rect x={64} y={54} width={8} height={7} fill="#fff4dc" />
        <rect x={48} y={48} width={5} height={10} fill="#3d3d4a" /><rect x={46.5} y={46} width={8} height={3} fill="#3d3d4a" />
        <path d="M74 76 L80 76 L74 68 Z" fill="#3d3d4a" />
        <circle cx={48} cy={77} r={3.4} fill="#3d3d4a" /><circle cx={58} cy={77} r={3.4} fill="#3d3d4a" /><circle cx={68} cy={78} r={2.6} fill="#3d3d4a" />
        <path d="M48 77 L68 78" fill={N} stroke="#c9ced6" strokeWidth={1} />
        <circle cx={44} cy={62} r={1.6} fill="#f6d14a" />
        <path d="M42 66 L62 66" fill={N} stroke="#fff" strokeWidth={1} />
      </g>
      <Flower x={20} y={96} c="#fff" /><Flower x={50} y={98} c="#f27aa8" /><Flower x={84} y={96} c="#f6d14a" />
      <Tufts pts={[[6, 94], [34, 92], [66, 96], [94, 92], [76, 90]]} />
    </>
  );
}
function Globo() {
  return (
    <>
      <rect x={-1} y={-1} width={102} height={102} fill="#a9dcfa" stroke={N} />
      <rect x={-1} y={40} width={102} height={40} fill="#c4e8fc" stroke={N} />
      <Sun x={14} y={14} r={6} />
      <Cloud x={80} y={12} s={1.3} /><Cloud x={14} y={46} s={1.1} /><Cloud x={88} y={56} /><Cloud x={46} y={60} s={0.7} />
      <Bird x={30} y={24} /><Bird x={36} y={20} s={0.8} /><Bird x={90} y={36} />
      <g>
        <path d="M30 34 Q30 6 50 6 Q70 6 70 34 Q70 46 56 56 L44 56 Q30 46 30 34 Z" fill="#e8473f" />
        <path d="M40 8 Q34 30 44 56 L50 56 L50 6 Q44 6 40 8 Z" fill="#f6d14a" />
        <path d="M60 8 Q66 30 56 56 L50 56 L50 6 Q56 6 60 8 Z" fill="#7cc6f2" />
        <path d="M31 28 Q50 34 69 28" fill={N} stroke="#fff" strokeWidth={1.2} />
        <path d="M44 56 L46 66 M56 56 L54 66" fill={N} strokeWidth={0.6} />
        <rect x={44} y={66} width={12} height={8} fill="#c9824a" />
        <path d="M44 69 L56 69 M47 66 L47 74 M50 66 L50 74 M53 66 L53 74" fill={N} stroke="#a8743f" strokeWidth={0.5} />
      </g>
      <g transform="translate(84 32) scale(0.4)"><path d="M-14 0 Q-14 -24 0 -24 Q14 -24 14 0 Q14 10 4 18 L-4 18 Q-14 10 -14 0 Z" fill="#7bd389" /><rect x={-4} y={22} width={8} height={6} fill="#c9824a" /></g>
      <g transform="translate(14 32) scale(0.3)"><path d="M-14 0 Q-14 -24 0 -24 Q14 -24 14 0 Q14 10 4 18 L-4 18 Q-14 10 -14 0 Z" fill="#b37ae8" /><rect x={-4} y={22} width={8} height={6} fill="#c9824a" /></g>
      <path d="M-2 80 Q20 72 46 80 Q70 70 102 78 L102 102 L-2 102 Z" fill="#8fd07a" />
      <path d="M-2 90 L30 84 L60 92 L102 86 L102 102 L-2 102 Z" fill="#a9d98b" />
      <path d="M30 84 L36 102 M60 92 L56 102 M80 89 L86 102" fill={N} stroke="#6aae5a" />
      <path d="M8 94 L16 92 L18 96 L10 98 Z" fill="#f6d14a" stroke={N} /><path d="M66 96 L76 94 L78 98 L68 100 Z" fill="#f6a03c" stroke={N} />
      <Tree x={20} y={84} s={0.6} /><Tree x={88} y={82} s={0.6} c="#4fa35a" /><Tree x={50} y={82} s={0.5} />
    </>
  );
}
function Bus() {
  return (
    <>
      <rect x={-1} y={-1} width={102} height={60} fill="#cfe9fb" stroke={N} />
      <Cloud x={18} y={10} /><Cloud x={72} y={8} s={1.2} />
      <g stroke={N}>
        <rect x={0} y={22} width={20} height={40} fill="#f6c7a0" /><rect x={22} y={14} width={16} height={48} fill="#c9d8f6" />
        <rect x={62} y={18} width={18} height={44} fill="#d5c8ef" /><rect x={82} y={26} width={20} height={36} fill="#f6e2a0" />
      </g>
      <Windows x={2.5} y={26} cols={3} rows={4} w={3.4} h={4} gx={2.6} gy={3} on="#fff4dc" off="#bfe4fb" />
      <Windows x={24.5} y={18} cols={2} rows={5} w={4} h={4} gx={3} gy={3} on="#fff4dc" off="#bfe4fb" />
      <Windows x={64.5} y={22} cols={3} rows={5} w={3} h={4} gx={2.4} gy={3} on="#fff4dc" off="#bfe4fb" />
      <Windows x={84.5} y={30} cols={3} rows={3} w={3.4} h={4} gx={2.6} gy={3} on="#fff4dc" off="#bfe4fb" />
      <Tree x={50} y={60} s={1.2} />
      <rect x={-1} y={58} width={102} height={8} fill="#ddd3c4" />
      <rect x={-1} y={66} width={102} height={36} fill="#5d5d6e" stroke={N} />
      <path d="M2 94 L12 94 M22 94 L32 94 M42 94 L52 94 M62 94 L72 94 M82 94 L92 94" fill={N} stroke="#fff" strokeWidth={1.2} />
      <g>
        <rect x={86} y={44} width={2} height={22} fill="#8d8a9c" />
        <path d="M81 38 L93 38 L93 46 L81 46 Z" fill="#3b6fc4" />
        <rect x={84} y={40} width={6} height={4} fill="#fff" stroke={N} />
      </g>
      <g>
        <path d="M8 60 L74 60 Q82 60 82 68 L82 82 L8 82 Z" fill="#f6c73a" />
        <rect x={8} y={58} width={64} height={3} rx={1} fill="#f6c73a" />
        {[12, 24, 36, 48].map((x) => <rect key={x} x={x} y={63} width={10} height={8} rx={1} fill="#bfe4fb" />)}
        <path d="M62 63 L72 63 L72 80 L62 80 Z" fill="#bfe4fb" /><path d="M67 63 L67 80" fill={N} />
        <path d="M74 63 L80 63 Q81 66 81 71 L74 71 Z" fill="#bfe4fb" />
        <path d="M8 74 L62 74" fill={N} stroke="#3d2f2b" strokeWidth={1.2} />
        <rect x={80} y={74} width={3} height={3} fill="#fff4b0" />
        <rect x={6} y={78} width={4} height={3} fill="#e8473f" />
        <circle cx={22} cy={83} r={5} fill="#3d3d4a" /><circle cx={22} cy={83} r={2} fill="#c9ced6" />
        <circle cx={68} cy={83} r={5} fill="#3d3d4a" /><circle cx={68} cy={83} r={2} fill="#c9ced6" />
        <circle cx={15} cy={66} r={1.6} fill="#f0c9a0" stroke={N} /><circle cx={28} cy={66} r={1.6} fill="#c98a5a" stroke={N} /><circle cx={40} cy={66} r={1.6} fill="#f0c9a0" stroke={N} />
      </g>
      <g>
        <rect x={92} y={70} width={2} height={14} fill="#8d8a9c" />
        <polygon points="90,64 96,64 99,67 99,72 96,75 90,75 87,72 87,67" fill="#e8473f" />
        <path d="M89 69.5 L97 69.5" fill={N} stroke="#fff" strokeWidth={1.2} />
      </g>
    </>
  );
}

const SCENES: Record<PuzzleImageId, ComponentType> = {
  "granja-granero": Granero,
  "granja-vaca": Vaca,
  "granja-gallinas": Gallinas,
  "mar-velero": Velero,
  "mar-fondo": FondoMar,
  "mar-faro": Faro,
  "espacio-cohete": Cohete,
  "espacio-planetas": Planetas,
  "espacio-luna": Luna,
  "ciudad-noche": Noche,
  "ciudad-calle": Calle,
  "ciudad-puente": Puente,
  "selva-tucan": Tucan,
  "selva-cascada": Cascada,
  "selva-rana": Rana,
  "cocina-pastel": Pastel,
  "cocina-frutas": Frutas,
  "cocina-panes": Panes,
  "invierno-muneco": Muneco,
  "invierno-cabana": Cabana,
  "invierno-pinguinos": Pinguinos,
  "parque-columpios": Columpios,
  "parque-patos": Patos,
  "parque-picnic": Picnic,
  "jardin-flores": Flores,
  "jardin-mariposas": Mariposas,
  "jardin-huerto": Huerto,
  "fiesta-globos": Globos,
  "fiesta-pinata": Pinata,
  "fiesta-regalos": Regalos,
  "dinos-cuello": Cuello,
  "dinos-volcan": Volcan,
  "dinos-huevos": Huevos,
  "transportes-tren": Tren,
  "transportes-globo": Globo,
  "transportes-bus": Bus,
};

/** Dibujo del rompecabezas que llena todo su cuadro. */
export function PuzzleArt({ id, className }: { id: PuzzleImageId; className?: string }) {
  const Scene = SCENES[id];
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className={cn("block h-full w-full select-none", className)} aria-hidden focusable="false">
      <g stroke={INK} strokeWidth={0.6} strokeLinejoin="round" strokeLinecap="round">
        <Scene />
      </g>
    </svg>
  );
}
