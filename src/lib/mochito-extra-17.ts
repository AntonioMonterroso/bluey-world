import { rng, shuffle } from "./game/engine";

// Más de Mochito: caminata en la montaña, lavandería, desfile de carnaval y visita al apicultor,
// y la lógica de cuatro juegos (paga exacto, opuestos, el calendario y cuenta las sílabas). Lógica pura.

type Lvl = "facil" | "normal" | "dificil";

// ── Caminata en la montaña ──────────────────────────────────────────

export const PACK_ITEMS = [
  { id: "agua", name: "Agua" },
  { id: "gorra", name: "Gorra" },
  { id: "chaqueta", name: "Chaqueta" },
  { id: "mapa", name: "Mapa" },
  { id: "linterna", name: "Linterna" },
  { id: "bocadillo", name: "Bocadillo" },
] as const;
export type PackId = (typeof PACK_ITEMS)[number]["id"];
export const PACK_MAX = 3;
export const TRAILS = [
  { id: "bosque", name: "Sendero del bosque", lo: "el sendero del bosque", peak: "El mirador del bosque", color: "#4a8a4f", needs: ["agua", "mapa", "bocadillo"], why: { agua: "Me dio sed a medio camino.", mapa: "Había muchos caminos y casi nos perdemos.", bocadillo: "Me rugió la panza antes de llegar." } },
  { id: "volcan", name: "Subida al volcán", lo: "la subida al volcán", peak: "La cumbre del volcán", color: "#8a5a4a", needs: ["agua", "gorra", "chaqueta"], why: { agua: "El sol pegaba fuerte y me dio sed.", gorra: "No había sombra y el sol me daba en la cabeza.", chaqueta: "Arriba hacía mucho frío y viento." } },
  { id: "cascada", name: "Camino a la cascada", lo: "el camino a la cascada", peak: "La cascada escondida", color: "#5f7f5a", needs: ["agua", "linterna", "mapa"], why: { agua: "Me dio sed, ¡y el agua del río no se toma!", linterna: "Pasamos por una cueva oscura.", mapa: "El camino se partía en tres." } },
] as const satisfies readonly { id: string; name: string; lo: string; peak: string; color: string; needs: readonly PackId[]; why: Partial<Record<PackId, string>> }[];
export type TrailId = (typeof TRAILS)[number]["id"];
/** Lo que faltó en la mochila para ese sendero. */
export function packMissing(trail: TrailId, pack: PackId[]) {
  const t = TRAILS.find((x) => x.id === trail)!;
  return (t.needs as readonly PackId[]).filter((n) => !pack.includes(n));
}
export const TRACKS = [
  { id: "venado", name: "Venado", hint: "Dos pezuñas juntas, como un corazón partido." },
  { id: "conejo", name: "Conejo", hint: "Dos huellas largas atrás y dos chiquitas adelante." },
  { id: "pajaro", name: "Pájaro", hint: "Tres deditos delgados, como una flecha." },
  { id: "mapache", name: "Mapache", hint: "Cinco deditos largos, como una manita." },
  { id: "perro", name: "Perro", hint: "Una almohadilla y cuatro deditos redondos, ¡como Mochito!" },
] as const;
export type TrackId = (typeof TRACKS)[number]["id"];
export const TRACKS_PER_HIKE = 3;
export const tracksOf = (day: string) => shuffle(TRACKS.map((t) => t.id), rng(`huellas:${day}`)).slice(0, TRACKS_PER_HIKE) as TrackId[];
/** Opciones para adivinar una huella: la correcta y dos más. */
export function trackOptions(day: string, id: TrackId) {
  const r = rng(`huella-opc:${day}:${id}`);
  return shuffle([id, ...shuffle(TRACKS.map((t) => t.id).filter((x) => x !== id), r).slice(0, 2)], r) as TrackId[];
}
export const HIKE_COINS = 4;
export const hikeCoins = (packed: number, tracks: number) => HIKE_COINS + packed + tracks;
export interface Hike { last?: string; hikes?: number; peaks?: Partial<Record<TrailId, number>> }

// ── Lavandería ──────────────────────────────────────────────────────

