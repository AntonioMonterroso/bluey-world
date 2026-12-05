import { circlePath, companion, flowerPath, parseFill, patternId, SHAPES, starPath, type ThemeId } from "@/lib/paint-pro";

export const INK = "#3a2a22";
const BLANK = "#ffffff";

type Geo =
  | { t: "p"; d: string }
  | { t: "c"; cx: number; cy: number; r: number }
  | { t: "e"; cx: number; cy: number; rx: number; ry: number }
  | { t: "r"; x: number; y: number; w: number; h: number; rx?: number };

export interface PaintRegion { id: string; name: string; g: Geo; flat?: boolean; tf?: string; k?: number }
export interface Deco { d: string; w?: number; f?: "ink" | "white" }
export interface Drawing { id: string; name: string; theme: ThemeId; regions: PaintRegion[]; deco: Deco[] }

const P = (id: string, name: string, d: string): PaintRegion => ({ id, name, g: { t: "p", d } });
const C = (id: string, name: string, cx: number, cy: number, r: number): PaintRegion => ({ id, name, g: { t: "c", cx, cy, r } });
const E = (id: string, name: string, cx: number, cy: number, rx: number, ry: number): PaintRegion => ({ id, name, g: { t: "e", cx, cy, rx, ry } });
const R = (id: string, name: string, x: number, y: number, w: number, h: number, rx = 0): PaintRegion => ({ id, name, g: { t: "r", x, y, w, h, rx } });
const BG = (id: string, name: string, h = 300): PaintRegion => ({ id, name, g: { t: "r", x: 0, y: 0, w: 300, h }, flat: true });
const T = (id: string, name: string, d: string, cx: number, cy: number, k: number): PaintRegion => ({ id, name, g: { t: "p", d }, tf: `translate(${cx} ${cy}) scale(${k})`, k });
const L = (d: string, w = 2.2): Deco => ({ d, w });
const DOT = (cx: number, cy: number, r: number, f: "ink" | "white" = "ink"): Deco => ({ d: circlePath(cx, cy, r), f });

const r1 = (n: number) => Math.round(n * 10) / 10;
const xy = (cx: number, cy: number, rad: number, a: number) => `${r1(cx + rad * Math.cos(a))} ${r1(cy + rad * Math.sin(a))}`;
const rays = (cx: number, cy: number, r0: number, rr: number, n = 8) =>
  Array.from({ length: n }, (_, i) => { const a = (i * 2 * Math.PI) / n; return `M${xy(cx, cy, r0, a)} L${xy(cx, cy, rr, a)}`; }).join(" ");
const CLOUD = "M-30 12 Q-42 12 -42 0 Q-42 -12 -28 -12 Q-24 -26 -8 -24 Q4 -36 18 -24 Q34 -26 36 -10 Q46 -6 42 4 Q40 12 30 12 Z";
const cloud = (id: string, name: string, cx: number, cy: number, k = 1) => T(id, name, CLOUD, cx, cy, k);
const band = (cx: number, cy: number, R0: number, r0: number) => `M${cx - R0} ${cy} A${R0} ${R0} 0 0 1 ${cx + R0} ${cy} H${cx + r0} A${r0} ${r0} 0 0 0 ${cx - r0} ${cy} Z`;
function petal(cx: number, cy: number, a: number, r0: number, rr: number, w: number) {
  const ux = Math.cos(a), uy = Math.sin(a), mid = (r0 + rr) / 2;
  const base = `${r1(cx + ux * r0)} ${r1(cy + uy * r0)}`;
  const tip = `${r1(cx + ux * rr)} ${r1(cy + uy * rr)}`;
  const c1 = `${r1(cx + ux * mid - uy * w)} ${r1(cy + uy * mid + ux * w)}`;
  const c2 = `${r1(cx + ux * mid + uy * w)} ${r1(cy + uy * mid - ux * w)}`;
  return `M${base} Q${c1} ${tip} Q${c2} ${base} Z`;
}
const shapeD = (id: string) => SHAPES.find((s) => s.id === id)!.d;

const mochito: Drawing = {
  id: "mochito", name: "Mochito y su pelota", theme: "mochito",
  regions: [
    BG("cielo", "El cielo", 205),
    C("sol", "El sol", 248, 52, 26),
    P("pasto", "El pasto", "M0 200 Q150 182 300 200 V300 H0 Z"),
    P("cola", "La cola", "M80 205 Q38 178 50 138 Q62 146 64 162 Q72 186 96 194 Z"),
    E("anca", "La pata de atrás", 86, 238, 26, 20),
    E("cuerpo", "El cuerpo", 122, 206, 56, 46),
    E("mancha", "La manchita", 104, 196, 17, 12),
    R("pata-1", "Una patita", 112, 214, 22, 54, 10),
    R("pata-2", "Otra patita", 142, 212, 22, 56, 10),
    P("collar", "El collar", "M126 158 Q162 176 196 158 L198 171 Q162 190 124 171 Z"),
    C("cabeza", "La cabeza", 164, 118, 46),
    P("oreja-1", "Una oreja", "M132 86 Q102 100 110 150 Q128 140 140 104 Z"),
    P("oreja-2", "La otra oreja", "M194 84 Q226 98 218 146 Q200 136 188 102 Z"),
    E("hocico", "El hocico", 170, 140, 25, 17),
    E("nariz", "La nariz", 170, 129, 8.5, 6),
    C("placa", "La placa", 161, 186, 8),
    C("pelota", "La pelota", 246, 250, 22),
  ],
  deco: [
    L("M226 240 Q246 252 268 244 M232 266 Q246 254 262 268", 2),
    DOT(150, 110, 5.5), DOT(186, 110, 5.5), DOT(151.8, 108.2, 1.8, "white"), DOT(187.8, 108.2, 1.8, "white"),
    L("M170 135 V146 M160 147 Q170 156 180 147", 2.4),
    L("M116 262 H130 M146 262 H160", 2),
  ],
};

const mochitoCasita: Drawing = {
  id: "mochito-casita", name: "Mochito en su casita", theme: "mochito",
  regions: [
    BG("cielo", "El cielo"),
    cloud("nube", "La nube", 250, 54, 0.9),
    P("pasto", "El pasto", "M0 252 Q150 240 300 252 V300 H0 Z"),
    P("pared", "La pared de la casita", "M70 272 V150 L150 92 L230 150 V272 Z"),
    P("techo", "El techo", "M52 158 L150 78 L248 158 L236 170 L150 102 L64 170 Z"),
    R("letrero", "El letrero", 126, 116, 48, 20, 5),
    P("entrada", "La entrada", "M106 272 V204 Q150 160 194 204 V272 Z"),
    C("cabeza", "La cabeza de Mochito", 150, 224, 34),
    P("oreja-1", "Una oreja", "M126 202 Q104 212 110 248 Q124 240 134 212 Z"),
    P("oreja-2", "La otra oreja", "M174 202 Q196 212 190 248 Q176 240 166 212 Z"),
    E("hocico", "El hocico", 150, 240, 18, 12),
    E("nariz", "La nariz", 150, 233, 6, 4.5),
    E("pata-1", "Una patita", 132, 268, 14, 8),
    E("pata-2", "Otra patita", 168, 268, 14, 8),
    P("plato", "El plato", "M232 262 H288 L280 282 H240 Z"),
    P("hueso", "El hueso", "M28 270 Q22 262 30 258 Q36 256 40 262 H64 Q68 256 74 258 Q82 262 76 270 Q82 278 74 282 Q68 284 64 278 H40 Q36 284 30 282 Q22 278 28 270 Z"),
  ],
  deco: [
    DOT(138, 216, 4), DOT(162, 216, 4), DOT(139.3, 214.7, 1.3, "white"), DOT(163.3, 214.7, 1.3, "white"),
    L("M150 237 V244 M143 246 Q150 251 157 246", 2),
    L("M138 126 H162", 2.4),
    L("M70 184 H104 M196 184 H230 M70 226 H104 M196 226 H230", 1.8),
    L("M126 270 V264 M138 270 V264 M162 270 V264 M174 270 V264", 1.6),
  ],
};

