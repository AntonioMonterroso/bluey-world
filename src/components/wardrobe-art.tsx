import type { ReactNode } from "react";
import type { Anchors } from "@/lib/game/anchors";

/** Medidas ya convertidas a unidades del dibujo (ancho = 100). */
export interface ArtCtx {
  W: number;
  H: number;
  cx: number; // centro de la cabeza
  top: number; // arriba del cráneo
  u: number; // ancho de la cabeza
  ey: number; // ojos
  ex: number; // centro entre los ojos
  tx: number; // centro del torso
  tt: number; // arriba del torso
  tb: number; // abajo del torso
  tw: number; // ancho del torso
  h: number; // alto del torso
  hl: number; // mano izquierda (x)
  hr: number; // mano derecha (x)
  hy: number; // altura de las manos
  fl: number; // pie izquierdo (x)
  fr: number; // pie derecho (x)
  fy: number; // altura de los pies
}

export function makeCtx(a: Anchors, aspect: number): ArtCtx {
  const W = 100;
  const H = 100 * aspect;
  return { W, H, cx: a.hx * W, top: a.hy * H, u: a.hw * W, ey: a.ey * H, ex: (a.ex ?? a.hx) * W, tx: a.tx * W, tt: a.tt * H, tb: a.tb * H, tw: a.tw * W, h: (a.tb - a.tt) * H, hl: a.tx * W - 0.62 * a.tw * W, hr: (a.hrx ?? a.tx + 0.62 * a.tw) * W, hy: (a.hry ?? a.tt + 0.6 * (a.tb - a.tt)) * H, fl: ((a.fx ?? a.tx) - (a.fs ?? 0.2 * a.tw)) * W, fr: ((a.fx ?? a.tx) + (a.fs ?? 0.2 * a.tw)) * W, fy: (a.fy ?? 0.94) * H };
}

const P = { fill: "var(--primary)" } as const;
const PS = { stroke: "var(--primary)" } as const;
const LINE = "rgba(0,0,0,.28)";
const GOLD = "#f6c744";
const GOLD_D = "#c99a1e";

const star = (cx: number, cy: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const rr = i % 2 ? r * 0.45 : r;
    const ang = (Math.PI / 5) * i - Math.PI / 2;
    return `${cx + rr * Math.cos(ang)},${cy + rr * Math.sin(ang)}`;
  }).join(" ");

const heart = (x: number, y: number, s: number) =>
  `M${x} ${y + s * 0.35} C${x - s} ${y - s * 0.3} ${x - s * 0.5} ${y - s} ${x} ${y - s * 0.45} C${x + s * 0.5} ${y - s} ${x + s} ${y - s * 0.3} ${x} ${y + s * 0.35}Z`;

function Flower({ x, y, r, c }: { x: number; y: number; r: number; c: string }) {
  return (
    <g>
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={x + r * 1.05 * Math.cos((a * Math.PI) / 180)} cy={y + r * 1.05 * Math.sin((a * Math.PI) / 180)} r={r} fill={c} stroke={LINE} strokeWidth={0.2} />
      ))}
      <circle cx={x} cy={y} r={r * 0.8} fill={GOLD} />
    </g>
  );
}

export interface Art {
  layer: "back" | "front";
  /** Ropa que se ajusta al cuerpo: se recorta con la silueta del personaje y deja ver sus líneas y sombras. */
  fit?: boolean;
  /** La parte que se ajusta (cintura, pies…) cuando el resto de la prenda sí sale de la silueta, como la falda. */
  fitPart?: (c: ArtCtx) => ReactNode;
  render: (c: ArtCtx) => ReactNode;
}

/** Calzado que toma la forma del pie: una caña de `tall` de alto (en ancho de cabeza) que la silueta recorta. */
function footwear({ fl, fr, fy, u }: ArtCtx, tall: number, color: string, cuff: string | null) {
  return (
    <g>
      {[fl, fr].map((x, i) => (
        <g key={i}>
          <rect x={x - 0.17 * u} y={fy - tall * u} width={0.34 * u} height={tall * u} fill={color} />
          {cuff && <rect x={x - 0.17 * u} y={fy - tall * u} width={0.34 * u} height={0.05 * u} fill={cuff} />}
          <rect x={x - 0.17 * u} y={fy - 0.045 * u} width={0.34 * u} height={0.045 * u} fill="rgba(0,0,0,.35)" />
        </g>
      ))}
    </g>
  );
}

/** El molde de una camisa: más ancha que el torso (la silueta la recorta), con cuello redondo y un poco más corta abajo. */
function shirt({ tx, tt, tw, h }: ArtCtx) {
  const x0 = tx - tw * 0.62, x1 = tx + tw * 0.62, y0 = tt - 0.02 * h, y1 = tt + 0.9 * h;
  const neck = `M${x0} ${y0} L${tx - 0.2 * tw} ${y0} Q${tx} ${y0 + 0.16 * h} ${tx + 0.2 * tw} ${y0} L${x1} ${y0} L${x1} ${y1} L${x0} ${y1} Z`;
  const collar = `M${tx - 0.2 * tw} ${y0} Q${tx} ${y0 + 0.16 * h} ${tx + 0.2 * tw} ${y0}`;
  return { x0, x1, y0, y1, w: x1 - x0, neck, collar };
}

