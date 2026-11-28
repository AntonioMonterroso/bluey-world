import { rng, shuffle } from "./game/engine";

// Más de Mochito: la biblioteca, el museo de dinosaurios, el acuario y el día de nieve,
// y la lógica de cuatro juegos (empuja las cajas, charcos escondidos, ordena las pelotas e islas y puentes). Lógica pura.

type Lvl = "facil" | "normal" | "dificil";
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// ── Ir a la biblioteca ──────────────────────────────────────────────

export const SHELVES = [
  { id: "rojo", name: "rojo", color: "#d6453d" },
  { id: "azul", name: "azul", color: "#3f74c4" },
  { id: "verde", name: "verde", color: "#4a9a5b" },
  { id: "amarillo", name: "amarillo", color: "#e8b730" },
] as const;
export const SLOTS = 6;
export const BOOKS = [
  { id: "luna", title: "La Luna que no quería dormir", shelf: 1, num: 4, pages: ["Cada noche, la Luna bostezaba… y se negaba a cerrar los ojos.", "Las estrellas le cantaron, el búho le contó un chiste y nada.", "Al final se acurrucó en una nube y dijo: «Cinco minutitos más»."] },
  { id: "pato", title: "El pato que quería ser bombero", shelf: 0, num: 2, pages: ["Pato practicaba con su manguera de juguete todos los días.", "Un día el estanque se llenó de hojas secas y nadie sabía qué hacer.", "Pato sopló, chapoteó y las hojas se fueron flotando. ¡Héroe del estanque!"] },
  { id: "volcan", title: "Mi abuela y el volcán", shelf: 2, num: 5, pages: ["La abuela de Sofía vive cerca de un volcán que echa humito.", "Juntas subieron hasta un mirador con una mochila llena de pan dulce.", "Desde arriba, el pueblo se veía chiquito, como de juguete."] },
  { id: "robot", title: "Un robot en la cocina", shelf: 3, num: 1, pages: ["Bip-Bop quería ayudar a hacer tortillas.", "La primera le salió cuadrada; la segunda, con forma de estrella.", "«No importa la forma», dijo papá, «saben a cariño»."] },
  { id: "tortuga", title: "La tortuga viajera", shelf: 1, num: 6, pages: ["Tula salió de su laguna a conocer el mar.", "Tardó tres semanas, se hizo amiga de un cangrejo y de una gaviota.", "Cuando llegó, el mar la saludó con una ola chiquita."] },
  { id: "sombrero", title: "El sombrero de colores", shelf: 0, num: 5, pages: ["Andrés encontró un sombrero que cambiaba de color con su humor.", "Rojo cuando se enojaba, azul cuando estaba tranquilo.", "Aprendió a respirar hondo para ponerlo verdecito, su color favorito."] },
  { id: "semilla", title: "La semilla más chiquita", shelf: 2, num: 1, pages: ["En el huerto había una semilla tan chiquita que nadie la veía.", "La regaron igual que a las otras, con paciencia.", "¡Y salió el girasol más alto de todo el barrio!"] },
  { id: "nube", title: "Nube y su paraguas", shelf: 3, num: 3, pages: ["Nube siempre llovía sin querer cuando se reía.", "Así que se compró un paraguas para no mojar a nadie.", "Pero las flores le pidieron: «¡Ríete más, por favor!»."] },
] as const;
export type BookId = (typeof BOOKS)[number]["id"];
export const LIBRARY_COINS = 4;
export const RETURNS = 3;
/** El libro de hoy (primero los que no has leído) y tres libros del carrito para regresar a su lugar. */
export function libraryOf(day: string, read: string[]) {
  const r = rng(`biblio:${day}`);
  const fresh = shuffle(BOOKS.filter((b) => !read.includes(b.id)), r);
  const book = fresh[0] ?? shuffle([...BOOKS], r)[0];
  const spots: { shelf: number; num: number }[] = [];
  for (let s = 0; s < SHELVES.length; s++) for (let n = 1; n <= SLOTS; n++) if (!(s === book.shelf && n === book.num)) spots.push({ shelf: s, num: n });
  return { book, returns: shuffle(spots, r).slice(0, RETURNS) };
}
export interface Library { last?: string; visits?: number; read?: Partial<Record<BookId, number>>; neat?: number }

