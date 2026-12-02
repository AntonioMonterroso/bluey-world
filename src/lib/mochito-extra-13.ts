import { rng, shuffle } from "./game/engine";

// Más de Mochito: paseo en bote, día de lluvia, jardín de mariposas y fiesta de disfraces,
// y la lógica de cuatro juegos (arma la figura, ¿qué hora es?, une los puntos y camino de flechas). Lógica pura.

type Lvl = "facil" | "normal" | "dificil";

// ── Paseo en bote ───────────────────────────────────────────────────

export const LAKE_ANIMALS = [
  { id: "pato", name: "Pato", color: "#f6c744" },
  { id: "rana", name: "Rana", color: "#4a9a5b" },
  { id: "pez", name: "Pez", color: "#f08a24" },
  { id: "tortuga", name: "Tortuga", color: "#5f8a3a" },
  { id: "garza", name: "Garza", color: "#e8e4dc" },
  { id: "libelula", name: "Libélula", color: "#3f74c4" },
  { id: "nutria", name: "Nutria", color: "#8a5a2e" },
  { id: "cisne", name: "Cisne", color: "#ffffff" },
] as const;
export type LakeAnimal = (typeof LAKE_ANIMALS)[number]["id"];
export const LANES = 3;
export const RIVER_ROWS = 12;
export const BOAT_COINS = 4;
/** Una fila del lago: dónde hay un tronco y, a veces, un animal en otro carril. */
export interface RiverRow { log: number | null; animal: { lane: number; id: LakeAnimal } | null }

/** El recorrido del día: un tronco en casi todas las filas y animales a la orilla de algunos carriles. */
export function riverOf(day: string): RiverRow[] {
  const r = rng(`bote:${day}`);
  const pick = (n: number) => Math.floor(r() * n) % n;
  const animals = shuffle([...LAKE_ANIMALS.map((a) => a.id)], r).slice(0, 5);
  const at = new Set(shuffle(Array.from({ length: RIVER_ROWS - 2 }, (_, i) => i + 2), r).slice(0, animals.length));
  let a = 0;
  return Array.from({ length: RIVER_ROWS }, (_, i) => {
    const log = i === 0 || r() < 0.2 ? null : pick(LANES);
    let animal: RiverRow["animal"] = null;
    if (at.has(i)) {
      const free = [0, 1, 2].filter((l) => l !== log);
      animal = { lane: free[pick(free.length)], id: animals[a++] };
    }
    return { log, animal };
  });
}
/** Se rema un carril a la vez: a la izquierda, recto o a la derecha. */
export const rowTo = (lane: number, dir: -1 | 0 | 1) => Math.max(0, Math.min(LANES - 1, lane + dir));
export interface Boat { last?: string; trips?: number; seen?: Partial<Record<LakeAnimal, number>>; clean?: number }

// ── Día de lluvia ───────────────────────────────────────────────────

export const RAIN_GEAR = [
  { id: "botas", name: "Botas de hule", ok: true },
  { id: "impermeable", name: "Impermeable", ok: true },
  { id: "paraguas", name: "Paraguas", ok: true },
  { id: "sandalias", name: "Sandalias", ok: false },
  { id: "lentes", name: "Lentes de sol", ok: false },
  { id: "bano", name: "Traje de baño", ok: false },
] as const;
export type GearId = (typeof RAIN_GEAR)[number]["id"];
export const gearReady = (picked: GearId[]) => RAIN_GEAR.every((g) => g.ok === picked.includes(g.id));
export const PUDDLES = 8;
/** Ventana para saltar a tiempo (ms antes o después del charco). */
export const SPLASH_WINDOW = 230;
/** Cuándo llega cada charco: el ritmo cambia cada día, entre pasos cortos y largos. */
export function puddleTimes(day: string) {
  const r = rng(`lluvia:${day}`);
  let t = 1600;
  return Array.from({ length: PUDDLES }, () => { const at = t; t += r() < 0.5 ? 900 : 1300; return at; });
}
/** ¿A qué charco le atinó este salto? -1 si saltó a destiempo. */
export function splashAt(times: number[], t: number, used: boolean[]) {
  let best = -1, gap = Infinity;
  times.forEach((at, i) => { const d = Math.abs(t - at); if (!used[i] && d <= SPLASH_WINDOW && d < gap) { best = i; gap = d; } });
  return best;
}
export const RAIN_DRINKS = [{ id: "chocolate", name: "Chocolate caliente" }, { id: "leche", name: "Leche tibia con miel" }, { id: "te", name: "Té de canela" }] as const;
export const RAIN_COINS = 4;
export const rainCoins = (splashes: number) => RAIN_COINS + Math.floor(splashes / 2);
export interface Rain { last?: string; days?: number; perfect?: number }