export const CLOTHES = [
  { id: "camisa-b", name: "Camisa blanca", white: true, color: "#f4f1ea" },
  { id: "toalla-b", name: "Toalla blanca", white: true, color: "#f8f6f0" },
  { id: "sabana", name: "Sábana blanca", white: true, color: "#eef0f2" },
  { id: "calceta-b", name: "Calcetas blancas", white: true, color: "#f2efe8" },
  { id: "playera-r", name: "Playera roja", white: false, color: "#d6453d" },
  { id: "pantalon", name: "Pantalón azul", white: false, color: "#3f5f9a" },
  { id: "vestido", name: "Vestido verde", white: false, color: "#4a9a5b" },
  { id: "sueter", name: "Suéter morado", white: false, color: "#7a4a9a" },
  { id: "short", name: "Short amarillo", white: false, color: "#f0c040" },
  { id: "pijama", name: "Pijama naranja", white: false, color: "#e8843a" },
] as const;
export type ClothId = (typeof CLOTHES)[number]["id"];
export const LOAD = 8;
/** La canasta de hoy: siempre con blancos y de color. */
export function basketOf(day: string): ClothId[] {
  const r = rng(`canasta:${day}`);
  const whites = shuffle(CLOTHES.filter((c) => c.white).map((c) => c.id), r).slice(0, 3);
  const colors = shuffle(CLOTHES.filter((c) => !c.white).map((c) => c.id), r).slice(0, LOAD - 3);
  return shuffle([...whites, ...colors], r) as ClothId[];
}
export const isWhite = (id: ClothId) => CLOTHES.find((c) => c.id === id)!.white;
/** Cuántas prendas quedaron en la canasta que no era. */
export function sortErrors(basket: ClothId[], bins: Partial<Record<ClothId, "blancos" | "colores">>) {
  return basket.filter((id) => bins[id] !== (isWhite(id) ? "blancos" : "colores")).length;
}
export const WATER = [
  { id: "fria", name: "Agua fría", tip: "La ropa de color se lava en agua fría para que no se destiña." },
  { id: "caliente", name: "Agua caliente", tip: "El agua caliente puede despintar la ropa de color." },
] as const;
export const SOCK_COLORS = ["#d6453d", "#3f74c4", "#f0c040", "#4a9a5b", "#7a4a9a", "#e8843a"] as const;
/** Calcetines sueltos para emparejar: dos pares son del mismo color y solo cambia la raya. */
export function socksOf(day: string, pairs = 4) {
  const r = rng(`calcetines:${day}`);
  const cs = shuffle([...SOCK_COLORS], r);
  const kinds = [{ color: cs[0], stripe: true }, { color: cs[0], stripe: false }, ...cs.slice(1, pairs - 1).map((c) => ({ color: c, stripe: r() < 0.5 }))];
  return shuffle(kinds.flatMap((k, i) => [{ ...k, pair: i, id: i * 2 }, { ...k, pair: i, id: i * 2 + 1 }]), r);
}
export const LAUNDRY_COINS = 4;
export interface Laundry { last?: string; loads?: number; perfect?: number }

// ── Desfile de carnaval ─────────────────────────────────────────────

export const FLOAT_SHAPES = [{ id: "barco", name: "Barco" }, { id: "dragon", name: "Dragón" }, { id: "castillo", name: "Castillo" }, { id: "pastel", name: "Pastel" }] as const;
export const FLOAT_DECOS = [{ id: "flores", name: "Flores" }, { id: "globos", name: "Globos" }, { id: "estrellas", name: "Estrellas" }, { id: "banderines", name: "Banderines" }] as const;
export const FLOAT_COLORS = ["#d6453d", "#3f74c4", "#f0c040", "#4a9a5b", "#c94f9a"] as const;
export type FloatShape = (typeof FLOAT_SHAPES)[number]["id"];
export type FloatDeco = (typeof FLOAT_DECOS)[number]["id"];
export interface Float { shape: FloatShape; decos: FloatDeco[]; color: number }
export const DECO_MAX = 2;
export const BEATS = 8;
export const BEAT_MS = 800;
export const BEAT_WINDOW = 230;
/** ¿El toque cayó en un tiempo de la banda? Devuelve el número de tiempo o -1. */
export function beatHit(elapsed: number, lead = BEAT_MS) {
  const t = elapsed - lead;
  if (t < -BEAT_WINDOW) return -1;
  const k = Math.round(t / BEAT_MS);
  if (k < 0 || k >= BEATS) return -1;
  return Math.abs(t - k * BEAT_MS) <= BEAT_WINDOW ? k : -1;
}
export const PARADE_COINS = 4;
export const paradeCoins = (hits: number) => PARADE_COINS + Math.floor(hits / 2);
export const SHELF_FLOATS = 6;
export interface Parade { last?: string; parades?: number; perfect?: number; floats?: Float[] }

// ── Visita al apicultor ─────────────────────────────────────────────

