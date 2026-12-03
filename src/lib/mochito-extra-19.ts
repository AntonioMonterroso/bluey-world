import { rng, shuffle } from "./game/engine";

// Más de Mochito: visita al faro, hospital de peluches, día de mudanza y estudio de radio,
// y la lógica de cuatro juegos (grupos iguales, restas con galletas, la brújula y adivinanzas). Lógica pura.

type Lvl = "facil" | "normal" | "dificil";

// ── Visita al faro ──────────────────────────────────────────────────

export const SMUDGES = 4;
export const CRANKS = 3;
export const SHIP_NAMES = ["La Gaviota", "El Pescador", "La Estrella del Mar", "El Valiente", "La Tortuga", "El Ancla Dorada"] as const;
export type RockSide = "izq" | "der" | "ninguna";
export type Steer = "izq" | "der" | "recto";
export const STEER_NAMES: Record<Steer, string> = { izq: "Gira a la izquierda", der: "Gira a la derecha", recto: "Sigue derecho" };
export const SHIPS_PER_NIGHT = 4;
/** Los barcos de la noche: algunos traen rocas de un lado, otros vienen con el camino libre. */
export function shipsOf(day: string) {
  const r = rng(`faro:${day}`);
  const names = shuffle([...SHIP_NAMES], r).slice(0, SHIPS_PER_NIGHT);
  const sides: RockSide[] = shuffle(["izq", "der", "ninguna", r() < 0.5 ? "izq" : "der"] as RockSide[], r);
  return names.map((name, i) => ({ name, rocks: sides[i] }));
}
/** Hacia dónde debe ir el barco: lejos de las rocas. */
export const safeSteer = (rocks: RockSide): Steer => (rocks === "izq" ? "der" : rocks === "der" ? "izq" : "recto");
export const LIGHTHOUSE_COINS = 4;
export interface Lighthouse { last?: string; nights?: number; saved?: number }

// ── Hospital de peluches ────────────────────────────────────────────

export const PLUSHIES = [
  { id: "oso", name: "Osito", al: "al osito", color: "#b07a4a" },
  { id: "conejo", name: "Conejita", al: "a la conejita", color: "#e8d8e0" },
  { id: "jirafa", name: "Jirafa", al: "a la jirafa", color: "#e8c15a" },
  { id: "dragon", name: "Dragoncito", al: "al dragoncito", color: "#6aa86a" },
  { id: "pato", name: "Patito", al: "al patito", color: "#f2d64a" },
  { id: "elefante", name: "Elefante", al: "al elefante", color: "#a7b4c4" },
] as const;
export type PlushId = (typeof PLUSHIES)[number]["id"];
export const TOOLS = [
  { id: "aguja", name: "Aguja e hilo" },
  { id: "relleno", name: "Relleno" },
  { id: "boton", name: "Botón nuevo" },
  { id: "espuma", name: "Baño de espuma" },
] as const;
export type ToolId = (typeof TOOLS)[number]["id"];
export const AILMENTS = [
  { id: "descosido", text: "Tiene la costura abierta y se le sale el relleno.", tool: "aguja" },
  { id: "flaco", text: "Perdió casi todo su relleno: está como un globo desinflado.", tool: "relleno" },
  { id: "ojo", text: "Se le cayó un ojo de botón.", tool: "boton" },
  { id: "sucio", text: "Está lleno de lodo y huele a charco.", tool: "espuma" },
] as const satisfies readonly { id: string; text: string; tool: ToolId }[];
export const PATIENTS = 3;
/** Los pacientes de hoy: peluches distintos con males distintos. */
export function patientsOf(day: string) {
  const r = rng(`peluches:${day}`);
  const ps = shuffle(PLUSHIES.map((p) => p.id), r).slice(0, PATIENTS) as PlushId[];
  const as = shuffle([...AILMENTS], r).slice(0, PATIENTS);
  return ps.map((p, i) => ({ plush: p, ailment: as[i] }));
}
export const PLUSH_COINS = 4;
export interface PlushHospital { last?: string; days?: number; healed?: Partial<Record<PlushId, number>> }

// ── Día de mudanza ──────────────────────────────────────────────────