const gato: Drawing = {
  id: "gato", name: "Gato con su ovillo", theme: "animales",
  regions: [
    BG("pared", "La pared"),
    P("piso", "El piso", "M0 228 H300 V300 H0 Z"),
    E("alfombra", "La alfombra", 150, 262, 116, 24),
    P("cola", "La cola", "M196 236 Q250 236 252 196 Q254 160 228 150 Q240 176 234 198 Q228 222 192 220 Z"),
    P("cuerpo", "El cuerpo", "M104 252 Q96 182 128 150 H172 Q204 182 196 252 Z"),
    E("panza", "La pancita", 150, 214, 26, 30),
    E("pata-1", "Una patita", 128, 252, 19, 10),
    E("pata-2", "Otra patita", 172, 252, 19, 10),
    P("oreja-1", "Una oreja", "M104 94 L100 40 L142 70 Z"),
    P("oreja-2", "La otra oreja", "M196 94 L200 40 L158 70 Z"),
    P("oreja-in-1", "Dentro de una oreja", "M110 84 L108 54 L132 72 Z"),
    P("oreja-in-2", "Dentro de la otra oreja", "M190 84 L192 54 L168 72 Z"),
    E("cabeza", "La cabeza", 150, 108, 56, 48),
    P("frente", "La manchita de la frente", "M134 64 Q150 58 166 64 Q160 80 150 84 Q140 80 134 64 Z"),
    E("hocico", "El hocico", 150, 128, 20, 13),
    P("nariz", "La nariz", "M144 119 H156 L150 126 Z"),
    P("collar", "El collar", "M120 152 Q150 166 180 152 L182 163 Q150 178 118 163 Z"),
    C("cascabel", "El cascabel", 150, 176, 8),
    C("ovillo", "El ovillo de lana", 58, 246, 24),
  ],
  deco: [
    DOT(128, 104, 6), DOT(172, 104, 6), DOT(130, 102, 2, "white"), DOT(174, 102, 2, "white"),
    L("M118 128 H90 M118 134 L92 142 M182 128 H210 M182 134 L208 142", 1.8),
    L("M150 126 V133 M143 137 Q150 141 150 133 Q150 141 157 137", 2),
    L("M40 236 Q58 250 76 236 M42 256 Q58 240 78 256 M50 226 Q60 246 54 268", 1.8),
    L("M124 248 V258 M132 248 V258 M168 248 V258 M176 248 V258", 1.6),
    L("M144 180 H156", 1.6),
  ],
};

const pez: Drawing = {
  id: "pez", name: "Pez en el mar", theme: "animales",
  regions: [
    BG("agua", "El agua"),
    P("arena", "La arena", "M0 250 Q80 236 150 248 T300 244 V300 H0 Z"),
    P("alga-1", "Un alga", "M40 252 Q30 220 46 196 Q60 172 48 140 Q66 168 62 196 Q56 224 58 250 Z"),
    P("alga-2", "Otra alga", "M258 248 Q248 214 264 190 Q276 170 268 150 Q286 172 280 196 Q272 222 276 248 Z"),
    E("piedra", "La piedra", 100, 262, 26, 12),
    P("concha", "La concha", "M196 268 Q196 242 214 240 Q232 242 232 268 Z"),
    P("estrella", "La estrella de mar", starPath(150, 278, 16, 7)),
    P("cola", "La cola", "M72 140 L28 102 Q38 140 28 178 Z"),
    P("aleta-1", "La aleta de arriba", "M118 100 Q150 58 198 92 Z"),
    P("aleta-2", "La aleta de abajo", "M132 176 Q150 206 178 180 Z"),
    E("cuerpo", "El cuerpo", 150, 140, 86, 50),
    P("franja-1", "Una franja", "M118 94 Q106 140 118 186 Q128 188 138 189 Q126 140 136 91 Q126 92 118 94 Z"),
    P("franja-2", "Otra franja", "M166 91 Q176 140 166 189 Q178 188 188 186 Q198 140 188 94 Q178 92 166 91 Z"),
    P("aleta-lado", "La aletita del lado", "M150 148 Q164 128 180 146 Q166 162 150 148 Z"),
    C("ojo", "El ojo", 212, 126, 12),
    C("burbuja-1", "Una burbuja", 248, 84, 9),
    C("burbuja-2", "Otra burbuja", 264, 54, 13),
    C("burbuja-3", "La burbuja de arriba", 242, 24, 7),
  ],
  deco: [
    DOT(215, 126, 5), DOT(216.5, 124.5, 1.6, "white"),
    L("M234 146 Q228 152 220 150", 2.2),
    L("M214 243 V266 M206 247 L204 266 M222 247 L224 266", 1.6),
    L("M40 122 L62 138 M40 158 L62 142", 1.6),
    L("M244 80 Q246 77 249 77 M258 48 Q261 44 266 44", 1.4),
  ],
};

const buho: Drawing = {
  id: "buho", name: "Búho de noche", theme: "animales",
  regions: [
    BG("cielo", "El cielo de noche"),
    P("luna", "La luna", "M70 30 A32 32 0 1 0 104 76 A25 25 0 1 1 70 30 Z"),
    P("estrella-1", "Una estrella", starPath(232, 40, 12, 5)),
    P("estrella-2", "Otra estrella", starPath(266, 92, 8, 3.5)),
    P("estrella-3", "La estrellita chica", starPath(178, 30, 7, 3)),
    P("rama", "La rama", "M0 236 Q150 222 300 234 V254 Q150 244 0 258 Z"),
    P("hoja-1", "Una hoja", "M252 236 Q272 212 294 220 Q278 244 252 236 Z"),
    P("hoja-2", "Otra hoja", "M36 248 Q18 268 2 262 Q12 240 36 248 Z"),
    P("oreja-1", "Un penacho", "M98 108 L92 62 L128 94 Z"),
    P("oreja-2", "El otro penacho", "M202 108 L208 62 L172 94 Z"),
    E("cuerpo", "El cuerpo", 150, 170, 66, 74),
    P("ala-1", "Un ala", "M88 150 Q64 196 100 236 Q112 196 106 150 Z"),
    P("ala-2", "La otra ala", "M212 150 Q236 196 200 236 Q188 196 194 150 Z"),
    E("panza", "La pancita", 150, 198, 40, 40),
    P("cara", "La carita", "M150 110 Q122 94 104 110 Q96 140 120 150 Q138 150 150 136 Q162 150 180 150 Q204 140 196 110 Q178 94 150 110 Z"),
    C("ojo-1", "Un ojo", 126, 124, 16),
    C("ojo-2", "El otro ojo", 174, 124, 16),
    P("pico", "El pico", "M141 138 H159 L150 156 Z"),
    E("pata-1", "Una patita", 132, 242, 13, 7),
    E("pata-2", "Otra patita", 168, 242, 13, 7),
  ],
  deco: [
    DOT(128, 126, 7), DOT(176, 126, 7), DOT(130.5, 123.5, 2.2, "white"), DOT(178.5, 123.5, 2.2, "white"),
    L("M128 184 Q134 190 140 184 M146 184 Q152 190 158 184 M164 184 Q170 190 176 184 M136 204 Q142 210 148 204 M154 204 Q160 210 166 204 M146 222 Q152 228 158 222", 1.8),
    L("M60 248 Q90 242 112 244 M196 240 Q226 236 248 240", 1.6),
  ],
};

