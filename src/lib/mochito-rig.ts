export const RIG_W = 254;
export const RIG_H = 364;

export type Expression =
  | "neutral" | "feliz" | "muy_feliz" | "curioso" | "pensativo" | "preocupado" | "triste" | "sorprendido" | "asustado" | "enojado"
  | "apenado" | "orgulloso" | "cansado" | "dormido" | "llorando" | "entusiasmado" | "olfateando" | "ladrando" | "confundido" | "guino" | "jadeo";
export type RigMood = Expression;
export type RigAction = "caminar" | "correr" | "saltar" | "saludar" | "alegria" | "sorpresa" | "orgullo" | "olfatear" | "reverencia" | "ladrar";
export type Posture = "pie" | "cuatro" | "olfatear" | "reverencia" | "dormir";
export type Body = "pie" | "cuatro" | "reverencia" | "dormir";

export type Shape = { d?: string; e?: [number, number, number, number]; fill: string; stroke?: string; w?: number };

export const PIVOT = {
  cola: [96, 280], pierna: [111, 278], brazoL: [195, 190], brazoC: [85, 190], cabeza: [132, 151],
  orejaL: [183, 21], orejaC: [90, 27], colaH: [51, 243], colaS: [49, 289], ojoC: [121, 93], ojoL: [183, 82],
} as const;

const INK = "#080808";
const LINE = "#80501F";
const MOUTH_IN = "#3D2D27";
const TONGUE = "#E77C83";
const LID = "#F7DC85";

const lid = (cx: number, cy: number, rx: number, ry: number): Shape => {
  const y = cy - ry * 0.05;
  return { d: `M ${cx - rx} ${y} A ${rx} ${ry} 0 0 1 ${cx + rx} ${y} Q ${cx} ${y + 7} ${cx - rx} ${y} Z`, fill: LID, stroke: LINE, w: 2.2 };
};
const eyeWhite = (cx: number, cy: number, rx: number, ry: number, w: number): Shape => ({ e: [cx, cy, rx, ry], fill: "#FFFFFF", stroke: INK, w });

/** Formas de ojos. «abiertos» son los ojos vivos (pupilas que siguen el dedo y parpadean); los demás son fijos. */
export const EYES = {
  abiertos: [] as Shape[],
  felices: [{ d: "M 161 91 Q 184 68 205 91 M 94 101 Q 121 68 149 101", fill: "none", stroke: INK, w: 3.2 }] as Shape[],
  cerrados: [{ d: "M 160 89 Q 182 100 206 89 M 93 93 Q 121 107 150 93", fill: "none", stroke: INK, w: 3 }] as Shape[],
  entrecerrados: [
    eyeWhite(183, 82, 24, 35, 2.3), { e: [181, 96, 7.5, 11], fill: INK },
    eyeWhite(121, 93, 31.2, 42.4, 2.5), { e: [125, 108, 9, 13], fill: INK },
    lid(183, 82, 24, 35), lid(121, 93, 31.2, 42.4),
  ] as Shape[],
  guino: [
    eyeWhite(183, 82, 24, 35, 2.3), { e: [181, 85, 8, 13.5], fill: INK }, { e: [177, 77, 2.1, 2.1], fill: "#FFFFFF" },
    { d: "M 94 99 Q 121 72 149 99", fill: "none", stroke: INK, w: 3.2 },
  ] as Shape[],
};

