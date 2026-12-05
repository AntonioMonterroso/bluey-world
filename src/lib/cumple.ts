// La semana de cumpleaños: el 10 de diciembre es el cumpleaños de quien juega (de todos los usuarios del juego).
// Del 4 al 10 hay un regalo por día y una tarea para preparar la fiesta; el 10 es la fiesta grande. Lógica pura.

export const BDAY_MONTH = 12;
export const BDAY_DAY = 10;
export const WEEK = 7;
export const TEASER_FROM = 1;

const DAY = 86_400_000;

/** En qué momento del cumpleaños estamos. `day` va de 1 (4 de diciembre) a 7 (el 10). */
export function cumpleOf(now: number) {
  const d = new Date(now);
  const year = d.getFullYear();
  const m = d.getMonth() + 1, day = d.getDate();
  const bday = new Date(year, BDAY_MONTH - 1, BDAY_DAY).getTime();
  const today = new Date(year, d.getMonth(), day).getTime();
  const daysLeft = Math.round((bday - today) / DAY);
  const inWeek = m === BDAY_MONTH && day >= BDAY_DAY - WEEK + 1 && day <= BDAY_DAY;
  const teaser = m === BDAY_MONTH && day >= TEASER_FROM && day < BDAY_DAY - WEEK + 1;
  const after = m === BDAY_MONTH && day > BDAY_DAY && day <= BDAY_DAY + 7;
  return { year, inWeek, teaser, after, isDay: daysLeft === 0 && m === BDAY_MONTH, day: inWeek ? WEEK - daysLeft : 0, daysLeft };
}

export const faltan = (n: number) => (n === 1 ? "Falta 1 día" : `Faltan ${n} días`);

/** Lo que se queda de un regalo: ropa, cosas de Mochito, adornos de su casita, pegatinas o la foto de recuerdo. */
export type GiftItem =
  | { kind: "wear"; id: string; name: string }
  | { kind: "pet"; id: string; name: string }
  | { kind: "casa"; id: string; name: string }
  | { kind: "sticker"; id: string; name: string }
  | { kind: "foto"; id: "foto"; name: string };
export interface Gift { coins: number; xp: number; label: string; what: string; img: string; items: GiftItem[] }

/** El regalo de cada día: monedas y algo que se queda. Cada vez más grande; el del 10 es el máximo. */
export const GIFTS: Gift[] = [
  { coins: 10, xp: 5, label: "Una pelota de fútbol", what: "Para que Mochito juegue en el jardín. Pónsela en sus cosas.", img: "soccer_ball", items: [{ kind: "pet", id: "pet:x-balon", name: "Pelota de fútbol para Mochito" }] },
  { coins: 15, xp: 5, label: "Globos para la casita", what: "Ya cuelgan en la puerta de la casita de Mochito.", img: "balloon", items: [{ kind: "casa", id: "globos", name: "Globos en la casita" }] },
  { coins: 20, xp: 10, label: "Tu gorro de fiesta", what: "Búscalo en el vestuario. Trae una pegatina de regalo.", img: "partying_face", items: [{ kind: "wear", id: "wear:fiesta", name: "Gorro de fiesta" }, { kind: "sticker", id: "st-confeti", name: "Pegatina de confeti" }] },
  { coins: 25, xp: 10, label: "Una cama de pastel", what: "Mochito va a soñar con betún. Pónsela en sus cosas.", img: "shortcake", items: [{ kind: "pet", id: "pet:x-cama-pastel", name: "Cama de pastel para Mochito" }] },
  { coins: 35, xp: 15, label: "Pegatinas de fiesta", what: "Tres pegatinas para el álbum de Mochito, y una brilla.", img: "glowing_star", items: [{ kind: "sticker", id: "st-pastel", name: "Pegatina de pastel" }, { kind: "sticker", id: "st-regalo", name: "Pegatina de regalo" }, { kind: "sticker", id: "st-corona", name: "Pegatina brillante de corona" }] },
  { coins: 50, xp: 20, label: "Matasuegras y guirnalda", what: "Uno para soplar en la fiesta y otra para la casita.", img: "party_popper", items: [{ kind: "wear", id: "wear:x-matasuegras", name: "Matasuegras" }, { kind: "casa", id: "guirnalda", name: "Guirnalda en la casita" }] },
  { coins: 150, xp: 60, label: "¡El regalo de cumpleaños!", what: "Un conjunto de fiesta completo, un trofeo para la casita y una foto de recuerdo.", img: "trophy", items: [
    { kind: "wear", id: "wear:x-corona-cumple", name: "Corona de cumpleaños" },
    { kind: "wear", id: "wear:x-cumple", name: "Banda de cumpleaños" },
    { kind: "wear", id: "wear:x-fondo-fiesta", name: "Fondo de fiesta" },
    { kind: "casa", id: "trofeo", name: "Trofeo de cumpleaños para la casita" },
    { kind: "foto", id: "foto", name: "Foto de recuerdo en el álbum" },
  ] },
];
/** El conjunto de fiesta del 10 (para ponértelo de una vez). */
export const PARTY_OUTFIT: Record<string, string> = { head: "wear:x-corona-cumple", body: "wear:x-cumple", face: "wear:x-matasuegras", back: "wear:x-fondo-fiesta" };
export const itemKey = (it: GiftItem) => `${it.kind}|${it.id}`;
export const photoId = (year: number) => `cumple-${year}`;
export const giftId = (year: number, day: number) => `cumple:${year}:regalo:${day}`;
export const PARTY_ID = (year: number) => `cumple:${year}:fiesta`;
export const PARTY_BONUS = { coins: 100, xp: 40 };

