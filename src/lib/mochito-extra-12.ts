import { rng, shuffle } from "./game/engine";

// Más de Mochito: el circo, la feria de ciencias, el mural y el circuito de agilidad,
// y la lógica de cuatro juegos (rompe bloques, inunda de color, suma diez y ¿qué sigue?). Lógica pura.

type Lvl = "facil" | "normal" | "dificil";
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// ── Ir al circo ─────────────────────────────────────────────────────

export const JUGGLE_COLORS = [
  { id: "roja", color: "#d6453d" },
  { id: "amarilla", color: "#f6c744" },
  { id: "azul", color: "#3f74c4" },
  { id: "verde", color: "#4a9a5b" },
] as const;
/** El orden en que el payaso lanza las pelotas hoy (cinco lanzamientos). */
export const juggleOf = (day: string) => { const r = rng(`circo:${day}`); return Array.from({ length: 5 }, () => Math.floor(r() * 4) % 4); };
/** El equilibrista: dónde está la barra en cada momento (0 a 1, el centro es 0.5) si nadie la toca. */
export const wobble = (t: number, seed: number) => 0.5 + 0.28 * Math.sin(t / 650 + seed) + 0.12 * Math.sin(t / 270 + seed * 2);
export const BALANCE_MS = 6000;
export const BALANCE_SAFE = 0.3;
/** El aplauso: el reflector pasa por los artistas; aplaudir cuando ilumina al que está en medio. */
export const spotOf = (t: number) => (t % 2400) / 2400;
export const spotHit = (t: number) => { const p = spotOf(t); return p > 0.4 && p < 0.6; };
export const CIRCUS_COINS = 4;
export interface Circus { last?: string; shows?: number; stars?: number; perfect?: number }

// ── Feria de ciencias ───────────────────────────────────────────────

export const EXPERIMENTS = [
  {
    id: "flotar", name: "¿Flota o se hunde?", color: "#3f74c4",
    qs: [
      { q: "Un corcho", a: ["Flota", "Se hunde"], ok: 0, why: "El corcho tiene aire por dentro y pesa poquito para su tamaño." },
      { q: "Una piedra", a: ["Flota", "Se hunde"], ok: 1, why: "La piedra es muy pesada para su tamaño." },
      { q: "Una manzana", a: ["Flota", "Se hunde"], ok: 0, why: "La manzana tiene aire entre sus células, por eso flota." },
    ],
  },
  {
    id: "colores", name: "Mezcla de colores", color: "#f08a24",
    qs: [
      { q: "Rojo + amarillo", a: ["Naranja", "Verde", "Morado"], ok: 0, why: "Rojo y amarillo hacen naranja, como una mandarina." },
      { q: "Azul + amarillo", a: ["Rosado", "Verde", "Café"], ok: 1, why: "Azul y amarillo hacen verde, como las hojas." },
      { q: "Rojo + azul", a: ["Morado", "Gris", "Naranja"], ok: 0, why: "Rojo y azul hacen morado, como las uvas." },
    ],
  },
  {
    id: "iman", name: "¿Lo atrae el imán?", color: "#d6453d",
    qs: [
      { q: "Un clip de metal", a: ["Sí", "No"], ok: 0, why: "Los clips son de hierro y el imán atrae al hierro." },
      { q: "Un lápiz de madera", a: ["Sí", "No"], ok: 1, why: "La madera no tiene hierro, así que el imán no la jala." },
      { q: "Un clavo", a: ["Sí", "No"], ok: 0, why: "El clavo es de hierro: se pega al imán." },
    ],
  },
  {
    id: "volcan", name: "El volcán de espuma", color: "#8a5a2e",
    qs: [
      { q: "Bicarbonato + vinagre", a: ["Sale espuma", "No pasa nada"], ok: 0, why: "Se juntan y hacen burbujas de gas: ¡erupción de espuma!" },
      { q: "Bicarbonato + agua", a: ["Sale espuma", "No pasa nada"], ok: 1, why: "Con agua solo se disuelve; hace falta algo ácido como el vinagre." },
      { q: "Más vinagre", a: ["Más espuma", "Menos espuma"], ok: 0, why: "Más vinagre hace más gas, y más espuma." },
    ],
  },
  {
    id: "plantas", name: "¿Qué necesita una planta?", color: "#4a9a5b",
    qs: [
      { q: "Una planta en un cuarto oscuro", a: ["Crece verde", "Se pone pálida"], ok: 1, why: "Sin luz no puede hacer su comida y se pone amarillenta." },
      { q: "Una planta sin agua por días", a: ["Se marchita", "Crece más"], ok: 0, why: "Las plantas toman agua por las raíces; sin ella se marchitan." },
      { q: "Una planta junto a la ventana", a: ["Se inclina a la luz", "Se aleja de la luz"], ok: 0, why: "Las plantas se inclinan hacia donde viene la luz." },
    ],
  },
  {
    id: "sombras", name: "Luz y sombras", color: "#8a63c9",
    qs: [
      { q: "La linterna muy cerca de la mano", a: ["Sombra grande", "Sombra chica"], ok: 0, why: "Cerca de la luz, la mano tapa más luz y la sombra crece." },
      { q: "Un vaso de vidrio claro", a: ["Sombra oscura", "Sombra clarita"], ok: 1, why: "El vidrio deja pasar casi toda la luz." },
      { q: "Al mediodía, con el sol arriba", a: ["Sombra corta", "Sombra larga"], ok: 0, why: "Con el sol en lo alto, las sombras quedan cortitas." },
    ],
  },
] as const;
export type ExperimentId = (typeof EXPERIMENTS)[number]["id"];
/** El experimento de hoy: primero uno que no has hecho. */
export function experimentOf(day: string, done: string[]) {
  const r = rng(`ciencia:${day}`);
  const fresh = shuffle(EXPERIMENTS.filter((e) => !done.includes(e.id)), r);
  return fresh[0] ?? shuffle([...EXPERIMENTS], r)[0];
}
export const ribbonOf = (right: number) => (right >= 3 ? { id: "azul", name: "Listón azul", color: "#3f74c4" } : right === 2 ? { id: "rojo", name: "Listón rojo", color: "#d6453d" } : { id: "amarillo", name: "Listón amarillo", color: "#f6c744" });
export const SCIENCE_COINS = 4;
export interface Science { last?: string; fairs?: number; done?: Partial<Record<ExperimentId, number>>; blue?: number }

