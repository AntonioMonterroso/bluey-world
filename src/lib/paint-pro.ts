export type ThemeId = "animales" | "mochito" | "vehiculos" | "comida" | "naturaleza" | "fantasia" | "formas";

export const THEMES: { id: ThemeId; name: string }[] = [
  { id: "animales", name: "Animales" },
  { id: "mochito", name: "Mochito" },
  { id: "vehiculos", name: "Vehículos" },
  { id: "comida", name: "Comida" },
  { id: "naturaleza", name: "Naturaleza" },
  { id: "fantasia", name: "Fantasía" },
  { id: "formas", name: "Formas" },
];

export type FamilyId = "rojos" | "naranjas" | "amarillos" | "verdes" | "azules" | "morados" | "rosas" | "cafes" | "neutros";

export const FAMILIES: { id: FamilyId; name: string }[] = [
  { id: "rojos", name: "Rojos" },
  { id: "naranjas", name: "Naranjas" },
  { id: "amarillos", name: "Amarillos" },
  { id: "verdes", name: "Verdes" },
  { id: "azules", name: "Azules" },
  { id: "morados", name: "Morados" },
  { id: "rosas", name: "Rosas" },
  { id: "cafes", name: "Cafés" },
  { id: "neutros", name: "Grises, blanco y negro" },
];

export interface PaintColor { id: string; name: string; hex: string; family: FamilyId }

const pc = (family: FamilyId, list: [string, string, string][]): PaintColor[] => list.map(([id, name, hex]) => ({ id, name, hex, family }));

export const PALETTE: PaintColor[] = [
  ...pc("rojos", [["coral", "Coral", "#f2766b"], ["fresa", "Rojo fresa", "#e23b3b"], ["tomate", "Rojo tomate", "#c9302c"], ["cereza", "Cereza", "#9e1f2e"]]),
  ...pc("naranjas", [["durazno", "Durazno", "#f9c49a"], ["mandarina", "Mandarina", "#f7a541"], ["naranja", "Naranja", "#f28c28"], ["calabaza", "Calabaza", "#d4661f"]]),
  ...pc("amarillos", [["vainilla", "Vainilla", "#fbefb4"], ["limon", "Limón", "#f4e76e"], ["amarillo", "Amarillo sol", "#f7d23e"], ["mostaza", "Mostaza", "#d9a51c"]]),
  ...pc("verdes", [["menta", "Menta", "#a8e6c8"], ["lima", "Lima", "#a6d65a"], ["pasto", "Verde pasto", "#5bb06a"], ["hoja", "Verde hoja", "#2f8a4a"]]),
  ...pc("azules", [["celeste", "Celeste", "#7cc3ef"], ["turquesa", "Turquesa", "#3cc0c0"], ["azul", "Azul cielo", "#3f8fd8"], ["marino", "Azul marino", "#24407a"]]),
  ...pc("morados", [["lavanda", "Lavanda", "#e3d4f5"], ["lila", "Lila", "#c4a3e8"], ["morado", "Morado", "#8a54c9"], ["uva", "Uva", "#5b2f8f"]]),
  ...pc("rosas", [["rosa-palido", "Rosa pálido", "#f9d0de"], ["rosa", "Rosa", "#f08bb4"], ["chicle", "Chicle", "#f2589a"], ["fucsia", "Fucsia", "#c8287a"]]),
  ...pc("cafes", [["crema", "Crema", "#f4e4c8"], ["caramelo", "Caramelo", "#d9a066"], ["cafe", "Café", "#a8703f"], ["chocolate", "Chocolate", "#6b4226"]]),
  ...pc("neutros", [["blanco", "Blanco", "#ffffff"], ["gris-claro", "Gris claro", "#d4d4d8"], ["gris", "Gris", "#8c8c96"], ["negro", "Negro", "#2a211c"]]),
];

export type TextureId = "liso" | "rayas" | "puntos" | "cuadros" | "zigzag" | "degradado";

export const TEXTURES: { id: TextureId; name: string; withName: string }[] = [
  { id: "liso", name: "Liso", withName: "" },
  { id: "rayas", name: "Rayas", withName: "con rayas" },
  { id: "puntos", name: "Puntos", withName: "con puntos" },
  { id: "cuadros", name: "Cuadritos", withName: "con cuadritos" },
  { id: "zigzag", name: "Zigzag", withName: "con zigzag" },
  { id: "degradado", name: "Degradado", withName: "en degradado" },
];

export type ShapeKind = "estrella" | "corazon" | "circulo" | "cuadrado" | "triangulo" | "rombo" | "flor" | "nube" | "huellita" | "rayo" | "gota" | "luna";