/** Bocas, en el lugar de la boca del rig. */
export const MOUTHS = {
  neutral: [{ d: "M 141 165 Q 143 157 151 157 Q 155 171 174 173 Q 186 175 195 172 M 181 175 L 176 185", fill: "none", stroke: LINE, w: 2.1 }],
  abierta: [
    { d: "M 142 157 Q 167 175 198 157 Q 191 182 170 182 Q 151 181 142 157 Z", fill: MOUTH_IN, stroke: LINE, w: 1.8 },
    { d: "M 158 175 Q 172 165 184 175 Q 171 185 158 175 Z", fill: TONGUE },
  ],
  grande: [
    { d: "M 139 153 Q 169 177 202 152 Q 199 193 171 196 Q 143 193 139 153 Z", fill: MOUTH_IN, stroke: LINE, w: 2 },
    { d: "M 152 186 Q 170 170 190 185 Q 172 199 152 186 Z", fill: TONGUE },
  ],
  jadeo: [
    { d: "M 142 157 Q 167 175 198 157 Q 191 182 170 182 Q 151 181 142 157 Z", fill: MOUTH_IN, stroke: LINE, w: 1.8 },
    { d: "M 158 175 Q 172 165 184 175 Q 171 185 158 175 Z", fill: TONGUE },
    { d: "M 167 178 Q 169 195 180 197 Q 191 194 186 178 Z", fill: "#EF9290", stroke: LINE, w: 1.5 },
  ],
  ladrando: [
    { d: "M 140 150 Q 171 166 204 148 Q 203 195 172 199 Q 141 195 140 150 Z", fill: MOUTH_IN, stroke: LINE, w: 2 },
    { d: "M 150 188 Q 172 172 194 187 Q 172 202 150 188 Z", fill: TONGUE },
    { d: "M 152 157 L 156 167 L 161 159 Z M 186 157 L 190 166 L 194 155 Z", fill: "#FFFFFF", stroke: LINE, w: 1.2 },
  ],
  o: [{ e: [173, 168, 6.5, 8], fill: MOUTH_IN, stroke: LINE, w: 1.8 }],
  chiquita: [{ e: [176, 168, 4.5, 5], fill: MOUTH_IN, stroke: LINE, w: 1.6 }],
  asustada: [
    { d: "M 146 172 Q 152 156 172 156 Q 194 156 198 172 Q 186 166 172 168 Q 158 166 146 172 Z", fill: MOUTH_IN, stroke: LINE, w: 1.9 },
    { d: "M 156 170 Q 172 162 188 170 Q 172 172 156 170 Z", fill: TONGUE },
  ],
  bostezo: [
    { e: [172, 170, 8, 10], fill: MOUTH_IN, stroke: LINE, w: 1.8 },
    { d: "M 166 176 Q 172 172 178 176 Q 172 180 166 176 Z", fill: TONGUE },
  ],
  triste: [{ d: "M 146 172 Q 168 156 194 170 M 181 172 L 177 179", fill: "none", stroke: LINE, w: 2.2 }],
  ondulada: [{ d: "M 146 170 Q 152 164 158 170 Q 164 176 170 170 Q 176 164 182 170 Q 188 176 194 170", fill: "none", stroke: LINE, w: 2.2 }],
  colmillo: [
    { d: "M 146 170 Q 170 161 196 168", fill: "none", stroke: LINE, w: 2.2 },
    { d: "M 157 167 L 161 177 L 166 165 Z", fill: "#FFFFFF", stroke: LINE, w: 1.4 },
  ],
  orgullo: [{ d: "M 143 161 Q 147 155 152 157 Q 160 176 178 175 Q 190 174 197 166", fill: "none", stroke: LINE, w: 2.3 }],
} satisfies Record<string, Shape[]>;

const BROW = { fill: "none", stroke: "#5A3412", w: 4 };
/** Cejas (rayitas sobre los ojos). Los mechones de la cabeza siempre se dibujan aparte. */
export const BROWS = {
  ninguna: [] as Shape[],
  preocupadas: [{ d: "M 101 52 Q 118 49 136 38", ...BROW }, { d: "M 165 35 Q 181 38 199 46", ...BROW }],
  tristes: [{ d: "M 100 56 Q 119 50 134 36", ...BROW }, { d: "M 166 33 Q 182 40 198 50", ...BROW }],
  enojadas: [{ d: "M 100 39 Q 120 42 138 54", ...BROW }, { d: "M 163 50 Q 180 40 199 36", ...BROW }],
  curiosas: [{ d: "M 101 47 Q 118 42 136 46", ...BROW }, { d: "M 165 28 Q 182 18 199 27", ...BROW }],
  confundidas: [{ d: "M 101 40 Q 118 34 136 41", ...BROW }, { d: "M 165 44 Q 182 46 199 41", ...BROW }],
} satisfies Record<string, Shape[]>;

/** Detalles que se suman a la cara. */
export const DETAILS = {
  rubor: [{ e: [106, 143, 11, 5], fill: "#F4A3A0" }, { e: [222, 150, 5, 3], fill: "#F4A3A0" }] as Shape[],
  lagrima: [{ d: "M 103 132 Q 96 145 103 151 Q 110 145 103 132 Z", fill: "#9AD7F2", stroke: "#4E8DB0", w: 1.5 }] as Shape[],
  rayitas: [{ d: "M 226 0 L 232 -13 M 238 6 L 249 -3 M 243 19 L 256 16", fill: "none", stroke: LINE, w: 3 }] as Shape[],
  ondas: [{ d: "M 230 97 Q 237 104 230 111 M 239 91 Q 249 104 239 117", fill: "none", stroke: LINE, w: 2.6 }] as Shape[],
  ladrido: [{ d: "M 212 158 L 230 151 M 214 170 L 235 171 M 210 182 L 227 192", fill: "none", stroke: LINE, w: 3 }] as Shape[],
  sudor: [{ d: "M 222 40 Q 216 52 222 57 Q 228 52 222 40 Z", fill: "#9AD7F2", stroke: "#4E8DB0", w: 1.4 }] as Shape[],
};

export type EyeKey = keyof typeof EYES;
export type MouthKey = keyof typeof MOUTHS;
export type BrowKey = keyof typeof BROWS;
export type DetailKey = keyof typeof DETAILS;
export type FaceKey = Expression;
export type Face = {
  ojos: EyeKey; boca: MouthKey; cejas: BrowKey; orejas: number;
  detalles?: DetailKey[]; mirada?: [number, number]; pupila?: number; cabeza?: number;
};

