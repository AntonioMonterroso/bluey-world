import { rng, shuffle } from "./game/engine";

// Más de Mochito: la tienda de ropa, el viaje en tren, la clase de música y el fuerte de cojines,
// y la lógica de cuatro juegos (junta tres, rayo de luz, cuadrado mágico y salto del caballo). Lógica pura.

type Lvl = "facil" | "normal" | "dificil";
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// ── Tienda de ropa ──────────────────────────────────────────────────

export const STORE = [
  { id: "wear:gorra", name: "Gorra", price: 5 },
  { id: "wear:boina", name: "Boina", price: 4 },
  { id: "wear:bufanda", name: "Bufanda", price: 6 },
  { id: "wear:sueter", name: "Suéter", price: 9 },
  { id: "wear:rayas", name: "Camisa de rayas", price: 7 },
  { id: "wear:botas", name: "Botas", price: 8 },
  { id: "wear:sol", name: "Lentes de sol", price: 6 },
  { id: "wear:lazocuello", name: "Lazo al cuello", price: 3 },
] as const;
export type StoreItem = (typeof STORE)[number]["id"];
export const SIZES = [
  { id: "ch", name: "Chica", s: 0.72 },
  { id: "m", name: "Mediana", s: 1 },
  { id: "g", name: "Grande", s: 1.38 },
] as const;
export type SizeId = (typeof SIZES)[number]["id"];
export const MOCHITO_SIZE: SizeId = "m";
export const WALLET = [5, 2, 2, 1, 1, 1] as const;
export const SHOP_COINS = 4;
/** Las cuatro prendas en el aparador de hoy: primero las que todavía no compraste. */
export function storeOf(day: string, bought: string[]) {
  const r = rng(`tienda:${day}`);
  const fresh = shuffle(STORE.filter((x) => !bought.includes(x.id)), r);
  const old = shuffle(STORE.filter((x) => bought.includes(x.id)), r);
  return [...fresh, ...old].slice(0, 4);
}
/** ¿Con estas monedas se paga exacto? Devuelve el cambio (negativo si todavía falta). */
export const payChange = (coins: number[], price: number) => coins.reduce((a, b) => a + b, 0) - price;
/** ¿Se puede pagar exacto con la cartera? */
export function canExact(price: number, wallet: readonly number[] = WALLET) {
  const ok = new Set([0]);
  for (const c of wallet) for (const v of [...ok]) ok.add(v + c);
  return ok.has(price);
}
export interface Shop { last?: string; visits?: number; bought?: Partial<Record<StoreItem, number>>; exact?: number }

// ── Viaje en tren ───────────────────────────────────────────────────

export const STATIONS = [
  { id: "playa", name: "Playa Arena", hint: "mar, arena y una palmera" },
  { id: "montana", name: "Cumbre Nevada", hint: "montañas con nieve en la punta" },
  { id: "granja", name: "Granja Los Girasoles", hint: "un granero rojo y vacas" },
  { id: "ciudad", name: "Ciudad Central", hint: "edificios altos con ventanas" },
  { id: "bosque", name: "Bosque de Pinos", hint: "muchos árboles juntos" },
  { id: "lago", name: "Lago Azul", hint: "agua tranquila y un patito" },
  { id: "volcan", name: "Volcán Humeante", hint: "un volcán que echa humo" },
  { id: "puerto", name: "Puerto Viejo", hint: "barcos y un faro" },
] as const;
export type StationId = (typeof STATIONS)[number]["id"];
export const CARS = 4;
export const SEATS = ["A", "B", "C", "D"] as const;
export const TRAIN_COINS = 4;
/** El viaje de hoy: tres estaciones (primero las que no conoces), con tres nombres para escoger en cada una, y tu vagón y asiento. */
export function trainOf(day: string, seen: string[]) {
  const r = rng(`tren:${day}`);
  const fresh = shuffle(STATIONS.filter((s) => !seen.includes(s.id)), r);
  const old = shuffle(STATIONS.filter((s) => seen.includes(s.id)), r);
  const stops = [...fresh, ...old].slice(0, 3).map((s) => ({
    station: s,
    options: shuffle([s.id, ...shuffle(STATIONS.filter((x) => x.id !== s.id), r).slice(0, 2).map((x) => x.id)], r) as StationId[],
  }));
  return { stops, car: 1 + (Math.floor(r() * CARS) % CARS), seat: SEATS[Math.floor(r() * SEATS.length) % SEATS.length] };
}
export const stationOf = (id: StationId) => STATIONS.find((s) => s.id === id)!;
export interface Train { last?: string; trips?: number; seen?: Partial<Record<StationId, number>> }