// ── Jardín de mariposas ─────────────────────────────────────────────

export const FLOWER_COLORS = [
  { id: "rojo", name: "Rojo", color: "#d6453d" },
  { id: "amarillo", name: "Amarillo", color: "#f6c744" },
  { id: "morado", name: "Morado", color: "#8a63c9" },
  { id: "azul", name: "Azul", color: "#3f74c4" },
  { id: "blanco", name: "Blanco", color: "#ffffff" },
  { id: "naranja", name: "Naranja", color: "#f08a24" },
] as const;
export type FlowerColor = (typeof FLOWER_COLORS)[number]["id"];
export const BUTTERFLIES = [
  { id: "monarca", name: "Monarca", wing: "#f08a24", edge: "#2b2622", likes: ["naranja", "amarillo"] },
  { id: "morfo", name: "Morfo azul", wing: "#3f8ee0", edge: "#1d2b4a", likes: ["azul", "morado"] },
  { id: "limonera", name: "Limonera", wing: "#f3e36b", edge: "#a08a1e", likes: ["amarillo"] },
  { id: "blanquita", name: "Blanquita", wing: "#fbf8f0", edge: "#8a8478", likes: ["blanco"] },
  { id: "cebra", name: "Cebra", wing: "#f6d860", edge: "#2b2622", likes: ["amarillo", "blanco"] },
  { id: "pavoreal", name: "Pavo real", wing: "#b8452f", edge: "#3a1f4a", likes: ["rojo", "morado"] },
  { id: "golondrina", name: "Cola de golondrina", wing: "#f9e9a8", edge: "#2b2622", likes: ["rojo", "amarillo"] },
  { id: "cristal", name: "Alas de cristal", wing: "#e6eef5", edge: "#6b4423", likes: ["blanco", "morado"] },
] as const;
export type ButterflyId = (typeof BUTTERFLIES)[number]["id"];
export const POTS = 3;
export const WATERS = 2;
/** Las mariposas que llegan: las que encuentran todas sus flores favoritas. */
export const butterfliesFor = (flowers: FlowerColor[]) => BUTTERFLIES.filter((b) => b.likes.every((c) => flowers.includes(c as FlowerColor)));
export const likesText = (likes: readonly string[]) => (likes.length === 1 ? `flores ${likes[0] === "blanco" ? "blancas" : likes[0] === "amarillo" ? "amarillas" : likes[0]}` : `flores ${likes.map(colorAdj).join(" y ")}`);
function colorAdj(c: string) {
  return ({ rojo: "rojas", amarillo: "amarillas", morado: "moradas", azul: "azules", blanco: "blancas", naranja: "anaranjadas" } as Record<string, string>)[c] ?? c;
}
export const BUTTERFLY_COINS = 3;
export const butterflyCoins = (came: number, fresh: number) => BUTTERFLY_COINS + came + fresh * 2;
export interface ButterflyGarden { last?: string; visits?: number; seen?: Partial<Record<ButterflyId, number>> }

// ── Fiesta de disfraces ─────────────────────────────────────────────

