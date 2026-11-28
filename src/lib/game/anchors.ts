/**
 * Dónde están la cabeza y el torso de cada personaje, para poder vestirlos.
 * Todo en fracciones (0 a 1) del ancho y alto de su imagen, medidas sobre cada dibujo (recalibradas el 2026-11-28 con una cuadrícula sobre cada dibujo).
 */
export interface Anchors {
  hx: number; // centro de la cabeza
  hy: number; // parte de arriba del cráneo (donde se apoyan los gorros)
  hw: number; // ancho de la cabeza
  ey: number; // línea de los ojos
  tx: number; // centro del torso
  tt: number; // arriba del torso
  tb: number; // abajo del torso
  tw: number; // ancho del torso
  // Opcionales: dónde están los ojos (si la cara está de lado), las manos y los pies.
  ex?: number; // centro entre los ojos (x)
  hrx?: number; // mano derecha (x)
  hry?: number; // altura de las manos
  fy?: number; // altura de los pies (parte de abajo)
  fx?: number; // centro de los pies (x)
  fs?: number; // separación de los pies
}

const A = (hx: number, hy: number, hw: number, ey: number, tx: number, tt: number, tb: number, tw: number): Anchors => ({ hx, hy, hw, ey, tx, tt, tb, tw });

export const ANCHORS: Record<string, Anchors> = {
  bluey: { ...A(0.5, 0.19, 0.46, 0.32, 0.5, 0.55, 0.78, 0.52), ex: 0.49, hrx: 0.93, hry: 0.39, fx: 0.476, fs: 0.157, fy: 0.975 },
  bingo: { ...A(0.5, 0.16, 0.44, 0.285, 0.5, 0.55, 0.76, 0.48), ex: 0.5, hrx: 0.91, hry: 0.33, fx: 0.5, fs: 0.23, fy: 0.89 },
  chilli: { ...A(0.44, 0.2, 0.38, 0.3, 0.42, 0.5, 0.76, 0.44), ex: 0.37, hrx: 0.75, hry: 0.64, fx: 0.4, fs: 0.12, fy: 0.97 },
  muffin: { ...A(0.51, 0.19, 0.46, 0.37, 0.52, 0.68, 0.86, 0.5), ex: 0.58, hrx: 0.92, hry: 0.4, fx: 0.56, fs: 0.13, fy: 0.97 },
  socks: { ...A(0.53, 0.18, 0.42, 0.35, 0.53, 0.6, 0.8, 0.5), ex: 0.55, hrx: 0.88, hry: 0.68, fx: 0.54, fs: 0.125, fy: 0.965 },
  lucky: { ...A(0.58, 0.05, 0.5, 0.175, 0.57, 0.42, 0.76, 0.6), ex: 0.63, hrx: 0.8, hry: 0.66, fx: 0.57, fs: 0.1, fy: 0.97 },
  mackenzie: { ...A(0.55, 0.19, 0.4, 0.33, 0.52, 0.53, 0.78, 0.45), ex: 0.61, hrx: 0.93, hry: 0.55, fx: 0.565, fs: 0.1, fy: 0.97 },
  trixie: { ...A(0.51, 0.1, 0.46, 0.275, 0.51, 0.45, 0.77, 0.58), ex: 0.49, hrx: 0.85, hry: 0.62, fx: 0.46, fs: 0.12, fy: 0.975 },
  bandit: { ...A(0.44, 0.15, 0.45, 0.3, 0.47, 0.5, 0.82, 0.5), ex: 0.46, hrx: 0.88, hry: 0.52, fx: 0.474, fs: 0.094, fy: 0.98 },
  judo: { ...A(0.53, 0.08, 0.42, 0.295, 0.58, 0.5, 0.76, 0.55), ex: 0.63, hrx: 0.9, hry: 0.62, fx: 0.59, fs: 0.15, fy: 0.975 },
  honey: { ...A(0.4, 0.1, 0.45, 0.22, 0.47, 0.45, 0.77, 0.55), ex: 0.4, hrx: 0.66, hry: 0.64, fx: 0.46, fs: 0.09, fy: 0.97 },
  buddy: { ...A(0.54, 0.06, 0.5, 0.27, 0.53, 0.52, 0.8, 0.62), ex: 0.62, hrx: 0.92, hry: 0.72, fx: 0.555, fs: 0.148, fy: 0.975 },
  indy: { ...A(0.45, 0.05, 0.42, 0.24, 0.44, 0.45, 0.71, 0.4), ex: 0.4, hrx: 0.7, hry: 0.62, fx: 0.44, fs: 0.11, fy: 0.975 },
  "jean-luc": { ...A(0.47, 0.03, 0.4, 0.17, 0.47, 0.47, 0.76, 0.5), ex: 0.53, hrx: 0.9, hry: 0.53, fx: 0.51, fs: 0.09, fy: 0.985 },
  missy: { ...A(0.48, 0.1, 0.48, 0.33, 0.5, 0.6, 0.78, 0.55), ex: 0.56, hrx: 0.9, hry: 0.47, fx: 0.505, fs: 0.105, fy: 0.97 },
  snickers: { ...A(0.52, 0.04, 0.45, 0.21, 0.5, 0.4, 0.88, 0.38), ex: 0.6, hrx: 0.8, hry: 0.6, fx: 0.5, fs: 0.08, fy: 0.975 },
  chloe: { ...A(0.41, 0.07, 0.4, 0.2, 0.45, 0.44, 0.7, 0.38), ex: 0.32, hrx: 0.7, hry: 0.6, fx: 0.42, fs: 0.07, fy: 0.97 },
  coco: { ...A(0.46, 0.18, 0.42, 0.375, 0.52, 0.555, 0.8, 0.45), ex: 0.55, hrx: 0.88, hry: 0.53, fx: 0.51, fs: 0.08, fy: 0.975 },
  winton: { ...A(0.44, 0.05, 0.45, 0.25, 0.45, 0.5, 0.77, 0.6), ex: 0.5, hrx: 0.89, hry: 0.44, fx: 0.455, fs: 0.124, fy: 0.97 },
  rusty: { ...A(0.5, 0.15, 0.35, 0.43, 0.48, 0.6, 0.8, 0.38), ex: 0.43, hrx: 0.81, hry: 0.53, fx: 0.475, fs: 0.09, fy: 0.96 },
  "bluey-bebe": { ...A(0.52, 0.12, 0.48, 0.35, 0.5, 0.62, 0.78, 0.55), ex: 0.54, hrx: 0.9, hry: 0.52, fx: 0.45, fs: 0.2, fy: 0.93 },
  "bluey-chica": { ...A(0.56, 0.19, 0.42, 0.3, 0.56, 0.52, 0.77, 0.55), ex: 0.57, hrx: 0.9, hry: 0.7, fx: 0.572, fs: 0.127, fy: 0.975 },
  mochito: { ...A(0.53, 0.05, 0.44, 0.25, 0.53, 0.49, 0.77, 0.55), ex: 0.6, hrx: 0.88, hry: 0.7, fx: 0.57, fs: 0.115, fy: 0.97 },
};

/** Los Terriers son un grupo de tres: no se pueden vestir. */
export const anchorsFor = (id: string): Anchors | null => ANCHORS[id] ?? null;