// ── Museo de dinosaurios ────────────────────────────────────────────

export const DINOS = [
  { id: "trex", name: "Tiranosaurio", food: "carne", size: 12, legs: 2, extra: "dientes", clue: "Caminaba en dos patas y tenía dientes tan grandes como plátanos.", fact: "Sus bracitos eran cortos, pero muy fuertes." },
  { id: "triceratops", name: "Triceratops", food: "plantas", size: 9, legs: 4, extra: "cuernos", clue: "Tenía tres cuernos en la cara y un escudo detrás de la cabeza.", fact: "Su cabeza era una de las más grandes de todos los animales de tierra." },
  { id: "estegosaurio", name: "Estegosaurio", food: "plantas", size: 9, legs: 4, extra: "placas", clue: "Tenía placas en la espalda y púas en la punta de la cola.", fact: "Su cerebro era del tamaño de una nuez." },
  { id: "braquiosaurio", name: "Braquiosaurio", food: "plantas", size: 22, legs: 4, extra: "cuello", clue: "Tenía un cuello larguísimo para comer las hojas más altas.", fact: "Era tan alto como un edificio de cuatro pisos." },
  { id: "velociraptor", name: "Velociraptor", food: "carne", size: 2, legs: 2, extra: "garra", clue: "Era chiquito como un pavo, tenía plumas y una garra curva en cada pie.", fact: "Corría rapidísimo y cazaba en grupo." },
  { id: "anquilosaurio", name: "Anquilosaurio", food: "plantas", size: 8, legs: 4, extra: "mazo", clue: "Tenía la espalda acorazada y una cola con un mazo de hueso.", fact: "Su armadura era como la de una tortuga gigante." },
  { id: "espinosaurio", name: "Espinosaurio", food: "peces", size: 15, legs: 2, extra: "vela", clue: "Tenía una vela enorme en la espalda y pescaba en los ríos.", fact: "Era más largo que el tiranosaurio y le gustaba el agua." },
  { id: "parasaurolofo", name: "Parasaurolofo", food: "plantas", size: 10, legs: 2, extra: "cresta", clue: "Tenía una cresta larga en la cabeza que sonaba como trompeta.", fact: "Usaba su cresta para llamar a su manada." },
] as const;
export type DinoId = (typeof DINOS)[number]["id"];
export const MUSEUM_TODAY = 3;
export const MUSEUM_COINS = 4;
/** Los tres esqueletos de hoy (primero los que no conoces), cada uno con tres nombres para escoger. */
export function museumOf(day: string, seen: string[]) {
  const r = rng(`museo:${day}`);
  const fresh = shuffle(DINOS.filter((d) => !seen.includes(d.id)), r);
  const old = shuffle(DINOS.filter((d) => seen.includes(d.id)), r);
  return [...fresh, ...old].slice(0, MUSEUM_TODAY).map((d) => ({
    dino: d,
    options: shuffle([d.id, ...shuffle(DINOS.filter((x) => x.id !== d.id), r).slice(0, 2).map((x) => x.id)], r) as DinoId[],
  }));
}
export const dinoOf = (id: DinoId) => DINOS.find((d) => d.id === id)!;
export interface Museum { last?: string; visits?: number; seen?: Partial<Record<DinoId, number>> }

// ── Ir al acuario ───────────────────────────────────────────────────

