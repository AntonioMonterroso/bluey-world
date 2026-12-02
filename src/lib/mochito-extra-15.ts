import { rng, shuffle } from "./game/engine";

// Más de Mochito: heladería, paseo en bicicleta, clase de baile y casita para pájaros,
// y la lógica de cuatro juegos (ordena las letras, laberinto de hielo, colorea el mapa y cuenta rápido). Lógica pura.

type Lvl = "facil" | "normal" | "dificil";

// ── Heladería ───────────────────────────────────────────────────────

export const CONTAINERS = [{ id: "cono", name: "Cono" }, { id: "vaso", name: "Vaso" }] as const;
export const FLAVORS = [
  { id: "fresa", name: "Fresa", color: "#f2a7b8" },
  { id: "chocolate", name: "Chocolate", color: "#6b4423" },
  { id: "vainilla", name: "Vainilla", color: "#f7ecc8" },
  { id: "menta", name: "Menta", color: "#a8e0c4" },
  { id: "mango", name: "Mango", color: "#f6b93b" },
  { id: "mora", name: "Mora", color: "#8a4a8c" },
] as const;
export const ICE_TOPS = [{ id: "chispas", name: "Chispas" }, { id: "cereza", name: "Cereza" }, { id: "nada", name: "Sin nada" }] as const;
export type Container = (typeof CONTAINERS)[number]["id"];
export type Flavor = (typeof FLAVORS)[number]["id"];
export type IceTop = (typeof ICE_TOPS)[number]["id"];
export interface IceOrder { who: string; cup: Container; scoops: Flavor[]; top: IceTop }
export const ICE_CUSTOMERS = ["bingo", "chloe", "coco", "honey", "rusty", "indy", "snickers", "winton", "lucky", "mackenzie", "judo"] as const;
export const ICE_ORDERS = 3;
/** Los pedidos del día: una bola más cada cliente. */
export function iceOrdersOf(day: string): IceOrder[] {
  const r = rng(`helados:${day}`);
  const who = shuffle([...ICE_CUSTOMERS], r).slice(0, ICE_ORDERS);
  return who.map((w, i) => ({
    who: w,
    cup: r() < 0.5 ? "cono" : "vaso",
    scoops: Array.from({ length: i + 1 }, () => FLAVORS[Math.floor(r() * FLAVORS.length) % FLAVORS.length].id),
    top: ICE_TOPS[Math.floor(r() * ICE_TOPS.length) % ICE_TOPS.length].id,
  }));
}
export const iceOk = (o: IceOrder, cup: Container | null, scoops: Flavor[], top: IceTop | null) =>
  cup === o.cup && top === o.top && scoops.length === o.scoops.length && scoops.every((s, i) => s === o.scoops[i]);
/** Cuánto aguanta antes de derretirse (ms). */
export const MELT_MS = 12000;
export const ICE_COINS = 4;
export const iceCoins = (right: number, cold: number) => ICE_COINS + right + cold;
export interface IceShop { last?: string; shifts?: number; perfect?: number }

// ── Paseo en bicicleta ──────────────────────────────────────────────