// ── Clase de música ─────────────────────────────────────────────────

export const NOTES = [
  { name: "do", f: 523.25, color: "#d6453d" },
  { name: "re", f: 587.33, color: "#f08a24" },
  { name: "mi", f: 659.25, color: "#f6c744" },
  { name: "fa", f: 698.46, color: "#4a9a5b" },
  { name: "sol", f: 783.99, color: "#3fb6b0" },
  { name: "la", f: 880, color: "#3f74c4" },
  { name: "si", f: 987.77, color: "#8a63c9" },
  { name: "do agudo", f: 1046.5, color: "#ef7fa6" },
] as const;
// Melodías tradicionales (de dominio público), en frases cortas para aprender de a poco.
export const SONGS = [
  { id: "estrellita", name: "Estrellita", phrases: [[0, 0, 4, 4, 5, 5, 4], [3, 3, 2, 2, 1, 1, 0]] },
  { id: "martinillo", name: "Martinillo", phrases: [[0, 1, 2, 0, 0, 1, 2, 0], [2, 3, 4, 2, 3, 4]] },
  { id: "pollitos", name: "Los pollitos dicen", phrases: [[0, 1, 2, 3, 4, 4], [5, 5, 5, 5, 4], [3, 3, 3, 3, 2, 2], [1, 1, 1, 1, 0]] },
  { id: "alegria", name: "Himno de la alegría", phrases: [[2, 2, 3, 4, 4, 3, 2, 1], [0, 0, 1, 2, 2, 1, 1]] },
  { id: "campanas", name: "Campanas de Navidad", phrases: [[2, 2, 2, 2, 2, 2], [2, 4, 0, 1, 2]] },
] as const;
export type SongId = (typeof SONGS)[number]["id"];
export const MUSIC_COINS = 4;
/** La canción de hoy: primero una que todavía no sabes. */
export function songOf(day: string, learned: string[]) {
  const r = rng(`musica:${day}`);
  const fresh = shuffle(SONGS.filter((s) => !learned.includes(s.id)), r);
  return fresh[0] ?? shuffle([...SONGS], r)[0];
}
export const songNotes = (id: SongId) => SONGS.find((s) => s.id === id)!.phrases.flat();
export interface Music { last?: string; lessons?: number; learned?: Partial<Record<SongId, number>>; perfect?: number }

// ── Fuerte de cojines ───────────────────────────────────────────────

export const CUSHION_NAMES = ["", "chico", "mediano", "grande"] as const;
export const FORT_H = 3;
export const FORT_COINS = 4;
/** Los seis cojines en el orden en que van saliendo: dos grandes, dos medianos y dos chicos. */
export const fortQueue = (day: string) => shuffle([3, 3, 2, 2, 1, 1], rng(`fuerte:${day}`));
/** Poner un cojín en una torre: si es más grande que el de arriba, se cae. */
export function fortPlace(towers: number[][], side: number, size: number): { towers: number[][]; fell: boolean; full: boolean } {
  const t = towers[side];
  if (t.length >= FORT_H) return { towers, fell: false, full: true };
  const top = t[t.length - 1];
  if (top !== undefined && size > top) return { towers, fell: true, full: false };
  return { towers: towers.map((x, i) => (i === side ? [...x, size] : x)), fell: false, full: false };
}
export const fortDone = (towers: number[][]) => towers.every((t) => t.length === FORT_H);
export const STORY_WHO = ["un dragón dormilón", "una astronauta valiente", "un pirata que no sabía nadar"] as const;
export const STORY_WHERE = ["en un castillo de nubes", "en el fondo del mar", "en una selva de gelatina"] as const;
export const STORY_WHAT = ["perdió su sombrero", "encontró un huevo gigante", "quería aprender a silbar"] as const;
/** El cuento que inventan dentro del fuerte, con las tres piezas que escogiste. */
export function fortStory(who: number, where: number, what: number) {
  const w = STORY_WHO[who], p = STORY_WHERE[where], q = STORY_WHAT[what];
  const end = [
    "Lo buscó por todas partes y resultó que lo tenía puesto todo el tiempo.",
    `Lo cuidó mucho y un día salió un pollito que ${who === 1 ? "la" : "lo"} seguía a todas partes.`,
    "Practicó toda la tarde y al día siguiente silbó la canción más bonita.",
  ][what];
  return [`Había una vez ${w} que vivía ${p}.`, `Un día, ${w.replace(/^un |^una /, "el ").replace(/^el astronauta/, "la astronauta")} ${q}.`, end];
}
export interface Fort { last?: string; forts?: number; perfect?: number }

