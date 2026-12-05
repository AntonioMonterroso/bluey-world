// Juegos de la fiesta de cumpleaños: canción, repartir el pastel, las sillas,
// ponle la cola al burro y los regalos de los amigos. Lógica pura.
import { rng } from "./game/engine";

// ── La canción ──────────────────────────────────────────────────────

/** Notas en Hz. */
const N = { G3: 196, C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25 } as const;
export type Note = { f: number; d: number };
const line = (s: string): Note[] => s.split(" ").map((t) => { const [n, d] = t.split(":"); return { f: N[n as keyof typeof N], d: Number(d) }; });

/** Canción de cumpleaños propia de la app: letra y melodía originales. */
export function songOf(name?: string) {
  const who = name?.trim() || "amiga, amigo";
  return [
    { text: "¡Hoy es tu día, hoy es tu día!", notes: line("C4:1 E4:1 G4:1 G4:2 C4:1 E4:1 G4:1 G4:2") },
    { text: "Vinimos todos con alegría.", notes: line("A4:1 G4:1 F4:1 E4:1 D4:1 E4:1 F4:2 G4:2") },
    { text: "Pide un deseo, cierra los ojos,", notes: line("E4:1 F4:1 G4:1 A4:2 G4:1 F4:1 E4:1 D4:2") },
    { text: "¡que se cumplan todos tus antojos!", notes: line("D4:1 E4:1 F4:1 G4:1 A4:1 B4:1 C5:2 G4:2") },
    { text: `¡Feliz cumpleaños, ${who}!`, notes: line("C5:1 C5:1 A4:1 B4:1 C5:2 D5:1 E5:3") },
  ];
}
export const BEAT = 0.26;
export const lineSeconds = (notes: Note[]) => notes.reduce((t, n) => t + n.d * BEAT, 0);

/** Música alegre que se repite en el juego de las sillas. */
export const CHAIRS_TUNE: Note[] = line("C4:1 E4:1 G4:1 E4:1 F4:1 A4:1 C5:1 A4:1 G4:1 B4:1 D5:1 B4:1 C5:2 G4:2");

// ── Repartir el pastel ──────────────────────────────────────────────

/** Cuántas rebanadas hacen falta: una para cada quien (tú, Mochito y tus invitados). */
export const slicesFor = (people: number) => Math.max(2, people);
export const SLICES_MAX = 14;
export function cutVerdict(cut: number, people: number): "bien" | "faltan" | "sobran" {
  const need = slicesFor(people);
  return cut === need ? "bien" : cut < need ? "faltan" : "sobran";
}
/** La fracción que le toca a cada quien, en palabras: «un cuarto», «un sexto»… */
export function fractionName(n: number) {
  const names: Record<number, string> = { 2: "un medio", 3: "un tercio", 4: "un cuarto", 5: "un quinto", 6: "un sexto", 7: "un séptimo", 8: "un octavo", 9: "un noveno", 10: "un décimo" };
  return names[n] ?? `un ${n}avo`;
}

// ── Juego de las sillas ─────────────────────────────────────────────

export const CHAIRS_MAX_PLAYERS = 6;
/** Tiempo que tarda cada quien en sentarse cuando para la música (ms). Mochito es rapidito. */
export function reactionOf(id: string, round: number, seed: string) {
  const r = rng(`sillas:${seed}:${round}:${id}`)();
  return id === "mochito" ? 380 + r * 520 : 420 + r * 900;
}
/** Cuánto suena la música antes de parar (ms), distinto en cada ronda. */
export const musicFor = (round: number, seed: string) => 2800 + rng(`musica:${seed}:${round}`)() * 3400;
/** Quién se queda sin silla: el más lento. Si no tocaste, tu tiempo es Infinity. */
export function chairsRound(players: string[], you: number, round: number, seed: string) {
  const times = players.map((p) => ({ id: p, t: p === "tu" ? you : reactionOf(p, round, seed) }));
  const order = [...times].sort((a, b) => a.t - b.t);
  return { seated: order.slice(0, -1).map((x) => x.id), out: order[order.length - 1].id };
}

