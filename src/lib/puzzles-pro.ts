export type PuzzleLevel = "facil" | "normal" | "dificil";
export type PuzzleMode = "piezas" | "cambiar";
export type ThemeId =
  | "granja" | "mar" | "espacio" | "ciudad" | "selva" | "cocina"
  | "invierno" | "parque" | "jardin" | "fiesta" | "dinos" | "transportes";

export interface PuzzleTheme { id: ThemeId; name: string }
export interface PuzzleImage { id: string; name: string; theme: ThemeId }

export const PUZZLE_THEMES: PuzzleTheme[] = [
  { id: "granja", name: "Granja" },
  { id: "mar", name: "Mar" },
  { id: "espacio", name: "Espacio" },
  { id: "ciudad", name: "Ciudad" },
  { id: "selva", name: "Selva" },
  { id: "cocina", name: "Cocina" },
  { id: "invierno", name: "Invierno" },
  { id: "parque", name: "Parque" },
  { id: "jardin", name: "Jardín" },
  { id: "fiesta", name: "Fiesta" },
  { id: "dinos", name: "Dinosaurios" },
  { id: "transportes", name: "Transportes" },
];

export const PUZZLE_IMAGES = [
  { id: "granja-granero", name: "El granero rojo", theme: "granja" },
  { id: "granja-vaca", name: "La vaca en el prado", theme: "granja" },
  { id: "granja-gallinas", name: "Gallinas y pollitos", theme: "granja" },
  { id: "mar-velero", name: "Velero en el mar", theme: "mar" },
  { id: "mar-fondo", name: "El fondo del mar", theme: "mar" },
  { id: "mar-faro", name: "El faro", theme: "mar" },
  { id: "espacio-cohete", name: "El cohete", theme: "espacio" },
  { id: "espacio-planetas", name: "Los planetas", theme: "espacio" },
  { id: "espacio-luna", name: "En la luna", theme: "espacio" },
  { id: "ciudad-noche", name: "La ciudad de noche", theme: "ciudad" },
  { id: "ciudad-calle", name: "La calle de las tiendas", theme: "ciudad" },
  { id: "ciudad-puente", name: "El puente", theme: "ciudad" },
  { id: "selva-tucan", name: "El tucán", theme: "selva" },
  { id: "selva-cascada", name: "La cascada", theme: "selva" },
  { id: "selva-rana", name: "La ranita", theme: "selva" },
  { id: "cocina-pastel", name: "El pastel", theme: "cocina" },
  { id: "cocina-frutas", name: "La canasta de frutas", theme: "cocina" },
  { id: "cocina-panes", name: "Los panes", theme: "cocina" },
  { id: "invierno-muneco", name: "El muñeco de nieve", theme: "invierno" },
  { id: "invierno-cabana", name: "La cabaña nevada", theme: "invierno" },
  { id: "invierno-pinguinos", name: "Los pingüinos", theme: "invierno" },
  { id: "parque-columpios", name: "Los columpios", theme: "parque" },
  { id: "parque-patos", name: "Los patos del lago", theme: "parque" },
  { id: "parque-picnic", name: "El picnic", theme: "parque" },
  { id: "jardin-flores", name: "Las flores", theme: "jardin" },
  { id: "jardin-mariposas", name: "Las mariposas", theme: "jardin" },
  { id: "jardin-huerto", name: "El huerto", theme: "jardin" },
  { id: "fiesta-globos", name: "Los globos", theme: "fiesta" },
  { id: "fiesta-pinata", name: "La piñata", theme: "fiesta" },
  { id: "fiesta-regalos", name: "Los regalos", theme: "fiesta" },
  { id: "dinos-cuello", name: "El cuellilargo", theme: "dinos" },
  { id: "dinos-volcan", name: "El volcán", theme: "dinos" },
  { id: "dinos-huevos", name: "El nido de huevos", theme: "dinos" },
  { id: "transportes-tren", name: "El tren", theme: "transportes" },
  { id: "transportes-globo", name: "El globo aerostático", theme: "transportes" },
  { id: "transportes-bus", name: "El autobús", theme: "transportes" },
] as const satisfies readonly PuzzleImage[];