export const FISH = [
  { id: "payaso", name: "Pez payaso", color: "#f08a24", kind: "pez", fact: "Vive entre los tentáculos de una anémona y no le pican." },
  { id: "cirujano", name: "Pez cirujano azul", color: "#3f74c4", kind: "pez", fact: "Cambia de color cuando duerme." },
  { id: "globo", name: "Pez globo", color: "#d9b25c", kind: "globo", fact: "Se infla como pelota cuando se asusta." },
  { id: "angel", name: "Pez ángel", color: "#f6c744", kind: "pez", fact: "Tiene la forma de una flecha y nada en pareja." },
  { id: "pulpo", name: "Pulpo", color: "#c4564d", kind: "pulpo", fact: "Tiene tres corazones y ocho brazos." },
  { id: "caballito", name: "Caballito de mar", color: "#e3893a", kind: "caballito", fact: "Se agarra de las plantas con la cola." },
  { id: "estrella", name: "Estrella de mar", color: "#ef7f6a", kind: "estrella", fact: "Si pierde un brazo, le vuelve a crecer." },
  { id: "medusa", name: "Medusa", color: "#c9a6e8", kind: "medusa", fact: "No tiene cerebro ni huesos y casi toda es agua." },
  { id: "raya", name: "Raya", color: "#8a9aa8", kind: "raya", fact: "Nada moviendo sus aletas como si volara." },
  { id: "tortuga", name: "Tortuga marina", color: "#4f8a4a", kind: "tortuga", fact: "Puede aguantar horas sin respirar mientras duerme." },
  { id: "cangrejo", name: "Cangrejo", color: "#d6453d", kind: "cangrejo", fact: "Camina de lado, como bailando." },
  { id: "tiburon", name: "Tiburón bambú", color: "#9a8f80", kind: "tiburon", fact: "Es un tiburón chiquito y tranquilo que duerme de día." },
] as const;
export type FishId = (typeof FISH)[number]["id"];
export const TANKS = 4;
export const AQUA_GOALS = 3;
export const AQUA_COINS = 4;
export const FEED_MAX = 10;
export const FEED_OK = [6, 8] as const;
/** Las peceras de hoy (tres animales en cada una) y los tres que pide la guía, primero los que no has visto. */
export function aquariumOf(day: string, seen: string[]) {
  const r = rng(`acuario:${day}`);
  const all = shuffle(FISH.map((f) => f.id) as FishId[], r);
  const tanks = Array.from({ length: TANKS }, (_, t) => all.slice(t * 3, t * 3 + 3));
  const fresh = shuffle(all.filter((id) => !seen.includes(id)), r);
  const old = shuffle(all.filter((id) => seen.includes(id)), r);
  return { tanks, goals: [...fresh, ...old].slice(0, AQUA_GOALS) };
}
/** Una pizca de comida: entre 1 y 2 rayitas, al azar. */
export const feedPinch = (rnd: () => number) => (rnd() < 0.5 ? 1 : 2);
export const feedState = (v: number) => (v > FEED_OK[1] ? "mucho" : v >= FEED_OK[0] ? "bien" : "poco");
export const fishOf = (id: FishId) => FISH.find((f) => f.id === id)!;
export interface Aquarium { last?: string; visits?: number; seen?: Partial<Record<FishId, number>>; fed?: number }

// ── Día de nieve ────────────────────────────────────────────────────

export const SNOW_PARTS = [
  { id: "base", name: "la bola de abajo", min: 62, max: 80 },
  { id: "medio", name: "la bola del medio", min: 42, max: 58 },
  { id: "cabeza", name: "la cabeza", min: 24, max: 36 },
] as const;
export const SNOW_START = 10;
/** Rodar la bola una vez: crece entre 4 y 9. */
export const snowRoll = (rnd: () => number) => 4 + Math.floor(rnd() * 6);
export const snowState = (part: number, size: number) => (size > SNOW_PARTS[part].max ? "grande" : size >= SNOW_PARTS[part].min ? "lista" : "chica");
export const HATS = [
  { id: "gorro", name: "Gorro de lana", color: "#d6453d" },
  { id: "copa", name: "Sombrero de copa", color: "#2b2622" },
  { id: "cubeta", name: "Cubeta", color: "#3f74c4" },
] as const;
export const SCARVES = [
  { id: "roja", name: "Roja", color: "#d6453d" },
  { id: "verde", name: "Verde", color: "#4a9a5b" },
  { id: "rayas", name: "De rayas", color: "#f6c744" },
] as const;
export type HatId = (typeof HATS)[number]["id"];
export type ScarfId = (typeof SCARVES)[number]["id"];
export const FORTS = 3;
export const POPS = 10;
export const SNOW_COINS = 5;
/** Cuándo y detrás de qué muro se asoma cada amigo en la guerrita de bolas de nieve. */
export function fightOf(day: string) {
  const r = rng(`nieve:${day}`);
  let at = 900;
  return Array.from({ length: POPS }, (_, k) => {
    const pop = { fort: Math.floor(r() * FORTS) % FORTS, at, up: Math.max(700, 1300 - k * 60) };
    at += pop.up + 300 + Math.floor(r() * 500);
    return pop;
  });
}
export const snowCoins = (hits: number) => SNOW_COINS + Math.floor(hits / 2);
export interface Snow { last?: string; days?: number; best?: number }