export const ROOMS = [
  { id: "cocina", name: "Cocina" },
  { id: "cuarto", name: "Cuarto" },
  { id: "bano", name: "Baño" },
  { id: "sala", name: "Sala" },
] as const;
export type RoomId = (typeof ROOMS)[number]["id"];
export const MOVE_THINGS = [
  { id: "olla", name: "Olla", room: "cocina", fragile: false, weight: 2 },
  { id: "platos", name: "Platos", room: "cocina", fragile: true, weight: 3 },
  { id: "taza", name: "Taza", room: "cocina", fragile: true, weight: 1 },
  { id: "almohada", name: "Almohada", room: "cuarto", fragile: false, weight: 1 },
  { id: "lampara", name: "Lámpara", room: "cuarto", fragile: true, weight: 2 },
  { id: "osito", name: "Osito de peluche", room: "cuarto", fragile: false, weight: 1 },
  { id: "toalla", name: "Toalla", room: "bano", fragile: false, weight: 1 },
  { id: "espejo", name: "Espejito", room: "bano", fragile: true, weight: 2 },
  { id: "jabon", name: "Jabón", room: "bano", fragile: false, weight: 1 },
  { id: "libros", name: "Libros", room: "sala", fragile: false, weight: 4 },
  { id: "cojin", name: "Cojín", room: "sala", fragile: false, weight: 1 },
  { id: "florero", name: "Florero", room: "sala", fragile: true, weight: 2 },
] as const;
export type ThingId = (typeof MOVE_THINGS)[number]["id"];
export const thing = (id: ThingId) => MOVE_THINGS.find((t) => t.id === id)!;
/** Lo que hay que empacar hoy: dos cosas de cada cuarto. */
export function movingOf(day: string): ThingId[] {
  const r = rng(`mudanza:${day}`);
  return shuffle(ROOMS.flatMap((room) => shuffle(MOVE_THINGS.filter((t) => t.room === room.id).map((t) => t.id), r).slice(0, 2)), r) as ThingId[];
}
/** Cuánto pesa cada caja, según lo que lleva. */
export function boxWeights(packed: Partial<Record<ThingId, RoomId>>) {
  const w: Record<RoomId, number> = { cocina: 0, cuarto: 0, bano: 0, sala: 0 };
  for (const [id, room] of Object.entries(packed) as [ThingId, RoomId][]) w[room] += thing(id).weight;
  return w;
}
/** ¿Las cajas subieron al camión de la más pesada a la más liviana? Las que pesan igual pueden ir en cualquier orden. */
export const loadOk = (order: RoomId[], w: Record<RoomId, number>) => order.every((r, i) => i === 0 || w[order[i - 1]] >= w[r]);
/** Cajas que llevan algo frágil. */
export const fragileBoxes = (packed: Partial<Record<ThingId, RoomId>>) => [...new Set((Object.entries(packed) as [ThingId, RoomId][]).filter(([id]) => thing(id).fragile).map(([, r]) => r))];
export const MOVING_COINS = 4;
export interface Moving { last?: string; moves?: number; perfect?: number }

// ── Estudio de radio ────────────────────────────────────────────────