const tortuga: Drawing = {
  id: "tortuga", name: "Tortuga paseando", theme: "animales",
  regions: [
    BG("cielo", "El cielo"),
    C("sol", "El sol", 250, 50, 24),
    cloud("nube", "La nube", 80, 52, 0.9),
    P("pasto", "El pasto", "M0 212 Q150 198 300 212 V300 H0 Z"),
    P("cola", "La colita", "M60 212 L36 220 L60 228 Z"),
    R("pata-1", "La pata de atrás", 74, 208, 24, 36, 10),
    R("pata-2", "Otra pata de atrás", 110, 212, 24, 34, 10),
    R("pata-3", "La pata de adelante", 168, 212, 24, 34, 10),
    R("pata-4", "Otra pata de adelante", 204, 208, 24, 36, 10),
    P("cabeza", "La cabeza", "M222 198 Q226 150 262 150 Q290 154 286 184 Q282 208 248 208 Z"),
    P("caparazon", "El caparazón", "M56 214 Q60 120 150 112 Q240 120 244 214 Z"),
    P("borde", "El borde del caparazón", "M50 214 H250 Q252 228 240 230 H60 Q48 228 50 214 Z"),
    P("placa-centro", "La placa del centro", "M130 150 L170 150 L184 180 L170 206 L130 206 L116 180 Z"),
    P("placa-izq", "La placa de la izquierda", "M70 208 Q74 166 108 140 L126 152 L112 180 L124 208 Z"),
    P("placa-der", "La placa de la derecha", "M230 208 Q226 166 192 140 L174 152 L188 180 L176 208 Z"),
    P("placa-arriba", "La placa de arriba", "M116 144 Q150 118 184 144 L172 146 H128 Z"),
    C("cachete", "El cachete", 270, 188, 7),
  ],
  deco: [
    L(rays(250, 50, 30, 40), 2.2),
    DOT(264, 172, 5), DOT(265.5, 170.5, 1.6, "white"),
    L("M252 194 Q262 200 274 196", 2),
    L("M80 240 H92 M116 242 H128 M174 242 H186 M210 240 H222", 1.6),
  ],
};

const mariposa: Drawing = {
  id: "mariposa", name: "Mariposa entre flores", theme: "animales",
  regions: [
    BG("cielo", "El cielo"),
    P("pasto", "El pasto", "M0 250 Q150 236 300 250 V300 H0 Z"),
    P("flor-1", "La flor de la izquierda", flowerPath(46, 234, 20, 9, 6)),
    C("centro-1", "El centro de la flor de la izquierda", 46, 234, 7),
    P("flor-2", "La flor de la derecha", flowerPath(262, 238, 18, 8, 5)),
    C("centro-2", "El centro de la flor de la derecha", 262, 238, 6),
    P("ala-1", "El ala de arriba de la izquierda", "M146 140 Q100 58 56 74 Q28 100 58 140 Q90 156 146 150 Z"),
    P("ala-2", "El ala de arriba de la derecha", "M154 140 Q200 58 244 74 Q272 100 242 140 Q210 156 154 150 Z"),
    P("ala-3", "El ala de abajo de la izquierda", "M146 156 Q96 156 74 190 Q72 226 108 222 Q136 212 148 168 Z"),
    P("ala-4", "El ala de abajo de la derecha", "M154 156 Q204 156 226 190 Q228 226 192 222 Q164 212 152 168 Z"),
    C("mancha-1", "Una manchita de arriba", 92, 108, 15),
    C("mancha-2", "Otra manchita de arriba", 208, 108, 15),
    C("mancha-3", "Una manchita de abajo", 108, 194, 10),
    C("mancha-4", "Otra manchita de abajo", 192, 194, 10),
    E("cuerpo", "El cuerpo", 150, 166, 10, 54),
    C("cabeza", "La cabeza", 150, 104, 14),
    C("antena-1", "Una antena", 120, 58, 6),
    C("antena-2", "La otra antena", 180, 58, 6),
  ],
  deco: [
    L("M146 92 Q136 66 124 61 M154 92 Q164 66 176 61", 2),
    L("M141 150 H159 M141 166 H159 M141 182 H159", 1.8),
    DOT(145, 102, 2.5), DOT(155, 102, 2.5),
    L("M145 109 Q150 113 155 109", 1.6),
    L("M46 254 V292 M262 256 V292", 2.2),
  ],
};

const elefante: Drawing = {
  id: "elefante", name: "Elefante con gorrito", theme: "animales",
  regions: [
    BG("cielo", "El cielo"),
    C("sol", "El sol", 52, 50, 22),
    P("pasto", "El pasto", "M0 236 Q150 224 300 236 V300 H0 Z"),
    P("cola", "La cola", "M70 168 Q48 178 52 200 Q58 190 64 188 Q66 178 76 176 Z"),
    R("pata-1", "La pata de atrás", 80, 200, 30, 54, 10),
    R("pata-2", "Otra pata de atrás", 116, 206, 30, 50, 10),
    R("pata-3", "La pata de adelante", 156, 206, 30, 50, 10),
    R("pata-4", "Otra pata de adelante", 190, 200, 30, 54, 10),
    E("cuerpo", "El cuerpo", 140, 180, 76, 56),
    P("mantita", "La mantita", "M92 134 Q136 118 170 132 L174 176 Q134 188 94 174 Z"),
    P("trompa", "La trompa", "M244 140 Q272 160 266 200 Q264 222 280 226 Q294 224 290 210 Q280 214 280 204 Q284 156 252 120 Z"),
    C("cabeza", "La cabeza", 212, 130, 44),
    P("oreja", "La oreja", "M198 104 Q152 90 152 140 Q154 186 198 172 Q208 140 198 104 Z"),
    P("colmillo", "El colmillo", "M240 162 Q252 180 268 178 Q254 170 250 156 Z"),
    P("gorrito", "El gorrito", "M198 92 L214 50 L234 94 Z"),
    C("pompon", "El pompón", 214, 48, 8),
  ],
  deco: [
    L(rays(52, 50, 28, 38), 2.2),
    DOT(232, 122, 4.5), DOT(233.5, 120.5, 1.4, "white"),
    L("M96 152 Q134 164 172 154", 1.8),
    L("M186 116 Q166 122 166 142", 1.8),
    L("M86 250 H104 M122 252 H140 M162 252 H180 M196 250 H214", 1.6),
  ],
};