/** Cada expresión en un solo lugar: ojos, boca, cejas, orejas (+1 arriba, −1 abajo), detalles, mirada fija, tamaño de pupila y giro de cabeza. */
export const FACES: Record<Expression, Face> = {
  neutral: { ojos: "abiertos", boca: "neutral", cejas: "ninguna", orejas: 0 },
  feliz: { ojos: "abiertos", boca: "abierta", cejas: "ninguna", orejas: 0.3 },
  muy_feliz: { ojos: "felices", boca: "grande", cejas: "ninguna", orejas: 0.4, detalles: ["rayitas"], cabeza: -2 },
  curioso: { ojos: "abiertos", boca: "chiquita", cejas: "curiosas", orejas: 0.7, mirada: [0.7, -0.6], cabeza: -6 },
  pensativo: { ojos: "abiertos", boca: "neutral", cejas: "curiosas", orejas: 0, mirada: [-0.5, -0.9], cabeza: -3 },
  preocupado: { ojos: "abiertos", boca: "ondulada", cejas: "preocupadas", orejas: -0.5, pupila: 0.85 },
  triste: { ojos: "abiertos", boca: "triste", cejas: "tristes", orejas: -1, mirada: [0, 0.8], cabeza: 4 },
  sorprendido: { ojos: "abiertos", boca: "o", cejas: "ninguna", orejas: 0.6, detalles: ["rayitas"], pupila: 0.75, cabeza: -3 },
  asustado: { ojos: "abiertos", boca: "asustada", cejas: "preocupadas", orejas: -0.8, detalles: ["sudor"], pupila: 0.6 },
  enojado: { ojos: "abiertos", boca: "colmillo", cejas: "enojadas", orejas: -0.3, pupila: 0.85 },
  apenado: { ojos: "abiertos", boca: "neutral", cejas: "preocupadas", orejas: -0.6, detalles: ["rubor"], mirada: [-0.3, 0.8], cabeza: 3 },
  orgulloso: { ojos: "cerrados", boca: "orgullo", cejas: "ninguna", orejas: 0.2, detalles: ["rayitas"], cabeza: -6 },
  cansado: { ojos: "entrecerrados", boca: "bostezo", cejas: "ninguna", orejas: -0.6, cabeza: 3 },
  dormido: { ojos: "cerrados", boca: "neutral", cejas: "ninguna", orejas: -0.4 },
  llorando: { ojos: "abiertos", boca: "triste", cejas: "tristes", orejas: -1, detalles: ["lagrima"], mirada: [0, 0.5], cabeza: 3 },
  entusiasmado: { ojos: "abiertos", boca: "grande", cejas: "ninguna", orejas: 0.8, detalles: ["rayitas"], pupila: 1.12 },
  olfateando: { ojos: "cerrados", boca: "neutral", cejas: "ninguna", orejas: 0.2, detalles: ["ondas"], cabeza: -4 },
  ladrando: { ojos: "abiertos", boca: "ladrando", cejas: "enojadas", orejas: 0.5, detalles: ["ladrido"] },
  confundido: { ojos: "abiertos", boca: "chiquita", cejas: "confundidas", orejas: 0.3, mirada: [0.4, -0.5], cabeza: 7 },
  guino: { ojos: "guino", boca: "abierta", cejas: "ninguna", orejas: 0.3, cabeza: -3 },
  jadeo: { ojos: "abiertos", boca: "jadeo", cejas: "ninguna", orejas: 0 },
};

export const BARK_FACE: Expression = "ladrando";

type MoodFeel = { tailBias: number; tailAmp: number; tailPeriod: number; breath: number; breathAmp: number };

const FEEL = {
  calma: { tailBias: 4, tailAmp: 9, tailPeriod: 1.7, breath: 3.2, breathAmp: 1 },
  alegre: { tailBias: 12, tailAmp: 20, tailPeriod: 0.55, breath: 2.6, breathAmp: 1 },
  baja: { tailBias: -22, tailAmp: 2, tailPeriod: 2.6, breath: 4, breathAmp: 0.7 },
  quieta: { tailBias: 8, tailAmp: 0, tailPeriod: 1, breath: 2.4, breathAmp: 1 },
  tensa: { tailBias: 18, tailAmp: 3, tailPeriod: 0.3, breath: 2.6, breathAmp: 0.8 },
  jadeo: { tailBias: 6, tailAmp: 12, tailPeriod: 0.8, breath: 0.45, breathAmp: 0.9 },
  sueno: { tailBias: -8, tailAmp: 3, tailPeriod: 3, breath: 4.2, breathAmp: 1.1 },
} satisfies Record<string, MoodFeel>;

/** Cómo se mueven cola y respiración con cada expresión. */
export const MOODS: Record<Expression, MoodFeel> = {
  neutral: FEEL.calma, feliz: FEEL.alegre, muy_feliz: FEEL.alegre, curioso: FEEL.quieta, pensativo: FEEL.calma, preocupado: FEEL.baja,
  triste: FEEL.baja, sorprendido: FEEL.quieta, asustado: FEEL.baja, enojado: FEEL.tensa, apenado: FEEL.baja, orgulloso: FEEL.alegre,
  cansado: FEEL.sueno, dormido: FEEL.sueno, llorando: FEEL.baja, entusiasmado: FEEL.alegre, olfateando: FEEL.calma, ladrando: FEEL.tensa,
  confundido: FEEL.quieta, guino: FEEL.alegre, jadeo: FEEL.jadeo,
};