// ── Junta tres ──────────────────────────────────────────────────────

export const m3Spec = (l: Lvl) => (l === "facil" ? { n: 7, kinds: 5, moves: 20, goal: 1200 } : l === "normal" ? { n: 8, kinds: 6, moves: 20, goal: 1500 } : { n: 8, kinds: 6, moves: 16, goal: 1500 });
/** Las fichas que forman tres o más en línea. */
export function m3Matches(b: number[], n: number): Set<number> {
  const out = new Set<number>();
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const v = b[r * n + c];
    if (v < 0) continue;
    if (c <= n - 3 && b[r * n + c + 1] === v && b[r * n + c + 2] === v) { let k = c; while (k < n && b[r * n + k] === v) out.add(r * n + k++); }
    if (r <= n - 3 && b[(r + 1) * n + c] === v && b[(r + 2) * n + c] === v) { let k = r; while (k < n && b[k * n + c] === v) out.add(k++ * n + c); }
  }
  return out;
}
const m3Adj = (a: number, b: number, n: number) => (Math.abs(a - b) === 1 && Math.floor(a / n) === Math.floor(b / n)) || Math.abs(a - b) === n;
export const m3Swap = (b: number[], a: number, c: number) => { const x = b.slice(); [x[a], x[c]] = [x[c], x[a]]; return x; };
/** ¿Este cambio junta tres? */
export const m3Valid = (b: number[], n: number, a: number, c: number) => m3Adj(a, c, n) && m3Matches(m3Swap(b, a, c), n).size > 0;
/** ¿Queda algún cambio que junte tres? */
export function m3HasMove(b: number[], n: number) {
  for (let i = 0; i < n * n; i++) for (const j of [i + 1, i + n]) if (j < n * n && m3Valid(b, n, i, j)) return true;
  return false;
}
/** Un tablero sin tres en línea y con al menos un cambio posible. */
export function m3Make(rnd: () => number, n: number, kinds: number): number[] {
  for (;;) {
    const b: number[] = [];
    for (let i = 0; i < n * n; i++) {
      let v = 0;
      do v = Math.floor(rnd() * kinds) % kinds;
      while ((i % n >= 2 && b[i - 1] === v && b[i - 2] === v) || (i >= 2 * n && b[i - n] === v && b[i - 2 * n] === v));
      b.push(v);
    }
    if (m3HasMove(b, n)) return b;
  }
}
/**
 * Quita lo que se juntó, deja caer lo de arriba y rellena; repite mientras se sigan juntando (cascada).
 * Devuelve cada paso para poder animarlo, y los puntos: 10 por ficha, por el número de la cascada.
 */
export function m3Resolve(b0: number[], n: number, kinds: number, rnd: () => number) {
  let b = b0.slice();
  let points = 0;
  const steps: { cleared: number[]; board: number[] }[] = [];
  for (let wave = 1; wave < 30; wave++) {
    const m = m3Matches(b, n);
    if (!m.size) break;
    points += m.size * 10 * wave;
    const next = b.slice();
    for (const i of m) next[i] = -1;
    for (let c = 0; c < n; c++) {
      const col = [];
      for (let r = n - 1; r >= 0; r--) if (next[r * n + c] >= 0) col.push(next[r * n + c]);
      for (let r = n - 1, k = 0; r >= 0; r--, k++) next[r * n + c] = k < col.length ? col[k] : Math.floor(rnd() * kinds) % kinds;
    }
    steps.push({ cleared: [...m], board: next });
    b = next;
  }
  if (!m3HasMove(b, n)) { b = m3Make(rnd, n, kinds); steps.push({ cleared: [], board: b }); }
  return { board: b, points, steps };
}
export const m3Score = (points: number, goal: number) => clamp01(points / goal);

// ── Rayo de luz ─────────────────────────────────────────────────────

