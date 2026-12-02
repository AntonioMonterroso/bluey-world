import { rng, shuffle } from "./game/engine";

// Más de Mochito: clase de magia, taller de robots, día de pesca y planetario,
// y la lógica de cuatro juegos (programa a Mochito, ¿qué cambió?, rimas y fracciones de pizza). Lógica pura.

type Lvl = "facil" | "normal" | "dificil";

// ── Clase de magia ──────────────────────────────────────────────────

export const CUPS = 3;
/** Los cambios de lugar de los cubiletes: cada uno cambia dos vasos. */
export function cupSwaps(day: string, n: number) {
  const r = rng(`cubiletes:${day}`);
  return Array.from({ length: n }, () => { const a = Math.floor(r() * CUPS) % CUPS; let b = Math.floor(r() * CUPS) % CUPS; if (b === a) b = (a + 1) % CUPS; return [a, b] as [number, number]; });
}
/** Dónde termina la moneda después de los cambios. */
export function coinAfter(start: number, swaps: [number, number][]) {
  let at = start;
  for (const [a, b] of swaps) { if (at === a) at = b; else if (at === b) at = a; }
  return at;
}
/** El truco de las 9 cartas: se reparten en 3 columnas, dices en cuál está y se juntan con esa en medio. Dos veces y queda en el centro. */
export const deal = (cards: number[]) => [0, 1, 2].map((c) => cards.filter((_, i) => i % 3 === c));
export function gather(cols: number[][], chosen: number) {
  const order = [(chosen + 1) % 3, chosen, (chosen + 2) % 3];
  return order.flatMap((c) => cols[c]);
}
export const CARD_SUITS = ["#d6453d", "#2b2622"] as const;
export const cardsOf = (day: string) => shuffle(Array.from({ length: 13 }, (_, i) => i + 1), rng(`cartas:${day}`)).slice(0, 9);
export const cardName = (n: number) => (n === 1 ? "A" : n === 11 ? "J" : n === 12 ? "Q" : n === 13 ? "K" : String(n));
export const MAGIC_WORDS = ["A", "BRA", "CA", "DA", "BRA"] as const;
export const MAGIC_COINS = 4;
export interface Magic { last?: string; shows?: number; perfect?: number }

// ── Taller de robots ────────────────────────────────────────────────

export const ROBOT_PARTS = {
  cabeza: [{ id: "cuadrada", name: "Cuadrada" }, { id: "redonda", name: "Redonda" }, { id: "antena", name: "Con antena y luz" }],
  brazos: [{ id: "pinzas", name: "Pinzas" }, { id: "manos", name: "Manitas" }, { id: "resortes", name: "Resortes" }],
  pies: [{ id: "ruedas", name: "Ruedas" }, { id: "orugas", name: "Orugas" }, { id: "patas", name: "Patas" }],
} as const;
export type RobotPart = keyof typeof ROBOT_PARTS;
export const ROBOT_COLORS = ["#9aa7b4", "#d6453d", "#3f74c4", "#f6c744", "#4a9a5b"] as const;
export interface Robot { cabeza: string; brazos: string; pies: string; color: number }
/** Lo que el robot sabe hacer según sus piezas. */
export const ROBOT_TASKS = [
  { id: "avanzar", name: "Avanzar", needs: null, why: "Cualquier robot puede avanzar." },
  { id: "recoger", name: "Recoger la caja", needs: ["brazos", "pinzas"], why: "Para recoger la caja hacen falta pinzas." },
  { id: "saludar", name: "Saludar", needs: ["brazos", "manos"], why: "Para saludar hacen falta manitas." },
  { id: "subir", name: "Subir el escalón", needs: ["pies", ["orugas", "patas"]], why: "Las ruedas no suben escalones: hacen falta orugas o patas." },
  { id: "alumbrar", name: "Alumbrar el cuarto", needs: ["cabeza", "antena"], why: "Para alumbrar hace falta la cabeza con antena y luz." },
  { id: "rebotar", name: "Rebotar", needs: ["brazos", "resortes"], why: "Para rebotar hacen falta resortes." },
] as const;
export type TaskId = (typeof ROBOT_TASKS)[number]["id"];
export function canDo(robot: Robot, task: TaskId) {
  const t = ROBOT_TASKS.find((x) => x.id === task)!;
  if (!t.needs) return true;
  const [part, want] = t.needs;
  const have = robot[part as RobotPart];
  return Array.isArray(want) ? (want as readonly string[]).includes(have) : have === want;
}
/** La misión del día: tres tareas que se pueden hacer con un mismo robot. */
export function missionOf(day: string): TaskId[] {
  const r = rng(`robot:${day}`);
  for (;;) {
    const m = shuffle(ROBOT_TASKS.map((t) => t.id), r).slice(0, 3) as TaskId[];
    const parts = m.map((id) => ROBOT_TASKS.find((t) => t.id === id)!.needs).filter(Boolean).map((n) => n![0]);
    if (new Set(parts).size === parts.length) return m;
  }
}
export const ROBOT_COINS = 4;
export const SHELF_ROBOTS = 6;
export interface RobotShop { last?: string; built?: number; perfect?: number; shelf?: Robot[] }