export const ART: Record<string, Art> = {
  // ---------- Cabeza ----------
  "wear:lazo": {
    layer: "front",
    render: ({ cx, top, u }) => {
      const x = cx + 0.24 * u, y = top + 0.0 * u;
      return (
        <g>
          <polygon points={`${x},${y} ${x - 0.2 * u},${y - 0.12 * u} ${x - 0.2 * u},${y + 0.12 * u}`} {...P} stroke={LINE} strokeWidth={0.3} />
          <polygon points={`${x},${y} ${x + 0.2 * u},${y - 0.12 * u} ${x + 0.2 * u},${y + 0.12 * u}`} {...P} stroke={LINE} strokeWidth={0.3} />
          <circle cx={x} cy={y} r={0.06 * u} fill="#fff" stroke={LINE} strokeWidth={0.3} />
        </g>
      );
    },
  },
  "wear:mono": {
    layer: "front",
    render: ({ cx, top, u }) => (
      <g>
        <path d={`M${cx} ${top - 0.02 * u} L${cx - 0.34 * u} ${top - 0.22 * u} Q${cx - 0.4 * u} ${top - 0.02 * u} ${cx - 0.34 * u} ${top + 0.16 * u} Z`} {...P} stroke={LINE} strokeWidth={0.3} />
        <path d={`M${cx} ${top - 0.02 * u} L${cx + 0.34 * u} ${top - 0.22 * u} Q${cx + 0.4 * u} ${top - 0.02 * u} ${cx + 0.34 * u} ${top + 0.16 * u} Z`} {...P} stroke={LINE} strokeWidth={0.3} />
        <rect x={cx - 0.07 * u} y={top - 0.1 * u} width={0.14 * u} height={0.16 * u} rx={0.05 * u} fill="#fff" fillOpacity={0.9} stroke={LINE} strokeWidth={0.3} />
      </g>
    ),
  },
  "wear:fiesta": {
    layer: "front",
    render: ({ cx, top, u }) => (
      <g>
        <polygon points={`${cx - 0.2 * u},${top + 0.05 * u} ${cx + 0.2 * u},${top + 0.05 * u} ${cx + 0.02 * u},${top - 0.62 * u}`} {...P} stroke={LINE} strokeWidth={0.3} />
        <path d={`M${cx - 0.13 * u} ${top - 0.14 * u} L${cx + 0.1 * u} ${top - 0.2 * u}`} stroke="#fff" strokeWidth={0.05 * u} strokeLinecap="round" opacity={0.85} />
        <path d={`M${cx - 0.07 * u} ${top - 0.34 * u} L${cx + 0.06 * u} ${top - 0.38 * u}`} stroke="#fff" strokeWidth={0.05 * u} strokeLinecap="round" opacity={0.85} />
        <circle cx={cx + 0.02 * u} cy={top - 0.62 * u} r={0.07 * u} fill={GOLD} stroke={GOLD_D} strokeWidth={0.2} />
      </g>
    ),
  },
  "wear:boina": {
    layer: "front",
    render: ({ cx, top, u }) => (
      <g>
        <rect x={cx - 0.02 * u} y={top - 0.2 * u} width={0.05 * u} height={0.08 * u} rx={0.02 * u} {...P} />
        <ellipse cx={cx + 0.02 * u} cy={top - 0.02 * u} rx={0.4 * u} ry={0.14 * u} {...P} stroke={LINE} strokeWidth={0.3} />
        <ellipse cx={cx + 0.02 * u} cy={top + 0.04 * u} rx={0.36 * u} ry={0.05 * u} fill="rgba(0,0,0,.12)" />
      </g>
    ),
  },
  "wear:chef": {
    layer: "front",
    render: ({ cx, top, u }) => (
      <g stroke="#cfcfcf" strokeWidth={0.3} fill="#fff">
        <circle cx={cx - 0.22 * u} cy={top - 0.2 * u} r={0.18 * u} />
        <circle cx={cx + 0.22 * u} cy={top - 0.2 * u} r={0.18 * u} />
        <circle cx={cx} cy={top - 0.3 * u} r={0.22 * u} />
        <rect x={cx - 0.34 * u} y={top - 0.12 * u} width={0.68 * u} height={0.16 * u} rx={0.04 * u} />
      </g>
    ),
  },
  "wear:flores": {
    layer: "front",
    render: ({ cx, top, u }) => {
      const cols = ["#ff9ab8", "#fff", "#ffd75e", "#c9b6ff", "#ff9ab8", "#fff", "#ffd75e"];
      return (
        <g>
          <path d={`M${cx - 0.4 * u} ${top + 0.06 * u} Q${cx} ${top - 0.1 * u} ${cx + 0.4 * u} ${top + 0.06 * u}`} stroke="#4caf7a" strokeWidth={0.04 * u} fill="none" />
          {cols.map((c, i) => {
            const t = i / 6;
            const x = cx - 0.4 * u + 0.8 * u * t;
            const y = top + 0.06 * u - Math.sin(Math.PI * t) * 0.1 * u * 1.2;
            return <Flower key={i} x={x} y={y} r={0.045 * u} c={c} />;
          })}
        </g>
      );
    },
  },
  "wear:corona": {
    layer: "front",
    render: ({ cx, top, u }) => {
      const y0 = top + 0.04 * u;
      return (
        <g>
          <polygon points={`${cx - 0.3 * u},${y0} ${cx - 0.3 * u},${y0 - 0.3 * u} ${cx - 0.15 * u},${y0 - 0.15 * u} ${cx},${y0 - 0.34 * u} ${cx + 0.15 * u},${y0 - 0.15 * u} ${cx + 0.3 * u},${y0 - 0.3 * u} ${cx + 0.3 * u},${y0}`} fill={GOLD} stroke={GOLD_D} strokeWidth={0.4} />
          <circle cx={cx} cy={y0 - 0.1 * u} r={0.045 * u} {...P} />
          <circle cx={cx - 0.18 * u} cy={y0 - 0.08 * u} r={0.03 * u} fill="#7fd1ff" />
          <circle cx={cx + 0.18 * u} cy={y0 - 0.08 * u} r={0.03 * u} fill="#7fd1ff" />
        </g>
      );
    },
  },

  // ---------- Cara ----------
  "wear:rubor": {
    layer: "front",
    render: ({ ex: cx, ey, u }) => (
      <g fill="#ff7ba6" opacity={0.55}>
        <circle cx={cx - 0.27 * u} cy={ey + 0.17 * u} r={0.065 * u} />
        <circle cx={cx + 0.27 * u} cy={ey + 0.17 * u} r={0.065 * u} />
      </g>
    ),
  },
  "wear:pecas": {
    layer: "front",
    render: ({ ex: cx, ey, u }) => (
      <g fill="#8a5a3c" opacity={0.75}>
        {[-1, 1].flatMap((s) => [[0.12, 0.17], [0.2, 0.15], [0.16, 0.22]].map(([dx, dy], i) => <circle key={`${s}${i}`} cx={cx + s * dx * u} cy={ey + dy * u} r={0.014 * u} />))}
      </g>
    ),
  },
  "wear:lentes": {
    layer: "front",
    render: ({ ex: cx, ey, u }) => (
      <g fill="rgba(255,255,255,.14)" stroke="#3a2a2f" strokeWidth={0.03 * u}>
        <circle cx={cx - 0.17 * u} cy={ey} r={0.15 * u} />
        <circle cx={cx + 0.17 * u} cy={ey} r={0.15 * u} />
        <path d={`M${cx - 0.03 * u} ${ey} Q${cx} ${ey - 0.04 * u} ${cx + 0.03 * u} ${ey}`} fill="none" />
        <path d={`M${cx - 0.32 * u} ${ey - 0.02 * u} L${cx - 0.4 * u} ${ey - 0.05 * u}`} fill="none" />
        <path d={`M${cx + 0.32 * u} ${ey - 0.02 * u} L${cx + 0.4 * u} ${ey - 0.05 * u}`} fill="none" />
      </g>
    ),
  },
  "wear:sol": {
    layer: "front",
    render: ({ ex: cx, ey, u }) => (
      <g>
        <rect x={cx - 0.33 * u} y={ey - 0.1 * u} width={0.31 * u} height={0.21 * u} rx={0.07 * u} fill="#241c22" fillOpacity={0.92} />
        <rect x={cx + 0.02 * u} y={ey - 0.1 * u} width={0.31 * u} height={0.21 * u} rx={0.07 * u} fill="#241c22" fillOpacity={0.92} />
        <rect x={cx - 0.03 * u} y={ey - 0.07 * u} width={0.06 * u} height={0.03 * u} fill="#241c22" />
        <path d={`M${cx - 0.28 * u} ${ey - 0.05 * u} L${cx - 0.2 * u} ${ey - 0.05 * u}`} stroke="#fff" strokeWidth={0.02 * u} opacity={0.7} strokeLinecap="round" />
        <path d={`M${cx + 0.07 * u} ${ey - 0.05 * u} L${cx + 0.15 * u} ${ey - 0.05 * u}`} stroke="#fff" strokeWidth={0.02 * u} opacity={0.7} strokeLinecap="round" />
      </g>
    ),
  },

  // ---------- Cuello ----------
  "wear:corbatin": {
    layer: "front",
    render: ({ tx, tt, h, u }) => {
      const y = tt + 0.05 * h;
      return (
        <g>
          <polygon points={`${tx},${y} ${tx - 0.22 * u},${y - 0.11 * u} ${tx - 0.22 * u},${y + 0.11 * u}`} {...P} stroke={LINE} strokeWidth={0.3} />
          <polygon points={`${tx},${y} ${tx + 0.22 * u},${y - 0.11 * u} ${tx + 0.22 * u},${y + 0.11 * u}`} {...P} stroke={LINE} strokeWidth={0.3} />
          <circle cx={tx} cy={y} r={0.055 * u} fill="#fff" stroke={LINE} strokeWidth={0.3} />
        </g>
      );
    },
  },
  "wear:bufanda": {
    layer: "front",
    render: ({ tx, tt, tw, h, u }) => {
      const y = tt - 0.02 * h;
      return (
        <g>
          <rect x={tx - tw * 0.48} y={y} width={tw * 0.96} height={0.15 * u} rx={0.07 * u} {...P} stroke={LINE} strokeWidth={0.3} />
          <rect x={tx + tw * 0.18} y={y + 0.08 * u} width={0.13 * u} height={0.38 * u} rx={0.04 * u} {...P} stroke={LINE} strokeWidth={0.3} />
          {[0.12, 0.24, 0.36].map((d) => <path key={d} d={`M${tx + tw * 0.18} ${y + 0.08 * u + d * u} h${0.13 * u}`} stroke="#fff" strokeWidth={0.025 * u} opacity={0.7} />)}
          {[-0.3, -0.1, 0.1].map((d) => <path key={d} d={`M${tx + d * tw} ${y} v${0.15 * u}`} stroke="#fff" strokeWidth={0.025 * u} opacity={0.5} />)}
        </g>
      );
    },
  },
  "wear:perlas": {
    layer: "front",
    render: ({ tx, tt, tw, h, u }) => (
      <g fill="#fff" stroke="#c9c2d4" strokeWidth={0.25}>
        {Array.from({ length: 9 }, (_, i) => {
          const t = i / 8;
          return <circle key={i} cx={tx - 0.36 * tw + t * 0.72 * tw} cy={tt + 0.03 * h + Math.sin(Math.PI * t) * 0.1 * u} r={0.036 * u} />;
        })}
      </g>
    ),
  },

  // ---------- Cuerpo ----------
  "wear:rayas": {
    layer: "front",
    fit: true,
    render: (c) => {
      const s = shirt(c);
      const step = c.h * 0.14;
      return (
        <g>
          <path d={s.neck} fill="#fbf7ef" />
          {Array.from({ length: 7 }, (_, i) => <rect key={i} x={s.x0} y={s.y0 + 0.1 * c.h + i * step} width={s.w} height={step * 0.45} {...P} />)}
          <rect x={s.x0} y={s.y1 - 0.07 * c.h} width={s.w} height={0.07 * c.h} {...P} />
          <rect x={s.x0} y={s.y1 - 0.07 * c.h} width={s.w} height={0.07 * c.h} fill="rgba(0,0,0,.18)" />
          <path d={s.collar} fill="none" {...PS} strokeWidth={0.05 * c.h} />
        </g>
      );
    },
  },
  "wear:delantal": {
    layer: "front",
    fit: true,
    render: ({ tx, tt, tb, tw, h }) => {
      const y1 = tt + 0.1 * h;
      return (
        <g>
          <path d={`M${tx - 0.15 * tw} ${tt - 0.02 * h} L${tx - 0.24 * tw} ${y1} M${tx + 0.15 * tw} ${tt - 0.02 * h} L${tx + 0.24 * tw} ${y1}`} {...PS} strokeWidth={0.8} fill="none" />
          <polygon points={`${tx - 0.24 * tw},${y1} ${tx + 0.24 * tw},${y1} ${tx + 0.36 * tw},${tb} ${tx - 0.36 * tw},${tb}`} fill="#fff" fillOpacity={0.96} stroke="var(--primary)" strokeWidth={0.6} />
          <rect x={tx - 0.14 * tw} y={tt + 0.55 * h} width={0.28 * tw} height={0.2 * h} rx={1} fill="none" stroke="var(--primary)" strokeWidth={0.5} />
        </g>
      );
    },
  },
  "wear:tutu": {
    layer: "front",
    fitPart: ({ tx, tb, tw, h }) => {
      const waist = tb - 0.28 * h;
      return (
        <g>
          <rect x={tx - tw} y={waist - 0.06 * h} width={2 * tw} height={0.1 * h} {...P} />
          <rect x={tx - tw} y={waist - 0.06 * h} width={2 * tw} height={0.1 * h} fill="rgba(0,0,0,.15)" />
        </g>
      );
    },
    render: ({ tx, tb, tw, h }) => {
      const waist = tb - 0.28 * h;
      const layer = (top: number, rx: number, depth: number, op: number, tint: string | null) => {
        const n = 12;
        const y0 = waist + 0.02 * h, y1 = y0 + depth;
        const zig = Array.from({ length: n + 1 }, (_, i) => {
          const x = tx + rx - (i * 2 * rx) / n;
          return `L${x} ${y1 + (i % 2 ? -0.05 * h : 0.015 * h)}`;
        }).join(" ");
        const d = `M${tx - top} ${y0} L${tx + top} ${y0} Q${tx + rx * 0.9} ${y0 + depth * 0.4} ${tx + rx} ${y1} ${zig} Q${tx - rx * 0.9} ${y0 + depth * 0.4} ${tx - top} ${y0} Z`;
        return (
          <g opacity={op}>
            <path d={d} {...P} stroke={LINE} strokeWidth={0.2} />
            {tint && <path d={d} fill={tint} />}
            {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${tx - top + ((i + 1) * 2 * top) / 6} ${y0} L${tx - rx + ((i + 1) * 2 * rx) / 6} ${y1 - 0.02 * h}`} stroke="rgba(255,255,255,.35)" strokeWidth={0.35} />)}
          </g>
        );
      };
      return (
        <g>
          {layer(tw * 0.55, tw * 1.0, 0.3 * h, 0.55, "rgba(255,255,255,.3)")}
          {layer(tw * 0.55, tw * 0.88, 0.25 * h, 0.75, null)}
          {layer(tw * 0.55, tw * 0.76, 0.19 * h, 0.9, "rgba(255,255,255,.18)")}
        </g>
      );
    },
  },
  "wear:capa": {
    layer: "back",
    render: ({ tx, tt, tb, tw, h }) => (
      <g>
        <path d={`M${tx - 0.34 * tw} ${tt} L${tx + 0.34 * tw} ${tt} L${tx + 0.7 * tw} ${tb + 0.1 * h} L${tx - 0.7 * tw} ${tb + 0.1 * h} Z`} {...P} stroke={LINE} strokeWidth={0.4} />
        <path d={`M${tx - 0.45 * tw} ${tt + 0.5 * h} L${tx - 0.7 * tw} ${tb + 0.1 * h} M${tx + 0.45 * tw} ${tt + 0.5 * h} L${tx + 0.7 * tw} ${tb + 0.1 * h}`} stroke="rgba(0,0,0,.2)" strokeWidth={0.4} />
      </g>
    ),
  },
  "wear:vestido": {
    layer: "front",
    fitPart: (c) => {
      const sh = shirt(c);
      const waist = c.tt + 0.42 * c.h;
      return (
        <g>
          <path d={`M${sh.x0} ${sh.y0} L${c.tx - 0.2 * c.tw} ${sh.y0} Q${c.tx} ${sh.y0 + 0.16 * c.h} ${c.tx + 0.2 * c.tw} ${sh.y0} L${sh.x1} ${sh.y0} L${sh.x1} ${waist} L${sh.x0} ${waist} Z`} {...P} />
          <path d={sh.collar} fill="none" stroke="#fff" strokeWidth={0.05 * c.h} opacity={0.9} />
          {[0.14, 0.26].map((a) => <circle key={a} cx={c.tx} cy={c.tt + a * c.h} r={0.025 * c.tw} fill="#fff" opacity={0.9} />)}
        </g>
      );
    },
    render: ({ tx, tt, tb, tw, h }) => {
      const waist = tt + 0.42 * h;
      const hem = tb + 0.1 * h;
      const wl = tx - 0.5 * tw, wr = tx + 0.5 * tw, hl = tx - 0.78 * tw, hr = tx + 0.78 * tw;
      const n = 7;
      const wave = Array.from({ length: n }, (_, i) => {
        const x = hr - ((i + 1) * (hr - hl)) / n;
        return `Q${x + (hr - hl) / (2 * n)} ${hem + 0.06 * h} ${x} ${hem}`;
      }).join(" ");
      return (
        <g>
          <path d={`M${wl} ${waist} L${wr} ${waist} L${hr} ${hem} ${wave} Z`} {...P} stroke={LINE} strokeWidth={0.35} />
          {Array.from({ length: n - 1 }, (_, i) => {
            const t = (i + 1) / n;
            return <path key={i} d={`M${wl + t * (wr - wl)} ${waist + 0.03 * h} L${hl + t * (hr - hl)} ${hem}`} stroke="rgba(0,0,0,.14)" strokeWidth={0.45} />;
          })}
          <path d={`M${wl} ${waist} L${tx - 0.1 * tw} ${waist} L${tx - 0.3 * tw} ${hem + 0.03 * h} L${hl} ${hem} Z`} fill="rgba(0,0,0,.1)" />
          <rect x={wl - 0.02 * tw} y={waist - 0.035 * h} width={wr - wl + 0.04 * tw} height={0.07 * h} rx={0.6} fill="#fff" stroke={LINE} strokeWidth={0.25} />
          <circle cx={tx} cy={waist} r={0.06 * tw} fill={GOLD} stroke={GOLD_D} strokeWidth={0.3} />
        </g>
      );
    },
  },

  // ---------- Fondo ----------
  "wear:cielo": {
    layer: "back",
    render: ({ W, H }) => (
      <g>
        <ellipse cx={W / 2} cy={H * 0.52} rx={W * 0.62} ry={H * 0.56} {...P} opacity={0.2} />
        <ellipse cx={W / 2} cy={H * 0.52} rx={W * 0.46} ry={H * 0.42} fill="#fff" opacity={0.35} />
      </g>
    ),
  },
  "wear:estrellas": {
    layer: "back",
    render: ({ W, H }) => (
      <g>
        <ellipse cx={W / 2} cy={H * 0.52} rx={W * 0.62} ry={H * 0.56} fill="#6e63c9" opacity={0.18} />
        {[[8, 0.12, 6], [88, 0.2, 5], [14, 0.5, 4], [92, 0.55, 6], [6, 0.82, 5], [86, 0.86, 4], [50, 0.02, 4], [30, 0.04, 3], [72, 0.06, 3.5]].map(([x, y, r], i) => (
          <polygon key={i} points={star(x, H * y, r)} fill={GOLD} stroke={GOLD_D} strokeWidth={0.3} />
        ))}
      </g>
    ),
  },
  "wear:corazones": {
    layer: "back",
    render: ({ W, H }) => (
      <g>
        <ellipse cx={W / 2} cy={H * 0.52} rx={W * 0.62} ry={H * 0.56} {...P} opacity={0.16} />
        {[[8, 0.16, 7], [90, 0.1, 6], [10, 0.55, 5], [92, 0.5, 7], [6, 0.86, 6], [88, 0.84, 5], [50, 0.03, 4]].map(([x, y, s], i) => (
          <path key={i} d={heart(x, H * y, s)} {...P} opacity={0.75} />
        ))}
      </g>
    ),
  },
  "wear:arcoiris": {
    layer: "back",
    render: ({ W, H, cx, top, u }) => {
      const colors = ["#ff6b6b", "#ffa94d", "#ffe066", "#69db7c", "#74c0fc", "#b197fc"];
      const cy = top + 0.5 * u;
      return (
        <g fill="none" strokeWidth={0.05 * u} strokeLinecap="round" opacity={0.9}>
          {colors.map((c, i) => {
            const r = u * (1.05 - i * 0.07);
            return <path key={c} d={`M${Math.max(0, cx - r)} ${cy} A${r} ${r} 0 0 1 ${Math.min(W, cx + r)} ${cy}`} stroke={c} />;
          })}
        </g>
      );
    },
  },
};

// ---------- Ropa de evento ----------
ART["wear:santa"] = {
  layer: "front",
  render: ({ cx, top, u }) => (
    <g>
      <polygon points={`${cx - 0.32 * u},${top + 0.04 * u} ${cx + 0.32 * u},${top + 0.04 * u} ${cx + 0.1 * u},${top - 0.5 * u}`} fill="#e53935" stroke={LINE} strokeWidth={0.3} />
      <rect x={cx - 0.36 * u} y={top - 0.04 * u} width={0.72 * u} height={0.12 * u} rx={0.06 * u} fill="#fff" stroke="#d9d9d9" strokeWidth={0.3} />
      <circle cx={cx + 0.1 * u} cy={top - 0.5 * u} r={0.07 * u} fill="#fff" stroke="#d9d9d9" strokeWidth={0.3} />
    </g>
  ),
};
ART["wear:bruja"] = {
  layer: "front",
  render: ({ cx, top, u }) => (
    <g>
      <polygon points={`${cx - 0.22 * u},${top} ${cx + 0.22 * u},${top} ${cx + 0.05 * u},${top - 0.62 * u}`} fill="#2d2438" stroke={LINE} strokeWidth={0.3} />
      <ellipse cx={cx} cy={top + 0.01 * u} rx={0.44 * u} ry={0.07 * u} fill="#2d2438" stroke={LINE} strokeWidth={0.3} />
      <rect x={cx - 0.21 * u} y={top - 0.1 * u} width={0.42 * u} height={0.08 * u} fill="#8a5bd6" />
      <rect x={cx - 0.05 * u} y={top - 0.11 * u} width={0.1 * u} height={0.1 * u} rx={0.015 * u} fill={GOLD} stroke={GOLD_D} strokeWidth={0.2} />
    </g>
  ),
};
ART["wear:diadema"] = {
  layer: "front",
  render: ({ cx, top, u }) => (
    <g>
      <path d={`M${cx - 0.3 * u} ${top + 0.08 * u} Q${cx} ${top - 0.14 * u} ${cx + 0.3 * u} ${top + 0.08 * u}`} {...PS} strokeWidth={0.035 * u} fill="none" />
      <path d={heart(cx - 0.15 * u, top - 0.05 * u, 0.1 * u)} {...P} stroke={LINE} strokeWidth={0.25} />
      <path d={heart(cx + 0.15 * u, top - 0.05 * u, 0.1 * u)} {...P} stroke={LINE} strokeWidth={0.25} />
    </g>
  ),
};
ART["wear:flor"] = {
  layer: "front",
  render: ({ cx, top, u }) => <Flower x={cx + 0.27 * u} y={top + 0.03 * u} r={0.085 * u} c="#ff9ab8" />,
};
ART["wear:banda"] = {
  layer: "front",
  render: ({ tx, tt, tb, tw }) => (
    <g>
      <polygon points={`${tx - 0.32 * tw},${tt} ${tx - 0.1 * tw},${tt} ${tx + 0.36 * tw},${tb} ${tx + 0.14 * tw},${tb}`} fill="#6bbcf2" stroke={LINE} strokeWidth={0.3} />
      <path d={`M${tx - 0.21 * tw} ${tt} L${tx + 0.25 * tw} ${tb}`} stroke="#fff" strokeWidth={0.08 * tw} />
    </g>
  ),
};


// ---------- Más prendas (Manos, Pies y más) ----------

const BROWN = "#b07a4f";
const NAVY = "#2b2b3a";

ART["wear:gorra"] = {
  layer: "front",
  render: ({ cx, top, u }) => (
    <g>
      <path d={`M${cx - 0.32 * u} ${top + 0.08 * u} Q${cx - 0.3 * u} ${top - 0.22 * u} ${cx + 0.02 * u} ${top - 0.22 * u} Q${cx + 0.32 * u} ${top - 0.2 * u} ${cx + 0.34 * u} ${top + 0.08 * u} Z`} {...P} stroke={LINE} strokeWidth={0.3} />
      <path d={`M${cx + 0.1 * u} ${top + 0.08 * u} Q${cx + 0.5 * u} ${top + 0.02 * u} ${cx + 0.6 * u} ${top + 0.12 * u} Q${cx + 0.3 * u} ${top + 0.14 * u} ${cx + 0.1 * u} ${top + 0.12 * u} Z`} fill="rgba(0,0,0,.25)" stroke={LINE} strokeWidth={0.3} />
      <circle cx={cx + 0.02 * u} cy={top - 0.22 * u} r={0.035 * u} fill="#fff" />
    </g>
  ),
};
ART["wear:copa"] = {
  layer: "front",
  render: ({ cx, top, u }) => (
    <g stroke={LINE} strokeWidth={0.3}>
      <ellipse cx={cx} cy={top + 0.04 * u} rx={0.42 * u} ry={0.08 * u} fill={NAVY} />
      <rect x={cx - 0.24 * u} y={top - 0.42 * u} width={0.48 * u} height={0.46 * u} rx={0.03 * u} fill={NAVY} />
      <rect x={cx - 0.24 * u} y={top - 0.1 * u} width={0.48 * u} height={0.09 * u} {...P} />
    </g>
  ),
};
ART["wear:orejas"] = {
  layer: "front",
  render: ({ cx, top, u }) => (
    <g stroke={LINE} strokeWidth={0.3}>
      <polygon points={`${cx - 0.34 * u},${top + 0.1 * u} ${cx - 0.3 * u},${top - 0.26 * u} ${cx - 0.06 * u},${top + 0.02 * u}`} {...P} />
      <polygon points={`${cx + 0.34 * u},${top + 0.1 * u} ${cx + 0.3 * u},${top - 0.26 * u} ${cx + 0.06 * u},${top + 0.02 * u}`} {...P} />
      <polygon points={`${cx - 0.28 * u},${top + 0.02 * u} ${cx - 0.27 * u},${top - 0.15 * u} ${cx - 0.14 * u},${top}`} fill="#ffd0de" stroke="none" />
      <polygon points={`${cx + 0.28 * u},${top + 0.02 * u} ${cx + 0.27 * u},${top - 0.15 * u} ${cx + 0.14 * u},${top}`} fill="#ffd0de" stroke="none" />
    </g>
  ),
};
ART["wear:antenas"] = {
  layer: "front",
  render: ({ cx, top, u }) => (
    <g stroke={LINE} strokeWidth={0.3}>
      <path d={`M${cx - 0.14 * u} ${top + 0.03 * u} Q${cx - 0.22 * u} ${top - 0.2 * u} ${cx - 0.3 * u} ${top - 0.34 * u}`} stroke={NAVY} strokeWidth={0.03 * u} fill="none" />
      <path d={`M${cx + 0.14 * u} ${top + 0.03 * u} Q${cx + 0.22 * u} ${top - 0.2 * u} ${cx + 0.3 * u} ${top - 0.34 * u}`} stroke={NAVY} strokeWidth={0.03 * u} fill="none" />
      <circle cx={cx - 0.3 * u} cy={top - 0.36 * u} r={0.06 * u} {...P} />
      <circle cx={cx + 0.3 * u} cy={top - 0.36 * u} r={0.06 * u} {...P} />
    </g>
  ),
};
ART["wear:bigote"] = {
  layer: "front",
  render: ({ ex: cx, ey, u }) => (
    <path d={`M${cx} ${ey + 0.3 * u} Q${cx - 0.1 * u} ${ey + 0.22 * u} ${cx - 0.26 * u} ${ey + 0.3 * u} Q${cx - 0.2 * u} ${ey + 0.4 * u} ${cx} ${ey + 0.34 * u} Q${cx + 0.2 * u} ${ey + 0.4 * u} ${cx + 0.26 * u} ${ey + 0.3 * u} Q${cx + 0.1 * u} ${ey + 0.22 * u} ${cx} ${ey + 0.3 * u} Z`} fill={NAVY} stroke={LINE} strokeWidth={0.2} />
  ),
};
ART["wear:antifaz"] = {
  layer: "front",
  render: ({ ex: cx, ey, u }) => (
    <g stroke={LINE} strokeWidth={0.3}>
      <path d={`M${cx - 0.34 * u} ${ey - 0.04 * u} Q${cx} ${ey - 0.16 * u} ${cx + 0.34 * u} ${ey - 0.04 * u} L${cx + 0.3 * u} ${ey + 0.1 * u} Q${cx} ${ey + 0.02 * u} ${cx - 0.3 * u} ${ey + 0.1 * u} Z`} {...P} />
      <ellipse cx={cx - 0.13 * u} cy={ey + 0.02 * u} rx={0.07 * u} ry={0.045 * u} fill="rgba(255,255,255,.85)" stroke="none" />
      <ellipse cx={cx + 0.13 * u} cy={ey + 0.02 * u} rx={0.07 * u} ry={0.045 * u} fill="rgba(255,255,255,.85)" stroke="none" />
    </g>
  ),
};
ART["wear:nariz"] = {
  layer: "front",
  render: ({ ex: cx, ey, u }) => <circle cx={cx} cy={ey + 0.2 * u} r={0.07 * u} fill="#e0433f" stroke={LINE} strokeWidth={0.25} />,
};
ART["wear:lazocuello"] = {
  layer: "front",
  render: ({ tx, tt, u }) => (
    <g stroke={LINE} strokeWidth={0.3}>
      <polygon points={`${tx},${tt + 0.02 * u} ${tx - 0.2 * u},${tt - 0.07 * u} ${tx - 0.2 * u},${tt + 0.11 * u}`} {...P} />
      <polygon points={`${tx},${tt + 0.02 * u} ${tx + 0.2 * u},${tt - 0.07 * u} ${tx + 0.2 * u},${tt + 0.11 * u}`} {...P} />
      <circle cx={tx} cy={tt + 0.02 * u} r={0.05 * u} fill="#fff" />
    </g>
  ),
};
ART["wear:collar"] = {
  layer: "front",
  render: ({ tx, tt, tw, h, u }) => (
    <g>
      <path d={`M${tx - 0.36 * tw} ${tt + 0.02 * h} Q${tx} ${tt + 0.26 * h} ${tx + 0.36 * tw} ${tt + 0.02 * h}`} stroke={GOLD} strokeWidth={0.035 * u} fill="none" />
      <circle cx={tx} cy={tt + 0.15 * h} r={0.06 * u} fill={GOLD} stroke={GOLD_D} strokeWidth={0.25} />
      <circle cx={tx} cy={tt + 0.15 * h} r={0.025 * u} {...P} />
    </g>
  ),
};
ART["wear:pijama"] = {
  layer: "front",
  fit: true,
  render: (c) => {
    const s = shirt(c);
    const { tx, tt, tw, h } = c;
    return (
      <g>
        <path d={s.neck} {...P} />
        <path d={s.neck} fill="#fff" opacity={0.35} />
        {[[-0.3, 0.3], [0.05, 0.55], [0.32, 0.25], [-0.15, 0.75], [0.3, 0.72], [-0.45, 0.55]].map(([a, b], i) => <polygon key={i} points={star(tx + a * tw, tt + b * h, tw * 0.06)} fill="#fff7d6" />)}
        <path d={`M${tx} ${s.y0 + 0.13 * h} V${s.y1}`} stroke="rgba(0,0,0,.15)" strokeWidth={0.3} />
        {[0.3, 0.5, 0.7].map((a) => <circle key={a} cx={tx + 0.04 * tw} cy={tt + a * h} r={tw * 0.025} fill="#fff" />)}
        <path d={s.collar} fill="none" stroke="#fff" strokeWidth={0.05 * h} />
      </g>
    );
  },
};
ART["wear:uniforme"] = {
  layer: "front",
  fit: true,
  render: (c) => {
    const s = shirt(c);
    const { tx, tt, tw, h } = c;
    return (
      <g>
        <path d={s.neck} fill="#fdfdfb" />
        <path d={`M${tx - 0.2 * tw} ${s.y0} L${tx + 0.22 * tw} ${s.y1}`} stroke="rgba(0,0,0,.12)" strokeWidth={0.4} />
        {[0.3, 0.5, 0.7].map((a) => <g key={a}><circle cx={tx - tw * 0.08} cy={tt + a * h} r={tw * 0.035} {...P} /><circle cx={tx + tw * 0.16} cy={tt + a * h} r={tw * 0.035} {...P} /></g>)}
        <path d={s.collar} fill="none" stroke="#e6e2da" strokeWidth={0.06 * h} />
      </g>
    );
  },
};
ART["wear:sueter"] = {
  layer: "front",
  fit: true,
  render: (c) => {
    const s = shirt(c);
    const { tx, tw, h } = c;
    return (
      <g>
        <path d={s.neck} {...P} />
        {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${s.x0 + (i + 0.5) * (s.w / 13)} ${s.y0} V${s.y1}`} stroke="rgba(0,0,0,.08)" strokeWidth={0.5} />)}
        <path d={`M${tx - 0.45 * tw} ${s.y0 + 0.4 * h} l${0.15 * tw} ${0.08 * h} l${0.15 * tw} ${-0.08 * h} l${0.15 * tw} ${0.08 * h} l${0.15 * tw} ${-0.08 * h} l${0.15 * tw} ${0.08 * h} l${0.15 * tw} ${-0.08 * h}`} fill="none" stroke="rgba(255,255,255,.7)" strokeWidth={0.035 * h} />
        <rect x={s.x0} y={s.y1 - 0.1 * h} width={s.w} height={0.1 * h} {...P} />
        <rect x={s.x0} y={s.y1 - 0.1 * h} width={s.w} height={0.1 * h} fill="rgba(0,0,0,.2)" />
        <path d={s.collar} fill="none" {...PS} strokeWidth={0.07 * h} />
        <path d={s.collar} fill="none" stroke="rgba(0,0,0,.2)" strokeWidth={0.07 * h} />
      </g>
    );
  },
};
ART["wear:cucharon"] = {
  layer: "front",
  render: ({ hr, hy, u }) => (
    <g stroke={LINE} strokeWidth={0.3}>
      <rect x={hr - 0.025 * u} y={hy - 0.62 * u} width={0.05 * u} height={0.66 * u} rx={0.025 * u} fill={BROWN} />
      <ellipse cx={hr} cy={hy - 0.7 * u} rx={0.1 * u} ry={0.13 * u} fill={BROWN} />
    </g>
  ),
};
ART["wear:varita"] = {
  layer: "front",
  render: ({ hr, hy, u }) => (
    <g stroke={LINE} strokeWidth={0.3}>
      <rect x={hr - 0.02 * u} y={hy - 0.6 * u} width={0.04 * u} height={0.64 * u} rx={0.02 * u} fill={NAVY} />
      <polygon points={star(hr, hy - 0.66 * u, 0.13 * u)} fill={GOLD} stroke={GOLD_D} />
      <circle cx={hr + 0.14 * u} cy={hy - 0.52 * u} r={0.02 * u} {...P} stroke="none" />
    </g>
  ),
};
ART["wear:globo"] = {
  layer: "front",
  render: ({ hr, hy, u }) => (
    <g stroke={LINE} strokeWidth={0.3}>
      <path d={`M${hr} ${hy} Q${hr + 0.05 * u} ${hy - 0.3 * u} ${hr} ${hy - 0.5 * u}`} stroke="rgba(0,0,0,.4)" fill="none" />
      <ellipse cx={hr} cy={hy - 0.72 * u} rx={0.18 * u} ry={0.22 * u} {...P} />
      <ellipse cx={hr - 0.06 * u} cy={hy - 0.8 * u} rx={0.04 * u} ry={0.07 * u} fill="rgba(255,255,255,.55)" stroke="none" />
    </g>
  ),
};
ART["wear:piruleta"] = {
  layer: "front",
  render: ({ hr, hy, u }) => (
    <g stroke={LINE} strokeWidth={0.3}>
      <rect x={hr - 0.015 * u} y={hy - 0.5 * u} width={0.03 * u} height={0.54 * u} fill="#fff" />
      <circle cx={hr} cy={hy - 0.58 * u} r={0.16 * u} {...P} />
      <path d={`M${hr} ${hy - 0.58 * u} m-${0.1 * u} 0 a${0.1 * u} ${0.1 * u} 0 1 1 ${0.1 * u} ${0.1 * u}`} stroke="#fff" strokeWidth={0.03 * u} fill="none" />
    </g>
  ),
};
ART["wear:zapatos"] = {
  layer: "front",
  fit: true,
  render: (c) => (
    <g>
      {footwear(c, 0.11, "var(--primary)", null)}
      {[c.fl, c.fr].map((x, i) => <rect key={i} x={x - 0.08 * c.u} y={c.fy - 0.1 * c.u} width={0.16 * c.u} height={0.02 * c.u} fill="#fff" opacity={0.8} />)}
    </g>
  ),
};
ART["wear:botas"] = {
  layer: "front",
  fit: true,
  render: (c) => footwear(c, 0.32, "var(--primary)", "rgba(255,255,255,.55)"),
};
ART["wear:pantuflas"] = {
  layer: "front",
  fitPart: (c) => footwear(c, 0.13, "#ffd0de", null),
  render: ({ fl, fr, fy, u }) => (
    <g stroke={LINE} strokeWidth={0.25}>
      {[fl, fr].map((x, i) => <circle key={i} cx={x} cy={fy - 0.12 * u} r={0.06 * u} {...P} />)}
    </g>
  ),
};
ART["wear:noche"] = {
  layer: "back",
  render: ({ W, H }) => (
    <g>
      <ellipse cx={W / 2} cy={H * 0.52} rx={W * 0.62} ry={H * 0.56} fill="#2b2f5a" opacity={0.7} />
      {[[0.25, 0.2], [0.7, 0.15], [0.82, 0.4], [0.15, 0.5], [0.6, 0.08], [0.35, 0.32]].map(([a, b], i) => <polygon key={i} points={star(a * W, b * H, W * 0.035)} fill={GOLD} opacity={0.95} />)}
      <circle cx={W * 0.8} cy={H * 0.18} r={W * 0.07} fill="#fff7d6" opacity={0.95} />
    </g>
  ),
};
ART["wear:atardecer"] = {
  layer: "back",
  render: ({ W, H }) => (
    <g>
      <ellipse cx={W / 2} cy={H * 0.52} rx={W * 0.62} ry={H * 0.56} fill="#ff9a6c" opacity={0.45} />
      <ellipse cx={W / 2} cy={H * 0.62} rx={W * 0.46} ry={H * 0.4} fill="#ffd27a" opacity={0.55} />
      <circle cx={W / 2} cy={H * 0.74} r={W * 0.16} fill="#ff7a4d" opacity={0.7} />
    </g>
  ),
};