export const CYCLES = {
  caminar: {
    period: 0.9,
    y: [-3, -2.121, 0, -2.121, -3, -2.121, 0, -2.121],
    cola: [9, 6.364, 0, -6.364, -9, -6.364, 0, 6.364],
    pierna: [0, -12.728, -18, -12.728, 0, 12.728, 18, 12.728],
    brazo: [0, 11.314, 16, 11.314, 0, -11.314, -16, -11.314],
    cabeza: [2, 1.414, 0, -1.414, -2, -1.414, 0, 1.414],
    oreja: [3, 2.121, 0, -2.121, -3, -2.121, 0, 2.121],
  },
  correr: {
    period: 0.48,
    y: [-9, -6.364, 0, -6.364, -9, -6.364, 0, -6.364],
    cola: [20, 14.142, 0, -14.142, -20, -14.142, 0, 14.142],
    pierna: [0, -22.627, -32, -22.627, 0, 22.627, 32, 22.627],
    brazo: [0, 21.213, 30, 21.213, 0, -21.213, -30, -21.213],
    cabeza: [5, 5, 5, 5, 5, 5, 5, 5],
    oreja: [10, 7.071, 0, -7.071, -10, -7.071, 0, 7.071],
  },
};

export const BREATH = {
  sy: [1.012, 1.006, 0.994, 0.988, 0.994, 1.006],
  cola: [0, 4.33, 4.33, 0, -4.33, -4.33],
  oreja: [0, 1.732, 1.732, 0, -1.732, -1.732],
};

export const WAVE = {
  period: 0.72,
  brazo: [115, 104.393, 100, 104.393, 115, 125.607, 130, 125.607],
  cola: [14, 9.899, 0, -9.899, -14, -9.899, 0, 9.899],
};

export const JUMP = {
  height: 55,
  sy: [[0, 1], [0.18, 0.94], [0.26, 1.03], [0.4, 1], [0.62, 1], [0.7, 0.955], [0.84, 1.012], [1, 1], [1.15, 1]] as [number, number][],
  crouch: [[0, 0], [0.18, 1], [0.24, 0], [0.62, 0], [0.7, 0.7], [0.86, 0], [1.15, 0]] as [number, number][],
  up: [0.18, 0.62] as const,
};

export const ACTIONS: Record<RigAction, { loop?: boolean; dur: number; face?: FaceKey; posture?: Posture }> = {
  caminar: { loop: true, dur: Infinity },
  correr: { loop: true, dur: Infinity, face: "jadeo" },
  saltar: { dur: 1.15, face: "entusiasmado" },
  saludar: { dur: 2.4, face: "feliz" },
  alegria: { dur: 1.8, face: "muy_feliz" },
  sorpresa: { dur: 1.5, face: "sorprendido" },
  orgullo: { dur: 2.2, face: "orgulloso" },
  olfatear: { dur: 3, face: "olfateando", posture: "olfatear" },
  reverencia: { dur: 2.2, face: "entusiasmado", posture: "reverencia" },
  ladrar: { dur: 1.8, face: "curioso", posture: "cuatro" },
};

export const BODY_DROP: Record<Body, number> = { pie: 0, cuatro: 55, reverencia: 48, dormir: 52 };

export const POSTURES: Record<Posture, { body: Body; head: [number, number, number, number] }> = {
  pie: { body: "pie", head: [0, 0, 0, 1] },
  cuatro: { body: "cuatro", head: [104, 139 + 55, 0, 0.6] },
  olfatear: { body: "cuatro", head: [97, 175 + 55, 15, 0.6] },
  reverencia: { body: "reverencia", head: [103, 174 + 48, 9, 0.6] },
  dormir: { body: "dormir", head: [105, 194 + 52, 2, 0.6] },
};

export const PUPIL = 7;

export type Pose = {
  y: number; sy: number; cola: number; colaH: number;
  piernaL: number; piernaC: number; brazoL: number; brazoC: number;
  cabeza: number; orejaL: number; orejaC: number;
  pupX: number; pupY: number; pupS: number; blink: number; ladra: number;
  hx: number; hy: number; hr: number; hs: number;
  wPie: number; wCuatro: number; wReverencia: number; wDormir: number;
};

export type RigInput = {
  mood: RigMood; action: RigAction | null; actionT: number; sleeping: boolean; reduce: boolean; lookX: number; lookY: number;
};

const TAU = Math.PI * 2;
const clamp = (v: number, a = -1, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const hash = (n: number) => { const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };

/** Curva de salida [0.23, 1, 0.32, 1] evaluada en x ∈ [0, 1]. */
export function easeOut(x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const [x1, y1, x2, y2] = [0.23, 1, 0.32, 1];
  const bx = (s: number) => 3 * x1 * s * (1 - s) ** 2 + 3 * x2 * s * s * (1 - s) + s ** 3;
  const by = (s: number) => 3 * y1 * s * (1 - s) ** 2 + 3 * y2 * s * s * (1 - s) + s ** 3;
  let lo = 0, hi = 1, s = x;
  for (let i = 0; i < 30; i++) { s = (lo + hi) / 2; if (bx(s) < x) lo = s; else hi = s; }
  return by(s);
}

/** Valor de un ciclo de fotogramas en la fase dada (1 = vuelta completa), con Catmull-Rom para que no haya saltos. */
export function sampleLoop(frames: readonly number[], phase: number): number {
  const n = frames.length;
  const f = (((phase % 1) + 1) % 1) * n;
  const i = Math.floor(f);
  const u = f - i;
  const p0 = frames[(i - 1 + n) % n], p1 = frames[i % n], p2 = frames[(i + 1) % n], p3 = frames[(i + 2) % n];
  return 0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
}

/** Valor en el tiempo t de una pista de claves [tiempo, valor], suavizado entre claves. */
export function sampleKeys(keys: readonly (readonly [number, number])[], t: number): number {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1] = keys[i];
    if (t <= t1) { const [t0, v0] = keys[i - 1]; const u = (t - t0) / (t1 - t0 || 1); return lerp(v0, v1, 0.5 - 0.5 * Math.cos(Math.PI * u)); }
  }
  return keys[keys.length - 1][1];
}

