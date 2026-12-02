import { rng, shuffle } from "./game/engine";

// Más de Mochito: visita a los abuelos, taller de cerámica, pizzería y clase de yoga,
// y la lógica de cuatro juegos (completa el espejo, la balanza, cruza el río y ¿cuál no va?). Lógica pura.

type Lvl = "facil" | "normal" | "dificil";

// ── Visita a los abuelos ────────────────────────────────────────────

export const GRAND_PLANTS = 5;
/** Cuántos chorritos necesita cada planta del abuelo hoy (de 1 a 3). */
export const plantNeeds = (day: string) => { const r = rng(`abuelos:${day}`); return Array.from({ length: GRAND_PLANTS }, () => 1 + (Math.floor(r() * 3) % 3)); };
/** La foto vieja del día: una de las plantillas del mural, con colores fijos. */
export const PHOTO_TPLS = ["casa", "arbol", "sol", "flor"] as const;
export const photoOf = (day: string) => PHOTO_TPLS[Math.floor(rng(`foto:${day}`)() * PHOTO_TPLS.length) % PHOTO_TPLS.length];
export const PHOTO_COLORS: Record<(typeof PHOTO_TPLS)[number], number[]> = { casa: [0, 7, 7, 4], arbol: [3, 7, 0, 3], sol: [4, 2, 8, 3], flor: [6, 2, 3, 4] };
/** Las 9 piezas revueltas (nunca empieza armado). */
export function photoShuffle(day: string) {
  const r = rng(`piezas:${day}`);
  let p = Array.from({ length: 9 }, (_, i) => i);
  while (p.every((x, i) => x === i)) p = shuffle(p, r);
  return p;
}
export const photoDone = (p: number[]) => p.every((x, i) => x === i);
export const RECIPES_GRAND = [
  { id: "banano", name: "Pan de banano", steps: ["Machacar los bananos", "Mezclar con harina y huevo", "Echar la mezcla al molde", "Hornear hasta que dore"] },
  { id: "champurradas", name: "Champurradas", steps: ["Batir la mantequilla con azúcar", "Agregar harina y ajonjolí", "Aplanar las galletas en la bandeja", "Hornear un ratito"] },
  { id: "rellenitos", name: "Rellenitos", steps: ["Cocer los plátanos", "Hacer una masa con el plátano", "Rellenar con frijol dulce", "Freírlos y ponerles azúcar"] },
  { id: "avena", name: "Galletas de avena", steps: ["Mezclar avena con miel", "Agregar pasas", "Hacer bolitas en la bandeja", "Hornear hasta que estén doradas"] },
] as const;
export type GrandRecipe = (typeof RECIPES_GRAND)[number]["id"];
export const recipeOfDay = (day: string) => RECIPES_GRAND[Math.floor(rng(`receta:${day}`)() * RECIPES_GRAND.length) % RECIPES_GRAND.length];
export const GRAND_COINS = 5;
export const grandCoins = (perfectWater: boolean, perfectRecipe: boolean) => GRAND_COINS + (perfectWater ? 1 : 0) + (perfectRecipe ? 2 : 0);
export interface Grand { last?: string; visits?: number; baked?: Partial<Record<GrandRecipe, number>> }

// ── Taller de cerámica ──────────────────────────────────────────────