// ── Día de pesca ────────────────────────────────────────────────────

export const FISH_SPOTS = [{ id: "muelle", name: "El muelle" }, { id: "rocas", name: "Las rocas" }, { id: "bote", name: "Desde el bote" }] as const;
export const BAITS = [{ id: "lombriz", name: "Lombriz" }, { id: "pan", name: "Pan" }, { id: "maiz", name: "Maíz" }] as const;
export type FishSpot = (typeof FISH_SPOTS)[number]["id"];
export type Bait = (typeof BAITS)[number]["id"];
export const FISHES = [
  { id: "mojarra", name: "Mojarra", color: "#9ab0c4", min: 10, max: 22 },
  { id: "tilapia", name: "Tilapia", color: "#7a8a9a", min: 15, max: 35 },
  { id: "carpa", name: "Carpa", color: "#c99a4f", min: 25, max: 60 },
  { id: "robalo", name: "Róbalo", color: "#b9c4cc", min: 30, max: 80 },
  { id: "pargo", name: "Pargo", color: "#e06a5a", min: 20, max: 50 },
  { id: "bagre", name: "Bagre", color: "#6b6a5a", min: 25, max: 70 },
  { id: "trucha", name: "Trucha", color: "#c9a0b0", min: 20, max: 45 },
  { id: "guapote", name: "Guapote", color: "#5f8a5a", min: 20, max: 55 },
] as const;
export type FishId = (typeof FISHES)[number]["id"];
const POOLS: Record<FishSpot, FishId[]> = { muelle: ["mojarra", "tilapia", "carpa"], rocas: ["robalo", "pargo", "bagre"], bote: ["trucha", "guapote", "robalo"] };
export const CASTS = 3;
/** Qué pica en ese lugar con esa carnada: la carnada favorece a uno de los tres. */
export function biteOf(day: string, cast: number, spot: FishSpot, bait: Bait) {
  const r = rng(`pesca:${day}:${cast}:${spot}:${bait}`);
  const pool = POOLS[spot];
  const fav = BAITS.findIndex((b) => b.id === bait);
  const roll = r();
  const id = roll < 0.6 ? pool[fav] : pool[(fav + 1 + Math.floor(r() * 2)) % 3];
  const f = FISHES.find((x) => x.id === id)!;
  return { id, size: Math.round(f.min + r() * (f.max - f.min)), wait: 1400 + Math.floor(r() * 2400) };
}
export const fishSpotsFor = (id: FishId) => FISH_SPOTS.filter((s) => POOLS[s.id].includes(id)).map((s) => s.name);
export const PULL_MS = 1100;
export const FISH_COINS = 3;
export const fishCoins = (caught: number, fresh: number) => FISH_COINS + caught + fresh * 2;
export interface Fishing { last?: string; trips?: number; best?: Partial<Record<FishId, number>> }

// ── Planetario ──────────────────────────────────────────────────────