export type CostumeSlot = "head" | "face" | "neck" | "body" | "hand" | "feet";
export const COSTUME_SLOTS: { id: CostumeSlot; name: string }[] = [
  { id: "head", name: "Cabeza" }, { id: "face", name: "Cara" }, { id: "neck", name: "Cuello" }, { id: "body", name: "Cuerpo" }, { id: "hand", name: "Mano" }, { id: "feet", name: "Pies" },
];
/** Cada disfraz se arma con tres prendas del baúl. */
export const COSTUMES = [
  { id: "mago", name: "Mago", a: "un mago", parts: { head: "wear:copa", hand: "wear:varita", neck: "wear:corbatin" } },
  { id: "payaso", name: "Payaso", a: "un payaso", parts: { face: "wear:nariz", head: "wear:fiesta", body: "wear:rayas" } },
  { id: "realeza", name: "Realeza", a: "de la realeza", parts: { head: "wear:corona", body: "wear:capa", neck: "wear:collar" } },
  { id: "gato", name: "Gato", a: "un gato", parts: { head: "wear:orejas", face: "wear:bigote", neck: "wear:lazocuello" } },
  { id: "chef", name: "Chef", a: "chef", parts: { head: "wear:chef", body: "wear:uniforme", hand: "wear:cucharon" } },
  { id: "heroe", name: "Superhéroe", a: "superhéroe", parts: { face: "wear:antifaz", body: "wear:capa", feet: "wear:botas" } },
] as const;
export type CostumeId = (typeof COSTUMES)[number]["id"];
/** Las prendas del baúl, por parte del cuerpo. */
export const TRUNK: Record<CostumeSlot, string[]> = (() => {
  const t: Record<CostumeSlot, string[]> = { head: [], face: [], neck: [], body: [], hand: [], feet: [] };
  for (const c of COSTUMES) for (const [s, id] of Object.entries(c.parts)) if (!t[s as CostumeSlot].includes(id)) t[s as CostumeSlot].push(id);
  return t;
})();
/** Qué disfraz armaste: el que tiene sus tres prendas puestas (o null si es un disfraz inventado). */
export function costumeOf(outfit: Partial<Record<CostumeSlot, string>>) {
  return COSTUMES.find((c) => Object.entries(c.parts).every(([s, id]) => outfit[s as CostumeSlot] === id)) ?? null;
}
/** El que más se parece, para que los invitados adivinen aunque falte una prenda. */
export function closestCostume(outfit: Partial<Record<CostumeSlot, string>>) {
  let best: (typeof COSTUMES)[number] | null = null, n = 0;
  for (const c of COSTUMES) {
    const k = Object.entries(c.parts).filter(([s, id]) => outfit[s as CostumeSlot] === id).length;
    if (k > n) { n = k; best = c; }
  }
  return { costume: best, parts: n };
}
export const GUEST_CHARS = ["bluey", "bingo", "chloe", "coco", "honey", "mackenzie", "rusty", "indy", "snickers", "winton", "judo", "lucky"] as const;
/** Los tres invitados del día y de qué vienen disfrazados. */
export function guestsOf(day: string) {
  const r = rng(`disfraces:${day}`);
  const who = shuffle([...GUEST_CHARS], r).slice(0, 3);
  const what = shuffle(COSTUMES.map((c) => c.id), r).slice(0, 3);
  return who.map((char, i) => {
    const ok = what[i];
    const options = shuffle([ok, ...shuffle(COSTUMES.map((c) => c.id).filter((c) => c !== ok), r).slice(0, 2)], r);
    return { char, costume: ok, options };
  });
}
export const COSTUME_COINS = 4;
export const costumeCoins = (complete: boolean, right: number) => COSTUME_COINS + (complete ? 2 : 0) + right;
export interface Costume { last?: string; parties?: number; worn?: Partial<Record<CostumeId, number>> }

// ── Arma la figura ──────────────────────────────────────────────────