export const POTTERY = [
  { id: "taza", name: "Taza", target: [30, 34, 34], h: 46 },
  { id: "plato", name: "Plato", target: [36, 62, 74], h: 16 },
  { id: "maceta", name: "Maceta", target: [26, 34, 44], h: 50 },
  { id: "jarron", name: "Jarrón", target: [24, 46, 18], h: 64 },
] as const;
export type PotteryId = (typeof POTTERY)[number]["id"];
export const GLAZES = ["#c0563a", "#3f74c4", "#4a9a5b", "#f6c744", "#8a63c9", "#f4efe6"] as const;
export const PATTERNS_POT = [{ id: "liso", name: "Liso" }, { id: "rayas", name: "Rayas" }, { id: "puntos", name: "Puntos" }, { id: "olas", name: "Olas" }] as const;
export type PotPattern = (typeof PATTERNS_POT)[number]["id"];
export const SHAPE_MIN = 10, SHAPE_MAX = 80;
/** El contorno de la pieza: base, medio y boca (anchos) sobre un alto fijo. */
export function potPath(w: readonly number[], h: number) {
  const base = 92, mid = base - h / 2, top = base - h;
  const L = (x: number) => 50 - x / 2, R = (x: number) => 50 + x / 2;
  return `M${L(w[0])} ${base} Q${L(w[1]) - 4} ${mid} ${L(w[2])} ${top} L${R(w[2])} ${top} Q${R(w[1]) + 4} ${mid} ${R(w[0])} ${base} Z`;
}
/** Qué tan parecida quedó a la forma pedida: de 1 a 3 estrellas. */
export function potStars(w: readonly number[], target: readonly number[]) {
  const d = w.reduce((a, x, i) => a + Math.abs(x - target[i]), 0);
  return d <= 8 ? 3 : d <= 18 ? 2 : 1;
}
export const KILN_MS = 3000;
export const SHELF_MAX = 8;
export interface PotPiece { kind: PotteryId; w: number[]; glaze: number; pattern: PotPattern; stars: number }
export const POTTERY_COINS = 4;
export interface Pottery { last?: string; made?: number; shelf?: PotPiece[]; kinds?: Partial<Record<PotteryId, number>> }

// ── Pizzería ────────────────────────────────────────────────────────

export const SAUCES = [{ id: "tomate", name: "Salsa de tomate", color: "#d6453d" }, { id: "blanca", name: "Salsa blanca", color: "#f4efe6" }] as const;
export const TOPPINGS = [
  { id: "queso", name: "Queso", color: "#f6d860" },
  { id: "jamon", name: "Jamón", color: "#ef9fae" },
  { id: "hongos", name: "Hongos", color: "#c9a27a" },
  { id: "pina", name: "Piña", color: "#f6c744" },
  { id: "chile", name: "Chile pimiento", color: "#4a9a5b" },
  { id: "aceitunas", name: "Aceitunas", color: "#2b2622" },
] as const;
export type Topping = (typeof TOPPINGS)[number]["id"];
export type Sauce = (typeof SAUCES)[number]["id"];
export interface PizzaOrder { who: string; sauce: Sauce; toppings: Topping[] }
export const PIZZA_CUSTOMERS = ["bingo", "chloe", "coco", "honey", "rusty", "indy", "snickers", "winton", "lucky", "mackenzie"] as const;
export const PIZZAS = 3;
/** Los pedidos del día: cada vez con un ingrediente más. */
export function ordersOf(day: string): PizzaOrder[] {
  const r = rng(`pizza:${day}`);
  const who = shuffle([...PIZZA_CUSTOMERS], r).slice(0, PIZZAS);
  return who.map((w, i) => ({ who: w, sauce: r() < 0.7 ? "tomate" : "blanca", toppings: shuffle(TOPPINGS.map((t) => t.id), r).slice(0, 1 + i).sort() as Topping[] }));
}
export const orderOk = (o: PizzaOrder, sauce: Sauce | null, tops: Topping[]) => sauce === o.sauce && tops.length === o.toppings.length && o.toppings.every((t) => tops.includes(t));
/** El horno: de cruda a dorada a quemada. Dorada entre 1.8 y 2.8 segundos. */
export const BAKE_GOLD = [1800, 2800] as const;
export const BAKE_BURNT = 3800;
export const bakeGrade = (ms: number) => (ms < BAKE_GOLD[0] ? "cruda" : ms <= BAKE_GOLD[1] ? "dorada" : ms < BAKE_BURNT ? "tostada" : "quemada");
export const PIZZA_COINS = 4;
export const pizzaCoins = (right: number, golden: number) => PIZZA_COINS + right + golden;
export interface Pizza { last?: string; shifts?: number; perfect?: number; served?: number }

