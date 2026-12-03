import { rng, shuffle } from "./game/engine";

// Más de Mochito: carpintería, malvaviscos en el volcán y tortillería,
// y la lógica de cinco juegos (crucigrama, arma la oración, ¿cuánto mide?, encadena palabras y haz la gráfica). Lógica pura.

type Lvl = "facil" | "normal" | "dificil";
const pick = <T,>(a: readonly T[], r: () => number) => a[Math.floor(r() * a.length) % a.length];

// ── Carpintería ─────────────────────────────────────────────────────

export const BOARD_CM = 100;
export const PROJECTS = [
  { id: "banca", name: "Banca", lo: "una banca", pieces: [{ name: "Asiento", lo: 50, hi: 75 }, { name: "Pata", lo: 20, hi: 35 }, { name: "Pata", lo: 20, hi: 35 }], nails: 4 },
  { id: "caja", name: "Caja de juguetes", lo: "una caja de juguetes", pieces: [{ name: "Fondo", lo: 40, hi: 60 }, { name: "Lado", lo: 25, hi: 40 }, { name: "Lado", lo: 25, hi: 40 }, { name: "Frente", lo: 40, hi: 60 }], nails: 6 },
  { id: "repisa", name: "Repisa", lo: "una repisa", pieces: [{ name: "Tabla", lo: 60, hi: 90 }, { name: "Soporte", lo: 15, hi: 25 }, { name: "Soporte", lo: 15, hi: 25 }], nails: 4 },
] as const;
export type ProjectId = (typeof PROJECTS)[number]["id"];
/** Las medidas del plano de hoy: siempre de 5 en 5, y las piezas que van en pareja miden lo mismo. */
export function planOf(id: ProjectId, day: string) {
  const p = PROJECTS.find((x) => x.id === id)!;
  const r = rng(`plano:${id}:${day}`);
  const by = new Map<string, number>();
  return p.pieces.map((pc) => {
    if (!by.has(pc.name)) by.set(pc.name, pc.lo + 5 * Math.floor(r() * ((pc.hi - pc.lo) / 5 + 1)));
    return { name: pc.name, cm: by.get(pc.name)! };
  });
}
export const snap5 = (cm: number) => Math.max(5, Math.min(BOARD_CM - 5, Math.round(cm / 5) * 5));
export const HITS_PER_NAIL = 3;
export const CARPENTRY_COINS = 4;
export interface Carpentry { last?: string; built?: Partial<Record<ProjectId, number>>; exact?: number }

// ── Malvaviscos en el volcán ────────────────────────────────────────

export const CRACKS = [
  { id: "chica", name: "Grieta chica", ms: 7000 },
  { id: "mediana", name: "Grieta mediana", ms: 5000 },
  { id: "grande", name: "Grieta grande", ms: 3500 },
] as const;
export type CrackId = (typeof CRACKS)[number]["id"];
export const DONENESS = [
  { id: "crudo", name: "Crudo", upTo: 0.3 },
  { id: "dorado", name: "Doradito", upTo: 0.58 },
  { id: "tostado", name: "Bien tostado", upTo: 0.82 },
  { id: "quemado", name: "Quemado", upTo: Infinity },
] as const;
export type DoneId = (typeof DONENESS)[number]["id"];
/** Qué tan cocido va según el tiempo en la grieta (0 crudo, 1 negro). */
export const doneOf = (ms: number, crack: CrackId) => Math.max(0, ms / CRACKS.find((c) => c.id === crack)!.ms);
export const doneName = (d: number): DoneId => DONENESS.find((x) => d < x.upTo)!.id;
export const MARSH_FRIENDS = [
  { id: "conejo", name: "Conejo" }, { id: "gatita", name: "Gatita" }, { id: "tortuga", name: "Tortuga" }, { id: "ardilla", name: "Ardilla" },
] as const;
export type MarshFriend = (typeof MARSH_FRIENDS)[number]["id"];
/** Los pedidos de hoy: cada amigo quiere su malvavisco doradito o bien tostado. */
export function marshOrdersOf(day: string) {
  const r = rng(`malvaviscos:${day}`);
  const wants: DoneId[] = shuffle<DoneId>(["dorado", "dorado", "tostado", r() < 0.5 ? "dorado" : "tostado"], r);
  return MARSH_FRIENDS.map((f, i) => ({ friend: f.id, want: wants[i] }));
}
export const MARSH_COINS = 3;
export interface Marsh { last?: string; trips?: number; perfect?: number }