export type Cell = readonly [number, number];
export const shapeSpec = (l: Lvl) => (l === "facil" ? { w: 4, h: 4, pieces: 4 } : l === "normal" ? { w: 5, h: 4, pieces: 5 } : { w: 6, h: 5, pieces: 7 });
/** Pone la pieza con su primera casilla en (0,0), ordenada por fila y columna. */
export function normalize(cells: Cell[]): Cell[] {
  const minR = Math.min(...cells.map((c) => c[0])), minC = Math.min(...cells.map((c) => c[1]));
  return cells.map(([r, c]) => [r - minR, c - minC] as Cell).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}
/** Gira la pieza un cuarto de vuelta. */
export const rotate = (cells: Cell[]) => normalize(cells.map(([r, c]) => [c, -r] as Cell));
/** Corta el tablero en piezas pegadas de 2 a 6 casillas (siempre tiene solución: la forma en que se cortó). */
export function shapeMake(rnd: () => number, l: Lvl): { w: number; h: number; pieces: Cell[][] } {
  const { w, h, pieces: k } = shapeSpec(l);
  for (let tries = 0; tries < 400; tries++) {
    const owner: number[] = Array(w * h).fill(-1);
    const seeds = shuffle(Array.from({ length: w * h }, (_, i) => i), rnd).slice(0, k);
    seeds.forEach((s, i) => (owner[s] = i));
    let left = w * h - k, guard = 0;
    while (left > 0 && guard++ < 5000) {
      const i = Math.floor(rnd() * k) % k;
      const mine = owner.map((o, j) => (o === i ? j : -1)).filter((j) => j >= 0);
      const edge: number[] = [];
      for (const j of mine) {
        const r = Math.floor(j / w), c = j % w;
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const rr = r + dr, cc = c + dc;
          if (rr >= 0 && rr < h && cc >= 0 && cc < w && owner[rr * w + cc] === -1) edge.push(rr * w + cc);
        }
      }
      if (!edge.length) continue;
      owner[edge[Math.floor(rnd() * edge.length) % edge.length]] = i;
      left--;
    }
    if (left > 0) continue;
    const pieces = Array.from({ length: k }, (_, i) => owner.map((o, j) => (o === i ? ([Math.floor(j / w), j % w] as Cell) : null)).filter(Boolean) as Cell[]);
    if (pieces.some((p) => p.length < 2 || p.length > 6)) continue;
    return { w, h, pieces: pieces.map((p) => { let q = normalize(p); for (let t = Math.floor(rnd() * 4); t > 0; t--) q = rotate(q); return q; }) };
  }
  const half = Math.floor((w * h) / 2);
  const cells = Array.from({ length: w * h }, (_, j) => [Math.floor(j / w), j % w] as Cell);
  return { w, h, pieces: [normalize(cells.slice(0, half)), normalize(cells.slice(half))] };
}
/** Dónde cae la pieza si su primera casilla va en (r,c); null si se sale o pisa otra. */
export function placeAt(cells: Cell[], r: number, c: number, w: number, h: number, taken: (number | null)[]) {
  const [r0, c0] = cells[0];
  const out: number[] = [];
  for (const [pr, pc] of cells) {
    const rr = r + pr - r0, cc = c + pc - c0;
    if (rr < 0 || rr >= h || cc < 0 || cc >= w || taken[rr * w + cc] !== null) return null;
    out.push(rr * w + cc);
  }
  return out;
}

// ── ¿Qué hora es? ───────────────────────────────────────────────────