export type PuzzleImageId = (typeof PUZZLE_IMAGES)[number]["id"];

export const PUZZLE_SIZES = [2, 3, 4, 5, 6] as const;

/** Tamaño sugerido según el nivel. */
export const suggestedSize = (l: PuzzleLevel) => (l === "facil" ? 3 : l === "dificil" ? 5 : 4);

/** Revuelve para el modo clásico: `perm[lugar] = pieza`. Nunca empieza armado y casi nada queda en su lugar. */
export function shuffleTiles(rnd: () => number, n: number) {
  const total = n * n;
  for (;;) {
    const p = Array.from({ length: total }, (_, i) => i);
    for (let i = total - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
    const fixed = p.filter((x, i) => x === i).length;
    if (fixed < total && fixed <= Math.floor(total / 4)) return p;
  }
}

/** Cambios mínimos para armarlo (piezas − ciclos). */
export function minSwaps(perm: number[]) {
  const seen = new Array(perm.length).fill(false);
  let cycles = 0;
  for (let i = 0; i < perm.length; i++) {
    if (seen[i]) continue;
    cycles++;
    for (let j = i; !seen[j]; j = perm[j]) seen[j] = true;
  }
  return perm.length - cycles;
}

export const isSolved = (perm: number[]) => perm.length > 0 && perm.every((x, i) => x === i);

/** Orden revuelto de las piezas en la bandeja. */
export function trayOrder(rnd: () => number, n: number) {
  const p = Array.from({ length: n * n }, (_, i) => i);
  for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  return p;
}

/** Lado de una pieza: 0 recto, 1 lengüeta hacia afuera, -1 hueco. */
export type Side = -1 | 0 | 1;
export interface PieceEdges { top: Side; right: Side; bottom: Side; left: Side }

/** Muescas de todas las piezas: la lengüeta de una es siempre el hueco de su vecina y el borde del tablero es recto. */
export function makeEdges(rnd: () => number, n: number): PieceEdges[] {
  const flip = (): 1 | -1 => (rnd() < 0.5 ? 1 : -1);
  const h = Array.from({ length: n }, () => Array.from({ length: n - 1 }, flip));
  const v = Array.from({ length: n - 1 }, () => Array.from({ length: n }, flip));
  const out: PieceEdges[] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      out.push({
        top: r === 0 ? 0 : (-v[r - 1][c] as Side),
        bottom: r === n - 1 ? 0 : v[r][c],
        left: c === 0 ? 0 : (-h[r][c - 1] as Side),
        right: c === n - 1 ? 0 : h[r][c],
      });
    }
  }
  return out;
}

/** Cuánto sale una lengüeta fuera de su cuadro (en tamaño de pieza). */
export const TAB = 0.25;

type Pt = [number, number];
type Seg = { c?: [Pt, Pt]; to: Pt };
const SHAPE: { c?: [Pt, Pt]; to: Pt }[] = [
  { to: [0.36, 0] },
  { c: [[0.41, 0], [0.3, 0.21]], to: [0.5, 0.21] },
  { c: [[0.7, 0.21], [0.59, 0]], to: [0.64, 0] },
  { to: [1, 0] },
];
const SIDE_GEO: Record<keyof PieceEdges, { a: Pt; b: Pt; out: Pt }> = {
  top: { a: [0, 0], b: [1, 0], out: [0, -1] },
  right: { a: [1, 0], b: [1, 1], out: [1, 0] },
  bottom: { a: [1, 1], b: [0, 1], out: [0, 1] },
  left: { a: [0, 1], b: [0, 0], out: [-1, 0] },
};