/** Cuánto está cerrado el ojo (0 a 1) en el tiempo t; igual para todos los Mochitos de la pantalla. */
export function blinkAt(t: number): number {
  const slot = 3.9;
  const i = Math.floor(t / slot);
  const one = (start: number) => {
    const d = t - start;
    if (d < 0 || d > 0.22) return 0;
    if (d < 0.08) return easeOut(d / 0.08);
    if (d < 0.11) return 1;
    return 1 - easeOut((d - 0.11) / 0.11);
  };
  const start = i * slot + hash(i) * 2.4;
  return Math.max(one(start), hash(i + 0.5) < 0.22 ? one(start + 0.3) : 0, one((i - 1) * slot + hash(i - 1) * 2.4));
}

/** Sacudida de oreja de vez en cuando (grados), según el tiempo. */
export function earFlickAt(t: number): number {
  const slot = 6.1;
  const i = Math.floor(t / slot);
  if (hash(i * 1.7) > 0.6) return 0;
  const d = t - (i * slot + hash(i + 3) * 3);
  if (d < 0 || d > 0.6) return 0;
  return sampleKeys([[0, 0], [0.12, 7], [0.3, 0], [0.45, -4], [0.6, 0]], d);
}

export const EAR_WIGGLE_S = 1.1;

/**
 * Meneo de oreja cuando se la tocan (grados), d segundos después del toque: un sacudón
 * rápido que se va calmando. `amp` 1 es la oreja tocada; la otra se mueve menos.
 */
export function earWiggleAt(d: number, amp = 1): number {
  if (d < 0 || d >= EAR_WIGGLE_S) return 0;
  const fade = Math.exp(-3.6 * d) * (1 - d / EAR_WIGGLE_S);
  return amp * 26 * fade * Math.sin(TAU * 3.4 * d);
}

/** Dónde se puede tocar a Mochito y cómo reacciona. «cargar» es dejar el dedo apretado sobre su cuerpo. */
export type TouchZone = "panza" | "nariz" | "pata" | "cola" | "cargar";
export const TOUCH_S: Record<TouchZone, number> = { panza: 1.6, nariz: 1.3, pata: 1.1, cola: 1.3, cargar: 0.6 };

/** La cara mientras reacciona a un toque, d segundos después (null = la de siempre). */
export function touchFace(zone: TouchZone, d: number, held = false): Expression | null {
  if (zone === "cargar") return held || d < TOUCH_S.cargar ? "muy_feliz" : null;
  if (d < 0 || d >= TOUCH_S[zone]) return null;
  if (zone === "nariz") return d < 0.55 ? "olfateando" : d < 0.85 ? "ladrando" : "sorprendido";
  if (zone === "panza") return "muy_feliz";
  if (zone === "pata") return d < 0.5 ? "entusiasmado" : "guino";
  return d < 0.25 ? "sorprendido" : "entusiasmado";
}

/**
 * Mueve la pose para un toque, d segundos después: patalea si le rascas la panza, estornuda
 * si le tocas la nariz, choca la pata, menea la cola rápido o se deja cargar. `k` baja la fuerza.
 */
export function touchPose(p: Pose, zone: TouchZone, d: number, held = false, k = 1): Pose {
  const q = { ...p };
  if (zone === "cargar") {
    const up = held ? easeOut(Math.min(1, d / 0.35)) : 1 - easeOut(Math.min(1, d / TOUCH_S.cargar));
    if (up <= 0) return q;
    q.y -= 46 * up * k;
    q.sy *= 1 + 0.04 * up * k;
    q.piernaL += 9 * up * Math.sin(TAU * 1.6 * d) * k;
    q.piernaC -= 9 * up * Math.sin(TAU * 1.6 * d + 1) * k;
    q.cola += 22 * up * Math.sin(TAU * 4 * d) * k;
    q.brazoC -= 18 * up * k;
    q.brazoL += 18 * up * k;
    return q;
  }
  const dur = TOUCH_S[zone];
  if (d < 0 || d >= dur) return q;
  const fade = 1 - easeOut(Math.max(0, (d - dur * 0.6) / (dur * 0.4)));
  if (zone === "panza") {
    const kick = Math.sin(TAU * 5 * d) * fade * k;
    q.piernaC += 24 * kick;
    q.piernaL -= 10 * kick;
    q.cola += 26 * Math.sin(TAU * 6 * d) * fade * k;
    q.sy *= 1 + 0.025 * Math.sin(TAU * 3 * d) * fade * k;
    q.cabeza -= 5 * fade * k;
  } else if (zone === "nariz") {
    const back = sampleKeys([[0, 0], [0.5, -9], [0.58, 12], [0.8, 4], [1.3, 0]], d) * k;
    q.cabeza += back;
    q.sy *= 1 - (d > 0.52 && d < 0.75 ? 0.05 * k : 0);
    q.orejaC += back * 1.2;
    q.orejaL -= back * 0.8;
  } else if (zone === "pata") {
    const lift = sampleKeys([[0, 0], [0.22, 1], [0.7, 1], [1.1, 0]], d) * k;
    q.brazoC -= 62 * lift;
    q.cabeza -= 4 * lift;
    q.cola += 14 * Math.sin(TAU * 4 * d) * fade * k;
  } else {
    q.cola += 30 * Math.sin(TAU * 6.5 * d) * fade * k;
    q.colaH += 22 * Math.sin(TAU * 6.5 * d) * fade * k;
    q.orejaC += 6 * fade * k;
  }
  return q;
}