// ── Ponle la cola al burro ──────────────────────────────────────────

/** Dónde va la cola en el cartel (de 0 a 1). */
export const TAIL_SPOT = { x: 0.2, y: 0.42 };
export function tailScore(x: number, y: number) {
  const d = Math.hypot(x - TAIL_SPOT.x, (y - TAIL_SPOT.y) * 0.8);
  return { d, stars: d <= 0.06 ? 3 : d <= 0.13 ? 2 : d <= 0.24 ? 1 : 0 };
}
/** Dónde quedó la cola, para reírse un poco. */
export function tailPlace(x: number, y: number) {
  if (tailScore(x, y).stars === 3) return "¡justo donde va!";
  if (x > 0.68 && y < 0.38) return "en la cabeza";
  if (x > 0.62 && y < 0.18) return "en una oreja";
  if (y > 0.72) return "en una pata";
  if (x < 0.06 || x > 0.94 || y < 0.04 || y > 0.96) return "fuera del cartel";
  if (x > 0.35 && x < 0.68 && y > 0.3 && y < 0.72) return "en la panza";
  return "cerquita, pero no";
}
/** El intento de un amigo (sale de la fecha, para que no cambie si vuelves a jugar). */
export function friendTry(id: string, seed: string) {
  const r = rng(`cola:${seed}:${id}`);
  return { x: Math.min(0.95, Math.max(0.05, TAIL_SPOT.x + 0.05 + (r() - 0.35) * 0.75)), y: Math.min(0.92, Math.max(0.06, TAIL_SPOT.y + (r() - 0.5) * 0.75)) };
}

// ── Regalos de los amigos ───────────────────────────────────────────

export const FRIEND_GIFTS = [
  { id: "pelota", name: "una pelota", hint: "Es redonda y rebota." },
  { id: "libro", name: "un libro de cuentos", hint: "Tiene muchas hojas y adentro hay una historia." },
  { id: "colores", name: "una caja de colores", hint: "Sirve para pintar de todos colores." },
  { id: "rompecabezas", name: "un rompecabezas", hint: "Tiene muchas piezas que encajan." },
  { id: "carrito", name: "un carrito", hint: "Tiene cuatro ruedas y corre rápido." },
  { id: "cohete", name: "un cohete de juguete", hint: "Dice que llega hasta las estrellas." },
  { id: "maracas", name: "unas maracas", hint: "Suenan chiqui-chiqui cuando las mueves." },
  { id: "cometa", name: "un papalote", hint: "Vuela alto cuando hace viento." },
] as const;
export type FriendGiftId = (typeof FRIEND_GIFTS)[number]["id"];

/** Qué trae cada amigo y las tres opciones para adivinar. Sale del año, así no cambia. */
export function friendGifts(ids: string[], year: number) {
  const used = new Set<string>();
  return ids.map((id) => {
    const r = rng(`regalo-amigo:${year}:${id}`);
    let g = FRIEND_GIFTS[Math.floor(r() * FRIEND_GIFTS.length)];
    for (let k = 0; used.has(g.id) && k < FRIEND_GIFTS.length; k++) g = FRIEND_GIFTS[(FRIEND_GIFTS.indexOf(g) + 1) % FRIEND_GIFTS.length];
    used.add(g.id);
    const others = FRIEND_GIFTS.filter((x) => x.id !== g.id);
    const a = others[Math.floor(r() * others.length)];
    const rest = others.filter((x) => x.id !== a.id);
    const b = rest[Math.floor(r() * rest.length)];
    const options = [g, a, b].sort(() => r() - 0.5).map((x) => x.id);
    return { friend: id, gift: g.id as FriendGiftId, options: options as FriendGiftId[] };
  });
}
export const giftById = (id: FriendGiftId) => FRIEND_GIFTS.find((g) => g.id === id)!;
