import { dayKey } from "./game/engine";
import type { Expression } from "./mochito-rig";

// Más cosas de Mochito: poses para sus fotos, lo que sueña cada noche y las cartas que te escribe. Lógica pura.

const DAY = 86_400_000;
const dayMs = (key: string) => { const [y, m, d] = key.split("-").map(Number); return new Date(y, m - 1, d).getTime(); };
const hashOf = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
const pickBy = <T,>(list: readonly T[], seed: string) => list[hashOf(seed) % list.length];

// ── Poses para las fotos ────────────────────────────────────────────

export type PhotoPose = "feliz" | "muy_feliz" | "guino" | "sorprendido" | "orgulloso" | "curioso" | "ladrando" | "dormido";
export const PHOTO_POSES: { id: PhotoPose; name: string }[] = [
  { id: "feliz", name: "Sonriendo" },
  { id: "muy_feliz", name: "Muy feliz" },
  { id: "guino", name: "Guiño" },
  { id: "sorprendido", name: "¡Sorpresa!" },
  { id: "orgulloso", name: "Orgulloso" },
  { id: "curioso", name: "Curioso" },
  { id: "ladrando", name: "Ladrando" },
  { id: "dormido", name: "Dormidito" },
];
export const poseMood = (p: PhotoPose): Expression => p;

/** Lo que dice Mochito al ver la foto recién tomada. */
export function photoLine(pose: PhotoPose) {
  const lines: Record<PhotoPose, string> = {
    feliz: "¡Clic! Salí guapísimo. Guárdala bien.",
    muy_feliz: "¡Mira qué sonrisota! Se me ven todos los dientes.",
    guino: "Guiño, guiño. Soy todo un modelo.",
    sorprendido: "¡Ay! El flash me sorprendió. Pero quedó chistosa.",
    orgulloso: "Esta es mi pose de campeón.",
    curioso: "¿Qué hay dentro de la cámara? ¿Un pajarito?",
    ladrando: "¡Guau! Salió mi ladrido y todo.",
    dormido: "Zzz… ¿me tomaste foto dormido? Qué vergüenza… pero salí tierno.",
  };
  return lines[pose];
}

// ── Sueños ──────────────────────────────────────────────────────────

export interface DreamCtx { friends: string[]; places: string[]; harvest: string[]; nickname?: string }

const DREAMS: ((c: { friend: string; place: string; food: string; you: string }) => string)[] = [
  (c) => `Soñé que ${c.friend} y yo encontrábamos un hueso gigante en ${c.place}. Tan grande que no cabía en la puerta.`,
  (c) => `Soñé que volaba como globo por encima de ${c.place}. Desde arriba te vi y te saludé con la cola.`,
  (c) => `Soñé que llovían galletas. ${c.you} y yo abrimos la boca y ¡ñam, ñam, ñam!`,
  (c) => `Soñé que era chef y te cocinaba un pastel de ${c.food}. Te gustó tanto que pediste otro.`,
  (c) => `Soñé que corría muy rápido, más que el tren, y ${c.friend} me echaba porras.`,
  () => `Soñé que la luna era una pelota y yo la traía de regreso. ¡Estaba fresquita!`,
  (c) => `Soñé que hablaba con las mariposas del jardín. Me dijeron que mis ${c.food} son las más ricas.`,
  (c) => `Soñé que hacíamos una pijamada en ${c.place} con ${c.friend}. Nadie se durmió de tanto reír.`,
  (c) => `Soñé que tenía un sombrero mágico que sacaba juguetes. Saqué uno para ${c.you}.`,
  () => `Soñé que nadaba con peces de colores. Uno me hizo cosquillas en la nariz y estornudé burbujas.`,
  (c) => `Soñé que era el perrito más alto del mundo y podía ver tu casa desde ${c.place}.`,
  (c) => `Soñé que perdía mi pelota y ${c.friend} me ayudaba a buscarla. Estaba debajo de mi almohada.`,
  (c) => `Soñé que bailábamos en una fiesta con ${c.friend}. Yo bailaba moviendo las orejas.`,
  (c) => `Soñé que cosechaba ${c.food} tan grandes como yo. Tuve que rodarlas a la canasta.`,
  (c) => `Soñé algo raro: las nubes eran de algodón de azúcar y ${c.you} hacía una escalera para alcanzarlas.`,
  (c) => `Soñé que ${c.you} y yo íbamos en bote hasta una isla llena de huesitos de premio.`,
];
const PLACES_DEF = ["el parque", "la playa", "la montaña", "la feria"];
const FOODS_DEF = ["zanahorias", "fresas", "galletas", "calabazas"];