const r1 = (n: number) => Math.round(n * 10) / 10;
const pt = (cx: number, cy: number, rad: number, a: number) => `${r1(cx + rad * Math.cos(a))} ${r1(cy + rad * Math.sin(a))}`;

/** Estrella de n puntas como trazo SVG. */
export function starPath(cx: number, cy: number, outer: number, inner: number, n = 5) {
  const pts = Array.from({ length: n * 2 }, (_, i) => pt(cx, cy, i % 2 ? inner : outer, -Math.PI / 2 + (i * Math.PI) / n));
  return `M${pts.join(" L")} Z`;
}

/** Flor de n pétalos redondos como un solo contorno. */
export function flowerPath(cx: number, cy: number, outer: number, inner: number, n = 6) {
  const step = (2 * Math.PI) / n;
  const half = step / 2;
  const spread = half * 0.85;
  const ctrl = (outer - 0.25 * inner * Math.cos(half)) / (0.75 * Math.cos(spread));
  let d = `M${pt(cx, cy, inner, -Math.PI / 2 - half)}`;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + i * step;
    d += ` C${pt(cx, cy, ctrl, a - spread)} ${pt(cx, cy, ctrl, a + spread)} ${pt(cx, cy, inner, a + half)}`;
  }
  return `${d} Z`;
}

/** Círculo como trazo (para juntarlo con otros en un mismo path). */
export const circlePath = (cx: number, cy: number, r: number) => `M${r1(cx - r)} ${r1(cy)} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0 Z`;

export const SHAPES: { id: ShapeKind; name: string; d: string }[] = [
  { id: "estrella", name: "Estrella", d: starPath(0, 1, 20, 8.5) },
  { id: "corazon", name: "Corazón", d: "M0 17 C-24 2 -19 -17 -8.5 -17 C-3.5 -17 0 -13 0 -9.5 C0 -13 3.5 -17 8.5 -17 C19 -17 24 2 0 17 Z" },
  { id: "circulo", name: "Círculo", d: circlePath(0, 0, 18) },
  { id: "cuadrado", name: "Cuadrado", d: "M-16 -12 Q-16 -16 -12 -16 H12 Q16 -16 16 -12 V12 Q16 16 12 16 H-12 Q-16 16 -16 12 Z" },
  { id: "triangulo", name: "Triángulo", d: "M0 -18 L19 15 H-19 Z" },
  { id: "rombo", name: "Rombo", d: "M0 -20 L15 0 L0 20 L-15 0 Z" },
  { id: "flor", name: "Flor", d: flowerPath(0, 0, 19, 9, 5) },
  { id: "nube", name: "Nube", d: "M-15 11 C-24 11 -24 -1 -15 -2 C-15 -13 -2 -15 2 -7 C6 -15 18 -12 16 -2 C25 -1 24 11 15 11 Z" },
  { id: "huellita", name: "Huellita", d: `M0 2 C-11 2 -14 16 -6 17 C-3 17 -2 15 0 15 C2 15 3 17 6 17 C14 16 11 2 0 2 Z ${circlePath(-12, -4, 4.5)} ${circlePath(-5, -12, 4.5)} ${circlePath(5, -12, 4.5)} ${circlePath(12, -4, 4.5)}` },
  { id: "rayo", name: "Rayo", d: "M5 -20 L-12 3 H-1 L-5 20 L12 -4 H1 Z" },
  { id: "gota", name: "Gota", d: "M0 -19 C8 -7 13 0 13 6 A13 13 0 0 1 -13 6 C-13 0 -8 -7 0 -19 Z" },
  { id: "luna", name: "Luna", d: "M4 -18 A18 18 0 1 0 17 8 A13 13 0 1 1 4 -18 Z" },
];

export type SizeId = "chica" | "mediana" | "grande";
export const SIZES: { id: SizeId; name: string; scale: number }[] = [
  { id: "chica", name: "Chica", scale: 0.6 },
  { id: "mediana", name: "Mediana", scale: 1 },
  { id: "grande", name: "Grande", scale: 1.6 },
];
export const sizeScale = (s: SizeId) => SIZES.find((z) => z.id === s)?.scale ?? 1;

export interface PlacedShape { id: string; kind: ShapeKind; x: number; y: number; size: SizeId; fill: string }
export interface PaintDoc { fills: Record<string, string>; shapes: PlacedShape[] }
export const EMPTY_DOC: PaintDoc = { fills: {}, shapes: [] };
export const MAX_SHAPES = 60;

export const isHex = (s: string) => /^#[0-9a-f]{6}$/i.test(s);

/** Junta color y textura en una sola clave de relleno ("#e23b3b" o "#e23b3b|rayas"). */
export const fillKey = (hex: string, tex: TextureId = "liso") => (tex === "liso" ? hex.toLowerCase() : `${hex.toLowerCase()}|${tex}`);