/** Hacia dónde mira cuando nadie lo toca: miradas cortas de vez en cuando. */
export function idleLookAt(t: number): [number, number] {
  const slot = 2.6;
  const i = Math.floor(t / slot);
  if (hash(i + 11) < 0.35) return [0, 0];
  return [(hash(i) * 2 - 1) * 0.6, (hash(i + 9) * 2 - 1) * 0.3];
}

/** Giro de las orejas para una subida (+1 arriba, −1 abajo). */
export function earsFor(lift: number): [number, number] {
  const l = lift >= 0 ? 20 * lift : 12 * lift;
  return [l, -l];
}

/** Pesos de cuerpo y lugar de la cabeza de una postura. */
export function posturePose(p: Posture): Pick<Pose, "hx" | "hy" | "hr" | "hs" | "wPie" | "wCuatro" | "wReverencia" | "wDormir"> {
  const { body, head: [hx, hy, hr, hs] } = POSTURES[p];
  return { hx, hy, hr, hs, wPie: +(body === "pie"), wCuatro: +(body === "cuatro"), wReverencia: +(body === "reverencia"), wDormir: +(body === "dormir") };
}

/** La pose quieta, de pie y con cara neutral. */
export function restPose(): Pose {
  return { y: 0, sy: 1, cola: 0, colaH: 0, piernaL: 0, piernaC: 0, brazoL: 0, brazoC: 0, cabeza: 0, orejaL: 0, orejaC: 0, pupX: 0, pupY: 0, pupS: 1, blink: 0, ladra: 0, ...posturePose("pie") };
}

/** True si la acción sigue en curso en actionT segundos. */
export function actionActive(action: RigAction | null, actionT: number): action is RigAction {
  return !!action && actionT >= 0 && actionT < ACTIONS[action].dur;
}

/** De vez en cuando, quieto y tranquilo, pone cara de curioso o de confundido. */
export function idleFaceAt(t: number): Expression | null {
  const slot = 9;
  const i = Math.floor(t / slot);
  const d = t - (i * slot + 2 + hash(i + 21) * 4);
  if (hash(i + 5) > 0.35 || d < 0 || d > 1.9) return null;
  return hash(i + 7) < 0.6 ? "curioso" : "confundido";
}

/** La cara que toca según el ánimo, si duerme y la acción en curso (t sirve para los gestos de vez en cuando). */
export function faceFor(input: Pick<RigInput, "mood" | "action" | "actionT" | "sleeping">, t = 0, ladra = 0): Expression {
  if (input.sleeping) return "dormido";
  if (ladra > 0.4) return BARK_FACE;
  if (actionActive(input.action, input.actionT)) {
    const at = input.actionT;
    if (input.action === "saludar" && at > 0.9 && at < 1.5 && Math.floor(t - at) % 2 === 0) return "guino";
    return ACTIONS[input.action].face ?? input.mood;
  }
  if (input.mood === "neutral" && !input.action) return idleFaceAt(t) ?? "neutral";
  return input.mood;
}

/** Postura del cuerpo según si duerme y la acción en curso. */
export function postureFor(input: Pick<RigInput, "sleeping" | "action" | "actionT">): Posture {
  if (input.sleeping) return "dormir";
  if (actionActive(input.action, input.actionT)) return ACTIONS[input.action].posture ?? "pie";
  return "pie";
}

function envelope(t: number, dur: number, rise = 0.22, fall = 0.35) {
  if (t <= 0 || t >= dur) return 0;
  return Math.min(easeOut(t / rise), easeOut((dur - t) / fall));
}

function jumpPose(p: Pose, t: number) {
  const [a, b] = JUMP.up;
  const flight = (s: number) => (s > a && s < b ? Math.sin(Math.PI * ((s - a) / (b - a))) : 0);
  const u = (t - a) / (b - a);
  const f = flight(t), lag = flight(t - 0.07), c = sampleKeys(JUMP.crouch, t);
  p.y = t > a && t < b ? -JUMP.height * 4 * u * (1 - u) : 0;
  p.sy = sampleKeys(JUMP.sy, t);
  p.brazoL = -26 * f;
  p.brazoC = 26 * f;
  p.piernaL = 12 * f - 12 * c;
  p.piernaC = -12 * f + 12 * c;
  p.cola = 18 * lag - 10 * c + 6;
  p.orejaC += 9 * lag;
  p.orejaL -= 6 * lag;
  p.cabeza -= 3 * f;
}