export const BIKE_ACTIONS = [{ id: "seguir", name: "Seguir" }, { id: "frenar", name: "Frenar" }, { id: "esquivar", name: "Esquivar" }] as const;
export type BikeAction = (typeof BIKE_ACTIONS)[number]["id"];
export const BIKE_SPOTS = [
  { id: "alto", name: "Señal de alto", ok: "frenar", why: "En el alto siempre se para, aunque no venga nadie." },
  { id: "rojo", name: "Semáforo en rojo", ok: "frenar", why: "Rojo es para detenerse y esperar." },
  { id: "verde", name: "Semáforo en verde", ok: "seguir", why: "Verde: se puede pasar, con cuidado." },
  { id: "cebra", name: "Paso de cebra con alguien cruzando", ok: "frenar", why: "Quien cruza por el paso de cebra tiene preferencia." },
  { id: "libre", name: "Camino libre", ok: "seguir", why: "No hay nada adelante: a pedalear tranquilos." },
  { id: "bache", name: "Un bache en el camino", ok: "esquivar", why: "Los baches se rodean con cuidado para no caerse." },
  { id: "pelota", name: "Una pelota que rueda a la calle", ok: "frenar", why: "Detrás de una pelota puede venir alguien corriendo." },
  { id: "charco", name: "Un charco grande", ok: "esquivar", why: "Mejor rodearlo: puede estar resbaloso." },
] as const;
export type BikeSpot = (typeof BIKE_SPOTS)[number]["id"];
export const BIKE_STOPS = 8;
export const bikeRoute = (day: string): BikeSpot[] => { const r = rng(`bici:${day}`); return Array.from({ length: BIKE_STOPS }, () => BIKE_SPOTS[Math.floor(r() * BIKE_SPOTS.length) % BIKE_SPOTS.length].id); };
export const BIKE_COINS = 4;
export const bikeCoins = (right: number) => BIKE_COINS + Math.floor(right / 2);
export interface Bike { last?: string; rides?: number; safe?: number }

// ── Clase de baile ──────────────────────────────────────────────────

export const MOVES = [{ id: "izq", name: "Izquierda" }, { id: "der", name: "Derecha" }, { id: "giro", name: "Giro" }, { id: "salto", name: "Salto" }] as const;
export type Move = (typeof MOVES)[number]["id"];
export const DANCES = [
  { id: "perrito", name: "El paso del perrito", moves: ["izq", "der", "izq", "der", "salto", "giro"] },
  { id: "patitas", name: "Salsa de patitas", moves: ["der", "der", "giro", "izq", "izq", "salto"] },
  { id: "hueso", name: "La cumbia del hueso", moves: ["salto", "izq", "salto", "der", "giro", "giro"] },
  { id: "cola", name: "El baile de la cola", moves: ["giro", "izq", "der", "giro", "salto", "salto"] },
] as const;
export type DanceId = (typeof DANCES)[number]["id"];
/** El baile de hoy: el primero que no te sabes; si ya te sabes todos, uno al azar del día. */
export function danceOf(day: string, learned: Partial<Record<DanceId, number>> = {}) {
  const missing = DANCES.filter((d) => !(learned[d.id] ?? 0));
  return missing[0] ?? DANCES[Math.floor(rng(`baile:${day}`)() * DANCES.length) % DANCES.length];
}
export const BEAT_MS = 700;
export const DANCE_COINS = 4;
export const danceCoins = (right: number) => DANCE_COINS + Math.floor(right / 2);
export interface Dance { last?: string; classes?: number; learned?: Partial<Record<DanceId, number>> }

// ── Casita para pájaros ─────────────────────────────────────────────