// ── Clase de yoga ───────────────────────────────────────────────────

export const POSES = [
  { id: "gato", name: "Gato", tip: "Espalda redonda, como gato estirándose." },
  { id: "perro", name: "Perro boca abajo", tip: "Patas adelante y colita para arriba." },
  { id: "arbol", name: "Árbol", tip: "En una pata, quieto como un árbol." },
  { id: "cobra", name: "Cobra", tip: "Panza al suelo y cabeza para arriba." },
  { id: "mariposa", name: "Mariposa", tip: "Sentado, juntando las patitas y moviendo las rodillas." },
  { id: "montana", name: "Montaña", tip: "Parado derechito, fuerte como una montaña." },
] as const;
export type PoseId = (typeof POSES)[number]["id"];
export const YOGA_SEQ = 4;
/** La secuencia de la clase de hoy (sin repetir la misma postura dos veces seguidas). */
export function yogaSeq(day: string): PoseId[] {
  const r = rng(`yoga:${day}`);
  const out: PoseId[] = [];
  while (out.length < YOGA_SEQ) { const p = POSES[Math.floor(r() * POSES.length) % POSES.length].id; if (p !== out[out.length - 1]) out.push(p); }
  return out;
}
export const BREATHS = 3;
export const BREATH_MS = 4000;
/** ¿Está el globito creciendo (inhala) o achicándose (exhala)? */
export const breathPhase = (t: number) => ((t % BREATH_MS) < BREATH_MS / 2 ? "inhala" : "exhala");
export const YOGA_COINS = 4;
export const yogaCoins = (poses: number, breaths: number) => YOGA_COINS + Math.floor((poses + breaths) / 2);
export interface Yoga { last?: string; classes?: number; calm?: number }

// ── Completa el espejo ──────────────────────────────────────────────

export const mirrorSpec = (l: Lvl) => (l === "facil" ? { w: 6, h: 6, colors: 1 } : l === "normal" ? { w: 8, h: 7, colors: 2 } : { w: 10, h: 8, colors: 3 });
export const MIRROR_ROUNDS = 3;
/** Un dibujo: la mitad izquierda pintada (0 = vacío, 1..colores). La derecha se completa en espejo. */
export function mirrorMake(rnd: () => number, l: Lvl) {
  const { w, h, colors } = mirrorSpec(l);
  const half = w / 2;
  for (;;) {
    const cells = Array.from({ length: h * half }, () => (rnd() < 0.42 ? 1 + (Math.floor(rnd() * colors) % colors) : 0));
    const n = cells.filter(Boolean).length;
    if (n >= h && n <= h * half - 2) return { w, h, colors, left: cells };
  }
}
/** El color que debe ir en (fila, columna) del lado derecho. */
export const mirrorWant = (left: number[], w: number, r: number, c: number) => left[r * (w / 2) + (w - 1 - c)];
export function mirrorCheck(left: number[], w: number, h: number, right: number[]) {
  const half = w / 2;
  let wrong = 0;
  for (let r = 0; r < h; r++) for (let c = half; c < w; c++) if ((right[r * half + (c - half)] ?? 0) !== mirrorWant(left, w, r, c)) wrong++;
  return wrong;
}

// ── La balanza ──────────────────────────────────────────────────────

export const BALANCE_ROUNDS = 6;
export const balanceSpec = (l: Lvl) => (l === "facil" ? { weights: [1, 2, 5], max: 10 } : l === "normal" ? { weights: [1, 2, 5, 10], max: 30 } : { weights: [1, 2, 5, 10, 20], max: 60 });
/** Lo menos que se puede usar: con estas pesas siempre conviene la más grande que quepa. */
export function fewestWeights(target: number, weights: readonly number[]) {
  let left = target, n = 0;
  for (const w of [...weights].sort((a, b) => b - a)) { n += Math.floor(left / w); left %= w; }
  return n;
}
export function balanceMake(rnd: () => number, l: Lvl) {
  const { max } = balanceSpec(l);
  const lo = l === "facil" ? 3 : 7;
  return Array.from({ length: BALANCE_ROUNDS }, () => lo + (Math.floor(rnd() * (max - lo + 1)) % (max - lo + 1)));
}
export const BALANCE_THINGS = ["una sandía", "un saco de harina", "una calabaza", "un osito de peluche", "una caja de juguetes", "un balde de arena", "una piña", "una mochila"] as const;
/** Cuánto se inclina (-1 izquierda pesa más … 1 derecha pesa más). */
export const tilt = (left: number, right: number) => Math.max(-1, Math.min(1, (right - left) / Math.max(4, left)));