/** La pose que Mochito busca en el tiempo t (segundos) para lo que está sintiendo y haciendo. */
export function targetPose(input: RigInput, t: number): Pose {
  const p = restPose();
  const posture = postureFor(input);
  Object.assign(p, posturePose(posture));
  if (input.sleeping) {
    p.blink = 0;
    [p.orejaL, p.orejaC] = earsFor(FACES.dormido.orejas);
    if (!input.reduce) { p.sy = 1 + 0.012 * Math.sin((TAU * t) / 3.6); p.colaH = 2 * Math.sin((TAU * t) / 5); }
    return p;
  }
  const key = faceFor(input, t);
  const face = FACES[key];
  const m = MOODS[key];
  [p.orejaL, p.orejaC] = earsFor(face.orejas);
  p.blink = face.ojos === "abiertos" ? blinkAt(t) : 0;
  p.pupS = face.pupila ?? 1;
  if (input.reduce) return p;
  const [gx, gy] = face.mirada ?? [clamp(input.lookX), clamp(input.lookY)];
  p.pupX = gx * PUPIL;
  p.pupY = gy * PUPIL;
  p.cabeza = face.cabeza ?? 0;
  p.sy = 1 + (sampleLoop(BREATH.sy, t / m.breath) - 1) * m.breathAmp;
  p.cola = m.tailBias + m.tailAmp * Math.sin((TAU * (t - 0.08)) / m.tailPeriod) + sampleLoop(BREATH.cola, t / m.breath) * 0.5;
  p.colaH = p.cola * 0.6;
  const flick = earFlickAt(t);
  p.orejaC += sampleLoop(BREATH.oreja, t / m.breath) * 0.6 + flick;
  p.orejaL -= flick * 0.5;
  const a = input.action;
  const at = input.actionT;
  if (!actionActive(a, at)) return p;
  if (a === "caminar" || a === "correr") {
    const c = CYCLES[a];
    const ph = at / c.period;
    p.y = sampleLoop(c.y, ph);
    p.sy = 1;
    p.piernaL = sampleLoop(c.pierna, ph);
    p.piernaC = -p.piernaL;
    p.brazoL = sampleLoop(c.brazo, ph);
    p.brazoC = -p.brazoL;
    p.cabeza += sampleLoop(c.cabeza, ph);
    p.orejaC += sampleLoop(c.oreja, ph - 0.08);
    p.cola = sampleLoop(c.cola, ph - 0.12) + m.tailBias * 0.5;
  } else if (a === "saltar") {
    jumpPose(p, at);
  } else if (a === "saludar") {
    const env = envelope(at, ACTIONS.saludar.dur, 0.28, 0.4);
    const ph = at / WAVE.period;
    p.brazoC = env * sampleLoop(WAVE.brazo, ph);
    p.cola = lerp(p.cola, sampleLoop(WAVE.cola, ph - 0.1) + 8, env);
    p.cabeza -= 3 * env;
  } else if (a === "alegria") {
    const env = envelope(at, ACTIONS.alegria.dur, 0.15, 0.35);
    p.cola = lerp(p.cola, 12 + 24 * Math.sin((TAU * (at - 0.05)) / 0.36), env);
    p.y = -5 * env * Math.abs(Math.sin((Math.PI * at) / 0.45));
    p.cabeza += 4 * Math.sin((TAU * at) / 0.9) * env;
  } else if (a === "sorpresa") {
    const env = envelope(at, ACTIONS.sorpresa.dur, 0.12, 0.45);
    p.cabeza -= 5 * env;
    p.y = at < 0.3 ? -8 * Math.sin((Math.PI * at) / 0.3) : 0;
    p.sy = lerp(p.sy, 1.02, env);
    p.cola = lerp(p.cola, 12, env);
    p.pupX *= 1 - env;
    p.pupY *= 1 - env;
  } else if (a === "orgullo") {
    const env = envelope(at, ACTIONS.orgullo.dur, 0.3, 0.45);
    p.sy = lerp(p.sy, 1.025, env);
    p.y = -3 * env;
    p.cola = lerp(p.cola, 14 + 14 * Math.sin((TAU * at) / 0.5), env);
  } else if (a === "olfatear") {
    const burst = Math.max(0, Math.sin((TAU * at) / 1.1));
    p.hy += 2.5 * burst * Math.sin((TAU * at) / 0.24);
    p.hr += 3 * Math.sin((TAU * at) / 1.6);
    p.colaH = 8 + 6 * Math.sin((TAU * at) / 0.9);
    p.pupY = PUPIL;
  } else if (a === "reverencia") {
    p.colaH = 14 + 22 * Math.sin((TAU * at) / 0.3);
    p.hr += 3 * Math.sin((TAU * at) / 1.2);
  } else if (a === "ladrar") {
    for (const b of [0.4, 0.85, 1.3]) {
      const d = at - b;
      if (d >= 0 && d < 0.22) {
        const k = Math.sin((Math.PI * d) / 0.22);
        p.ladra = Math.max(p.ladra, k);
        p.hr -= 6 * k;
        p.hy -= 4 * k;
      }
    }
    p.colaH = 10 + 10 * Math.sin((TAU * at) / 0.4);
  }
  return p;
}