export const PLANETS = [
  { id: "mercurio", name: "Mercurio", color: "#a9a29a", r: 5, fact: "Es el planeta más cerca del Sol y el más pequeño.", q: "¿Cuál es el planeta más cerca del Sol?", a: ["Mercurio", "Marte", "Neptuno"] },
  { id: "venus", name: "Venus", color: "#e6c27a", r: 8, fact: "Es el planeta más caliente: sus nubes guardan el calor como una cobija.", q: "¿Por qué Venus es tan caliente?", a: ["Sus nubes guardan el calor", "Tiene volcanes de chocolate", "Está hecho de fuego"] },
  { id: "tierra", name: "La Tierra", color: "#3f8ee0", r: 8, fact: "Es nuestra casa, el único planeta que conocemos con agua líquida y seres vivos.", q: "¿Qué tiene la Tierra que no conocemos en otros planetas?", a: ["Agua líquida y vida", "Anillos", "Dos lunas"] },
  { id: "marte", name: "Marte", color: "#d6653d", r: 6, fact: "Se ve rojo porque su suelo tiene mucho óxido, como un clavo viejo.", q: "¿De qué color se ve Marte?", a: ["Rojo", "Azul", "Verde"] },
  { id: "jupiter", name: "Júpiter", color: "#d9a066", r: 16, fact: "Es el más grande: dentro cabrían más de mil Tierras.", q: "¿Cuál es el planeta más grande?", a: ["Júpiter", "Venus", "Mercurio"] },
  { id: "saturno", name: "Saturno", color: "#e8d08a", r: 14, fact: "Sus anillos están hechos de pedazos de hielo y roca.", q: "¿De qué están hechos los anillos de Saturno?", a: ["Hielo y roca", "Arcoíris", "Nubes de algodón"] },
  { id: "urano", name: "Urano", color: "#8fd0d8", r: 11, fact: "Gira acostado, como una pelota rodando por el suelo.", q: "¿Cómo gira Urano?", a: ["Acostado", "Al revés y saltando", "No gira"] },
  { id: "neptuno", name: "Neptuno", color: "#3f5fd6", r: 11, fact: "Es el más lejano y tiene los vientos más fuertes del sistema solar.", q: "¿Qué tiene Neptuno?", a: ["Los vientos más fuertes", "Una playa", "Árboles azules"] },
] as const;
export type PlanetId = (typeof PLANETS)[number]["id"];
export const PLANETS_PER_VISIT = 3;
/** Los planetas de hoy: primero los que no has visto, en orden desde el Sol. */
export function planetsToday(day: string, seen: Partial<Record<PlanetId, number>> = {}) {
  const fresh = PLANETS.filter((p) => !(seen[p.id] ?? 0));
  const pool = fresh.length >= PLANETS_PER_VISIT ? fresh : [...fresh, ...shuffle(PLANETS.filter((p) => !fresh.includes(p)), rng(`planetas:${day}`))];
  return pool.slice(0, PLANETS_PER_VISIT);
}
export const PLANET_COINS = 3;
export const planetCoins = (right: number, fresh: number) => PLANET_COINS + right + fresh;
export interface Planetarium { last?: string; visits?: number; seen?: Partial<Record<PlanetId, number>> }

// ── Programa a Mochito ──────────────────────────────────────────────