export type Dir = 0 | 1 | 2 | 3; // 0 arriba, 1 derecha, 2 abajo, 3 izquierda
const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];
/** «/» manda: derecha→arriba, arriba→derecha, izquierda→abajo, abajo→izquierda. «\» al revés. */
export const reflect = (d: Dir, m: "/" | "\\"): Dir => (m === "/" ? ([1, 0, 3, 2] as Dir[])[d] : ([3, 2, 1, 0] as Dir[])[d]);
export const beamSpec = (l: Lvl) => (l === "facil" ? { n: 5, turns: 3, decoys: 2, flips: 2 } : l === "normal" ? { n: 6, turns: 4, decoys: 4, flips: 3 } : { n: 7, turns: 6, decoys: 6, flips: 4 });
export interface Beam { n: number; row: number; target: number; mirrors: Record<number, "/" | "\\">; solution: Record<number, "/" | "\\">; minFlips: number }
/** Sigue el rayo desde la linterna (a la izquierda) hasta que sale o llega al hueso. */
export function beamTrace(p: { n: number; row: number; target: number }, mirrors: Record<number, "/" | "\\">) {
  let r = p.row, c = -1, d: Dir = 1;
  const path: number[] = [];
  for (let k = 0; k < p.n * p.n * 4; k++) {
    r += DR[d]; c += DC[d];
    if (r < 0 || c < 0 || r >= p.n || c >= p.n) return { path, hit: false };
    const i = r * p.n + c;
    path.push(i);
    if (i === p.target) return { path, hit: true };
    const m = mirrors[i];
    if (m) d = reflect(d, m);
  }
  return { path, hit: false };
}
/** El menor número de giros para que la luz llegue: prueba cada espejo que el rayo toca en sus dos posiciones. */
export function beamMinFlips(p: { n: number; row: number; target: number }, mirrors: Record<number, "/" | "\\">) {
  let best = Infinity;
  const go = (r: number, c: number, d: Dir, set: Record<number, "/" | "\\">, flips: number, steps: number) => {
    if (flips >= best || steps > p.n * p.n * 4) return;
    r += DR[d]; c += DC[d];
    if (r < 0 || c < 0 || r >= p.n || c >= p.n) return;
    const i = r * p.n + c;
    if (i === p.target) { best = flips; return; }
    const m = mirrors[i];
    if (!m) { go(r, c, d, set, flips, steps + 1); return; }
    if (set[i]) { go(r, c, reflect(d, set[i]), set, flips, steps + 1); return; }
    for (const o of [m, m === "/" ? "\\" : "/"] as const) go(r, c, reflect(d, o), { ...set, [i]: o }, flips + (o === m ? 0 : 1), steps + 1);
  };
  go(p.row, -1, 1, {}, 0, 0);
  return best;
}
/** Arma un camino con vueltas, pone un espejo en cada vuelta, agrega espejos de más y los revuelve (que haga falta girar al menos `flips`). */
export function beamMake(rnd: () => number, n: number, turns: number, decoys: number, flips = 1): Beam {
  for (let tries = 0; tries < 500; tries++) {
    const row = Math.floor(rnd() * n) % n;
    let r = row, c = -1, d: Dir = 1;
    const used = new Set<number>();
    const solution: Record<number, "/" | "\\"> = {};
    let ok = true;
    let target = -1;
    for (let t = 0; t <= turns && ok; t++) {
      const len = 1 + (Math.floor(rnd() * 3) % 3);
      for (let s = 0; s < len; s++) {
        r += DR[d]; c += DC[d];
        if (r < 0 || c < 0 || r >= n || c >= n || used.has(r * n + c)) { ok = false; break; }
        used.add(r * n + c);
      }
      if (!ok) break;
      if (t === turns) { target = r * n + c; break; }
      const nd = ((d + (rnd() < 0.5 ? 1 : 3)) % 4) as Dir;
      const m: "/" | "\\" = reflect(d, "/") === nd ? "/" : "\\";
      solution[r * n + c] = m;
      d = nd;
    }
    if (!ok || target < 0) continue;
    const free = shuffle(Array.from({ length: n * n }, (_, i) => i).filter((i) => !used.has(i)), rnd);
    const all: Record<number, "/" | "\\"> = { ...solution };
    for (const i of free.slice(0, decoys)) all[i] = rnd() < 0.5 ? "/" : "\\";
    const mirrors: Record<number, "/" | "\\"> = {};
    for (const [k, v] of Object.entries(all)) mirrors[+k] = rnd() < 0.6 ? (v === "/" ? "\\" : "/") : v;
    const p = { n, row, target };
    if (!beamTrace(p, { ...all }).hit) continue;
    const minFlips = beamMinFlips(p, mirrors);
    if (minFlips < flips || !Number.isFinite(minFlips)) continue;
    return { n, row, target, mirrors, solution: all, minFlips };
  }
  return { n, row: 0, target: n - 1, mirrors: {}, solution: {}, minFlips: 0 };
}
export const beamScore = (taps: number, minFlips: number) => clamp01(0.4 + 0.6 * Math.min(1, minFlips / Math.max(1, taps)));

// ── Cuadrado mágico ─────────────────────────────────────────────────