// ---------- Solo Mochito ----------
ART["wear:m-huesito"] = {
  layer: "front",
  render: ({ tx, tt, tw, h, u }) => (
    <g>
      <path d={`M${tx - 0.34 * tw} ${tt + 0.02 * h} Q${tx} ${tt + 0.2 * h} ${tx + 0.34 * tw} ${tt + 0.02 * h}`} stroke="#3a7bd5" strokeWidth={0.06 * u} fill="none" strokeLinecap="round" />
      <g transform={`translate(${tx} ${tt + 0.16 * h})`} fill="#fffaf0" stroke={LINE} strokeWidth={0.25}>
        <rect x={-0.09 * u} y={-0.025 * u} width={0.18 * u} height={0.05 * u} rx={0.02 * u} />
        <circle cx={-0.1 * u} cy={-0.03 * u} r={0.035 * u} /><circle cx={-0.1 * u} cy={0.03 * u} r={0.035 * u} />
        <circle cx={0.1 * u} cy={-0.03 * u} r={0.035 * u} /><circle cx={0.1 * u} cy={0.03 * u} r={0.035 * u} />
      </g>
    </g>
  ),
};
ART["wear:m-panoleta"] = {
  layer: "front",
  render: ({ tx, tt, tw, h }) => (
    <g>
      <path d={`M${tx - 0.42 * tw} ${tt} Q${tx} ${tt + 0.08 * h} ${tx + 0.42 * tw} ${tt} L${tx} ${tt + 0.3 * h} Z`} fill="#d63a3a" stroke={LINE} strokeWidth={0.35} />
      {[-0.18, 0, 0.18].map((d) => <circle key={d} cx={tx + d * tw} cy={tt + 0.08 * h + Math.abs(d) * -0.05 * h} r={0.012 * tw * 3} fill="#fff" opacity={0.85} />)}
      <circle cx={tx} cy={tt + 0.18 * h} r={0.035 * tw} fill="#fff" opacity={0.85} />
    </g>
  ),
};
ART["wear:m-gala"] = {
  layer: "front",
  render: ({ tx, tt, h, u }) => {
    const y = tt + 0.05 * h;
    return (
      <g>
        <polygon points={`${tx},${y} ${tx - 0.24 * u},${y - 0.12 * u} ${tx - 0.24 * u},${y + 0.12 * u}`} fill="#1f1f2b" stroke={LINE} strokeWidth={0.3} />
        <polygon points={`${tx},${y} ${tx + 0.24 * u},${y - 0.12 * u} ${tx + 0.24 * u},${y + 0.12 * u}`} fill="#1f1f2b" stroke={LINE} strokeWidth={0.3} />
        <circle cx={tx} cy={y} r={0.06 * u} fill="#d4af37" stroke={LINE} strokeWidth={0.3} />
      </g>
    );
  },
};
ART["wear:m-chef"] = {
  layer: "front",
  render: ({ cx, top, u }) => (
    <g stroke={LINE} strokeWidth={0.3} fill="#ffffff">
      <rect x={cx - 0.2 * u} y={top - 0.12 * u} width={0.4 * u} height={0.16 * u} rx={0.03 * u} />
      <circle cx={cx - 0.14 * u} cy={top - 0.2 * u} r={0.12 * u} />
      <circle cx={cx + 0.14 * u} cy={top - 0.2 * u} r={0.12 * u} />
      <circle cx={cx} cy={top - 0.28 * u} r={0.14 * u} />
      <g transform={`translate(${cx} ${top - 0.04 * u})`} fill="#c58a4b" stroke="none">
        <rect x={-0.06 * u} y={-0.014 * u} width={0.12 * u} height={0.028 * u} rx={0.01 * u} />
        <circle cx={-0.065 * u} cy={-0.018 * u} r={0.02 * u} /><circle cx={-0.065 * u} cy={0.018 * u} r={0.02 * u} />
        <circle cx={0.065 * u} cy={-0.018 * u} r={0.02 * u} /><circle cx={0.065 * u} cy={0.018 * u} r={0.02 * u} />
      </g>
    </g>
  ),
};
ART["wear:m-botitas"] = {
  layer: "front",
  fit: true,
  render: (c) => footwear(c, 0.26, "#f5c518", "#e0a800"),
};
ART["wear:m-capa"] = {
  layer: "back",
  render: ({ tx, tt, tb, tw, h }) => (
    <g>
      <path d={`M${tx - 0.36 * tw} ${tt} L${tx + 0.36 * tw} ${tt} L${tx + 0.8 * tw} ${tb + 0.12 * h} Q${tx} ${tb + 0.02 * h} ${tx - 0.8 * tw} ${tb + 0.12 * h} Z`} fill="#c62828" stroke={LINE} strokeWidth={0.4} />
      <circle cx={tx - 0.5 * tw} cy={tt + 0.55 * h} r={0.16 * tw} fill="#f6c744" stroke={LINE} strokeWidth={0.3} />
      <text x={tx - 0.5 * tw} y={tt + 0.55 * h + 0.06 * tw} textAnchor="middle" fontSize={0.2 * tw} fontWeight="700" fill="#c62828">M</text>
    </g>
  ),
};
ART["wear:m-aviador"] = {
  layer: "front",
  render: ({ ex: cx, ey, u }) => (
    <g stroke="#7a5a1e" strokeWidth={0.45}>
      <path d={`M${cx - 0.36 * u} ${ey - 0.06 * u} Q${cx - 0.2 * u} ${ey - 0.1 * u} ${cx - 0.05 * u} ${ey - 0.05 * u} Q${cx - 0.08 * u} ${ey + 0.14 * u} ${cx - 0.22 * u} ${ey + 0.12 * u} Q${cx - 0.36 * u} ${ey + 0.08 * u} ${cx - 0.36 * u} ${ey - 0.06 * u} Z`} fill="#2e5e4e" fillOpacity={0.78} />
      <path d={`M${cx + 0.36 * u} ${ey - 0.06 * u} Q${cx + 0.2 * u} ${ey - 0.1 * u} ${cx + 0.05 * u} ${ey - 0.05 * u} Q${cx + 0.08 * u} ${ey + 0.14 * u} ${cx + 0.22 * u} ${ey + 0.12 * u} Q${cx + 0.36 * u} ${ey + 0.08 * u} ${cx + 0.36 * u} ${ey - 0.06 * u} Z`} fill="#2e5e4e" fillOpacity={0.78} />
      <path d={`M${cx - 0.05 * u} ${ey - 0.05 * u} Q${cx} ${ey - 0.09 * u} ${cx + 0.05 * u} ${ey - 0.05 * u}`} fill="none" />
    </g>
  ),
};
ART["wear:m-rescate"] = {
  layer: "front",
  fit: true,
  render: ({ tx, tt, tb, tw, h }) => (
    <g>
      <path d={`M${tx - 0.46 * tw} ${tt + 0.1 * h} L${tx + 0.46 * tw} ${tt + 0.1 * h} L${tx + 0.42 * tw} ${tb - 0.12 * h} L${tx - 0.42 * tw} ${tb - 0.12 * h} Z`} fill="#ff7a1a" stroke={LINE} strokeWidth={0.35} />
      <rect x={tx - 0.44 * tw} y={tt + 0.38 * h} width={0.88 * tw} height={0.07 * h} fill="#e8f0f2" opacity={0.9} />
      <path d={`M${tx} ${tt + 0.16 * h} v${0.14 * h} M${tx - 0.07 * h} ${tt + 0.23 * h} h${0.14 * h}`} stroke="#ffffff" strokeWidth={0.05 * h} strokeLinecap="round" />
    </g>
  ),
};
ART["wear:x-paraguas"] = {
  layer: "front",
  render: ({ hr, hy, cx, top, u }) => {
    const px = (hr + cx) / 2 + 0.1 * u;
    const py = top - 0.42 * u;
    const r = 0.78 * u;
    return (
      <g stroke={LINE} strokeWidth={0.3}>
        <path d={`M${hr} ${hy + 0.06 * u} q0 ${0.12 * u} ${-0.1 * u} ${0.12 * u}`} stroke="#5a3b2e" strokeWidth={0.05 * u} fill="none" strokeLinecap="round" />
        <path d={`M${hr} ${hy + 0.06 * u} L${px} ${py}`} stroke="#5a3b2e" strokeWidth={0.04 * u} strokeLinecap="round" />
        <path d={`M${px - r} ${py} A${r} ${r * 0.72} 0 0 1 ${px + r} ${py} Q${px + r * 0.66} ${py - 0.08 * u} ${px + r * 0.33} ${py} Q${px} ${py - 0.08 * u} ${px - r * 0.33} ${py} Q${px - r * 0.66} ${py - 0.08 * u} ${px - r} ${py} Z`} fill="#f5c518" />
        <path d={`M${px} ${py - r * 0.72} Q${px - r * 0.2} ${py - r * 0.3} ${px - r * 0.33} ${py} M${px} ${py - r * 0.72} Q${px + r * 0.2} ${py - r * 0.3} ${px + r * 0.33} ${py}`} stroke="#e0a800" fill="none" />
        <circle cx={px} cy={py - r * 0.74} r={0.035 * u} fill="#5a3b2e" stroke="none" />
      </g>
    );
  },
};

ART["wear:x-cumple"] = {
  layer: "front",
  render: ({ tx, tt, tw, h }) => {
    const x0 = tx - 0.5 * tw, y0 = tt + 0.02 * h, x1 = tx + 0.45 * tw, y1 = tt + 0.85 * h;
    const len = Math.hypot(x1 - x0, y1 - y0);
    const ang = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
    const band = 0.18 * tw;
    return (
      <g transform={`translate(${x0} ${y0}) rotate(${ang})`}>
        <rect x={0} y={-band / 2} width={len} height={band} {...P} stroke={LINE} strokeWidth={0.3} />
        <rect x={0} y={-band / 2} width={len} height={band * 0.18} fill="#fff" opacity={0.45} />
        <text x={len / 2} y={band * 0.22} textAnchor="middle" fontSize={band * 0.62} fontWeight="800" fill="#fff">¡CUMPLE!</text>
        <circle cx={len * 0.92} cy={0} r={band * 0.55} fill={GOLD} stroke={GOLD_D} strokeWidth={0.3} />
      </g>
    );
  },
};