export const SONGS = [
  { id: "cumbia", name: "Cumbia del hueso", mood: "bailar" },
  { id: "marcha", name: "Marcha de las patitas", mood: "bailar" },
  { id: "cuna", name: "Canción de cuna lunera", mood: "dormir" },
  { id: "lluvia", name: "Gotitas en la ventana", mood: "dormir" },
  { id: "cumple", name: "Hoy es tu día", mood: "celebrar" },
  { id: "fiesta", name: "Fiesta en el parque", mood: "celebrar" },
] as const;
export type SongId = (typeof SONGS)[number]["id"];
export const REQUESTS = [
  { mood: "bailar", text: "¡Hola, radio Mochito! Estamos en el recreo y queremos algo para bailar." },
  { mood: "dormir", text: "Buenas noches. Mi hermanito no se puede dormir, ¿pueden poner algo tranquilo?" },
  { mood: "celebrar", text: "¡Hoy cumple años mi abuela! ¿Le ponen una canción de fiesta?" },
] as const;
export const SKIES = [
  { id: "sol", name: "Soleado", line: "¡Día de sol! No olviden la gorra y el agua." },
  { id: "lluvia", name: "Lluvioso", line: "Va a llover: saquen el paraguas y las botas." },
  { id: "nublado", name: "Nublado", line: "Cielo nublado y fresquito: lleven un suéter." },
  { id: "viento", name: "Con viento", line: "Hay mucho viento: buen día para volar barriletes." },
] as const;
export type SkyId = (typeof SKIES)[number]["id"];
export const CALLS = [
  { q: "Llamo porque mi perrito está triste. ¿Qué hago?", good: "Juega con él y sácalo a pasear.", bad: ["Déjalo solito todo el día.", "Dale chocolate."] },
  { q: "¡Hola! Se me olvidó el cumpleaños de mi amiga. ¿Qué hago?", good: "Llámala, felicítala y hazle una tarjeta.", bad: ["Haz como que no pasó nada.", "Dile que fue su culpa."] },
  { q: "Mi hermana rompió mi dibujo sin querer y me dio mucho coraje.", good: "Respira hondo y dile cómo te sientes.", bad: ["Rompe algo de ella.", "No le hables nunca más."] },
  { q: "Quiero ayudar en casa, pero no sé cómo.", good: "Puedes poner la mesa o regar las plantas.", bad: ["Mejor no hagas nada.", "Usa la estufa sin un adulto."] },
  { q: "Llegó alguien nuevo a mi clase y no tiene con quién jugar.", good: "Ve a saludar e invita a jugar.", bad: ["Búrlate de quien llega nuevo.", "Haz como que no está."] },
] as const;
/** El programa de hoy: un pedido, el cielo de la ventana y dos llamadas. */
export function showOf(day: string) {
  const r = rng(`radio:${day}`);
  const request = REQUESTS[Math.floor(r() * REQUESTS.length) % REQUESTS.length];
  const sky = SKIES[Math.floor(r() * SKIES.length) % SKIES.length].id as SkyId;
  const calls = shuffle([...CALLS], r).slice(0, 2).map((c) => ({ q: c.q, good: c.good, options: shuffle([c.good, ...c.bad], r) }));
  return { request, sky, calls };
}
export const RADIO_COINS = 4;
export interface Radio { last?: string; shows?: number; played?: Partial<Record<SongId, number>> }

// ── Grupos iguales ──────────────────────────────────────────────────

export const GROUP_ROUNDS = 8;
export interface GroupRound { groups: number; each: number; options: number[]; ok: number }
export function groupMake(rnd: () => number, l: Lvl): GroupRound {
  const [gMax, nMax] = l === "facil" ? [3, 4] : l === "normal" ? [4, 5] : [5, 6];
  const groups = 2 + (Math.floor(rnd() * (gMax - 1)) % (gMax - 1));
  const each = 2 + (Math.floor(rnd() * (nMax - 1)) % (nMax - 1));
  const ans = groups * each;
  const cands = [groups + each, ans + each, ans - each, ans + 1, ans - 1, ans + groups].filter((v) => v > 0 && v !== ans);
  const opts = [ans];
  for (const c of shuffle(cands, rnd)) { if (opts.length >= (l === "dificil" ? 4 : 3)) break; if (!opts.includes(c)) opts.push(c); }
  const options = shuffle(opts, rnd);
  return { groups, each, options, ok: options.indexOf(ans) };
}

// ── Restas con galletas ─────────────────────────────────────────────

export const SUB_ROUNDS = 8;
export interface SubRound { total: number; eaten: number; options: number[]; ok: number }
export function subMake(rnd: () => number, l: Lvl): SubRound {
  const max = l === "facil" ? 10 : l === "normal" ? 15 : 20;
  const total = 4 + (Math.floor(rnd() * (max - 3)) % (max - 3));
  const eaten = 1 + (Math.floor(rnd() * (total - 1)) % (total - 1));
  const ans = total - eaten;
  const cands = [total + eaten, ans + 1, ans - 1, ans + 2, eaten].filter((v) => v >= 0 && v !== ans);
  const opts = [ans];
  for (const c of shuffle(cands, rnd)) { if (opts.length >= 3) break; if (!opts.includes(c)) opts.push(c); }
  const options = shuffle(opts, rnd);
  return { total, eaten, options, ok: options.indexOf(ans) };
}

// ── La brújula ──────────────────────────────────────────────────────