// ── Tortillería ─────────────────────────────────────────────────────

export const COMAL_SLOTS = 3;
export const SIDE_MS = 3500;
export const WINDOW_MS = 3500;
export const PATS = 3;
export type TortillaPhase = "cruda" | "voltear" | "cocinando" | "lista" | "quemada";
/** En qué va la tortilla del comal: un lado, a voltear, el otro lado, lista o quemada. */
export function tortillaPhase(placedAt: number, flippedAt: number | null, now: number): TortillaPhase {
  if (flippedAt === null) {
    const t = now - placedAt;
    return t < SIDE_MS ? "cruda" : t < SIDE_MS + WINDOW_MS ? "voltear" : "quemada";
  }
  const t = now - flippedAt;
  return t < SIDE_MS ? "cocinando" : t < SIDE_MS + WINDOW_MS ? "lista" : "quemada";
}
export const TORTILLA_CUSTOMERS = ["Don Chepe", "Doña Lupe", "La maestra", "El cartero", "Doña Rosa", "Don Beto"] as const;
export function tortillaOrdersOf(day: string) {
  const r = rng(`tortillas:${day}`);
  return shuffle([...TORTILLA_CUSTOMERS], r).slice(0, 3).map((name) => ({ name, count: 2 + Math.floor(r() * 2) }));
}
export const TORTILLA_COINS = 3;
export const tortillaCoins = (good: number, burnt: number) => TORTILLA_COINS + Math.floor(good / 2) + (burnt === 0 ? 2 : 0);
export interface Tortilla { last?: string; days?: number; perfect?: number; made?: number }

// ── Crucigrama ──────────────────────────────────────────────────────