/** Mezcla dos poses (u de 0 a 1). */
export function blendPose(a: Pose, b: Pose, u: number): Pose {
  const out = { ...b };
  for (const k of Object.keys(b) as (keyof Pose)[]) out[k] = lerp(a[k], b[k], u);
  return out;
}

export type Matrix = [number, number, number, number, number, number];

/** Multiplica dos matrices 2D (m · n). */
export function mul(m: Matrix, n: Matrix): Matrix {
  return [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
}

/** Matriz de giro de deg grados alrededor de (cx, cy). */
export function rotateAt(deg: number, cx: number, cy: number): Matrix {
  const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  return [c, s, -s, c, cx - c * cx + s * cy, cy - s * cx - c * cy];
}

/** Matriz de la cabeza en el lienzo del rig: lugar de la postura y giro propio. */
export function headMatrix(p: Pick<Pose, "hx" | "hy" | "hr" | "hs" | "cabeza">): Matrix {
  const place = mul(mul([1, 0, 0, 1, p.hx, p.hy], rotateAt(p.hr, 75, 70)), [p.hs, 0, 0, p.hs, 0, 0]);
  return mul(place, rotateAt(p.cabeza, PIVOT.cabeza[0], PIVOT.cabeza[1]));
}

/** La misma matriz pasada al lienzo de la ropa (W×H). */
export function toCanvas(m: Matrix, w = 100, h = 143): Matrix {
  const kx = w / RIG_W, ky = h / RIG_H;
  return [m[0], (m[1] * ky) / kx, (m[2] * kx) / ky, m[3], m[4] * kx, m[5] * ky];
}

const n2 = (v: number) => (Math.abs(v) < 0.005 ? "0" : v.toFixed(2));

/** Texto de una matriz para SVG o CSS. */
export function matrixText(m: Matrix, css = false): string {
  const v = m.map((x, i) => (i < 4 ? x.toFixed(4) : n2(x)));
  return css ? `matrix(${v.join(", ")})` : `matrix(${v.join(" ")})`;
}

export type PoseAttrs = {
  mover: string; cola: string; colaH: string; colaS: string; piernaL: string; piernaC: string; brazoL: string; brazoC: string;
  head: string; orejaL: string; orejaC: string; pupL: string; pupC: string; ojoL: string; ojoC: string;
  pie: number; cuatro: number; reverencia: number; dormir: number; cssHead: string;
};

const rot = (deg: number, [x, y]: readonly [number, number]) => `rotate(${n2(deg)} ${x} ${y})`;
const fade = (w: number) => { const u = clamp((w - 0.35) / 0.3, 0, 1); return u * u * (3 - 2 * u); };
const pupil = (x: number, y: number, s: number, cx: number, cy: number) =>
  `translate(${n2(x)} ${n2(y)})${Math.abs(s - 1) < 0.005 ? "" : ` translate(${cx} ${cy}) scale(${s.toFixed(3)}) translate(${-cx} ${-cy})`}`;
const squint = (s: number, y: number) => (s > 0.999 ? "" : `translate(0 ${n2(y * (1 - s))}) scale(1 ${s.toFixed(3)})`);

/** Convierte una pose en los atributos transform y opacidades que se escriben en el dibujo. */
export function poseAttrs(p: Pose): PoseAttrs {
  const eye = 1 - 0.85 * clamp(p.blink / 0.75, 0, 1);
  const head = headMatrix(p);
  return {
    mover: `translateY(${((p.y / RIG_H) * 100).toFixed(3)}%) scaleY(${p.sy.toFixed(4)})`,
    cola: rot(p.cola, PIVOT.cola),
    colaH: rot(p.colaH, PIVOT.colaH),
    colaS: rot(p.colaH * 0.3, PIVOT.colaS),
    piernaL: `translate(57 0) ${rot(p.piernaL, PIVOT.pierna)}`,
    piernaC: rot(p.piernaC, PIVOT.pierna),
    brazoL: rot(p.brazoL, PIVOT.brazoL),
    brazoC: rot(p.brazoC, PIVOT.brazoC),
    head: matrixText(head),
    orejaL: rot(p.orejaL, PIVOT.orejaL),
    orejaC: rot(p.orejaC, PIVOT.orejaC),
    pupL: pupil(p.pupX * 0.85, p.pupY * 0.85, p.pupS, 180, 85),
    pupC: pupil(p.pupX, p.pupY, p.pupS, 126, 93),
    ojoL: squint(eye, PIVOT.ojoL[1]),
    ojoC: squint(eye, PIVOT.ojoC[1]),
    pie: fade(p.wPie),
    cuatro: fade(p.wCuatro),
    reverencia: fade(p.wReverencia),
    dormir: fade(p.wDormir),
    cssHead: matrixText(toCanvas(head), true),
  };
}