export const BOARDS = [{ id: "base", name: "La base" }, { id: "paredes", name: "Las paredes" }, { id: "techo", name: "El techo" }, { id: "percha", name: "La perchita" }] as const;
export const HOUSE_COLORS = [{ id: "rojo", color: "#d6453d" }, { id: "azul", color: "#3f74c4" }, { id: "amarillo", color: "#f6c744" }, { id: "verde", color: "#4a9a5b" }, { id: "blanco", color: "#f4efe6" }] as const;
export type HouseColor = (typeof HOUSE_COLORS)[number]["id"];
export const BRANCHES = [{ id: "alta", name: "Rama alta" }, { id: "media", name: "Rama del medio" }, { id: "baja", name: "Rama baja" }] as const;
export type Branch = (typeof BRANCHES)[number]["id"];
export const BIRDS = [
  { id: "gorrion", name: "Gorrión", at: "baja", body: "#a5795a", wing: "#6b4a2f" },
  { id: "clarinero", name: "Clarinero", at: "baja", body: "#2b2622", wing: "#3a3a5a" },
  { id: "shara", name: "Shara", at: "baja", body: "#3f74c4", wing: "#2b2622" },
  { id: "colibri", name: "Colibrí", at: "media", body: "#4a9a5b", wing: "#2f7a5e" },
  { id: "chocoyo", name: "Chocoyo", at: "media", body: "#6ac16a", wing: "#3d8a3a" },
  { id: "torogoz", name: "Torogoz", at: "media", body: "#3fa0b0", wing: "#c0563a" },
  { id: "quetzal", name: "Quetzal", at: "alta", body: "#2f9c5a", wing: "#d6453d" },
  { id: "carpintero", name: "Carpintero", at: "alta", body: "#f4efe6", wing: "#d6453d" },
] as const;
export type BirdId = (typeof BIRDS)[number]["id"];
/** Los pájaros que llegan: dos de los que viven a esa altura, y el colibrí si la casita es roja. */
export function birdsFor(day: string, branch: Branch, color: HouseColor): BirdId[] {
  const r = rng(`pajaros:${day}`);
  const here = shuffle(BIRDS.filter((b) => b.at === branch).map((b) => b.id), r).slice(0, 2) as BirdId[];
  if (color === "rojo" && !here.includes("colibri")) here.push("colibri");
  return here;
}
export const BIRD_COINS = 3;
export const birdCoins = (fresh: number, perfect: boolean) => BIRD_COINS + fresh * 2 + (perfect ? 1 : 0);
export interface Birdhouse { last?: string; built?: number; seen?: Partial<Record<BirdId, number>>; color?: HouseColor }

// ── Ordena las letras ───────────────────────────────────────────────

export const WORDS: Record<Lvl, { w: string; hint: string }[]> = {
  facil: [
    { w: "GATO", hint: "Animal que maúlla" }, { w: "SOPA", hint: "Comida caliente con cuchara" }, { w: "LUNA", hint: "Sale de noche" }, { w: "PERRO", hint: "Como Mochito" },
    { w: "MESA", hint: "Ahí se come" }, { w: "SAPO", hint: "Salta en el charco" }, { w: "PATO", hint: "Hace cuac" }, { w: "NUBE", hint: "Está en el cielo" },
    { w: "FLOR", hint: "Crece en el jardín" }, { w: "PAN", hint: "Se compra en la panadería" }, { w: "OSO", hint: "Grande y peludo" }, { w: "SOL", hint: "Calienta de día" },
  ],
  normal: [
    { w: "CAMIÓN", hint: "Lleva carga por la carretera" }, { w: "PELOTA", hint: "Se patea" }, { w: "GALLETA", hint: "Dulce y crujiente" }, { w: "JIRAFA", hint: "Cuello muy largo" },
    { w: "TORTUGA", hint: "Lleva su casa encima" }, { w: "ESCUELA", hint: "Ahí se aprende" }, { w: "VENTANA", hint: "Por ahí entra la luz" }, { w: "MANZANA", hint: "Fruta roja o verde" },
    { w: "CABALLO", hint: "Relincha" }, { w: "LIBRO", hint: "Tiene páginas" }, { w: "COHETE", hint: "Va al espacio" }, { w: "ABEJA", hint: "Hace miel" },
  ],
  dificil: [
    { w: "MARIPOSA", hint: "Antes fue oruga" }, { w: "DINOSAURIO", hint: "Vivió hace mucho" }, { w: "BICICLETA", hint: "Dos ruedas y pedales" }, { w: "ELEFANTE", hint: "Tiene trompa" },
    { w: "CHOCOLATE", hint: "Dulce de cacao" }, { w: "COCODRILO", hint: "Dientes grandes en el río" }, { w: "PARAGUAS", hint: "Para la lluvia" }, { w: "ZANAHORIA", hint: "Naranja y crujiente" },
    { w: "TELÉFONO", hint: "Para llamar" }, { w: "MURCIÉLAGO", hint: "Vuela de noche" }, { w: "HELICÓPTERO", hint: "Tiene hélices" }, { w: "ARCOÍRIS", hint: "Colores después de la lluvia" },
  ],
};
export const LETTER_ROUNDS = 8;
/** Las palabras de la partida, cada una con sus letras revueltas (nunca en orden). */
export function lettersMake(rnd: () => number, l: Lvl) {
  return shuffle([...WORDS[l]], rnd).slice(0, LETTER_ROUNDS).map((x) => {
    const tiles = x.w.split("").map((ch, i) => ({ ch, i }));
    let mixed = shuffle(tiles, rnd);
    while (mixed.map((t) => t.ch).join("") === x.w) mixed = shuffle(tiles, rnd);
    return { ...x, tiles: mixed };
  });
}