export const CROSS_WORDS = [
  ["SOL", "sol"], ["LUNA", "luna"], ["GATO", "gato"], ["PERRO", "perro"], ["CASA", "casa"], ["FLOR", "flor"], ["HUESO", "hueso"], ["PEZ", "pez"],
  ["MANZANA", "manzana"], ["ESTRELLA", "estrella"], ["LLAVE", "llave"], ["CARRO", "carro"], ["BARCO", "barco"], ["NUBE", "nube"], ["PASTEL", "pastel"],
  ["REGALO", "regalo"], ["CAMPANA", "campana"], ["PARAGUAS", "paraguas"], ["LIBRO", "libro"], ["TREN", "tren"], ["RELOJ", "reloj"], ["HELADO", "helado"],
  ["CONEJO", "conejo"], ["TORTUGA", "tortuga"], ["HUEVO", "huevo"], ["UVAS", "uvas"], ["CEREZA", "cereza"], ["LECHE", "leche"], ["CAMA", "cama"],
  ["PIZZA", "pizza"], ["GALLETA", "galleta"], ["HOJA", "hoja"], ["PINO", "pino"], ["BUS", "bus"],
] as const;
export type CrossIcon = (typeof CROSS_WORDS)[number][1];
export interface CrossWord { w: string; icon: CrossIcon; r: number; c: number; dir: "h" | "v" }
export const CROSS_ROUNDS = 3;
const CROSS_MAX = 9;
const crossSpec = (l: Lvl) => ({ words: l === "facil" ? 2 : l === "normal" ? 3 : 4, maxLen: l === "facil" ? 5 : l === "normal" ? 6 : 8, extra: l === "facil" ? 0 : l === "normal" ? 2 : 3 });
export const crossExtra = (l: Lvl) => crossSpec(l).extra;
/** Celdas del crucigrama: cada una con su letra y qué palabras pasan por ella. */
export function crossCells(words: CrossWord[]) {
  const m = new Map<string, { r: number; c: number; ch: string; words: number[] }>();
  words.forEach((wd, k) => [...wd.w].forEach((ch, i) => {
    const r = wd.r + (wd.dir === "v" ? i : 0), c = wd.c + (wd.dir === "h" ? i : 0);
    const key = `${r},${c}`;
    const cur = m.get(key);
    if (cur) cur.words.push(k); else m.set(key, { r, c, ch, words: [k] });
  }));
  return m;
}
function tryPlace(placed: CrossWord[], w: string, icon: CrossIcon): CrossWord | null {
  const grid = new Map<string, { ch: string; h: boolean; v: boolean }>();
  for (const p of placed) [...p.w].forEach((ch, i) => {
    const key = `${p.r + (p.dir === "v" ? i : 0)},${p.c + (p.dir === "h" ? i : 0)}`;
    const g = grid.get(key) ?? { ch, h: false, v: false };
    g[p.dir] = true; grid.set(key, g);
  });
  const at = (r: number, c: number) => grid.get(`${r},${c}`);
  for (const p of placed) for (let i = 0; i < p.w.length; i++) for (let j = 0; j < w.length; j++) {
    if (p.w[i] !== w[j]) continue;
    const dir = p.dir === "h" ? "v" : "h";
    const cand: CrossWord = p.dir === "h" ? { w, icon, r: p.r - j, c: p.c + i, dir } : { w, icon, r: p.r + i, c: p.c - j, dir };
    let ok = true, crosses = 0;
    const dr = dir === "v" ? 1 : 0, dc = dir === "h" ? 1 : 0;
    if (at(cand.r - dr, cand.c - dc) || at(cand.r + dr * w.length, cand.c + dc * w.length)) ok = false;
    for (let k = 0; ok && k < w.length; k++) {
      const r = cand.r + dr * k, c = cand.c + dc * k;
      const g = at(r, c);
      if (g) { if (g.ch !== w[k] || g[dir]) ok = false; else crosses++; }
      else if (at(r + dc, c + dr) || at(r - dc, c - dr)) ok = false;
    }
    if (ok && crosses > 0) return cand;
  }
  return null;
}
/** Arma un crucigrama chico: las palabras se cruzan sin tocarse por los lados y caben en 9 × 9. */
export function crossMake(r: () => number, l: Lvl): { words: CrossWord[]; rows: number; cols: number } {
  const { words: n, maxLen } = crossSpec(l);
  const pool = CROSS_WORDS.filter(([w]) => w.length <= maxLen);
  for (let tries = 0; tries < 200; tries++) {
    const order = shuffle([...pool], r);
    const placed: CrossWord[] = [{ w: order[0][0], icon: order[0][1], r: 0, c: 0, dir: "h" }];
    for (const [w, icon] of order.slice(1)) {
      if (placed.length >= n) break;
      const c = tryPlace(placed, w, icon);
      if (c) placed.push(c);
    }
    if (placed.length < n) continue;
    const cells = [...crossCells(placed).values()];
    const r0 = Math.min(...cells.map((x) => x.r)), c0 = Math.min(...cells.map((x) => x.c));
    const rows = Math.max(...cells.map((x) => x.r)) - r0 + 1, cols = Math.max(...cells.map((x) => x.c)) - c0 + 1;
    if (rows > CROSS_MAX || cols > CROSS_MAX) continue;
    return { words: placed.map((p) => ({ ...p, r: p.r - r0, c: p.c - c0 })), rows, cols };
  }
  return { words: [{ w: "SOL", icon: "sol", r: 0, c: 0, dir: "h" }, { w: "LUNA", icon: "luna", r: 0, c: 2, dir: "v" }], rows: 4, cols: 3 };
}
const ABC = "ABCDEGILMNOPRSTU";
/** Letras para escribir lo que falta de una palabra, revueltas y con algunas de sobra. */
export function crossBank(missing: string[], r: () => number, extra: number) {
  const more = Array.from({ length: extra }, () => pick([...ABC], r));
  return shuffle([...missing, ...more], r);
}

// ── Arma la oración ─────────────────────────────────────────────────