/** Separa una clave de relleno en color y textura. */
export function parseFill(key: string): { hex: string; tex: TextureId } {
  const [hex, tex] = key.split("|");
  return { hex, tex: TEXTURES.some((t) => t.id === tex) ? (tex as TextureId) : "liso" };
}

/** Id estable del patrón o degradado de un color con su textura. */
export const patternId = (tex: TextureId, hex: string, prefix = "pp") => `${prefix}-${tex}-${hex.replace("#", "").toLowerCase()}`;

/** Lo que va en el atributo fill: el color o la referencia al patrón. */
export function fillRef(key: string, prefix = "pp") {
  const { hex, tex } = parseFill(key);
  return tex === "liso" ? hex : `url(#${patternId(tex, hex, prefix)})`;
}

const toRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (rgb: number[]) => `#${rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("")}`;

/** Brillo relativo de 0 (negro) a 1 (blanco). */
export function luminance(hex: string) {
  const [r, g, b] = toRgb(hex).map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** El tono compañero para la textura: más claro, o más oscuro si el color ya es muy claro. */
export function companion(hex: string) {
  const rgb = toRgb(hex);
  if (luminance(hex) > 0.7) return toHex(rgb.map((v) => v * 0.8));
  return toHex(rgb.map((v) => v + (255 - v) * 0.5));
}

/** Nombre del color (o el hex si no es de la paleta). */
export const colorName = (hex: string) => PALETTE.find((c) => c.hex === hex.toLowerCase())?.name ?? hex;

/** Nombre completo de un relleno: "Rojo fresa con rayas". */
export function fillLabel(key: string) {
  const { hex, tex } = parseFill(key);
  const t = TEXTURES.find((x) => x.id === tex)!;
  return t.withName ? `${colorName(hex)} ${t.withName}` : colorName(hex);
}

/** Todas las claves con textura que hay que definir en el dibujo. */
export function texturedKeys(doc: PaintDoc) {
  const all = [...Object.values(doc.fills), ...doc.shapes.map((s) => s.fill)];
  return [...new Set(all)].filter((k) => parseFill(k).tex !== "liso").sort();
}

/** Pinta (o borra con null) una parte del dibujo. */
export function paintRegion(doc: PaintDoc, id: string, key: string | null): PaintDoc {
  const fills = { ...doc.fills };
  if (key) fills[id] = key; else delete fills[id];
  return { ...doc, fills };
}

/** Pone una forma encima del dibujo (con tope). */
export const addShape = (doc: PaintDoc, s: PlacedShape): PaintDoc => ({ ...doc, shapes: [...doc.shapes, s].slice(-MAX_SHAPES) });
/** Quita una forma. */
export const removeShape = (doc: PaintDoc, id: string): PaintDoc => ({ ...doc, shapes: doc.shapes.filter((s) => s.id !== id) });
/** Cambia el relleno de una forma. */
export const recolorShape = (doc: PaintDoc, id: string, key: string): PaintDoc => ({ ...doc, shapes: doc.shapes.map((s) => (s.id === id ? { ...s, fill: key } : s)) });

/** Cuántas partes del dibujo ya tienen color. */
export const countPainted = (doc: PaintDoc, ids: string[]) => ids.filter((id) => doc.fills[id]).length;

export interface Hist<T> { past: T[]; now: T; future: T[] }
export const HIST_MAX = 50;
/** Historial nuevo. */
export const histStart = <T>(now: T): Hist<T> => ({ past: [], now, future: [] });
/** Guarda un paso nuevo (borra lo que se podía rehacer). */
export const histPush = <T>(h: Hist<T>, next: T): Hist<T> => ({ past: [...h.past, h.now].slice(-HIST_MAX), now: next, future: [] });
/** Deshace un paso. */
export const histUndo = <T>(h: Hist<T>): Hist<T> => (h.past.length ? { past: h.past.slice(0, -1), now: h.past[h.past.length - 1], future: [h.now, ...h.future] } : h);
/** Rehace un paso. */
export const histRedo = <T>(h: Hist<T>): Hist<T> => (h.future.length ? { past: [...h.past, h.now], now: h.future[0], future: h.future.slice(1) } : h);

/** Lista de colores recientes: el último primero, sin repetir. */
export const pushRecent = (list: string[], hex: string, max = 6) => [hex, ...list.filter((h) => h !== hex)].slice(0, max);

/** Puntaje: partes pintadas sobre el total, con un poquito extra por decorar con formas. */
export function paintProScore(colored: number, total: number, shapes = 0) {
  if (total <= 0 || colored <= 0) return 0;
  return Math.min(1, colored / total + Math.min(shapes, 3) * 0.05);
}