const leon: Drawing = {
  id: "leon", name: "León sonriente", theme: "animales",
  regions: [
    BG("cielo", "El cielo"),
    C("sol", "El sol", 252, 44, 22),
    P("pasto", "El pasto", "M0 232 Q150 220 300 232 V300 H0 Z"),
    P("melena", "La melena", flowerPath(150, 120, 80, 60, 12)),
    P("cola", "La cola", "M196 228 Q252 236 254 200 Q256 186 250 180 Q242 202 238 210 Q228 220 196 214 Z"),
    C("cola-punta", "La puntita de la cola", 250, 174, 12),
    P("cuerpo", "El cuerpo", "M104 252 Q100 182 150 176 Q200 182 196 252 Z"),
    E("pata-1", "Una patita", 128, 252, 19, 10),
    E("pata-2", "Otra patita", 172, 252, 19, 10),
    C("oreja-1", "Una oreja", 106, 78, 16),
    C("oreja-2", "La otra oreja", 194, 78, 16),
    C("cara", "La cara", 150, 120, 46),
    E("hocico", "El hocico", 150, 142, 24, 16),
    P("nariz", "La nariz", "M141 128 H159 L150 138 Z"),
    C("mejilla-1", "Un cachete", 116, 138, 8),
    C("mejilla-2", "El otro cachete", 184, 138, 8),
  ],
  deco: [
    L(rays(252, 44, 28, 38), 2.2),
    DOT(132, 112, 5), DOT(168, 112, 5), DOT(133.5, 110.5, 1.6, "white"), DOT(169.5, 110.5, 1.6, "white"),
    L("M150 138 V147 M140 150 Q150 157 160 150", 2.2),
    DOT(138, 146, 1.4), DOT(132, 142, 1.4), DOT(162, 146, 1.4), DOT(168, 142, 1.4),
    L("M122 248 V258 M130 248 V258 M168 248 V258 M176 248 V258", 1.6),
  ],
};

const caracol: Drawing = {
  id: "caracol", name: "Caracol y el hongo", theme: "animales",
  regions: [
    BG("cielo", "El cielo"),
    C("sol", "El sol", 56, 48, 22),
    cloud("nube", "La nube", 200, 58, 0.85),
    P("pasto", "El pasto", "M0 236 Q150 226 300 236 V300 H0 Z"),
    R("tallo", "El tallo del hongo", 22, 206, 18, 36, 4),
    P("sombrero", "El sombrero del hongo", "M6 212 Q8 176 31 174 Q56 176 58 212 Z"),
    C("punto-1", "Un puntito del hongo", 22, 194, 5),
    C("punto-2", "Otro puntito del hongo", 42, 192, 5),
    P("cuerpo", "El cuerpo", "M70 244 Q68 224 90 224 H206 Q222 224 228 198 Q232 172 250 170 Q270 170 270 192 Q268 222 242 238 Q232 246 212 246 H78 Q70 246 70 244 Z"),
    C("concha-1", "La concha", 150, 172, 58),
    C("concha-2", "El segundo anillo", 156, 168, 40),
    C("concha-3", "El tercer anillo", 160, 165, 24),
    C("concha-4", "El centro de la concha", 162, 163, 10),
    C("antena-1", "Una antena", 238, 126, 7),
    C("antena-2", "La otra antena", 268, 128, 7),
  ],
  deco: [
    L(rays(56, 48, 28, 38), 2.2),
    L("M246 172 L239 133 M260 172 L267 135", 2),
    DOT(256, 188, 4), DOT(257.3, 186.7, 1.3, "white"),
    L("M254 204 Q261 209 268 202", 1.8),
  ],
};

const cohete: Drawing = {
  id: "cohete", name: "Cohete al espacio", theme: "vehiculos",
  regions: [
    BG("espacio", "El espacio"),
    C("planeta", "El planeta", 60, 222, 34),
    P("anillo", "El anillo del planeta", "M14 230 Q60 200 108 214 Q112 222 104 225 Q60 214 20 240 Q10 238 14 230 Z"),
    P("estrella-1", "Una estrella", starPath(242, 50, 12, 5)),
    P("estrella-2", "Otra estrella", starPath(44, 64, 9, 4)),
    P("estrella-3", "La estrella de abajo", starPath(258, 210, 10, 4.5)),
    P("fuego", "El fuego", "M128 238 Q150 300 172 238 Z"),
    P("fuego-centro", "El centro del fuego", "M140 238 Q150 274 160 238 Z"),
    P("aleta-1", "Una aleta", "M118 180 L86 240 L124 232 Z"),
    P("aleta-2", "La otra aleta", "M182 180 L214 240 L176 232 Z"),
    P("cuerpo", "El cuerpo del cohete", "M150 40 Q198 92 186 236 H114 Q102 92 150 40 Z"),
    P("punta", "La punta", "M150 40 Q170 58 181 86 H119 Q130 58 150 40 Z"),
    P("franja", "La franja", "M112 176 H188 L187 194 H113 Z"),
    C("marco", "El marco de la ventana", 150, 130, 24),
    C("ventana", "La ventana", 150, 130, 15),
    R("motor", "El motor", 120, 230, 60, 12, 4),
    R("aleta-centro", "La aleta del medio", 145, 198, 10, 46, 3),
  ],
  deco: [
    L("M141 122 Q145 116 152 115", 2),
    DOT(126, 210, 2.4), DOT(174, 210, 2.4), DOT(128, 160, 2.4), DOT(172, 160, 2.4),
    DOT(210, 120, 1.8, "white"), DOT(90, 120, 1.8, "white"), DOT(270, 150, 1.8, "white"), DOT(30, 140, 1.8, "white"),
  ],
};

const carro: Drawing = {
  id: "carro", name: "Carro de paseo", theme: "vehiculos",
  regions: [
    BG("cielo", "El cielo"),
    C("sol", "El sol", 46, 46, 22),
    cloud("nube", "La nube", 210, 56, 0.9),
    R("camino", "El camino", 0, 220, 300, 80),
    R("raya-1", "Una raya del camino", 16, 266, 44, 9, 3),
    R("raya-2", "Otra raya del camino", 128, 266, 44, 9, 3),
    R("raya-3", "La raya de la derecha", 240, 266, 44, 9, 3),
    P("carro", "El carro", "M30 212 Q28 176 52 172 L88 168 L112 128 Q118 120 130 120 H200 Q212 120 220 130 L246 168 Q272 172 274 192 V212 Q274 220 266 220 H38 Q30 220 30 212 Z"),
    P("ventana-1", "La ventana de atrás", "M98 166 L118 134 H160 V166 Z"),
    P("ventana-2", "La ventana de adelante", "M170 166 V134 H202 Q208 134 212 140 L230 166 Z"),
    P("faro", "El faro", "M260 180 Q272 182 272 196 H258 Z"),
    R("luz", "La luz de atrás", 30, 182, 10, 16, 3),
    R("defensa", "La defensa", 250, 204, 30, 10, 4),
    C("rueda-1", "Una llanta", 86, 220, 26),
    C("rin-1", "Un rin", 86, 220, 11),
    C("rueda-2", "La otra llanta", 222, 220, 26),
    C("rin-2", "El otro rin", 222, 220, 11),
  ],
  deco: [
    L(rays(46, 46, 28, 38), 2.2),
    L("M165 168 V212", 2),
    L("M176 182 H190 M120 182 H134", 2.6),
    DOT(86, 220, 2.5), DOT(222, 220, 2.5),
  ],
};