// ── Laberinto de hielo ──────────────────────────────────────────────

export const ICE_ROUNDS = 5;
export const iceSpec = (l: Lvl) => (l === "facil" ? { n: 6, rocks: 6, min: 3 } : l === "normal" ? { n: 7, rocks: 9, min: 5 } : { n: 8, rocks: 13, min: 7 });
export const DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]] as const;
/** Resbala desde `from` hacia `d` hasta chocar con una roca, la orilla o llegar al hueso. */
export function slide(rocks: boolean[], n: number, from: number, d: number, bone: number) {
  let r = Math.floor(from / n), c = from % n;
  for (;;) {
    const nr = r + DIRS[d][0], nc = c + DIRS[d][1];
    if (nr < 0 || nr >= n || nc < 0 || nc >= n || rocks[nr * n + nc]) break;
    r = nr; c = nc;
    if (r * n + c === bone) break;
  }
  return r * n + c;
}
export function iceSolve(rocks: boolean[], n: number, start: number, bone: number) {
  const dist = new Map([[start, 0]]);
  let fr = [start];
  while (fr.length) {
    const nx: number[] = [];
    for (const p of fr) {
      if (p === bone) return dist.get(p)!;
      for (let d = 0; d < 4; d++) { const q = slide(rocks, n, p, d, bone); if (!dist.has(q)) { dist.set(q, dist.get(p)! + 1); nx.push(q); } }
    }
    fr = nx;
  }
  return -1;
}
export function iceMake(rnd: () => number, l: Lvl) {
  const { n, rocks: k, min } = iceSpec(l);
  for (let t = 0; t < 2000; t++) {
    const rocks = Array(n * n).fill(false) as boolean[];
    for (const i of shuffle(Array.from({ length: n * n }, (_, j) => j), rnd).slice(0, k)) rocks[i] = true;
    const free = rocks.map((x, i) => (x ? -1 : i)).filter((i) => i >= 0);
    const start = free[Math.floor(rnd() * free.length) % free.length];
    const bone = free[Math.floor(rnd() * free.length) % free.length];
    if (start === bone) continue;
    const best = iceSolve(rocks, n, start, bone);
    if (best >= min) return { n, rocks, start, bone, best };
  }
  const rocks = Array(n * n).fill(false) as boolean[];
  return { n, rocks, start: 0, bone: n * n - 1, best: iceSolve(rocks, n, 0, n * n - 1) };
}

// ── Colorea el mapa ─────────────────────────────────────────────────