/** Lo que soñó Mochito la noche antes de ese día. Sale de la fecha y de lo que ha vivido contigo. */
export function dreamOf(day: string, c: DreamCtx): { id: string; text: string } {
  const friend = c.friends.length ? pickBy(c.friends, `amigo:${day}`) : "un perrito nuevo";
  const place = pickBy(c.places.length ? c.places : PLACES_DEF, `lugar:${day}`);
  const food = pickBy(c.harvest.length ? c.harvest : FOODS_DEF, `comida:${day}`);
  const you = c.nickname?.trim() || "tú";
  const k = hashOf(`sueño:${day}`) % DREAMS.length;
  const text = DREAMS[k]({ friend, place, food, you });
  return { id: day, text: text[0].toUpperCase() + text.slice(1) };
}

/** Después de las 6 de la mañana ya despertó y te puede contar lo que soñó. */
export const awakeToTell = (now: number) => new Date(now).getHours() >= 6;

export const DREAMS_MAX = 60;
export function addDream(list: { id: string; text: string }[] | undefined, d: { id: string; text: string }) {
  return [d, ...(list ?? []).filter((x) => x.id !== d.id)].slice(0, DREAMS_MAX);
}

// ── Cartas de Mochito para ti ───────────────────────────────────────

export const LETTER_EVERY = 3;
export interface LetterCtx { nickname?: string; days: number; level: number; walks: number; tricks: number; harvested: number; friends: number; photos: number }

/** El día de la carta más reciente (cada tres días, contando desde una fecha fija). */
export function letterDay(now: number): string {
  const base = dayMs("2026-01-01");
  const today = dayMs(dayKey(now));
  const n = Math.floor((today - base) / DAY);
  return dayKey(base + (n - (((n % LETTER_EVERY) + LETTER_EVERY) % LETTER_EVERY)) * DAY + 12 * 3_600_000);
}
export const daysToNextLetter = (now: number) => {
  const n = Math.floor((dayMs(dayKey(now)) - dayMs("2026-01-01")) / DAY);
  return LETTER_EVERY - (((n % LETTER_EVERY) + LETTER_EVERY) % LETTER_EVERY);
};

/** La carta que Mochito te escribe ese día, con cosas que han hecho juntos. */
export function mochitoLetter(day: string, c: LetterCtx): { id: string; title: string; body: string[] } {
  const you = c.nickname?.trim() || "mi persona favorita";
  const facts = [
    c.days > 1 && `Ya llevamos ${c.days} días juntos. Los conté con las patas y no me alcanzaron.`,
    c.walks > 0 && `Me encantan nuestros paseos. Ya van ${c.walks} y quiero mil más.`,
    c.tricks > 0 && `Gracias por enseñarme ${c.tricks === 1 ? "mi truco" : `mis ${c.tricks} trucos`}. Los practico cuando no me ves.`,
    c.harvested > 0 && `El jardín se ve precioso. Ya cosechamos ${c.harvested} ${c.harvested === 1 ? "vez" : "veces"}.`,
    c.friends > 0 && `Les cuento a mis ${c.friends === 1 ? "amigo" : `${c.friends} amigos`} del parque que tú me cuidas. Todos te quieren conocer.`,
    c.photos > 0 && `Veo nuestras fotos del álbum y me pongo a mover la cola solito.`,
    c.level > 1 && `Ya soy nivel ${c.level}. ¡Todo es gracias a ti!`,
  ].filter(Boolean) as string[];
  const opener = pickBy([`Hola, ${you}:`, `Para ${you}, con cariño:`, `${you[0].toUpperCase()}${you.slice(1)}:`], `abre:${day}`);
  const middle = pickBy([
    "Hoy me desperté pensando en ti y quise escribirte, aunque escribo con la nariz y me cuesta un poquito.",
    "Te escondí esta carta en el buzón para que la encontraras. ¿Te sorprendí?",
    "Estuve pensando qué regalarte y decidí escribirte. Las cartas no se acaban como las galletas.",
    "Hoy vi una nube con forma de hueso y me acordé de ti. Bueno, me acuerdo de ti con todo.",
  ] as const, `medio:${day}`);
  if (!facts.length) facts.push("Apenas nos estamos conociendo, pero ya eres mi persona favorita.", "Mañana jugamos, ¿sí? Tengo muchas ganas de pasear contigo.");
  const two = [...facts].sort((a, b) => hashOf(`${day}:${a}`) - hashOf(`${day}:${b}`)).slice(0, 2);
  const closer = pickBy([
    "Te quiero hasta la luna y de regreso (corriendo).",
    "Gracias por cuidarme tanto. Eres mi lugar favorito.",
    "Ven a jugar cuando puedas. Te espero junto a la puerta.",
    "Prometo no morder tus calcetines. Bueno, casi nunca.",
  ] as const, `cierra:${day}`);
  const title = pickBy(["Una cartita para ti", "Te escribí algo", "Carta con huellita", "Del buzón de Mochito"] as const, `titulo:${day}`);
  return { id: `mochito-${day}`, title, body: [opener, middle, ...two, closer, "Con mucho cariño, Mochito"] };
}