// ── Pintar un mural ─────────────────────────────────────────────────

export const MURAL_PANELS = 6;
export const PAINTS = ["#d6453d", "#f08a24", "#f6c744", "#4a9a5b", "#3f74c4", "#8a63c9", "#ef7fa6", "#8a5a2e", "#ffffff", "#2b2622"] as const;
export const PAINT_NAMES = ["rojo", "naranja", "amarillo", "verde", "azul", "morado", "rosado", "café", "blanco", "negro"] as const;
/** Las plantillas del mural: cada una tiene sus partes para pintar. */
export const TEMPLATES = [
  { id: "sol", name: "Sol y nubes", parts: ["cielo", "sol", "nube", "pasto"] },
  { id: "casa", name: "Casita", parts: ["pared", "techo", "puerta", "ventana"] },
  { id: "arbol", name: "Árbol", parts: ["copa", "tronco", "manzanas", "pasto"] },
  { id: "flor", name: "Flor", parts: ["pétalos", "centro", "tallo", "fondo"] },
  { id: "mochito", name: "Mochito", parts: ["cara", "orejas", "nariz", "fondo"] },
  { id: "arcoiris", name: "Arcoíris", parts: ["arco de afuera", "arco del medio", "arco de adentro", "cielo"] },
] as const;
export type TemplateId = (typeof TEMPLATES)[number]["id"];
export interface MuralPanel { tpl: TemplateId; colors: number[] }
export interface Mural { last?: string; panels?: MuralPanel[]; walls?: number }
export const MURAL_COINS = 4;
/** Dónde va el panel de hoy: el siguiente hueco; con la pared llena, empieza una pared nueva. */
export const nextPanel = (m: Mural | undefined) => ((m?.panels?.length ?? 0) >= MURAL_PANELS ? 0 : m?.panels?.length ?? 0);
/** ¿Está pintado todo? */
export const panelDone = (tpl: TemplateId, colors: (number | null)[]) => colors.length === TEMPLATES.find((t) => t.id === tpl)!.parts.length && colors.every((c) => c !== null && c >= 0);