export const MAP_ROUNDS = 3;
export const mapSpec = (l: Lvl) => (l === "facil" ? { w: 8, h: 6, regions: 6, colors: 4 } : l === "normal" ? { w: 10, h: 7, regions: 9, colors: 4 } : { w: 10, h: 8, regions: 12, colors: 4 });
/** ¿Se puede pintar con `k` colores sin que dos vecinas se repitan? Devuelve una forma o null. */
export function mapColorable(adj: Set<number>[], k: number) {
  const col = Array(adj.length).fill(-1) as number[];
  const order = adj.map((_, i) => i).sort((a, b) => adj[b].size - adj[a].size);
  const go = (i: number): boolean => {
    if (i === order.length) return true;
    const v = order[i];
    for (let c = 0; c < k; c++) if (![...adj[v]].some((u) => col[u] === c)) { col[v] = c; if (go(i + 1)) return true; col[v] = -1; }
    return false;
  };
  return go(0) ? col : null;
}
/** Un mapa: cada casilla es de una región (la semilla más cercana); se guardan las vecinas. */
export function mapMake(rnd: () => number, l: Lvl) {
  const { w, h, regions: k, colors } = mapSpec(l);
  for (;;) {
    const seeds = shuffle(Array.from({ length: w * h }, (_, i) => i), rnd).slice(0, k).map((i) => [Math.floor(i / w), i % w]);
    const cell = Array.from({ length: w * h }, (_, i) => {
      const r = Math.floor(i / w), c = i % w;
      let best = 0, d = Infinity;
      seeds.forEach(([sr, sc], j) => { const dd = (sr - r) ** 2 * 1.3 + (sc - c) ** 2; if (dd < d) { d = dd; best = j; } });
      return best;
    });
    const sizes = Array(k).fill(0) as number[];
    cell.forEach((x) => sizes[x]++);
    if (sizes.some((s) => s < 3)) continue;
    const adj = Array.from({ length: k }, () => new Set<number>());
    for (let i = 0; i < w * h; i++) {
      const r = Math.floor(i / w), c = i % w;
      if (c + 1 < w && cell[i + 1] !== cell[i]) { adj[cell[i]].add(cell[i + 1]); adj[cell[i + 1]].add(cell[i]); }
      if (r + 1 < h && cell[i + w] !== cell[i]) { adj[cell[i]].add(cell[i + w]); adj[cell[i + w]].add(cell[i]); }
    }
    if (mapColorable(adj, colors)) return { w, h, regions: k, colors, cell, adj };
  }
}
/** Las regiones que chocan con una vecina del mismo color. */
export function mapClashes(adj: Set<number>[], paint: (number | null)[]) {
  const bad = new Set<number>();
  adj.forEach((ns, a) => ns.forEach((b) => { if (paint[a] !== null && paint[a] === paint[b]) { bad.add(a); bad.add(b); } }));
  return bad;
}

// ── Cuenta rápido ───────────────────────────────────────────────────

export const COUNT_ROUNDS = 8;
export const countSpec = (l: Lvl) => (l === "facil" ? { min: 2, max: 6, ms: 2200, kinds: 1 } : l === "normal" ? { min: 3, max: 9, ms: 1600, kinds: 2 } : { min: 4, max: 12, ms: 1100, kinds: 3 });
export const COUNT_KINDS = [{ id: "hueso", one: "hueso", many: "huesos" }, { id: "estrella", one: "estrella", many: "estrellas" }, { id: "pelota", one: "pelota", many: "pelotas" }] as const;
export interface CountRound { items: { x: number; y: number; kind: number }[]; ask: number; answer: number; options: number[] }
/** Cosas regadas sin encimarse; se pregunta por una de las clases. */
export function countMake(rnd: () => number, l: Lvl): CountRound {
  const { min, max, kinds } = countSpec(l);
  const cells = shuffle(Array.from({ length: 24 }, (_, i) => i), rnd);
  const ask = Math.floor(rnd() * kinds) % kinds;
  const answer = min + (Math.floor(rnd() * (max - min + 1)) % (max - min + 1));
  const others = kinds > 1 ? Math.floor(rnd() * 4) % 4 + 1 : 0;
  const kindsOf = [...Array(answer).fill(ask), ...Array.from({ length: Math.min(others, 24 - answer) }, () => { let k = Math.floor(rnd() * kinds) % kinds; if (k === ask) k = (k + 1) % kinds; return k; })];
  const items = kindsOf.map((kind, i) => { const c = cells[i]; return { x: (c % 6) * 16 + 8 + (rnd() - 0.5) * 6, y: Math.floor(c / 6) * 15 + 8 + (rnd() - 0.5) * 5, kind }; });
  const opts = new Set([answer]);
  for (const d of shuffle([-2, -1, 1, 2, 3], rnd)) { if (opts.size >= 4) break; if (answer + d >= 1) opts.add(answer + d); }
  return { items, ask, answer, options: [...opts].sort((a, b) => a - b) };
}