export const SENTENCES = {
  facil: [
    ["El sol brilla.", "sol"], ["El gato duerme.", "gato"], ["El pez nada.", "pez"], ["Mochito salta alto.", "perro"], ["La flor huele.", "flor"], ["Llueve mucho hoy.", "nube"],
  ],
  normal: [
    ["La luna sale tarde.", "luna"], ["Mi gato toma leche.", "gato"], ["El tren va rápido.", "tren"], ["Mochito tiene un hueso.", "hueso"], ["El barco cruza el lago.", "barco"], ["Abro mi regalo nuevo.", "regalo"],
  ],
  dificil: [
    ["Mochito juega con la pelota roja.", "perro"], ["El conejo come una zanahoria.", "conejo"], ["La abuela hace tortillas calientes.", "pastel"], ["Mi perro duerme en su cama.", "cama"], ["Las estrellas brillan en la noche.", "estrella"], ["La tortuga camina muy despacio.", "tortuga"],
  ],
} as const satisfies Record<Lvl, readonly (readonly [string, CrossIcon])[]>;
const DISTRACT = ["azul", "ayer", "grande", "corre", "feliz", "dos"];
export const SENTENCE_ROUNDS = 6;
/** Una oración en orden y sus palabras revueltas (nunca empiezan en orden). En difícil hay una que sobra. */
export function sentenceMake(r: () => number, l: Lvl, avoid: string[] = []) {
  const all = SENTENCES[l];
  const free = all.filter(([s]) => !avoid.includes(s));
  const [s, icon] = pick(free.length ? free : all, r);
  const words = s.split(" ");
  const tiles = words.map((w, i) => ({ id: i, w }));
  if (l === "dificil") tiles.push({ id: words.length, w: pick(DISTRACT.filter((d) => !words.includes(d)), r) });
  let mixed = shuffle(tiles, r);
  for (let k = 0; k < 10 && mixed.slice(0, words.length).every((t, i) => t.w === words[i]); k++) mixed = shuffle(tiles, r);
  return { s, icon, words, tiles: mixed };
}
export const sentenceOk = (words: readonly string[], built: string[]) => built.length === words.length && built.every((w, i) => w === words[i]);

// ── ¿Cuánto mide? ───────────────────────────────────────────────────

export const MEASURE_THINGS = [
  { id: "lapiz", name: "el lápiz", color: "#f6c744" }, { id: "crayon", name: "el crayón", color: "#d6453d" }, { id: "gusano", name: "el gusano", color: "#ef7fa6" },
  { id: "liston", name: "el listón", color: "#8a63c9" }, { id: "palito", name: "el palito", color: "#a0703c" }, { id: "tren", name: "el tren", color: "#3f74c4" },
] as const;
export const MEASURE_ROUNDS = 8;
export const RULER_CM = 15;
export const BONES_ROW = 8;
export interface MeasureRound { thing: number; unit: "huesitos" | "cm"; start: number; len: number; answer: number; options: number[] }
/** Una cosa para medir: en fácil con huesitos, en normal con regla desde el cero y en difícil empieza en otro número. */
export function measureMake(r: () => number, l: Lvl): MeasureRound {
  const thing = Math.floor(r() * MEASURE_THINGS.length) % MEASURE_THINGS.length;
  const unit = l === "facil" ? "huesitos" : "cm";
  const start = l === "dificil" ? 1 + Math.floor(r() * 5) : 0;
  const len = l === "facil" ? 2 + Math.floor(r() * 6) : l === "normal" ? 3 + Math.floor(r() * 10) : 2 + Math.floor(r() * 8);
  const traps = l === "dificil" ? [start + len, len + 1, len - 1, len + 2] : [len + 1, len - 1, len + 2, len - 2];
  const opts = new Set<number>([len]);
  for (const t of traps) if (opts.size < 4 && t > 0 && t !== len) opts.add(t);
  return { thing, unit, start, len, answer: len, options: shuffle([...opts], r) };
}

// ── Encadena palabras ───────────────────────────────────────────────