export type Dir = "norte" | "sur" | "este" | "oeste";
const DMOVE: Record<Dir, [number, number]> = { norte: [-1, 0], sur: [1, 0], este: [0, 1], oeste: [0, -1] };
const OPPOSITE: Record<Dir, Dir> = { norte: "sur", sur: "norte", este: "oeste", oeste: "este" };
export const COMPASS_ROUNDS = 6;
export const compassSpec = (l: Lvl) => (l === "facil" ? { n: 4, steps: 1, dirs: ["norte", "este"] as Dir[] } : l === "normal" ? { n: 5, steps: 2, dirs: ["norte", "sur", "este", "oeste"] as Dir[] } : { n: 6, steps: 3, dirs: ["norte", "sur", "este", "oeste"] as Dir[] });
export interface CompassRound { n: number; start: number; moves: { dir: Dir; k: number }[]; end: number }
/** Unas indicaciones que nunca sacan a Mochito del mapa. */
export function compassMake(rnd: () => number, l: Lvl): CompassRound {
  const { n, steps, dirs } = compassSpec(l);
  for (let t = 0; t < 500; t++) {
    const start = Math.floor(rnd() * n * n) % (n * n);
    let r = Math.floor(start / n), c = start % n;
    const moves: { dir: Dir; k: number }[] = [];
    let ok = true;
    for (let s = 0; s < steps; s++) {
      const dir = dirs[Math.floor(rnd() * dirs.length) % dirs.length];
      const prev = moves.length ? moves[moves.length - 1].dir : null;
      if (prev && (prev === dir || OPPOSITE[prev] === dir)) { ok = false; break; }
      const k = 1 + (Math.floor(rnd() * 3) % 3);
      r += DMOVE[dir][0] * k; c += DMOVE[dir][1] * k;
      if (r < 0 || r >= n || c < 0 || c >= n) { ok = false; break; }
      moves.push({ dir, k });
    }
    if (ok) return { n, start, moves, end: r * n + c };
  }
  return { n, start: n * (n - 1), moves: [{ dir: "norte", k: 1 }], end: n * (n - 2) };
}
export const moveText = (m: { dir: Dir; k: number }) => `${m.k} ${m.k === 1 ? "paso" : "pasos"} al ${m.dir}`;

// ── Adivinanzas ─────────────────────────────────────────────────────

export const RIDDLES = [
  { id: "reloj", name: "El reloj", text: "Tengo agujas pero no coso, y te digo la hora sin hablar." },
  { id: "luna", name: "La luna", text: "Salgo de noche, a veces redonda y a veces como una uña, y brillo en el cielo." },
  { id: "libro", name: "El libro", text: "Tengo hojas pero no soy árbol, tengo lomo pero no soy animal." },
  { id: "paraguas", name: "El paraguas", text: "Me abres cuando llueve y me cierras al entrar a la casa." },
  { id: "llave", name: "La llave", text: "Abro puertas sin tener manos, y vivo colgada de un llavero." },
  { id: "tijeras", name: "Las tijeras", text: "Tengo dos ojos y dos puntas; con cuidado corto el papel." },
  { id: "huevo", name: "El huevo", text: "Blanco por fuera, amarillo por dentro, y de mí sale un pollito." },
  { id: "campana", name: "La campana", text: "Tengo lengua y no hablo; si me mueves, hago tolón tolón." },
  { id: "lapiz", name: "El lápiz", text: "Escribo sin hablar, y cuando me gasto me sacan punta." },
  { id: "sol", name: "El sol", text: "Salgo en la mañana, caliento todo y en la noche me voy a dormir." },
  { id: "pez", name: "El pez", text: "Vivo en el agua, no tengo patas y nado con mi cola." },
  { id: "avion", name: "El avión", text: "Vuelo sin plumas y llevo gente de viaje por las nubes." },
  { id: "manzana", name: "La manzana", text: "Soy roja o verde, crezco en un árbol y me puedes morder." },
  { id: "estrella", name: "La estrella", text: "Soy chiquita en el cielo, titilo de noche y tengo puntas en los dibujos." },
  { id: "telefono", name: "El teléfono", text: "Suena, suena y cuando contestas oyes la voz de alguien que está lejos." },
  { id: "gato", name: "El gato", text: "Tengo bigotes, digo miau y me encanta dormir al sol." },
] as const;
export type RiddleId = (typeof RIDDLES)[number]["id"];
export const RIDDLE_ROUNDS = 8;
export interface RiddleRound { id: RiddleId; options: RiddleId[]; ok: number }
export function riddleMake(rnd: () => number, l: Lvl): RiddleRound[] {
  const ids = shuffle(RIDDLES.map((r) => r.id), rnd).slice(0, RIDDLE_ROUNDS) as RiddleId[];
  const n = l === "facil" ? 3 : l === "normal" ? 4 : 5;
  return ids.map((id) => {
    const options = shuffle([id, ...shuffle(RIDDLES.map((r) => r.id).filter((x) => x !== id), rnd).slice(0, n - 1)], rnd) as RiddleId[];
    return { id, options, ok: options.indexOf(id) };
  });
}