export const SUIT = [{ id: "velo", name: "Sombrero con velo" }, { id: "guantes", name: "Guantes" }, { id: "botas", name: "Botas" }] as const;
export type SuitId = (typeof SUIT)[number]["id"];
export const FRAMES = 3;
export const HONEYS = [
  { id: "azahar", name: "Miel de azahar", flower: "flores de naranjo", color: "#f2c14e" },
  { id: "cafe", name: "Miel de café", flower: "flores de café", color: "#b5782f" },
  { id: "milflores", name: "Miel de mil flores", flower: "flores del campo", color: "#e0a030" },
  { id: "aguacate", name: "Miel de aguacate", flower: "flores de aguacate", color: "#7a4a22" },
] as const;
export type HoneyId = (typeof HONEYS)[number]["id"];
export const honeyOf = (day: string) => HONEYS[Math.floor(rng(`miel:${day}`)() * HONEYS.length) % HONEYS.length];
/** El frasco se llena solo; hay que parar entre las dos rayitas. */
export const JAR_LOW = 70;
export const JAR_HIGH = 90;
export const JAR_MS = 2600;
export const jarOk = (level: number) => level >= JAR_LOW && level <= JAR_HIGH;
export const BEE_COINS = 4;
export const beeCoins = (calm: number, jars: number) => BEE_COINS + calm + jars;
export interface Bees { last?: string; visits?: number; jars?: Partial<Record<HoneyId, number>> }

// ── Paga exacto ─────────────────────────────────────────────────────

export const PAY_ROUNDS = 6;
export const payDenoms = (l: Lvl) => (l === "facil" ? [1, 5, 10] : l === "normal" ? [0.5, 1, 5, 10, 20] : [0.25, 0.5, 1, 5, 10, 20]);
const r2 = (n: number) => Math.round(n * 100) / 100;
export interface PayRound { price: number; wallet: number[]; item: number }
export const PAY_ITEMS = ["Un helado", "Un lápiz", "Una pelota", "Un libro", "Unas galletas", "Un globo", "Un jugo", "Unos crayones"] as const;
/** Un precio y un monedero con lo justo para pagarlo exacto, más algunas monedas de sobra. */
export function payMake(rnd: () => number, l: Lvl): PayRound {
  const ds = payDenoms(l);
  const parts = l === "facil" ? 2 + (Math.floor(rnd() * 2) % 2) : 3 + (Math.floor(rnd() * 2) % 2);
  const used = Array.from({ length: parts }, () => ds[Math.floor(rnd() * ds.length) % ds.length]);
  const price = r2(used.reduce((s, c) => s + c, 0));
  const extra = Array.from({ length: l === "facil" ? 2 : 3 }, () => ds[Math.floor(rnd() * ds.length) % ds.length]);
  const wallet = [...used, ...extra].sort((a, b) => b - a);
  return { price, wallet, item: Math.floor(rnd() * PAY_ITEMS.length) % PAY_ITEMS.length };
}
/** ¿Se puede pagar justo con esas monedas? */
export function canPay(wallet: number[], price: number) {
  const target = Math.round(price * 100);
  let can = new Set([0]);
  for (const c of wallet.map((x) => Math.round(x * 100))) can = new Set([...can, ...[...can].map((v) => v + c)]);
  return can.has(target);
}

// ── Opuestos ────────────────────────────────────────────────────────

export const OPPOSITES = [
  ["GRANDE", "PEQUEÑO"], ["DÍA", "NOCHE"], ["ARRIBA", "ABAJO"], ["CALIENTE", "FRÍO"], ["RÁPIDO", "LENTO"], ["ALTO", "BAJO"],
  ["LLENO", "VACÍO"], ["ABIERTO", "CERRADO"], ["DENTRO", "FUERA"], ["MOJADO", "SECO"], ["FELIZ", "TRISTE"], ["CERCA", "LEJOS"],
  ["DURO", "BLANDO"], ["LIMPIO", "SUCIO"], ["NUEVO", "VIEJO"], ["PRIMERO", "ÚLTIMO"], ["ENTRAR", "SALIR"], ["RUIDO", "SILENCIO"],
  ["PESADO", "LIVIANO"], ["DULCE", "SALADO"],
] as const;
export const OPP_ROUNDS = 3;
export const oppSpec = (l: Lvl) => (l === "facil" ? 3 : l === "normal" ? 4 : 5);
export interface OppRound { left: string[]; right: string[]; match: number[] }
/** Unas palabras a la izquierda y sus contrarios revueltos a la derecha. `match[i]` es dónde quedó el contrario de `left[i]`. */
export function oppMake(rnd: () => number, l: Lvl): OppRound {
  const pairs = shuffle([...OPPOSITES], rnd).slice(0, oppSpec(l)).map((p) => (rnd() < 0.5 ? [p[0], p[1]] : [p[1], p[0]]));
  const left = pairs.map((p) => p[0]);
  const right = shuffle(pairs.map((p) => p[1]), rnd);
  return { left, right, match: pairs.map((p) => right.indexOf(p[1])) };
}