export type Cmd = "F" | "L" | "R";
export const CMD_NAMES: Record<Cmd, string> = { F: "Avanza", L: "Gira a la izquierda", R: "Gira a la derecha" };
export const PROG_ROUNDS = 5;
export const progSpec = (l: Lvl) => (l === "facil" ? { n: 4, rocks: 3, min: 3, slack: 3 } : l === "normal" ? { n: 5, rocks: 6, min: 5, slack: 2 } : { n: 6, rocks: 9, min: 7, slack: 1 });
const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];
export interface ProgState { at: number; dir: number }
/** Un paso del programa. `crash` si choca con una roca o se sale. */
export function step(s: ProgState, c: Cmd, n: number, rocks: boolean[]): ProgState & { crash?: boolean } {
  if (c === "L") return { at: s.at, dir: (s.dir + 3) % 4 };
  if (c === "R") return { at: s.at, dir: (s.dir + 1) % 4 };
  const r = Math.floor(s.at / n) + DR[s.dir], col = (s.at % n) + DC[s.dir];
  if (r < 0 || r >= n || col < 0 || col >= n || rocks[r * n + col]) return { ...s, crash: true };
  return { at: r * n + col, dir: s.dir };
}
export function runProgram(prog: Cmd[], start: ProgState, n: number, rocks: boolean[], bone: number) {
  const trail: ProgState[] = [start];
  let s = start;
  for (const c of prog) {
    const nx = step(s, c, n, rocks);
    if (nx.crash) return { trail, end: "choque" as const };
    s = { at: nx.at, dir: nx.dir };
    trail.push(s);
    if (s.at === bone) return { trail, end: "hueso" as const };
  }
  return { trail, end: "corto" as const };
}
export function progSolve(n: number, rocks: boolean[], start: ProgState, bone: number) {
  const key = (s: ProgState) => s.at * 4 + s.dir;
  const dist = new Map([[key(start), 0]]);
  let fr = [start];
  while (fr.length) {
    const nx: ProgState[] = [];
    for (const s of fr) {
      if (s.at === bone) return dist.get(key(s))!;
      for (const c of ["F", "L", "R"] as Cmd[]) {
        const t = step(s, c, n, rocks);
        if (t.crash) continue;
        const k = key(t);
        if (!dist.has(k)) { dist.set(k, dist.get(key(s))! + 1); nx.push({ at: t.at, dir: t.dir }); }
      }
    }
    fr = nx;
  }
  return -1;
}
export function progMake(rnd: () => number, l: Lvl) {
  const { n, rocks: k, min, slack } = progSpec(l);
  for (let t = 0; t < 3000; t++) {
    const rocks = Array(n * n).fill(false) as boolean[];
    for (const i of shuffle(Array.from({ length: n * n }, (_, j) => j), rnd).slice(0, k)) rocks[i] = true;
    const free = rocks.map((x, i) => (x ? -1 : i)).filter((i) => i >= 0);
    const start = { at: free[Math.floor(rnd() * free.length) % free.length], dir: 1 };
    const bone = free[Math.floor(rnd() * free.length) % free.length];
    if (bone === start.at) continue;
    const best = progSolve(n, rocks, start, bone);
    if (best >= min) return { n, rocks, start, bone, best, max: best + slack };
  }
  return { n, rocks: Array(n * n).fill(false) as boolean[], start: { at: 0, dir: 1 }, bone: n - 1, best: n - 1, max: n + 2 };
}

// ── ¿Qué cambió? ────────────────────────────────────────────────────

export const CHANGE_ROUNDS = 8;
export const changeSpec = (l: Lvl) => (l === "facil" ? { items: 4, ms: 3500 } : l === "normal" ? { items: 6, ms: 3000 } : { items: 8, ms: 2500 });
export const THING_COUNT = 14;
export interface ChangeRound { before: number[]; after: (number | null)[]; kind: "falta" | "nuevo"; spot: number; options: number[] }
/** Unas cosas en su lugar; luego una desaparece (falta) o se cambia por otra (nuevo). */
export function changeMake(rnd: () => number, l: Lvl): ChangeRound {
  const { items } = changeSpec(l);
  const pick = shuffle(Array.from({ length: THING_COUNT }, (_, i) => i), rnd);
  const before = pick.slice(0, items);
  const spot = Math.floor(rnd() * items) % items;
  const kind: ChangeRound["kind"] = l === "facil" || rnd() < 0.5 ? "falta" : "nuevo";
  const after: (number | null)[] = [...before];
  if (kind === "falta") after[spot] = null;
  else after[spot] = pick[items];
  const options = kind === "falta" ? shuffle([before[spot], ...shuffle(before.filter((_, i) => i !== spot), rnd).slice(0, 3)], rnd) : [];
  return { before, after, kind, spot, options };
}

// ── Rimas ───────────────────────────────────────────────────────────