// ── Empuja las cajas ────────────────────────────────────────────────

// # pared · . marca · $ caja · * caja en su marca · @ Mochito. Cada nivel trae el mínimo de pasos (revisado con un buscador en las pruebas).
export const SOKO_LEVELS: Record<Lvl, { rows: string[]; par: number }[]> = {
  facil: [
    { rows: ["#####", "#@  #", "# $ #", "#  .#", "#####"], par: 5 },
    { rows: ["######", "#    #", "#@$$.#", "#   .#", "######"], par: 9 },
    { rows: ["#######", "#.  $@#", "#  #  #", "#  $ .#", "#######"], par: 7 },
  ],
  normal: [
    { rows: ["#######", "#  .  #", "# $$$ #", "#. @ .#", "#     #", "#######"], par: 11 },
    { rows: ["########", "#  #   #", "# $  $ #", "#.# ## #", "#.  $ .#", "#  @   #", "########"], par: 21 },
    { rows: ["#######", "#.   .#", "# $#$ #", "#  @  #", "# $#  #", "#.    #", "#######"], par: 25 },
  ],
  dificil: [
    { rows: ["########", "#.  #  #", "# $  $ #", "## ## .#", "#. $ # #", "# $@ . #", "#   #  #", "########"], par: 22 },
    { rows: ["########", "##  .  #", "#  $#$ #", "#.$ @  #", "## #$# #", "#.   . #", "########"], par: 36 },
    { rows: ["########", "#   #  #", "# $.$  #", "# .@. ##", "# $.$  #", "##     #", "########"], par: 16 },
  ],
};
export interface Soko { w: number; h: number; walls: boolean[]; goals: number[]; boxes: number[]; me: number }
export function sokoParse(rows: string[]): Soko {
  const w = rows[0].length;
  const g = rows.join("");
  const s: Soko = { w, h: rows.length, walls: [], goals: [], boxes: [], me: 0 };
  for (let i = 0; i < g.length; i++) {
    const ch = g[i];
    s.walls.push(ch === "#");
    if (ch === "@" || ch === "+") s.me = i;
    if (ch === "$" || ch === "*") s.boxes.push(i);
    if (ch === "." || ch === "*" || ch === "+") s.goals.push(i);
  }
  return s;
}
export const SOKO_DIRS = { arriba: [-1, 0], derecha: [0, 1], abajo: [1, 0], izquierda: [0, -1] } as const;
export type SokoDir = keyof typeof SOKO_DIRS;
/** Un paso de Mochito: camina o empuja una caja (nunca dos, ni contra la pared). Devuelve null si no se puede. */
export function sokoStep(s: Soko, dir: SokoDir): { s: Soko; pushed: boolean } | null {
  const [dr, dc] = SOKO_DIRS[dir];
  const r = Math.floor(s.me / s.w), c = s.me % s.w;
  const at = (rr: number, cc: number) => (rr < 0 || cc < 0 || rr >= s.h || cc >= s.w ? -1 : rr * s.w + cc);
  const n = at(r + dr, c + dc);
  if (n < 0 || s.walls[n]) return null;
  const bi = s.boxes.indexOf(n);
  if (bi < 0) return { s: { ...s, me: n }, pushed: false };
  const t = at(r + 2 * dr, c + 2 * dc);
  if (t < 0 || s.walls[t] || s.boxes.includes(t)) return null;
  const boxes = s.boxes.slice();
  boxes[bi] = t;
  return { s: { ...s, me: n, boxes }, pushed: true };
}
export const sokoDone = (s: Soko) => s.boxes.every((b) => s.goals.includes(b));
/** Una caja en una esquina que no es marca ya no se puede sacar: avisarle al jugador. */
export function sokoStuck(s: Soko) {
  const wall = (i: number) => s.walls[i];
  return s.boxes.some((b) => {
    if (s.goals.includes(b)) return false;
    const v = wall(b - s.w) || wall(b + s.w);
    const hz = wall(b - 1) || wall(b + 1);
    return v && hz;
  });
}
/** El menor número de pasos para resolverlo (búsqueda a lo ancho). Solo para las pruebas. */
export function sokoSolve(s0: Soko, limit = 200): number {
  const key = (s: Soko) => `${s.me}|${[...s.boxes].sort((a, b) => a - b).join(",")}`;
  let q = [s0];
  const seen = new Set([key(s0)]);
  for (let d = 0; d <= limit && q.length; d++) {
    const nq: Soko[] = [];
    for (const s of q) {
      if (sokoDone(s)) return d;
      for (const dir of Object.keys(SOKO_DIRS) as SokoDir[]) {
        const m = sokoStep(s, dir);
        if (!m) continue;
        const k = key(m.s);
        if (!seen.has(k)) { seen.add(k); nq.push(m.s); }
      }
    }
    q = nq;
  }
  return -1;
}
export const sokoScore = (moves: number, par: number, undos: number) => clamp01(0.35 + 0.65 * (par / Math.max(par, moves)) - undos * 0.02);