/** Un lado de la pieza en unidades de pieza (0..1): punto de inicio y sus tramos. */
export function sideSegments(side: keyof PieceEdges, kind: Side): { from: Pt; segs: Seg[] } {
  const g = SIDE_GEO[side];
  const u: Pt = [g.b[0] - g.a[0], g.b[1] - g.a[1]];
  const at = ([t, k]: Pt): Pt => [g.a[0] + u[0] * t + g.out[0] * k * kind, g.a[1] + u[1] * t + g.out[1] * k * kind];
  if (kind === 0) return { from: g.a, segs: [{ to: g.b }] };
  return { from: g.a, segs: SHAPE.map((s) => ({ c: s.c ? [at(s.c[0]), at(s.c[1])] : undefined, to: at(s.to) })) };
}

/** Todos los puntos de un lado en el orden en que se recorren. */
export function sidePoints(side: keyof PieceEdges, kind: Side): Pt[] {
  const s = sideSegments(side, kind);
  return [s.from, ...s.segs.flatMap((g) => (g.c ? [g.c[0], g.c[1], g.to] : [g.to]))];
}

const fmt = (x: number) => String(Math.round(x * 10000) / 10000);

/** Contorno de la pieza para un clipPath con `objectBoundingBox` (cuadro de 1 + 2·TAB). */
export function piecePath(e: PieceEdges) {
  const k = 1 + 2 * TAB;
  const m = ([x, y]: Pt) => `${fmt((x + TAB) / k)} ${fmt((y + TAB) / k)}`;
  let d = `M${m([0, 0])}`;
  for (const side of ["top", "right", "bottom", "left"] as const) {
    for (const s of sideSegments(side, e[side]).segs) d += s.c ? ` C${m(s.c[0])} ${m(s.c[1])} ${m(s.to)}` : ` L${m(s.to)}`;
  }
  return `${d} Z`;
}

/** Qué pasa al soltar una pieza en (x, y) medido de 0 a 1 sobre el tablero: se pega con imán, cayó en otro lugar o fuera. */
export function dropResult(x: number, y: number, n: number, piece: number, magnet = 0.38): "pega" | "otro" | "fuera" {
  if (x < 0 || y < 0 || x > 1 || y > 1) return "fuera";
  const r = Math.floor(piece / n), c = piece % n;
  const dx = (x - (c + 0.5) / n) * n, dy = (y - (r + 0.5) / n) * n;
  return Math.hypot(dx, dy) <= magnet ? "pega" : "otro";
}

/** Lo que cuesta cada ayuda en la puntuación: más en tableros chicos. */
export const hintCost = (total: number) => Math.max(0.03, 0.5 / total);

const clampScore = (s: number) => Math.max(0.2, Math.min(1, s));

/** Puntuación del modo clásico: cambios mínimos entre cambios hechos, menos las ayudas. */
export function swapScore(swaps: number, min: number, hints: number, total: number) {
  if (swaps <= 0) return 0;
  return clampScore(Math.min(1, min / swaps) - hints * hintCost(total));
}

/** Puntuación del modo de piezas: piezas entre intentos de colocar, menos las ayudas. */
export function pieceScore(moves: number, total: number, hints: number) {
  if (moves <= 0) return 0;
  return clampScore(Math.min(1, total / moves) - hints * hintCost(total));
}

/** Estrellas del álbum (1 a 3). */
export const starsFor = (score: number): 1 | 2 | 3 => (score >= 0.9 ? 3 : score >= 0.6 ? 2 : 1);

/** Guarda la mejor marca: devuelve el álbum nuevo, o null si no la mejora. */
export function bestAlbum(album: Record<string, number> | undefined, id: string, stars: number) {
  const prev = album?.[id] ?? 0;
  if (stars <= prev) return null;
  return { ...(album ?? {}), [id]: stars };
}

/** Cuántas imágenes de una lista ya tienen estrellas. */
export const doneCount = (album: Record<string, number> | undefined, ids: readonly string[]) => ids.filter((id) => (album?.[id] ?? 0) > 0).length;

/** Las imágenes de un tema. */
export const imagesOf = (theme: ThemeId) => PUZZLE_IMAGES.filter((p) => p.theme === theme);