export const RHYMES = [
  ["GATO", "PATO", "ZAPATO", "PLATO", "RATO"],
  ["RATÓN", "BALÓN", "CAMIÓN", "MELÓN", "BOTÓN", "CORAZÓN"],
  ["SILLA", "ARDILLA", "RODILLA", "SEMILLA", "VAINILLA"],
  ["MESA", "FRESA", "PRINCESA", "SORPRESA"],
  ["OLA", "BOLA", "COLA", "CARACOLA"],
  ["GALLINA", "COCINA", "PISCINA", "MANDARINA", "GOLOSINA"],
  ["GALLETA", "MALETA", "PALETA", "BICICLETA", "CAMISETA"],
  ["ESTRELLA", "BOTELLA", "HUELLA", "BELLA"],
  ["HUESO", "QUESO", "BESO", "PESO"],
  ["LUNA", "CUNA", "TUNA", "ACEITUNA"],
  ["SOMBRERO", "CARTERO", "PANADERO", "BOMBERO", "JARDINERO"],
  ["CAMA", "RAMA", "LLAMA", "PIJAMA"],
] as const;
export const RHYME_ROUNDS = 8;
export interface RhymeRound { word: string; options: string[]; ok: number }
export function rhymeMake(rnd: () => number, l: Lvl): RhymeRound {
  const g = Math.floor(rnd() * RHYMES.length) % RHYMES.length;
  const [word, right] = shuffle([...RHYMES[g]], rnd);
  const n = l === "dificil" ? 3 : 2;
  const others = shuffle(RHYMES.filter((_, i) => i !== g).flatMap((x) => [...x]), rnd).slice(0, n);
  const options = shuffle([right, ...others], rnd);
  return { word, options, ok: options.indexOf(right) };
}

// ── Fracciones de pizza ─────────────────────────────────────────────

export const FRACTION_ROUNDS = 8;
const DEN_NAME: Record<number, [string, string]> = { 2: ["medio", "medios"], 3: ["tercio", "tercios"], 4: ["cuarto", "cuartos"], 6: ["sexto", "sextos"], 8: ["octavo", "octavos"] };
const NUM_WORD = ["cero", "un", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho"];
/** «tres cuartos», «un medio» (la mitad). */
export function fractionWords(num: number, den: number) {
  if (num === den) return "la pizza entera";
  if (num === 1 && den === 2) return "un medio (la mitad)";
  return `${NUM_WORD[num]} ${DEN_NAME[den][num === 1 ? 0 : 1]}`;
}
export interface FractionRound { den: number; left: number; kind: "queda" | "mas"; other?: { den: number; left: number }; options: { num: number; den: number }[]; ok: number }
const dens = (l: Lvl) => (l === "facil" ? [2, 4] : l === "normal" ? [2, 3, 4, 6] : [3, 4, 6, 8]);
export function fractionMake(rnd: () => number, l: Lvl): FractionRound {
  const ds = dens(l);
  const pick = () => { const den = ds[Math.floor(rnd() * ds.length) % ds.length]; return { den, left: 1 + (Math.floor(rnd() * (den - 1)) % (den - 1)) }; };
  const a = pick();
  if (l !== "facil" && rnd() < 0.35) {
    let b = pick();
    let guard = 0;
    while (b.left / b.den === a.left / a.den && guard++ < 20) b = pick();
    if (b.left / b.den !== a.left / a.den) {
      const options = [{ num: a.left, den: a.den }, { num: b.left, den: b.den }];
      return { ...a, kind: "mas", other: b, options, ok: a.left / a.den > b.left / b.den ? 0 : 1 };
    }
  }
  const opts = [{ num: a.left, den: a.den }];
  const cands = shuffle([{ num: a.den - a.left, den: a.den }, { num: a.left, den: a.den + (a.den === 8 ? -2 : 2) }, { num: Math.min(a.left + 1, a.den - 1), den: a.den }, { num: Math.max(1, a.left - 1), den: a.den }], rnd);
  const fits = (c: { num: number; den: number }) => c.num >= 1 && c.num < c.den && DEN_NAME[c.den] && !opts.some((o) => o.num * c.den === c.num * o.den);
  for (const c of cands) { if (opts.length >= 3) break; if (fits(c)) opts.push(c); }
  for (let g = 0; opts.length < 3 && g < 50; g++) { const c = pick(); const o = { num: c.left, den: c.den }; if (fits(o)) opts.push(o); }
  for (let den = 3; opts.length < 3 && den <= 8; den++) { const o = { num: 1, den }; if (fits(o)) opts.push(o); }
  const options = shuffle(opts, rnd);
  return { ...a, kind: "queda", options, ok: options.findIndex((o) => o.num === a.left && o.den === a.den) };
}