/** Las tareas para preparar la fiesta, una por día. El séptimo día es la fiesta. */
export const TASKS = [
  { id: "invitaciones", name: "Invitaciones", text: "Escoge a quién invitas a tu fiesta." },
  { id: "globos", name: "Globos", text: "Infla los globos de colores." },
  { id: "guirnalda", name: "Guirnalda", text: "Cuelga las letras en orden." },
  { id: "pastel", name: "Pastel", text: "Diseña tu pastel de cumpleaños." },
  { id: "pinata", name: "Piñata", text: "Escoge tu piñata y llénala de dulces." },
  { id: "bolsitas", name: "Bolsitas", text: "Prepara una bolsita de sorpresas para cada invitado." },
] as const;
export type TaskId = (typeof TASKS)[number]["id"];

export const BALLOON_COLORS = ["#d6453d", "#f6c744", "#3f74c4", "#4a9a5b", "#ef7fa6", "#8a63c9"] as const;
export const BALLOONS = 6;
export const PUFFS = 3;
export const GARLAND = "FELIZ CUMPLE";
export const CAKE_FLAVORS = [{ id: "chocolate", name: "Chocolate", color: "#6b4423" }, { id: "vainilla", name: "Vainilla", color: "#f4e3b5" }, { id: "fresa", name: "Fresa", color: "#f2a7b8" }] as const;
export const CAKE_FROSTING = [{ id: "blanco", name: "Blanco", color: "#fffaf0" }, { id: "rosa", name: "Rosa", color: "#ef7fa6" }, { id: "azul", name: "Azul", color: "#7cc6f2" }, { id: "amarillo", name: "Amarillo", color: "#f6d860" }] as const;
export const CAKE_TOPS = [{ id: "chispas", name: "Chispas de colores" }, { id: "fresas", name: "Fresas" }, { id: "estrellas", name: "Estrellas" }, { id: "cereza", name: "Cereza" }, { id: "letrero", name: "Letrero con tu nombre" }] as const;
export const CAKE_TIERS = [1, 2, 3] as const;
export const PINATAS = [{ id: "estrella", name: "Estrella" }, { id: "burrito", name: "Burrito" }] as const;
export const CANDIES = 10;
export const SURPRISES = [{ id: "pelota", name: "Pelota" }, { id: "silbato", name: "Silbato" }, { id: "calcomania", name: "Calcomanías" }, { id: "burbujas", name: "Burbujas" }] as const;
export const MIN_GUESTS = 3;
export const PINATA_HITS = 8;