const barco: Drawing = {
  id: "barco", name: "Barco de vela", theme: "vehiculos",
  regions: [
    BG("cielo", "El cielo"),
    C("sol", "El sol", 252, 48, 22),
    cloud("nube", "La nube", 64, 50, 0.85),
    P("mar", "El mar", "M0 200 Q25 192 50 200 T100 200 T150 200 T200 200 T250 200 T300 200 V300 H0 Z"),
    R("mastil", "El mástil", 146, 52, 8, 140, 2),
    P("vela-1", "La vela grande", "M142 62 V178 H64 Z"),
    P("vela-2", "La vela chica", "M158 78 V178 H224 Z"),
    P("bandera", "La bandera", "M154 52 L184 60 L154 68 Z"),
    P("casco", "El barco", "M50 186 H250 L224 228 H76 Z"),
    P("franja", "La franja del barco", "M58 198 H242 L236 208 H64 Z"),
    C("ventanita-1", "Una ventanita", 112, 218, 6),
    C("ventanita-2", "Otra ventanita", 150, 218, 6),
    C("ventanita-3", "La ventanita de adelante", 188, 218, 6),
    P("ola", "Las olas de abajo", "M0 250 Q37 236 75 250 T150 250 T225 250 T300 250 V300 H0 Z"),
  ],
  deco: [
    L(rays(252, 48, 28, 38), 2.2),
    L("M196 96 Q203 88 210 96 Q217 88 224 96 M20 110 Q26 104 32 110 Q38 104 44 110", 2),
    L("M30 274 Q42 268 54 274 M200 280 Q212 274 224 280", 1.6),
  ],
};

const tren: Drawing = {
  id: "tren", name: "Tren de vapor", theme: "vehiculos",
  regions: [
    BG("cielo", "El cielo"),
    cloud("nube", "La nube", 236, 46, 0.85),
    P("pasto", "El pasto", "M0 200 Q150 190 300 200 V300 H0 Z"),
    R("via", "La vía", 0, 236, 300, 10),
    C("humo-1", "Una nube de humo", 128, 76, 14),
    C("humo-2", "Otra nube de humo", 106, 52, 11),
    C("humo-3", "La nube de humo de arriba", 86, 32, 8),
    P("chimenea", "La chimenea", "M134 150 V112 H126 L122 98 H158 L154 112 H146 V150 Z"),
    R("caldera", "La caldera", 108, 146, 74, 66, 8),
    R("cabina", "La cabina", 40, 110, 70, 102, 6),
    R("techo", "El techo", 30, 98, 90, 14, 4),
    R("ventana", "La ventana de la cabina", 54, 124, 42, 34, 4),
    P("frente", "El frente", "M182 186 L206 212 H182 Z"),
    R("vagon", "El vagón", 214, 140, 76, 72, 6),
    R("ventana-vagon", "La ventana del vagón", 228, 154, 48, 26, 4),
    C("rueda-1", "La rueda grande", 68, 216, 20),
    C("rueda-2", "Una rueda", 130, 220, 16),
    C("rueda-3", "Otra rueda", 166, 220, 16),
    C("rueda-4", "Una rueda del vagón", 234, 220, 16),
    C("rueda-5", "Otra rueda del vagón", 270, 220, 16),
  ],
  deco: [
    L(Array.from({ length: 10 }, (_, i) => `M${15 + i * 30} 247 V256`).join(" "), 3),
    L("M182 198 H214", 3),
    DOT(68, 216, 3), DOT(130, 220, 2.5), DOT(166, 220, 2.5), DOT(234, 220, 2.5), DOT(270, 220, 2.5),
    L("M118 170 H172 M118 188 H172", 1.6),
  ],
};

const pastel: Drawing = {
  id: "pastel", name: "Pastel de cumpleaños", theme: "comida",
  regions: [
    BG("pared", "La pared"),
    P("mesa", "La mesa", "M0 240 H300 V300 H0 Z"),
    E("plato", "El plato", 150, 246, 106, 14),
    R("piso-1", "El piso de abajo", 62, 170, 176, 72, 10),
    P("betun-1", "El betún de abajo", "M62 180 Q62 170 72 170 H228 Q238 170 238 180 V188 Q226 200 214 188 Q202 200 190 188 Q178 200 166 188 Q154 200 142 188 Q130 200 118 188 Q106 200 94 188 Q82 200 70 188 Q62 194 62 188 Z"),
    R("piso-2", "El piso de arriba", 92, 110, 116, 62, 10),
    P("betun-2", "El betún de arriba", "M92 120 Q92 110 102 110 H198 Q208 110 208 120 V128 Q198 138 188 128 Q178 138 168 128 Q158 138 148 128 Q138 138 128 128 Q118 138 108 128 Q98 138 92 130 Z"),
    R("vela-1", "Una vela", 116, 74, 10, 36, 3),
    R("vela-2", "La vela del medio", 145, 68, 10, 42, 3),
    R("vela-3", "Otra vela", 174, 74, 10, 36, 3),
    P("llama-1", "Una llamita", "M121 70 Q112 60 121 46 Q130 60 121 70 Z"),
    P("llama-2", "La llamita del medio", "M150 64 Q141 54 150 40 Q159 54 150 64 Z"),
    P("llama-3", "Otra llamita", "M179 70 Q170 60 179 46 Q188 60 179 70 Z"),
    C("fresa-1", "Una fresita", 112, 152, 8),
    C("fresa-2", "La fresita del medio", 150, 154, 8),
    C("fresa-3", "Otra fresita", 188, 152, 8),
    C("confite-1", "Un confite", 92, 220, 8),
    C("confite-2", "El confite del medio", 150, 222, 8),
    C("confite-3", "Otro confite", 208, 220, 8),
  ],
  deco: [
    L("M76 210 Q84 204 92 210 M120 212 Q128 206 136 212 M164 212 Q172 206 180 212 M220 210 Q228 204 236 210", 1.6),
  ],
};

const helado: Drawing = {
  id: "helado", name: "Helado de tres bolas", theme: "comida",
  regions: [
    BG("cielo", "El fondo"),
    C("sol", "El sol", 52, 50, 22),
    cloud("nube", "La nube", 238, 70, 0.8),
    P("cono", "El cono", "M104 166 L150 284 L196 166 Z"),
    P("galleta", "La galleta", "M174 98 L212 54 L224 64 L188 108 Z"),
    C("bola-1", "La bola de la izquierda", 122, 152, 34),
    C("bola-2", "La bola de la derecha", 178, 152, 34),
    P("borde", "El borde del cono", "M98 166 H202 Q206 176 196 182 H104 Q94 176 98 166 Z"),
    P("gota", "Una gotita", "M104 176 Q98 196 107 198 Q116 196 112 178 Z"),
    C("bola-3", "La bola de arriba", 150, 108, 38),
    C("cereza", "La cereza", 150, 64, 11),
    P("chispa-1", "Una chispita", "M128 96 L138 91 L140 96 L130 101 Z"),
    P("chispa-2", "Otra chispita", "M162 92 L170 99 L166 103 L158 96 Z"),
    P("chispa-3", "Una chispita de abajo", "M140 122 L150 120 L151 125 L141 127 Z"),
    P("chispa-4", "La última chispita", "M168 118 L176 124 L173 128 L165 122 Z"),
  ],
  deco: [
    L(rays(52, 50, 28, 38), 2.2),
    L("M118 198 H182 M128 222 H172 M137 246 H163 M150 184 V272", 1.6),
    L("M150 53 Q156 40 168 36", 2),
  ],
};