export const CLOCK_ROUNDS = 8;
const HOURS = ["doce", "una", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce"];
const MIN_WORDS: Record<number, string> = { 5: "cinco", 10: "diez", 15: "cuarto", 20: "veinte", 25: "veinticinco", 30: "media", 35: "treinta y cinco" };
/** La hora dicha como se dice: «las tres y cuarto», «la una en punto», «diez para las cinco». */
export function timeWords(h: number, m: number) {
  const art = (x: number) => (x % 12 === 1 ? "la una" : `las ${HOURS[x % 12 === 0 ? 12 : x % 12]}`);
  if (m === 0) return `${art(h)} en punto`;
  if (m <= 35) return `${art(h)} y ${MIN_WORDS[m]}`;
  const left = 60 - m;
  return `${left === 15 ? "cuarto" : MIN_WORDS[left]} para ${art(h + 1)}`;
}
export const clockStep = (l: Lvl) => (l === "facil" ? 30 : l === "normal" ? 15 : 5);
/** Una ronda: leer el reloj (escoger entre 3) o poner la hora (mover las agujas). */
export interface ClockRound { h: number; m: number; mode: "leer" | "poner"; options: { h: number; m: number }[] }
export function clockMake(rnd: () => number, l: Lvl, i: number): ClockRound {
  const step = clockStep(l);
  const slots = 60 / step;
  const pick = () => ({ h: 1 + (Math.floor(rnd() * 12) % 12), m: (Math.floor(rnd() * slots) % slots) * step });
  const t = pick();
  const mode = i % 2 === 0 ? "leer" : "poner";
  const opts = [t];
  const near = [{ h: t.h, m: (t.m + 30) % 60 }, { h: (t.h % 12) + 1, m: t.m }, { h: t.h, m: (60 - t.m) % 60 }, { h: (t.h + 10) % 12 + 1, m: t.m }];
  for (const o of shuffle(near, rnd)) {
    if (opts.length >= 3) break;
    if (!opts.some((x) => x.h === o.h && x.m === o.m) && o.m % step === 0) opts.push(o);
  }
  while (opts.length < 3) { const o = pick(); if (!opts.some((x) => x.h === o.h && x.m === o.m)) opts.push(o); }
  return { ...t, mode, options: shuffle(opts, rnd) };
}
/** Mueve las agujas: los minutos dan la vuelta y empujan la hora. */
export function clockAdd(h: number, m: number, mins: number) {
  const total = ((((h % 12) * 60 + m + mins) % 720) + 720) % 720;
  const hh = Math.floor(total / 60);
  return { h: hh === 0 ? 12 : hh, m: total % 60 };
}
/** Ángulos de las agujas (grados desde las 12). */
export const handAngles = (h: number, m: number) => ({ hour: ((h % 12) + m / 60) * 30, minute: m * 6 });

// ── Une los puntos ──────────────────────────────────────────────────

const star = (): [number, number][] => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5; const r = i % 2 ? 19 : 44; return [Math.round(50 + r * Math.cos(a)), Math.round(54 + r * Math.sin(a))]; });
const heart = (): [number, number][] => Array.from({ length: 12 }, (_, i) => {
  const t = Math.PI - (i * 2 * Math.PI) / 12;
  const x = 16 * Math.sin(t) ** 3, y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return [Math.round(50 + x * 2.6), Math.round(48 - y * 2.6)];
});
/** Los dibujos escondidos: se recorren en orden y la última línea cierra la figura. */
export const DOT_PICTURES = [
  { id: "casa", name: "una casa", color: "#d6453d", pts: [[20, 90], [20, 50], [50, 18], [80, 50], [80, 90], [60, 90], [60, 66], [40, 66], [40, 90]] as [number, number][] },
  { id: "pez", name: "un pez", color: "#f08a24", pts: [[8, 50], [24, 34], [45, 27], [65, 31], [78, 44], [93, 28], [93, 72], [78, 56], [65, 69], [45, 73], [24, 66]] as [number, number][] },
  { id: "barco", name: "un barco", color: "#3f74c4", pts: [[10, 64], [46, 64], [46, 12], [82, 56], [54, 56], [54, 64], [90, 64], [77, 86], [23, 86]] as [number, number][] },
  { id: "estrella", name: "una estrella", color: "#f6c744", pts: star() },
  { id: "corazon", name: "un corazón", color: "#ef7fa6", pts: heart() },
  { id: "cohete", name: "un cohete", color: "#8a63c9", pts: [[50, 5], [63, 22], [64, 60], [77, 74], [77, 88], [62, 80], [56, 92], [44, 92], [38, 80], [23, 88], [23, 74], [36, 60], [37, 22]] as [number, number][] },
  { id: "hueso", name: "un hueso", color: "#c9a27a", pts: [[28, 40], [72, 40], [77, 29], [89, 28], [94, 39], [87, 50], [94, 61], [89, 72], [77, 71], [72, 60], [28, 60], [23, 71], [11, 72], [6, 61], [13, 50], [6, 39], [11, 28], [23, 29]] as [number, number][] },
] as const;
export const DOT_ROUNDS = 3;
/** Los dibujos de la partida: en fácil los de pocos puntos. */
export function dotsMake(rnd: () => number, l: Lvl) {
  const pool = DOT_PICTURES.filter((p) => (l === "facil" ? p.pts.length <= 11 : true));
  return shuffle([...pool], rnd).slice(0, DOT_ROUNDS);
}
/** El número de cada punto: de uno en uno, o de dos en dos en difícil. */
export const dotLabel = (i: number, l: Lvl) => (l === "dificil" ? (i + 1) * 2 : i + 1);
export const dotsScore = (mistakes: number) => Math.max(0.2, Math.min(1, 1 - mistakes * 0.08));