// ── Circuito de agilidad ────────────────────────────────────────────

export const OBSTACLES = [
  { id: "tunel", name: "Túnel", zone: 0.22 },
  { id: "salto", name: "Valla", zone: 0.18 },
  { id: "zigzag", name: "Zigzag", zone: 0.16 },
  { id: "rampa", name: "Rampa", zone: 0.2 },
  { id: "aro", name: "Aro", zone: 0.14 },
] as const;
/** El circuito de hoy: seis obstáculos y lo rápido que se mueve la marca en cada uno. */
export function courseOf(day: string) {
  const r = rng(`agilidad:${day}`);
  return Array.from({ length: 6 }, (_, i) => ({ ob: OBSTACLES[Math.floor(r() * OBSTACLES.length) % OBSTACLES.length], speed: 900 + Math.floor(r() * 500) - i * 40, center: 0.35 + r() * 0.3 }));
}
/** Dónde va la marca (0 a 1, ida y vuelta). */
export const markAt = (t: number, speed: number) => { const p = (t % (2 * speed)) / speed; return p <= 1 ? p : 2 - p; };
/** Qué tan bien saltó: perfecto en el centro de la zona, bien dentro, y si no, tropezón. */
export function jumpGrade(pos: number, center: number, zone: number) {
  const d = Math.abs(pos - center);
  return d <= zone * 0.25 ? "perfecto" : d <= zone / 2 ? "bien" : "tropezon";
}
export const courseTime = (grades: string[]) => Math.round((18 + grades.reduce((s, g) => s + (g === "perfecto" ? -0.6 : g === "bien" ? 0 : 3), 0)) * 10) / 10;
export const AGILITY_COINS = 4;
export interface Agility { last?: string; runs?: number; best?: number; clean?: number }

// ── Rompe bloques ───────────────────────────────────────────────────

export const brickSpec = (l: Lvl) => (l === "facil" ? { rows: 3, cols: 7, speed: 0.55, paddle: 0.26 } : l === "normal" ? { rows: 4, cols: 8, speed: 0.7, paddle: 0.22 } : { rows: 5, cols: 8, speed: 0.85, paddle: 0.18 });
export interface Ball { x: number; y: number; vx: number; vy: number }
export const BALL_R = 0.018;
export const BRICK_TOP = 0.1;
export const BRICK_H = 0.05;
export const PADDLE_Y = 0.92;
/** Avanza la pelota `dt` segundos: rebota en paredes, tabla y bloques. Todo en un tablero de 1×1. */
export function brickStep(b: Ball, dt: number, paddleX: number, paddleW: number, bricks: boolean[], rows: number, cols: number) {
  let { x, y, vx, vy } = b;
  const hit: number[] = [];
  x += vx * dt; y += vy * dt;
  if (x < BALL_R) { x = BALL_R; vx = Math.abs(vx); }
  if (x > 1 - BALL_R) { x = 1 - BALL_R; vx = -Math.abs(vx); }
  if (y < BALL_R) { y = BALL_R; vy = Math.abs(vy); }
  if (vy > 0 && y + BALL_R >= PADDLE_Y && y + BALL_R <= PADDLE_Y + 0.04 && x >= paddleX - paddleW / 2 - BALL_R && x <= paddleX + paddleW / 2 + BALL_R) {
    const off = (x - paddleX) / (paddleW / 2);
    const sp = Math.hypot(vx, vy);
    const ang = Math.max(-1.1, Math.min(1.1, off * 1.05));
    vx = sp * Math.sin(ang); vy = -sp * Math.cos(ang); y = PADDLE_Y - BALL_R;
  }
  const bw = 1 / cols;
  const r = Math.floor((y - BRICK_TOP) / BRICK_H), c = Math.floor(x / bw);
  if (r >= 0 && r < rows && c >= 0 && c < cols && bricks[r * cols + c]) {
    hit.push(r * cols + c);
    const pr = Math.floor((b.y - BRICK_TOP) / BRICK_H), pc = Math.floor(b.x / bw);
    if (pr !== r) { vy = -vy; y = b.y; } else if (pc !== c) { vx = -vx; x = b.x; } else vy = -vy;
  }
  return { ball: { x, y, vx, vy }, hit, lost: y > 1 + BALL_R };
}
export const brickScore = (broken: number, total: number, lives: number) => clamp01((broken / total) * 0.85 + (broken === total ? 0.05 * lives : 0));