const frutas: Drawing = {
  id: "frutas", name: "Tazón de frutas", theme: "comida",
  regions: [
    BG("pared", "La pared"),
    P("mesa", "La mesa", "M0 230 H300 V300 H0 Z"),
    P("manzana", "La manzana", "M100 128 Q76 110 64 136 Q56 170 86 188 H118 Q140 168 132 136 Q124 112 100 128 Z"),
    P("hoja-manzana", "La hoja de la manzana", "M102 122 Q110 100 128 102 Q120 120 102 122 Z"),
    C("naranja", "La naranja", 196, 148, 42),
    P("hoja-naranja", "La hoja de la naranja", "M196 106 Q206 92 220 96 Q210 110 196 106 Z"),
    C("uva-1", "Una uva", 150, 98, 13),
    C("uva-2", "Otra uva", 138, 120, 13),
    C("uva-3", "Una uva más", 162, 120, 13),
    C("uva-4", "La uva de abajo", 150, 142, 13),
    P("tazon", "El tazón", "M50 190 H250 Q246 260 150 262 Q54 260 50 190 Z"),
    R("borde", "El borde del tazón", 44, 182, 212, 14, 7),
    P("fresa", "La fresa", "M258 238 Q258 214 274 214 Q290 214 290 238 Q282 260 274 262 Q264 258 258 238 Z"),
    P("hoja-fresa", "La hojita de la fresa", "M264 216 L274 204 L284 216 Z"),
    E("limon", "El limón", 28, 246, 20, 14),
  ],
  deco: [
    L("M150 85 Q152 76 158 72", 2),
    L("M70 222 Q150 238 230 222", 1.8),
    DOT(268, 228, 1.4), DOT(280, 230, 1.4), DOT(272, 242, 1.4), DOT(282, 246, 1.4), DOT(266, 250, 1.4),
    DOT(180, 136, 1.4), DOT(210, 160, 1.4), DOT(196, 176, 1.4), DOT(214, 132, 1.4),
  ],
};

const flores: Drawing = {
  id: "flores", name: "Jardín de flores", theme: "naturaleza",
  regions: [
    BG("cielo", "El cielo"),
    C("sol", "El sol", 252, 46, 22),
    cloud("nube", "La nube", 70, 44, 0.8),
    P("tallo-1", "El tallo de la izquierda", "M77 160 Q74 200 80 252 H86 Q80 200 83 160 Z"),
    P("tallo-2", "El tallo del medio", "M147 136 Q146 190 148 252 H154 Q152 190 153 136 Z"),
    P("tallo-3", "El tallo de la derecha", "M219 166 Q218 210 222 252 H228 Q224 210 225 166 Z"),
    P("hoja-1", "La hoja de la izquierda", "M80 210 Q54 190 42 204 Q60 222 80 216 Z"),
    P("hoja-2", "La hoja del medio", "M152 190 Q180 170 194 182 Q176 202 152 196 Z"),
    P("hoja-3", "La hoja de la derecha", "M224 220 Q250 200 264 210 Q246 232 224 226 Z"),
    P("pasto", "El pasto", "M0 238 Q150 226 300 238 V300 H0 Z"),
    P("flor-1", "La flor de la izquierda", flowerPath(80, 128, 34, 18, 6)),
    C("centro-1", "El centro de la flor de la izquierda", 80, 128, 11),
    P("flor-2", "La flor del medio", flowerPath(150, 98, 42, 24, 8)),
    C("centro-2", "El centro de la flor del medio", 150, 98, 14),
    P("flor-3", "El tulipán", "M198 128 Q196 160 222 168 Q248 160 246 128 L234 142 L222 122 L210 142 Z"),
  ],
  deco: [
    L(rays(252, 46, 28, 38), 2.2),
    L("M40 262 L44 252 L48 262 M110 270 L114 260 L118 270 M180 266 L184 256 L188 266 M250 272 L254 262 L258 272", 1.6),
  ],
};

const arbol: Drawing = {
  id: "arbol", name: "Árbol de manzanas", theme: "naturaleza",
  regions: [
    BG("cielo", "El cielo"),
    C("sol", "El sol", 50, 48, 22),
    cloud("nube", "La nube", 248, 46, 0.8),
    P("pasto", "El pasto", "M0 248 Q150 236 300 248 V300 H0 Z"),
    P("tronco", "El tronco", "M132 272 Q140 210 136 160 H164 Q160 210 168 272 Z"),
    P("rama", "La rama", "M162 198 Q190 188 202 168 L208 172 Q198 198 164 208 Z"),
    E("hueco", "El hueco del tronco", 150, 216, 8, 12),
    C("copa-1", "La copa de la izquierda", 108, 128, 46),
    C("copa-2", "La copa de la derecha", 192, 128, 46),
    C("copa-3", "La copa de arriba", 150, 88, 52),
    C("manzana-1", "Una manzana", 100, 140, 10),
    C("manzana-2", "Otra manzana", 150, 66, 10),
    C("manzana-3", "Una manzana más", 200, 120, 10),
    C("manzana-4", "La manzana del medio", 160, 116, 10),
    C("manzana-5", "La última manzana", 124, 96, 10),
    C("manzana-6", "La manzana que cayó", 228, 262, 10),
  ],
  deco: [
    L(rays(50, 48, 28, 38), 2.2),
    L("M140 250 Q150 244 160 250", 1.6),
  ],
};

const arcoiris: Drawing = {
  id: "arcoiris", name: "Arcoíris", theme: "naturaleza",
  regions: [
    BG("cielo", "El cielo"),
    C("sol", "El sol", 260, 52, 22),
    P("franja-1", "La franja de afuera", band(150, 232, 130, 116)),
    P("franja-2", "La segunda franja", band(150, 232, 116, 102)),
    P("franja-3", "La tercera franja", band(150, 232, 102, 88)),
    P("franja-4", "La cuarta franja", band(150, 232, 88, 74)),
    P("franja-5", "La quinta franja", band(150, 232, 74, 60)),
    P("franja-6", "La franja de adentro", band(150, 232, 60, 46)),
    P("pasto", "El pasto", "M0 248 Q150 238 300 248 V300 H0 Z"),
    cloud("nube-1", "La nube de la izquierda", 40, 230, 0.95),
    cloud("nube-2", "La nube de la derecha", 260, 230, 0.95),
    E("charco", "El charco", 150, 274, 40, 9),
    E("piedra", "La piedra", 66, 272, 18, 8),
  ],
  deco: [
    L(rays(260, 52, 28, 38), 2.2),
    L("M60 100 V108 M84 80 V88 M220 120 V128 M36 140 V148", 1.8),
  ],
};

const casa: Drawing = {
  id: "casa", name: "Casita en el campo", theme: "naturaleza",
  regions: [
    BG("cielo", "El cielo"),
    C("sol", "El sol", 46, 46, 22),
    cloud("nube", "La nube", 252, 44, 0.8),
    R("chimenea", "La chimenea", 196, 66, 24, 52),
    R("pared", "La pared", 66, 130, 168, 120),
    P("techo", "El techo", "M48 138 L150 56 L252 138 Z"),
    C("ventana-redonda", "La ventana redonda", 150, 106, 14),
    P("puerta", "La puerta", "M128 250 V198 Q150 178 172 198 V250 Z"),
    R("ventana-1", "Una ventana", 82, 152, 40, 36),
    R("ventana-2", "Otra ventana", 188, 152, 40, 36),
    R("jardinera-1", "Una jardinera", 78, 190, 48, 12, 3),
    R("jardinera-2", "Otra jardinera", 184, 190, 48, 12, 3),
    P("arbusto", "El arbusto", "M16 250 Q10 222 32 218 Q40 200 58 212 Q72 214 70 236 Q72 250 62 250 Z"),
    P("pasto", "El pasto", "M0 244 Q150 236 300 244 V300 H0 Z"),
    P("camino", "El caminito", "M128 300 Q136 272 136 248 H164 Q166 272 180 300 Z"),
  ],
  deco: [
    L(rays(46, 46, 28, 38), 2.2),
    L("M102 152 V188 M82 170 H122 M208 152 V188 M188 170 H228 M136 106 H164 M150 92 V120", 1.8),
    DOT(164, 226, 2.6),
    L("M206 58 Q200 46 208 36 Q216 26 210 16", 1.8),
  ],
};