// ── El calendario ───────────────────────────────────────────────────

export const WEEKDAYS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"] as const;
export const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"] as const;
export const CAL_ROUNDS = 8;
export interface CalRound { kind: "dia" | "ayer" | "mes" | "mesantes"; base: number; n: number; text: string; options: string[]; ok: number; answer: string }
const mod = (a: number, m: number) => ((a % m) + m) % m;
export function calMake(rnd: () => number, l: Lvl): CalRound {
  const kinds: CalRound["kind"][] = l === "facil" ? ["dia", "ayer"] : l === "normal" ? ["dia", "ayer", "mes"] : ["dia", "ayer", "mes", "mesantes"];
  const kind = kinds[Math.floor(rnd() * kinds.length) % kinds.length];
  const isMonth = kind === "mes" || kind === "mesantes";
  const list: readonly string[] = isMonth ? MONTHS : WEEKDAYS;
  const base = Math.floor(rnd() * list.length) % list.length;
  const maxN = l === "facil" ? 3 : l === "normal" ? 5 : 10;
  const n = kind === "ayer" ? 1 : kind === "mesantes" ? 1 + (Math.floor(rnd() * 2) % 2) : 1 + (Math.floor(rnd() * maxN) % maxN);
  const at = mod(kind === "ayer" || kind === "mesantes" ? base - n : base + n, list.length);
  const answer = list[at];
  const text =
    kind === "dia" ? (n === 1 ? `Si hoy es ${list[base]}, ¿qué día será mañana?` : `Si hoy es ${list[base]}, ¿qué día será en ${n} días?`)
    : kind === "ayer" ? `Si hoy es ${list[base]}, ¿qué día fue ayer?`
    : kind === "mes" ? (n === 1 ? `¿Qué mes viene después de ${list[base]}?` : `Si estamos en ${list[base]}, ¿en qué mes estaremos dentro de ${n} meses?`)
    : n === 1 ? `¿Qué mes viene antes de ${list[base]}?` : `Si estamos en ${list[base]}, ¿en qué mes estábamos hace ${n} meses?`;
  const near = [mod(at + 1, list.length), mod(at - 1, list.length), base, mod(at + 2, list.length)].filter((i) => i !== at);
  const others = [...new Set(near)].slice(0, 3).filter((i) => i !== at);
  const options = shuffle([answer, ...shuffle(others, rnd).slice(0, l === "facil" ? 2 : 3).map((i) => list[i])], rnd);
  return { kind, base, n, text, options, ok: options.indexOf(answer), answer };
}

// ── Cuenta las sílabas ──────────────────────────────────────────────

export const SYLLABLE_WORDS = [
  "SOL", "PAN", "MAR", "FLOR", "LUZ", "PEZ",
  "CA·SA", "PE·RRO", "GA·TO", "LU·NA", "MA·NO", "SO·PA", "HUE·SO", "TRE·NES", "FRE·SA", "NU·BE",
  "PE·LO·TA", "ZA·PA·TO", "GA·LLE·TA", "VEN·TA·NA", "CA·MI·SA", "PA·LO·MA", "TO·MA·TE", "CO·NE·JO",
  "MA·RI·PO·SA", "BI·CI·CLE·TA", "TE·LÉ·FO·NO", "CO·CO·DRI·LO", "CA·RA·CO·LA", "MO·CHI·LI·TA",
  "HI·PO·PÓ·TA·MO", "RI·NO·CE·RON·TE", "RE·FRI·GE·RA·DOR", "MA·TE·MÁ·TI·CAS", "CA·LA·BA·CI·TA",
] as const;
export const SYL_ROUNDS = 8;
export const sylSpec = (l: Lvl) => (l === "facil" ? [1, 3] : l === "normal" ? [2, 4] : [3, 5]);
export const sylParts = (w: string) => w.split("·");
export function sylMake(rnd: () => number, l: Lvl) {
  const [lo, hi] = sylSpec(l);
  const pool = SYLLABLE_WORDS.filter((w) => { const n = sylParts(w).length; return n >= lo && n <= hi; });
  return shuffle([...pool], rnd).slice(0, SYL_ROUNDS);
}