// ── Inunda de color ─────────────────────────────────────────────────

export const FLOOD_COLORS = ["#d6453d", "#f6c744", "#3f74c4", "#4a9a5b", "#ef7fa6", "#8a63c9"];
export const FLOOD_NAMES = ["rojo", "amarillo", "azul", "verde", "rosado", "morado"];
export const floodSpec = (l: Lvl) => (l === "facil" ? { n: 8, colors: 4, slack: 4 } : l === "normal" ? { n: 10, colors: 5, slack: 3 } : { n: 12, colors: 6, slack: 2 });
/** Las casillas pegadas a la esquina de arriba que ya son del mismo color. */
export function floodRegion(b: number[], n: number) {
  const c0 = b[0];
  const seen = new Set([0]);
  const st = [0];
  while (st.length) {
    const i = st.pop()!;
    const r = Math.floor(i / n), c = i % n;
    for (const j of [r > 0 ? i - n : -1, r < n - 1 ? i + n : -1, c > 0 ? i - 1 : -1, c < n - 1 ? i + 1 : -1]) if (j >= 0 && !seen.has(j) && b[j] === c0) { seen.add(j); st.push(j); }
  }
  return seen;
}
/** Pinta la mancha de la esquina con otro color. */
export function floodFill(b: number[], n: number, color: number) {
  if (b[0] === color) return b;
  const reg = floodRegion(b, n);
  return b.map((v, i) => (reg.has(i) ? color : v));
}
export const floodDone = (b: number[]) => b.every((v) => v === b[0]);
/** Cuántos pasos usa alguien que siempre escoge el color que más crece (para poner el límite). */
export function floodGreedy(b0: number[], n: number, colors: number) {
  let b = b0, steps = 0;
  while (!floodDone(b) && steps < 200) {
    let best = b, size = -1;
    for (let c = 0; c < colors; c++) {
      if (c === b[0]) continue;
      const nb = floodFill(b, n, c);
      const s = floodRegion(nb, n).size;
      if (s > size) { size = s; best = nb; }
    }
    b = best; steps++;
  }
  return steps;
}
export function floodMake(rnd: () => number, n: number, colors: number, slack: number) {
  const board = Array.from({ length: n * n }, () => Math.floor(rnd() * colors) % colors);
  return { board, limit: floodGreedy(board, n, colors) + slack };
}
export const floodScore = (moves: number, limit: number, won: boolean) => (won ? clamp01(0.7 + 0.1 * (limit - moves)) : 0.15);

// ── Suma diez ───────────────────────────────────────────────────────

export const sumSpec = (l: Lvl) => (l === "facil" ? { cols: 5, rows: 7, every: 9000, goal: 15, start: 3 } : l === "normal" ? { cols: 6, rows: 8, every: 7000, goal: 22, start: 3 } : { cols: 6, rows: 8, every: 5000, goal: 30, start: 4 });
/** Una fila nueva de números del 1 al 9. */
export const sumRow = (rnd: () => number, cols: number) => Array.from({ length: cols }, () => 1 + (Math.floor(rnd() * 9) % 9));
/** Las columnas crecen desde abajo: cada columna es una pila (el primero está abajo). */
export function sumPush(colsArr: number[][], row: number[]) { return colsArr.map((col, i) => [row[i], ...col]); }
export const sumOver = (colsArr: number[][], rows: number) => colsArr.some((c) => c.length > rows);
export const sumScore = (cleared: number, goal: number) => clamp01(cleared / goal);

// ── ¿Qué sigue? ─────────────────────────────────────────────────────