const BASE3 = [2, 7, 6, 9, 5, 1, 4, 3, 8];
const BASE4 = [16, 2, 3, 13, 5, 11, 10, 8, 9, 7, 6, 12, 4, 14, 15, 1];
const rot = (b: number[], n: number) => b.map((_, i) => b[(n - 1 - (i % n)) * n + Math.floor(i / n)]);
const flip = (b: number[], n: number) => b.map((_, i) => b[Math.floor(i / n) * n + (n - 1 - (i % n))]);
export const magicSpec = (l: Lvl) => (l === "facil" ? { n: 3, given: 5 } : l === "normal" ? { n: 3, given: 3 } : { n: 4, given: 9 });
export const magicSum = (n: number) => (n * (n * n + 1)) / 2;
/** Un cuadrado mágico al azar (girado o volteado) con algunas casillas ya puestas. */
export function magicMake(rnd: () => number, n: number, given: number) {
  let b = n === 3 ? BASE3.slice() : BASE4.slice();
  for (let k = Math.floor(rnd() * 4); k > 0; k--) b = rot(b, n);
  if (rnd() < 0.5) b = flip(b, n);
  const shown = new Set(shuffle(Array.from({ length: n * n }, (_, i) => i), rnd).slice(0, given));
  return { solution: b, fixed: b.map((v, i) => (shown.has(i) ? v : 0)) };
}
/** Las sumas de filas, columnas y diagonales (null si esa línea tiene huecos). */
export function magicLines(b: number[], n: number) {
  const lines: number[][] = [];
  for (let r = 0; r < n; r++) lines.push(Array.from({ length: n }, (_, c) => r * n + c));
  for (let c = 0; c < n; c++) lines.push(Array.from({ length: n }, (_, r) => r * n + c));
  lines.push(Array.from({ length: n }, (_, k) => k * n + k));
  lines.push(Array.from({ length: n }, (_, k) => k * n + (n - 1 - k)));
  return lines.map((l) => (l.every((i) => b[i] > 0) ? l.reduce((s, i) => s + b[i], 0) : null));
}
export const magicDone = (b: number[], n: number) => b.every((v) => v > 0) && new Set(b).size === n * n && magicLines(b, n).every((s) => s === magicSum(n));
export const magicScore = (mistakes: number) => clamp01(1 - mistakes * 0.08);

// ── Salto del caballo ───────────────────────────────────────────────

export const knightSpec = (l: Lvl) => (l === "facil" ? { r: 3, c: 4 } : l === "normal" ? { r: 5, c: 5 } : { r: 6, c: 6 });
const KM = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
export function knightMoves(i: number, rows: number, cols: number, visited: boolean[]) {
  const r = Math.floor(i / cols), c = i % cols;
  return KM.map(([a, b]) => [r + a, c + b]).filter(([x, y]) => x >= 0 && y >= 0 && x < rows && y < cols && !visited[x * cols + y]).map(([x, y]) => x * cols + y);
}
/** ¿Se puede recorrer todo desde aquí? Búsqueda con la regla de ir primero a donde hay menos salidas. */
export function knightSolve(rows: number, cols: number, visited0: boolean[], from: number, limit = 200_000): number[] | null {
  const visited = visited0.slice();
  visited[from] = true;
  const path = [from];
  let budget = limit;
  const total = visited0.filter((v) => !v).length + (visited0[from] ? 1 : 0);
  const go = (at: number): boolean => {
    if (path.length === total) return true;
    if (--budget < 0) return false;
    const next = knightMoves(at, rows, cols, visited).sort((a, b) => knightMoves(a, rows, cols, visited).length - knightMoves(b, rows, cols, visited).length);
    for (const j of next) {
      visited[j] = true; path.push(j);
      if (go(j)) return true;
      visited[j] = false; path.pop();
    }
    return false;
  };
  return go(from) ? path : null;
}
/** Una casilla de inicio desde la que sí se puede pisar todo el tablero. */
export function knightStart(rnd: () => number, rows: number, cols: number) {
  const cells = shuffle(Array.from({ length: rows * cols }, (_, i) => i), rnd);
  for (const s of cells) if (knightSolve(rows, cols, Array(rows * cols).fill(false), s, 50_000)) return s;
  return 0;
}
/** La pista: la casilla con menos salidas desde la que todavía se puede terminar. */
export function knightHint(rows: number, cols: number, visited: boolean[], at: number) {
  const path = knightSolve(rows, cols, visited, at);
  return path && path.length > 1 ? path[1] : null;
}
export const knightScore = (undos: number, hints: number) => clamp01(1 - undos * 0.05 - hints * 0.1);
