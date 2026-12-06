"use client";

import { motion, useReducedMotion } from "motion/react";
import { KitHat } from "@/components/cumple-kit";
import { DressedImage } from "@/components/dressed-image";
import { MochitoRig } from "@/components/mochito-rig";
import type { Festive } from "@/lib/mochito-life";
import type { Groom } from "@/lib/mochito-extra";
import type { RigAction, RigMood } from "@/lib/mochito-rig";
import { cn } from "@/lib/utils";

/** Lo que se pone solo en fiestas. Dibujado sobre la cabeza de Mochito (centro 60, arriba 6 en un lienzo de 100×143). */
function FestiveArt({ kind }: { kind: Festive }) {
  const line = "rgb(0 0 0 / 0.25)";
  switch (kind) {
    case "cumple":
      return <KitHat />;
    case "anio": {
      const a = "#f6c744";
      const b = "#ffffff";
      return (
        <g transform="rotate(12 60 8)">
          <path d="M60 -24 L47 9 L73 9 Z" fill={a} stroke={line} strokeWidth="0.8" />
          <path d="M55.5 -12 L64.5 -12 L66.5 -5 L53.5 -5 Z" fill={b} />
          <path d="M51.5 1 L68.5 1 L70 5 L50 5 Z" fill={b} />
          <circle cx="60" cy="-25" r="3.6" fill={b} stroke={line} strokeWidth="0.6" />
        </g>
      );
    }
    case "navidad":
      return (
        <g transform="rotate(10 60 8)">
          <path d="M44 8 Q50 -20 74 -14 Q66 -6 76 8 Z" fill="#d23b3b" stroke={line} strokeWidth="0.8" />
          <rect x="42" y="4" width="36" height="7" rx="3.5" fill="#ffffff" stroke={line} strokeWidth="0.6" />
          <circle cx="75" cy="-14" r="4" fill="#ffffff" stroke={line} strokeWidth="0.6" />
        </g>
      );
    case "halloween":
      return (
        <g transform="rotate(-8 60 8)">
          <ellipse cx="60" cy="8" rx="20" ry="4" fill="#4b2a6b" stroke={line} strokeWidth="0.8" />
          <path d="M50 7 L58 -24 Q62 -26 63 -20 L70 7 Z" fill="#5d3585" stroke={line} strokeWidth="0.8" />
          <rect x="50.5" y="2" width="19" height="3.5" fill="#f6a623" />
        </g>
      );
    case "carino":
      return (
        <g>
          <path d="M40 12 Q60 -6 80 12" stroke="#d23b6b" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M60 2 C 53 -4, 50 -10, 55 -13 C 58 -15, 60 -12, 60 -10 C 60 -12, 62 -15, 65 -13 C 70 -10, 67 -4, 60 2 Z" fill="#e2457a" stroke={line} strokeWidth="0.6" />
        </g>
      );
    case "patria":
      return (
        <g>
          <path d="M40 58 Q53 66 66 58 L53 78 Z" fill="#4997d0" stroke={line} strokeWidth="0.8" />
          <path d="M47 61 Q53 64 59 61 L53 70 Z" fill="#ffffff" />
        </g>
      );
  }
}

function Bow({ x, y, c, s = 1, r = 0 }: { x: number; y: number; c: string; s?: number; r?: number }) {
  const line = "rgb(0 0 0 / 0.25)";
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d="M0 0 L-9 -6 Q-11 0 -9 6 Z" fill={c} stroke={line} strokeWidth="0.7" />
      <path d="M0 0 L9 -6 Q11 0 9 6 Z" fill={c} stroke={line} strokeWidth="0.7" />
      <circle r="2.6" fill={c} stroke={line} strokeWidth="0.7" />
    </g>
  );
}

/** El peinado de la peluquería, dibujado en el mismo lienzo que las fiestas. */
export function GroomArt({ g }: { g: Pick<Groom, "style" | "color"> }) {
  const line = "rgb(0 0 0 / 0.25)";
  switch (g.style) {
    case "copete":
      return (
        <g>
          <path d="M54 8 Q50 -8 62 -10 Q72 -10 68 -2 Q64 4 60 -2 Q58 -6 62 -6" fill="none" stroke="#e9c46a" strokeWidth="5" strokeLinecap="round" />
          <path d="M54 8 Q50 -8 62 -10 Q72 -10 68 -2" fill="none" stroke={line} strokeWidth="0.6" />
          <rect x="51" y="5" width="8" height="4" rx="2" fill={g.color} stroke={line} strokeWidth="0.6" />
        </g>
      );
    case "mono": return <Bow x={74} y={9} c={g.color} r={18} />;
    case "monitos": return <g><Bow x={36} y={16} c={g.color} s={0.8} r={-20} /><Bow x={82} y={13} c={g.color} s={0.8} r={20} /></g>;
    case "flor":
      return (
        <g transform="translate(74 9)">
          {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-5" rx="3.4" ry="5" fill={g.color} stroke={line} strokeWidth="0.6" transform={`rotate(${a})`} />)}
          <circle r="3" fill="#f6c744" stroke={line} strokeWidth="0.6" />
        </g>
      );
    case "colita": return <Bow x={14} y={108} c={g.color} s={0.9} r={-30} />;
  }
}

/** Mochito con su ropa, más lo que se pone solo en fiestas, y con «zzz» cuando duerme. Siempre está vivo; mood y action le cambian la cara y el cuerpo. */
export function MochitoFigure({ outfit, festive, groom, sleeping = false, mood, action, actionKey, onActionEnd, still, className, children }: {
  outfit?: Record<string, string>; festive?: Festive | null; groom?: Pick<Groom, "style" | "color"> | null; sleeping?: boolean;
  mood?: RigMood; action?: RigAction | null; actionKey?: number | string; onActionEnd?: (a: RigAction) => void; still?: boolean;
  className?: string; children?: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  return (
    <span data-mochito="" className={cn("relative inline-block h-full", className)}>
      <MochitoRig
        mood={mood}
        action={action}
        actionKey={actionKey}
        onActionEnd={onActionEnd}
        sleeping={sleeping}
        still={still}
        className={cn("h-full transition-[filter] duration-500", sleeping && "brightness-[0.82] saturate-[0.85]")}
        behind={outfit && <DressedImage char="mochito" outfit={outfit} part="back" follow />}
      >
        {outfit && <DressedImage char="mochito" outfit={outfit} part="front" follow />}
        {(festive || groom) && (
          <svg viewBox="0 0 100 143" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>
            <g style={{ transform: "var(--mochi-head, none)" }}>
              {groom && <GroomArt g={groom} />}
              {festive && <FestiveArt kind={festive} />}
            </g>
          </svg>
        )}
        {children}
      </MochitoRig>
      {sleeping && (
        <span aria-hidden className="pointer-events-none absolute right-[-12%] top-[38%] flex flex-col items-start font-heading font-semibold text-primary">
          {["z", "z", "Z"].map((z, i) => (
            <motion.span
              key={i}
              style={{ fontSize: `${0.7 + i * 0.25}em`, marginLeft: `${i * 0.5}em` }}
              initial={{ opacity: 0, transform: "translateY(6px)" }}
              animate={reduce ? { opacity: 0.85 } : { opacity: [0, 1, 0], transform: ["translateY(6px)", "translateY(-4px)", "translateY(-12px)"] }}
              transition={{ duration: 2.4, delay: i * 0.6, repeat: reduce ? 0 : Infinity, ease: [0.45, 0, 0.55, 1] }}
            >
              {z}
            </motion.span>
          ))}
        </span>
      )}
    </span>
  );
}