export const SHAPES = ["círculo", "cuadrado", "triángulo", "estrella", "corazón"] as const;
export const SHAPE_COLORS = ["#d6453d", "#3f74c4", "#f6c744", "#4a9a5b", "#8a63c9"];
export type Item = { kind: "fig"; shape: number; color: number } | { kind: "num"; v: number } | { kind: "dots"; v: number };
export interface Pattern { seq: Item[]; options: Item[]; ok: number; why: string }
const itemKey = (it: Item) => (it.kind === "fig" ? `f${it.shape}-${it.color}` : `${it.kind}${it.v}`);
/** Una serie con su respuesta y dos o tres opciones que no son. */
export function patternMake(rnd: () => number, l: Lvl): Pattern {
  const pick = (k: number) => Math.floor(rnd() * k) % k;
  const kinds = l === "facil" ? ["ab", "abc", "count"] : l === "normal" ? ["ab", "abc", "aab", "plus", "count", "minus"] : ["aab", "abc", "plus", "minus", "double", "shapecolor", "abba"];
  const kind = kinds[pick(kinds.length)];
  let seq: Item[] = [], next: Item, why = "";
  const fig = (shape: number, color: number): Item => ({ kind: "fig", shape, color });
  if (kind === "ab" || kind === "abc" || kind === "aab" || kind === "abba") {
    const base = shuffle([0, 1, 2, 3, 4], rnd);
    const unit = kind === "ab" ? [0, 1] : kind === "abc" ? [0, 1, 2] : kind === "aab" ? [0, 0, 1] : [0, 1, 1, 0];
    const len = unit.length * 2 + (l === "facil" ? 0 : 1);
    const all = Array.from({ length: len + 1 }, (_, i) => unit[i % unit.length]).map((k) => fig(base[k], base[k]));
    seq = all.slice(0, len); next = all[len];
    why = "Las figuras se repiten en el mismo orden.";
  } else if (kind === "shapecolor") {
    const sh = shuffle([0, 1, 2, 3, 4], rnd).slice(0, 2), co = shuffle([0, 1, 2, 3, 4], rnd).slice(0, 3);
    const all = Array.from({ length: 7 }, (_, i) => fig(sh[i % 2], co[i % 3]));
    seq = all.slice(0, 6); next = all[6];
    why = "La figura cambia de dos en dos y el color de tres en tres.";
  } else if (kind === "count") {
    const s = 1 + pick(2);
    const all = Array.from({ length: 5 }, (_, i) => ({ kind: "dots", v: s + i }) as Item);
    seq = all.slice(0, 4); next = all[4];
    why = "Cada vez hay un puntito más.";
  } else if (kind === "plus") {
    const st = l === "dificil" ? 2 + pick(4) : 2 + pick(2), s = 1 + pick(5);
    const all = Array.from({ length: 5 }, (_, i) => ({ kind: "num", v: s + st * i }) as Item);
    seq = all.slice(0, 4); next = all[4];
    why = `Cada número es ${st} más que el anterior.`;
  } else if (kind === "minus") {
    const st = 1 + pick(l === "dificil" ? 4 : 2), s = 20 + pick(10);
    const all = Array.from({ length: 5 }, (_, i) => ({ kind: "num", v: s - st * i }) as Item);
    seq = all.slice(0, 4); next = all[4];
    why = `Cada número es ${st} menos que el anterior.`;
  } else {
    const s = 1 + pick(3);
    const all = Array.from({ length: 5 }, (_, i) => ({ kind: "num", v: s * 2 ** i }) as Item);
    seq = all.slice(0, 4); next = all[4];
    why = "Cada número es el doble del anterior.";
  }
  const wrong: Item[] = [];
  const nOpt = l === "facil" ? 3 : 4;
  for (let tries = 0; wrong.length < nOpt - 1 && tries < 50; tries++) {
    let w: Item;
    if (next.kind === "fig") { const sh = pick(5); w = fig(sh, kind === "shapecolor" ? pick(5) : sh); }
    else w = { kind: next.kind, v: Math.max(1, next.v + [-2, -1, 1, 2, 3][pick(5)] * (kind === "double" ? Math.max(1, next.v / 4) : 1)) };
    if (itemKey(w) !== itemKey(next) && !wrong.some((x) => itemKey(x) === itemKey(w))) wrong.push(w);
  }
  const options = shuffle([next, ...wrong], rnd);
  return { seq, options, ok: options.findIndex((o) => itemKey(o) === itemKey(next)), why };
}
export const PATTERNS = 8;