// ── Cruza el río ────────────────────────────────────────────────────

export interface RiverPuzzle { items: { id: string; name: string }[]; eats: [string, string][]; cap: number }
export const RIVER_PUZZLES: Record<Lvl, RiverPuzzle> = {
  facil: { items: [{ id: "zorro", name: "Zorro" }, { id: "gallina", name: "Gallina" }, { id: "maiz", name: "Maíz" }], eats: [["zorro", "gallina"], ["gallina", "maiz"]], cap: 1 },
  normal: { items: [{ id: "zorro", name: "Zorro" }, { id: "gallina", name: "Gallina" }, { id: "maiz", name: "Maíz" }, { id: "gusano", name: "Gusano" }], eats: [["zorro", "gallina"], ["gallina", "maiz"], ["gallina", "gusano"]], cap: 2 },
  dificil: { items: [{ id: "lobo", name: "Lobo" }, { id: "cabra", name: "Cabra" }, { id: "col", name: "Repollo" }, { id: "gato", name: "Gato" }, { id: "raton", name: "Ratón" }], eats: [["lobo", "cabra"], ["cabra", "col"], ["gato", "raton"], ["lobo", "gato"]], cap: 2 },
};
/** Estado: en qué orilla está cada cosa (0 = aquí, 1 = allá) y dónde está Mochito con la balsa. */
export interface RiverState { side: Record<string, 0 | 1>; raft: 0 | 1 }
export const riverStart = (p: RiverPuzzle): RiverState => ({ side: Object.fromEntries(p.items.map((i) => [i.id, 0])) as Record<string, 0 | 1>, raft: 0 });
/** ¿Quién se come a quién en la orilla donde no está Mochito? */
export function riverTrouble(p: RiverPuzzle, s: RiverState): [string, string] | null {
  const alone = 1 - s.raft;
  return p.eats.find(([a, b]) => s.side[a] === alone && s.side[b] === alone) ?? null;
}
export function riverCross(s: RiverState, take: string[]): RiverState {
  const to = (1 - s.raft) as 0 | 1;
  const side = { ...s.side };
  for (const t of take) side[t] = to;
  return { side, raft: to };
}
export const riverDone = (s: RiverState) => s.raft === 1 && Object.values(s.side).every((x) => x === 1);
/** Lo mínimo de viajes para resolverlo (búsqueda a lo ancho). -1 si no tiene solución. */
export function riverSolve(p: RiverPuzzle) {
  const key = (s: RiverState) => `${s.raft}:${p.items.map((i) => s.side[i.id]).join("")}`;
  const start = riverStart(p);
  const seen = new Set([key(start)]);
  let frontier = [start], depth = 0;
  while (frontier.length) {
    const next: RiverState[] = [];
    for (const s of frontier) {
      if (riverDone(s)) return depth;
      const here = p.items.filter((i) => s.side[i.id] === s.raft).map((i) => i.id);
      const combos: string[][] = [[]];
      for (const a of here) combos.push([a]);
      if (p.cap >= 2) for (let i = 0; i < here.length; i++) for (let j = i + 1; j < here.length; j++) combos.push([here[i], here[j]]);
      for (const c of combos) {
        const n = riverCross(s, c);
        if (riverTrouble(p, n)) continue;
        const k = key(n);
        if (!seen.has(k)) { seen.add(k); next.push(n); }
      }
    }
    frontier = next; depth++;
  }
  return -1;
}