// ── Charcos escondidos ──────────────────────────────────────────────

export const msSpec = (l: Lvl) => (l === "facil" ? { n: 7, m: 6 } : l === "normal" ? { n: 8, m: 10 } : { n: 9, m: 15 });
export const msNbrs = (i: number, n: number) => {
  const r = Math.floor(i / n), c = i % n;
  const out: number[] = [];
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    if (!dr && !dc) continue;
    const rr = r + dr, cc = c + dc;
    if (rr >= 0 && cc >= 0 && rr < n && cc < n) out.push(rr * n + cc);
  }
  return out;
};
/** Esconde los charcos después del primer toque: nunca en esa casilla ni alrededor. */
export function msMake(rnd: () => number, n: number, m: number, safe: number): boolean[] {
  const avoid = new Set([safe, ...msNbrs(safe, n)]);
  const cells = shuffle(Array.from({ length: n * n }, (_, i) => i).filter((i) => !avoid.has(i)), rnd).slice(0, m);
  const mines = Array.from({ length: n * n }, () => false);
  for (const i of cells) mines[i] = true;
  return mines;
}
export const msCount = (mines: boolean[], n: number, i: number) => msNbrs(i, n).filter((j) => mines[j]).length;
/** Destapa una casilla; si no tiene charcos alrededor, destapa sola a sus vecinas. */
export function msOpen(mines: boolean[], n: number, open: boolean[], i: number, flags: boolean[] = []): boolean[] {
  const next = open.slice();
  const stack = [i];
  while (stack.length) {
    const k = stack.pop()!;
    if (next[k] || flags[k]) continue;
    next[k] = true;
    if (mines[k]) continue;
    if (msCount(mines, n, k) === 0) for (const j of msNbrs(k, n)) if (!next[j]) stack.push(j);
  }
  return next;
}
export const msWon = (mines: boolean[], open: boolean[]) => mines.every((m, i) => m || open[i]);
export const msScore = (won: boolean, open: boolean[], mines: boolean[]) => {
  if (won) return 1;
  const safe = mines.filter((m) => !m).length;
  return clamp01(0.6 * (open.filter((o, i) => o && !mines[i]).length / safe));
};

// ── Ordena las pelotas ──────────────────────────────────────────────