// ── Camino de flechas ───────────────────────────────────────────────

export type Dir = 0 | 1 | 2 | 3; // arriba, derecha, abajo, izquierda
export const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];
export const arrowSpec = (l: Lvl) => (l === "facil" ? { n: 4, houses: 3 } : l === "normal" ? { n: 5, houses: 4 } : { n: 6, houses: 5 });
export const ARROW_ROUNDS = 6;
/** Sigue las flechas desde una casilla: llega al hueso, se sale del jardín o da vueltas para siempre. */
export function followArrows(grid: Dir[], n: number, bone: number, from: number) {
  const path = [from];
  const seen = new Set([from]);
  let at = from;
  while (at !== bone) {
    const r = Math.floor(at / n) + DR[grid[at]], c = (at % n) + DC[grid[at]];
    if (r < 0 || r >= n || c < 0 || c >= n) return { path, end: "fuera" as const };
    at = r * n + c;
    if (seen.has(at)) return { path: [...path, at], end: "vuelta" as const };
    seen.add(at); path.push(at);
  }
  return { path, end: "hueso" as const };
}
/** Un jardín con flechas, el hueso y varias casitas: solo desde una se llega al hueso. */
export function arrowsMake(rnd: () => number, l: Lvl) {
  const { n, houses } = arrowSpec(l);
  for (let tries = 0; tries < 500; tries++) {
    const grid = Array.from({ length: n * n }, () => (Math.floor(rnd() * 4) % 4) as Dir);
    const bone = Math.floor(rnd() * n * n) % (n * n);
    const res = grid.map((_, i) => (i === bone ? null : followArrows(grid, n, bone, i)));
    const good = res.map((x, i) => (x && x.end === "hueso" && x.path.length >= n ? i : -1)).filter((i) => i >= 0);
    const bad = res.map((x, i) => (x && x.end !== "hueso" && x.path.length >= 3 ? i : -1)).filter((i) => i >= 0);
    if (!good.length || bad.length < houses - 1) continue;
    const ok = good[Math.floor(rnd() * good.length) % good.length];
    const okPath = new Set(res[ok]!.path);
    const others = shuffle(bad.filter((i) => !okPath.has(i)), rnd).slice(0, houses - 1);
    if (others.length < houses - 1) continue;
    return { n, grid, bone, ok, houses: shuffle([ok, ...others], rnd) };
  }
  const grid = Array.from({ length: n * n }, () => 1 as Dir);
  return { n, grid, bone: n - 1, ok: 0, houses: [0, n] };
}