const castillo: Drawing = {
  id: "castillo", name: "Castillo", theme: "fantasia",
  regions: [
    BG("cielo", "El cielo"),
    C("sol", "El sol", 150, 46, 20),
    cloud("nube", "La nube", 268, 120, 0.65),
    R("torre-1", "La torre de la izquierda", 40, 100, 56, 150),
    R("torre-2", "La torre de la derecha", 204, 100, 56, 150),
    P("techo-1", "El techo de la izquierda", "M32 102 L68 38 L104 102 Z"),
    P("techo-2", "El techo de la derecha", "M196 102 L232 38 L268 102 Z"),
    P("bandera-1", "La bandera de la izquierda", "M68 20 L90 27 L68 34 Z"),
    P("bandera-2", "La bandera de la derecha", "M232 20 L254 27 L232 34 Z"),
    R("muro", "El muro", 96, 140, 108, 110),
    P("almenas", "Las almenas", "M96 141 V122 H112 V132 H126 V122 H142 V132 H158 V122 H174 V132 H188 V122 H204 V141 Z"),
    P("ventana-1", "La ventana de la torre izquierda", "M58 152 V132 Q68 118 78 132 V152 Z"),
    P("ventana-2", "La ventana de la torre derecha", "M222 152 V132 Q232 118 242 132 V152 Z"),
    C("ventana-3", "La ventana redonda", 150, 164, 10),
    P("puerta", "La puerta", "M126 250 V202 Q150 176 174 202 V250 Z"),
    P("pasto", "El pasto", "M0 244 Q150 236 300 244 V300 H0 Z"),
    P("puente", "El puente", "M126 250 L110 300 H190 L174 250 Z"),
  ],
  deco: [
    L(rays(150, 46, 26, 34), 2),
    L("M68 38 V20 M232 38 V20", 2.2),
    L("M150 184 V250", 2),
    L("M40 180 H96 M40 214 H96 M204 180 H260 M204 214 H260 M96 190 H126 M174 190 H204 M96 224 H126 M174 224 H204", 1.4),
    L("M118 264 H182 M114 280 H186", 1.4),
  ],
};

const dino: Drawing = {
  id: "dino", name: "Dinosaurio y el volcán", theme: "fantasia",
  regions: [
    BG("cielo", "El cielo"),
    C("sol", "El sol", 46, 46, 22),
    P("volcan", "El volcán", "M200 230 L238 124 Q256 116 274 124 L300 196 V230 Z"),
    P("lava", "La lava", "M238 124 Q256 116 274 124 L268 144 Q262 132 256 148 Q250 132 244 144 Z"),
    P("pasto", "El pasto", "M0 230 Q150 220 300 230 V300 H0 Z"),
    P("cola", "La cola", "M90 196 Q40 212 12 186 Q50 204 92 176 Z"),
    P("placa-1", "Una placa de la espalda", "M84 172 L90 144 L106 162 Z"),
    P("placa-2", "Otra placa", "M102 158 L114 128 L130 152 Z"),
    P("placa-3", "La placa del medio", "M128 150 L142 122 L156 150 Z"),
    P("placa-4", "La última placa", "M154 154 L168 126 L180 156 Z"),
    E("cuerpo", "El cuerpo", 130, 188, 54, 40),
    R("pata-1", "Una pata", 96, 208, 24, 44, 10),
    R("pata-2", "Otra pata", 140, 208, 24, 44, 10),
    E("panza", "La pancita", 136, 200, 30, 18),
    P("cuello", "El cuello", "M160 162 Q170 112 190 98 L214 114 Q190 132 182 188 Z"),
    E("cabeza", "La cabeza", 208, 94, 32, 21),
    E("huevo", "El huevo", 44, 254, 17, 22),
  ],
  deco: [
    L(rays(46, 46, 28, 38), 2.2),
    DOT(216, 87, 4), DOT(217.3, 85.7, 1.3, "white"),
    L("M222 101 Q230 104 236 97", 1.8), DOT(234, 88, 1.4),
    L("M34 246 L42 252 L50 244 L56 252", 1.6),
    L("M100 246 H116 M144 246 H160", 1.6),
  ],
};

const robot: Drawing = {
  id: "robot", name: "Robot amigable", theme: "fantasia",
  regions: [
    BG("fondo", "El fondo"),
    R("piso", "El piso", 0, 252, 300, 48),
    C("bolita", "La bolita de la antena", 150, 30, 9),
    R("oreja-1", "Una oreja", 86, 66, 14, 32, 4),
    R("oreja-2", "La otra oreja", 200, 66, 14, 32, 4),
    R("cabeza", "La cabeza", 100, 46, 100, 72, 14),
    C("ojo-1", "Un ojo", 128, 78, 13),
    C("ojo-2", "El otro ojo", 172, 78, 13),
    R("boca", "La boca", 124, 98, 52, 10, 4),
    R("cuello", "El cuello", 136, 116, 28, 14),
    R("pierna-1", "Una pierna", 112, 220, 26, 32, 4),
    R("pierna-2", "Otra pierna", 162, 220, 26, 32, 4),
    P("brazo-1", "Un brazo", "M90 144 Q62 150 58 190 H74 Q78 164 90 160 Z"),
    P("brazo-2", "El otro brazo", "M210 144 Q238 150 242 190 H226 Q222 164 210 160 Z"),
    C("mano-1", "Una mano", 66, 198, 11),
    C("mano-2", "La otra mano", 234, 198, 11),
    R("cuerpo", "El cuerpo", 88, 128, 124, 96, 14),
    R("pantalla", "La pantalla", 112, 142, 76, 46, 8),
    T("corazon", "El corazón", shapeD("corazon"), 150, 166, 0.9),
    C("boton-1", "Un botón", 124, 206, 7),
    C("boton-2", "El botón del medio", 150, 206, 7),
    C("boton-3", "Otro botón", 176, 206, 7),
    R("pie-1", "Un pie", 102, 248, 42, 14, 6),
    R("pie-2", "El otro pie", 156, 248, 42, 14, 6),
  ],
  deco: [
    L("M150 39 V46", 2.6),
    DOT(130, 80, 5), DOT(174, 80, 5), DOT(131.5, 78.5, 1.6, "white"), DOT(175.5, 78.5, 1.6, "white"),
    L("M137 98 V108 M150 98 V108 M163 98 V108", 1.6),
  ],
};