export const BALL_COLORS = ["#d6453d", "#3f74c4", "#f6c744", "#4a9a5b", "#8a63c9", "#ef7fa6", "#e3893a"];
export const BALL_NAMES = ["roja", "azul", "amarilla", "verde", "morada", "rosada", "anaranjada"];
export const sortSpec = (l: Lvl) => ({ colors: l === "facil" ? 3 : l === "normal" ? 5 : 7, cap: 4, empty: 2 });
/** Mueve la pelota de arriba (y las del mismo color pegadas a ella, si caben) a otro tubo vacío o con ese color arriba. */
export function sortMove(t: number[][], from: number, to: number, cap: number): number[][] | null {
  if (from === to) return null;
  const a = t[from], b = t[to];
  if (!a.length || b.length >= cap) return null;
  const top = a[a.length - 1];
  if (b.length && b[b.length - 1] !== top) return null;
  let k = 0;
  while (k < a.length && a[a.length - 1 - k] === top && b.length + k < cap) k++;
  return t.map((x, i) => (i === from ? a.slice(0, a.length - k) : i === to ? [...b, ...a.slice(a.length - k)] : x));
}
export const sortDone = (t: number[][], cap: number) => t.every((x) => !x.length || (x.length === cap && x.every((v) => v === x[0])));
/** ¿Tiene solución? Búsqueda con memoria y un tope de pasos. */
export function sortSolvable(t0: number[][], cap: number, limit = 40_000) {
  const seen = new Set<string>();
  let budget = limit;
  const key = (t: number[][]) => t.map((x) => x.join("")).sort().join("|");
  const go = (t: number[][]): boolean => {
    if (sortDone(t, cap)) return true;
    if (--budget < 0) return false;
    const k = key(t);
    if (seen.has(k)) return false;
    seen.add(k);
    for (let i = 0; i < t.length; i++) for (let j = 0; j < t.length; j++) {
      if (!t[i].length || (t[i].length === cap && t[i].every((v) => v === t[i][0]))) continue;
      if (!t[j].length && t[i].every((v) => v === t[i][0])) continue;
      const m = sortMove(t, i, j, cap);
      if (m && go(m)) return true;
    }
    return false;
  };
  return go(t0);
}
/** Revuelve las pelotas en los tubos hasta que salga un acomodo que sí tenga solución y no venga ya ordenado. */
export function sortDeal(rnd: () => number, colors: number, cap: number, empty: number): number[][] {
  for (let tries = 0; tries < 60; tries++) {
    const balls = shuffle(Array.from({ length: colors * cap }, (_, i) => Math.floor(i / cap)), rnd);
    const t = [...Array.from({ length: colors }, (_, k) => balls.slice(k * cap, k * cap + cap)), ...Array.from({ length: empty }, () => [] as number[])];
    if (t.some((x) => x.length === cap && x.every((v) => v === x[0]))) continue;
    if (sortSolvable(t, cap)) return t;
  }
  const t = Array.from({ length: colors }, (_, k) => Array.from({ length: cap }, (_, j) => (k + j) % colors));
  return [...t, ...Array.from({ length: empty }, () => [] as number[])];
}
export const sortScore = (moves: number, colors: number, undos: number) => clamp01(0.4 + 0.6 * Math.min(1, (colors * 3) / Math.max(1, moves)) - undos * 0.02);

// ── Islas y puentes ─────────────────────────────────────────────────

export const hashiSpec = (l: Lvl) => (l === "facil" ? { n: 7, k: 6 } : l === "normal" ? { n: 8, k: 10 } : { n: 9, k: 14 });
export interface Island { r: number; c: number; need: number }
export interface Bridge { a: number; b: number; w: number }
/**
 * Arma un mapa que sí tiene solución: empieza con una isla y va sacando islas nuevas en línea recta desde las que ya hay,
 * con un puente de 1 o 2 que nunca cruza a otro. Cada isla dice cuántos puentes le tocan.
 */