// ── ¿Cuál no va? ────────────────────────────────────────────────────

export const ODD_GROUPS = [
  { name: "frutas", items: ["Manzana", "Banano", "Mango", "Papaya", "Uva", "Fresa"], lvl: 1 },
  { name: "animales de granja", items: ["Vaca", "Gallina", "Cerdo", "Oveja", "Caballo", "Pato"], lvl: 1 },
  { name: "colores", items: ["Rojo", "Azul", "Verde", "Amarillo", "Morado", "Anaranjado"], lvl: 1 },
  { name: "cosas para viajar", items: ["Carro", "Avión", "Barco", "Tren", "Bicicleta", "Bus"], lvl: 1 },
  { name: "instrumentos musicales", items: ["Guitarra", "Tambor", "Piano", "Flauta", "Marimba", "Violín"], lvl: 1 },
  { name: "ropa", items: ["Camisa", "Pantalón", "Calcetines", "Suéter", "Gorra", "Vestido"], lvl: 2 },
  { name: "verduras", items: ["Zanahoria", "Brócoli", "Papa", "Güisquil", "Lechuga", "Pepino"], lvl: 2 },
  { name: "animales del mar", items: ["Ballena", "Pulpo", "Delfín", "Tiburón", "Estrella de mar", "Medusa"], lvl: 2 },
  { name: "cosas de la cocina", items: ["Olla", "Sartén", "Cuchara", "Licuadora", "Plato", "Horno"], lvl: 2 },
  { name: "partes del cuerpo", items: ["Mano", "Rodilla", "Nariz", "Codo", "Oreja", "Pie"], lvl: 2 },
  { name: "números pares", items: ["2", "4", "6", "8", "10", "12"], lvl: 3 },
  { name: "cosas que vuelan", items: ["Mariposa", "Colibrí", "Globo", "Cometa", "Abeja", "Helicóptero"], lvl: 3 },
  { name: "cosas que se derriten", items: ["Hielo", "Helado", "Chocolate", "Mantequilla", "Vela", "Nieve"], lvl: 3 },
  { name: "días de la semana", items: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"], lvl: 3 },
] as const;
export const ODD_ROUNDS = 8;
const LEVEL_MAX: Record<Lvl, number> = { facil: 1, normal: 2, dificil: 3 };
const ODD_NUMBERS = ["3", "5", "7", "9", "11"];
export interface OddRound { items: string[]; odd: number; group: string }
/** Tres de un grupo y uno de otro grupo; el intruso nunca puede ser también del grupo. */
export function oddMake(rnd: () => number, l: Lvl): OddRound {
  const pool = ODD_GROUPS.filter((g) => g.lvl <= LEVEL_MAX[l]);
  const g = pool[Math.floor(rnd() * pool.length) % pool.length];
  const three = shuffle([...g.items], rnd).slice(0, 3);
  let intruder: string;
  if (g.name === "números pares") intruder = ODD_NUMBERS[Math.floor(rnd() * ODD_NUMBERS.length) % ODD_NUMBERS.length];
  else {
    const others = ODD_GROUPS.filter((o) => o.name !== g.name && o.name !== "números pares").flatMap((o) => o.items as readonly string[]).filter((x) => !(g.items as readonly string[]).includes(x) && !OVERLAP[g.name]?.includes(x));
    intruder = others[Math.floor(rnd() * others.length) % others.length];
  }
  const items = shuffle([...three, intruder], rnd);
  return { items, odd: items.indexOf(intruder), group: g.name };
}
/** Cosas de otros grupos que también serían de este (para no ponerlas de intrusas). */
const OVERLAP: Record<string, string[]> = {
  "cosas que vuelan": ["Avión", "Pato", "Gallina"],
  "cosas que se derriten": ["Chocolate"],
  "cosas para viajar": ["Caballo", "Globo", "Helicóptero"],
  "animales de granja": [],
  "cosas de la cocina": [],
};