export interface CumpleState {
  year?: number;
  gifts?: number[];
  invited?: string[];
  balloons?: string[];
  garland?: boolean;
  cake?: { flavor: string; frosting: string; top: string; tiers?: number };
  pinata?: { shape: string; candies: number };
  bags?: Record<string, string>;
  age?: number;
  party?: boolean;
  got?: string[];
  opened?: Record<string, number>;
}

/** El estado de este año (si es de otro año, empieza en limpio). */
export const cumpleThisYear = (s: CumpleState | undefined, year: number): CumpleState => (s?.year === year ? s : { year });
/** ¿Ya se hizo la tarea de ese día? */
export function taskDone(s: CumpleState, id: TaskId) {
  switch (id) {
    case "invitaciones": return (s.invited?.length ?? 0) >= MIN_GUESTS;
    case "globos": return (s.balloons?.length ?? 0) >= BALLOONS;
    case "guirnalda": return !!s.garland;
    case "pastel": return !!s.cake;
    case "pinata": return (s.pinata?.candies ?? 0) >= CANDIES;
    case "bolsitas": return !!s.bags && (s.invited ?? []).every((f) => s.bags![f]);
  }
}
/** Qué tan lista está la fiesta (0 a 6 tareas). */
export const readiness = (s: CumpleState) => TASKS.filter((t) => taskDone(s, t.id)).length;
/** Las letras de la guirnalda revueltas (sin el espacio), siempre igual para el mismo año. */
export function garlandShuffle(year: number) {
  const letters = GARLAND.replace(/ /g, "").split("").map((ch, i) => ({ ch, i }));
  let seed = year;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let i = letters.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [letters[i], letters[j]] = [letters[j], letters[i]]; }
  return letters;
}
export const AGE_MAX = 99;
/** Las velas del pastel: una por año hasta 10; con más años, 10 velas y el número grande encima. */
export const candlesFor = (age: number) => Math.max(1, Math.min(10, age));

/** Lo que falta entregar de los regalos ya abiertos (sin la foto, que se toma en pantalla). */
export function pendingItems(s: CumpleState): { day: number; item: GiftItem }[] {
  const got = new Set(s.got ?? []);
  const days = [...new Set(s.gifts ?? [])].filter((d) => d >= 1 && d <= GIFTS.length).sort((a, b) => a - b);
  return days.flatMap((day) => GIFTS[day - 1].items.filter((it) => it.kind !== "foto" && !got.has(itemKey(it))).map((item) => ({ day, item })));
}
/** ¿Falta guardar la foto de recuerdo del 10? */
export const photoPending = (s: CumpleState) => (s.gifts ?? []).includes(WEEK) && !(s.got ?? []).includes("foto|foto");
/** Suma pegatinas al álbum (una de cada una). */
export function addStickers(have: Record<string, number> | undefined, ids: string[]) {
  const out = { ...have };
  for (const id of ids) out[id] = (out[id] ?? 0) + 1;
  return out;
}
/** Pone los adornos nuevos en la casita sin tocar los que ya quitaste o pusiste. */
export function withDecor<H extends { decor?: Record<string, boolean> }>(house: H | undefined, ids: string[]): H & { decor: Record<string, boolean> } {
  const decor = { ...house?.decor };
  for (const id of ids) if (decor[id] === undefined) decor[id] = true;
  return { ...(house ?? ({} as H)), decor };
}
/** La vitrina: los regalos abiertos este año, con el día en que llegaron. */
export function shelf(s: CumpleState, year: number) {
  return [...new Set(s.gifts ?? [])].filter((d) => d >= 1 && d <= GIFTS.length).sort((a, b) => a - b)
    .map((day) => ({ day, gift: GIFTS[day - 1], at: s.opened?.[day] ?? new Date(year, BDAY_MONTH - 1, BDAY_DAY - WEEK + day, 12).getTime() }));
}