export const CHAIN_WORDS = [
  "CA-SA", "CA-MA", "CA-PA", "CO-CO", "CO-PA", "PA-TO", "PA-LO", "PA-PA", "MA-SA", "MA-NO", "MO-NO", "MO-TO", "TO-RO", "TO-MA-TE", "TE-LA", "LA-TA",
  "TA-ZA", "TA-CO", "ZA-PA-TO", "RO-SA", "RA-TA", "LO-RO", "NO-TA", "GA-TO", "GO-TA", "SO-PA", "BO-TA", "PE-LO-TA", "LU-NA", "NA-TA", "ME-SA", "VA-CA",
  "SA-LA", "MO-CHI-TO",
].map((w) => w.split("-"));
export const CHAIN_STEPS = 8;
const first = (w: string[]) => w[0];
const last = (w: string[]) => w[w.length - 1];
export const chainKey = (w: string[]) => w.join("");
/** La siguiente vuelta: palabras que empiezan con la última sílaba y otras que no. En difícil las otras se parecen. */
export function chainNext(cur: string[], r: () => number, l: Lvl, used: string[] = []) {
  const need = last(cur);
  const goods = CHAIN_WORDS.filter((w) => first(w) === need && chainKey(w) !== chainKey(cur));
  const fresh = goods.filter((w) => !used.includes(chainKey(w)));
  const answer = pick(fresh.length ? fresh : goods, r);
  const n = l === "dificil" ? 4 : 3;
  const bad = CHAIN_WORDS.filter((w) => first(w) !== need);
  const near = bad.filter((w) => first(w)[0] === need[0] || first(w)[1] === need[1]);
  const pool = shuffle(l === "dificil" && near.length >= n - 1 ? near : bad, r);
  const opts: string[][] = [answer];
  for (const w of pool) { if (opts.length >= n) break; if (!opts.some((o) => chainKey(o) === chainKey(w))) opts.push(w); }
  return { answer, options: shuffle(opts, r) };
}
export const chainStart = (r: () => number) => pick(CHAIN_WORDS, r);

// ── Haz la gráfica ──────────────────────────────────────────────────

export const GRAPH_KINDS = [
  { id: "manzana", name: "manzanas" }, { id: "platano", name: "plátanos" }, { id: "cereza", name: "cerezas" },
  { id: "uvas", name: "uvas" }, { id: "zanahoria", name: "zanahorias" }, { id: "huevo", name: "huevos" },
] as const;
export const GRAPH_ROUNDS = 4;
export const GRAPH_COLS = 8;
export const GRAPH_ROWS = 5;
export type GraphQ = { type: "mas" } | { type: "menos" } | { type: "diferencia"; a: number; b: number };
export interface GraphRound { kinds: number[]; counts: number[]; top: number; spots: { kind: number; cell: number }[]; q: GraphQ; answer: number; options: number[] }
/** Cosas regadas para contar y la pregunta de la gráfica. El más y el menos nunca empatan. */
export function graphMake(r: () => number, l: Lvl): GraphRound {
  const n = l === "dificil" ? 4 : 3;
  const top = l === "facil" ? 5 : l === "normal" ? 7 : 9;
  const kinds = shuffle(GRAPH_KINDS.map((_, i) => i), r).slice(0, n);
  let counts: number[] = [];
  for (let k = 0; k < 100; k++) {
    counts = kinds.map(() => 1 + Math.floor(r() * top));
    const max = Math.max(...counts), min = Math.min(...counts);
    if (counts.filter((c) => c === max).length === 1 && counts.filter((c) => c === min).length === 1 && counts.reduce((a, b) => a + b, 0) <= GRAPH_COLS * GRAPH_ROWS) break;
  }
  const cells = shuffle(Array.from({ length: GRAPH_COLS * GRAPH_ROWS }, (_, i) => i), r);
  const spots = kinds.flatMap((_, i) => Array.from({ length: counts[i] }, () => ({ kind: i, cell: cells.pop()! })));
  let q: GraphQ, answer: number, options: number[];
  if (l === "dificil") {
    const order = kinds.map((_, i) => i).sort((x, y) => counts[y] - counts[x]);
    const a = order[0], b = order[1 + Math.floor(r() * (n - 1))];
    q = { type: "diferencia", a, b }; answer = counts[a] - counts[b];
    const o = new Set([answer]);
    for (const t of [answer + 1, answer - 1, answer + 2, counts[a]]) if (o.size < 4 && t > 0) o.add(t);
    options = shuffle([...o], r);
  } else {
    const menos = l === "normal" && r() < 0.5;
    q = menos ? { type: "menos" } : { type: "mas" };
    answer = counts.indexOf(menos ? Math.min(...counts) : Math.max(...counts));
    options = kinds.map((_, i) => i);
  }
  return { kinds, counts, top, spots, q, answer, options };
}