function mandalaFlor(): Drawing {
  const regions: PaintRegion[] = [BG("fondo", "El fondo"), C("disco", "El círculo grande", 150, 150, 132)];
  for (let i = 0; i < 8; i++) regions.push(P(`petalo-g-${i + 1}`, `Pétalo grande ${i + 1}`, petal(150, 150, -Math.PI / 2 + (i * Math.PI) / 4, 64, 126, 26)));
  for (let i = 0; i < 8; i++) regions.push(C(`punto-${i + 1}`, `Puntito ${i + 1}`, r1(150 + 108 * Math.cos(-Math.PI / 2 + Math.PI / 8 + (i * Math.PI) / 4)), r1(150 + 108 * Math.sin(-Math.PI / 2 + Math.PI / 8 + (i * Math.PI) / 4)), 8));
  regions.push(C("anillo", "El anillo del medio", 150, 150, 68));
  for (let i = 0; i < 8; i++) regions.push(P(`petalo-c-${i + 1}`, `Pétalo chico ${i + 1}`, petal(150, 150, -Math.PI / 2 + Math.PI / 8 + (i * Math.PI) / 4, 18, 64, 15)));
  regions.push(C("centro", "El centro", 150, 150, 18));
  return { id: "mandala", name: "Mandala de flor", theme: "formas", regions, deco: [DOT(150, 150, 4)] };
}

function mandalaEstrella(): Drawing {
  const regions: PaintRegion[] = [
    BG("fondo", "El fondo"),
    C("esquina-1", "La esquina de arriba a la izquierda", 26, 26, 16),
    C("esquina-2", "La esquina de arriba a la derecha", 274, 26, 16),
    C("esquina-3", "La esquina de abajo a la izquierda", 26, 274, 16),
    C("esquina-4", "La esquina de abajo a la derecha", 274, 274, 16),
    P("estrella-grande", "La estrella grande", starPath(150, 150, 134, 88, 8)),
    C("circulo", "El círculo", 150, 150, 80),
    P("estrella", "La estrella de seis puntas", starPath(150, 150, 74, 42, 6)),
  ];
  for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + Math.PI / 6 + (i * Math.PI) / 3; regions.push(C(`gota-${i + 1}`, `Puntito ${i + 1}`, r1(150 + 60 * Math.cos(a)), r1(150 + 60 * Math.sin(a)), 7)); }
  regions.push(C("circulo-chico", "El círculo chico", 150, 150, 36), P("flor", "La flor del centro", flowerPath(150, 150, 30, 16, 6)), C("centro", "El centro", 150, 150, 9));
  return { id: "mandala-estrella", name: "Mandala de estrella", theme: "formas", regions, deco: [] };
}

function mosaico(): Drawing {
  const kinds = ["circulo", "triangulo", "cuadrado", "corazon", "estrella", "rombo", "luna", "gota", "flor"];
  const names: Record<string, string> = { circulo: "el círculo", triangulo: "el triángulo", cuadrado: "el cuadrado", corazon: "el corazón", estrella: "la estrella", rombo: "el rombo", luna: "la luna", gota: "la gota", flor: "la flor" };
  const regions: PaintRegion[] = [BG("fondo", "El fondo")];
  kinds.forEach((k, i) => {
    const x = 14 + (i % 3) * 92, y = 14 + Math.floor(i / 3) * 92;
    regions.push(R(`cuadro-${k}`, `El cuadro de ${names[k]}`, x, y, 88, 88, 12));
  });
  kinds.forEach((k, i) => {
    const cx = 58 + (i % 3) * 92, cy = 58 + Math.floor(i / 3) * 92;
    regions.push(T(`forma-${k}`, names[k][0].toUpperCase() + names[k].slice(1), shapeD(k), cx, cy, 1.7));
  });
  return { id: "mosaico", name: "Mosaico de figuras", theme: "formas", regions, deco: [] };
}

export const DRAWINGS: Drawing[] = [
  gato, pez, buho, tortuga, mariposa, elefante, leon, caracol,
  mochito, mochitoCasita,
  cohete, carro, barco, tren,
  pastel, helado, frutas,
  flores, arbol, arcoiris, casa,
  castillo, dino, robot,
  mandalaFlor(), mandalaEstrella(), mosaico(),
];

/** Busca un dibujo por id (o el primero). */
export const drawingById = (id: string) => DRAWINGS.find((d) => d.id === id) ?? DRAWINGS[0];

type Extra = Omit<React.SVGProps<SVGElement>, "ref">;

/** Dibuja una parte con su relleno y su contorno. */
export function RegionShape({ r, fill, extra }: { r: PaintRegion; fill: string; extra?: Extra }) {
  const p = { fill, stroke: r.flat ? "none" : INK, strokeWidth: r.flat ? 0 : r1(2.6 / (r.k ?? 1)), strokeLinejoin: "round" as const, transform: r.tf, ...(extra as object) };
  const g = r.g;
  if (g.t === "c") return <circle cx={g.cx} cy={g.cy} r={g.r} {...p} />;
  if (g.t === "e") return <ellipse cx={g.cx} cy={g.cy} rx={g.rx} ry={g.ry} {...p} />;
  if (g.t === "r") return <rect x={g.x} y={g.y} width={g.w} height={g.h} rx={g.rx} {...p} />;
  return <path d={g.d} {...p} />;
}

/** Los detalles que no se pintan (ojos, bigotes, rayitas). */
export function DecoLayer({ deco }: { deco: Deco[] }) {
  return (
    <g pointerEvents="none">
      {deco.filter((d) => d.d).map((d, i) =>
        d.f ? <path key={i} d={d.d} fill={d.f === "white" ? "#ffffff" : INK} /> : <path key={i} d={d.d} fill="none" stroke={INK} strokeWidth={d.w ?? 2.2} strokeLinecap="round" strokeLinejoin="round" />,
      )}
    </g>
  );
}

/** Define el patrón o degradado de un relleno con textura. */
export function TextureDef({ k, prefix = "pp" }: { k: string; prefix?: string }) {
  const { hex, tex } = parseFill(k);
  if (tex === "liso") return null;
  const id = patternId(tex, hex, prefix);
  const lt = companion(hex);
  if (tex === "degradado") {
    return (
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={lt} />
        <stop offset="1" stopColor={hex} />
      </linearGradient>
    );
  }
  return (
    <pattern id={id} patternUnits="userSpaceOnUse" width="14" height="14" patternTransform={tex === "rayas" ? "rotate(45)" : undefined}>
      <rect width="14" height="14" fill={hex} />
      {tex === "rayas" && <rect width="7" height="14" fill={lt} />}
      {tex === "puntos" && <><circle cx="3.5" cy="3.5" r="2.4" fill={lt} /><circle cx="10.5" cy="10.5" r="2.4" fill={lt} /></>}
      {tex === "cuadros" && <><rect width="7" height="7" fill={lt} /><rect x="7" y="7" width="7" height="7" fill={lt} /></>}
      {tex === "zigzag" && <path d="M0 10 L3.5 4 L7 10 L10.5 4 L14 10" fill="none" stroke={lt} strokeWidth="2.6" />}
    </pattern>
  );
}

/** Miniatura de un dibujo para el selector (con los colores lisos que ya tenga). */
export function DrawingThumb({ drawing, fills = {} }: { drawing: Drawing; fills?: Record<string, string> }) {
  return (
    <svg viewBox="0 0 300 300" className="block h-full w-full" aria-hidden focusable="false">
      <rect width="300" height="300" fill={BLANK} />
      {drawing.regions.map((r) => <RegionShape key={r.id} r={r} fill={fills[r.id] ? parseFill(fills[r.id]).hex : BLANK} />)}
      <DecoLayer deco={drawing.deco} />
    </svg>
  );
}