export function hashiMake(rnd: () => number, n: number, k: number): { islands: Island[]; sol: Bridge[] } {
  for (let tries = 0; tries < 200; tries++) {
    const cell: number[] = Array.from({ length: n * n }, () => -1);
    const used: boolean[] = Array.from({ length: n * n }, () => false);
    const isl: { r: number; c: number }[] = [];
    const sol: Bridge[] = [];
    const add = (r: number, c: number) => { cell[r * n + c] = isl.length; isl.push({ r, c }); };
    add(Math.floor(rnd() * n), Math.floor(rnd() * n));
    const free = (r: number, c: number) => r >= 0 && c >= 0 && r < n && c < n && cell[r * n + c] < 0 && !used[r * n + c];
    const lonely = (r: number, c: number) => [[-1, 0], [1, 0], [0, -1], [0, 1]].every(([dr, dc]) => { const rr = r + dr, cc = c + dc; return rr < 0 || cc < 0 || rr >= n || cc >= n || cell[rr * n + cc] < 0; });
    for (let step = 0; step < 600 && isl.length < k; step++) {
      const from = Math.floor(rnd() * isl.length) % isl.length;
      const [dr, dc] = [[-1, 0], [1, 0], [0, -1], [0, 1]][Math.floor(rnd() * 4) % 4];
      const dist = 2 + Math.floor(rnd() * Math.max(1, n - 3));
      const { r, c } = isl[from];
      const tr = r + dr * dist, tc = c + dc * dist;
      if (!free(tr, tc) || !lonely(tr, tc)) continue;
      let ok = true;
      for (let s = 1; s < dist; s++) if (!free(r + dr * s, c + dc * s)) { ok = false; break; }
      if (!ok) continue;
      for (let s = 1; s < dist; s++) used[(r + dr * s) * n + (c + dc * s)] = true;
      add(tr, tc);
      sol.push({ a: from, b: isl.length - 1, w: rnd() < 0.35 ? 2 : 1 });
    }
    if (isl.length < k) continue;
    const islands = isl.map((p, i) => ({ ...p, need: sol.filter((b) => b.a === i || b.b === i).reduce((s, b) => s + b.w, 0) }));
    return { islands, sol };
  }
  return { islands: [{ r: 0, c: 0, need: 1 }, { r: 0, c: 2, need: 1 }], sol: [{ a: 0, b: 1, w: 1 }] };
}
/** Las parejas de islas que se pueden unir: la vecina más cercana en cada dirección. */
export function hashiPairs(islands: Island[]): [number, number][] {
  const out: [number, number][] = [];
  islands.forEach((p, i) => {
    let right = -1, down = -1;
    islands.forEach((q, j) => {
      if (q.r === p.r && q.c > p.c && (right < 0 || q.c < islands[right].c)) right = j;
      if (q.c === p.c && q.r > p.r && (down < 0 || q.r < islands[down].r)) down = j;
    });
    if (right >= 0) out.push([i, right]);
    if (down >= 0) out.push([i, down]);
  });
  return out;
}
export const pairKey = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);
/** ¿Se cruzan dos puentes? Solo si uno es horizontal, el otro vertical y se tocan por dentro. */
export function hashiCross(islands: Island[], p: [number, number], q: [number, number]) {
  const [a, b] = p.map((i) => islands[i]);
  const [c, d] = q.map((i) => islands[i]);
  const ph = a.r === b.r, qh = c.r === d.r;
  if (ph === qh) return false;
  const [h1, h2, v1, v2] = ph ? [a, b, c, d] : [c, d, a, b];
  const row = h1.r, col = v1.c;
  const [cl, cr] = [Math.min(h1.c, h2.c), Math.max(h1.c, h2.c)];
  const [rt, rb] = [Math.min(v1.r, v2.r), Math.max(v1.r, v2.r)];
  return col > cl && col < cr && row > rt && row < rb;
}
/** ¿Está bien? Cada isla con sus puentes justos y todas unidas entre sí. */
export function hashiDone(islands: Island[], bridges: Record<string, number>) {
  const deg = islands.map(() => 0);
  const adj: number[][] = islands.map(() => []);
  for (const [k, w] of Object.entries(bridges)) {
    if (!w) continue;
    const [a, b] = k.split("-").map(Number);
    deg[a] += w; deg[b] += w;
    adj[a].push(b); adj[b].push(a);
  }
  if (deg.some((d, i) => d !== islands[i].need)) return false;
  const seen = new Set([0]);
  const st = [0];
  while (st.length) for (const j of adj[st.pop()!]) if (!seen.has(j)) { seen.add(j); st.push(j); }
  return seen.size === islands.length;
}
export const hashiDeg = (islands: Island[], bridges: Record<string, number>) => islands.map((_, i) => Object.entries(bridges).reduce((s, [k, w]) => s + (k.split("-").map(Number).includes(i) ? w : 0), 0));
export const hashiScore = (changes: number, islands: number) => clamp01(0.4 + 0.6 * Math.min(1, (islands * 1.6) / Math.max(1, changes)));
