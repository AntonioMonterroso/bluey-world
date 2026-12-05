"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { CUMPLE_ART } from "@/lib/cumple-kit-art";
import { cn } from "@/lib/utils";

// Los dibujos vectoriales del cumpleaños (design/mochito-cumple), dibujados en línea para poder mover cada pieza.

const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";
const SWAY = "cubic-bezier(0.37, 0, 0.63, 1)";

export const art = (key: string) => CUMPLE_ART[key] ?? "";
const inner = (s: string) => s.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
const prefixIds = (s: string, p: string) => s.replace(/\bid="([^"]+)"/g, `id="${p}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${p}$1)`);

const useUid = () => useId().replace(/[^a-zA-Z0-9]/g, "");

/** Pinta un dibujo (o varios trozos) con ids propios de esta instancia. */
function Raw({ html, k, u, className, ...rest }: { html: string; k: string; u: string; className?: string } & Omit<React.SVGProps<SVGGElement>, "dangerouslySetInnerHTML">) {
  return <g data-l={k} className={className} {...rest} dangerouslySetInnerHTML={{ __html: prefixIds(html, `${u}${k}-`) }} />;
}

type AnimOpts = KeyframeAnimationOptions & { origin?: [number, number] };
function play(el: Element | null | undefined, kf: Keyframe[], o: AnimOpts, reduce: boolean | null) {
  if (!el) return null;
  const e = el as SVGElement;
  if (o.origin) { e.style.transformBox = "view-box"; e.style.transformOrigin = `${o.origin[0]}px ${o.origin[1]}px`; }
  const opts: KeyframeAnimationOptions = { ...o };
  delete (opts as AnimOpts).origin;
  if (reduce) {
    const last = kf[kf.length - 1];
    if (opts.iterations === Infinity) return null;
    return e.animate([{ opacity: last.opacity ?? 1 }], { duration: 120, fill: opts.fill ?? "both" });
  }
  return e.animate(kf, { easing: EASE, fill: "both", ...opts });
}
const pivotOf = (el: Element | null): [number, number] => {
  const v = el?.getAttribute("data-pivot")?.split(/\s+/).map(Number);
  return v && v.length === 2 && v.every(Number.isFinite) ? [v[0], v[1]] : [160, 160];
};
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ── Mochito en la fiesta (poses clave de su kit) ───────────────────

export type KitPose = "soplar" | "abrir" | "saltar";
const POSES: Record<KitPose, string[]> = {
  soplar: [1, 2, 3].map((i) => `04_mochito/mochito_soplando_0${i}`),
  abrir: [1, 2, 3].map((i) => `04_mochito/mochito_abriendo_regalo_0${i}`),
  saltar: [1, 2, 3, 4, 5, 6, 7, 8].map((i) => `04_mochito/mochito_saltando_gorro_0${i}`),
};
const NUM = /-?\d*\.?\d+(?:e[-+]?\d+)?/gi;
const G_TRANSFORM = /<g[^>]*\bid="([^"]+)"[^>]*\btransform="([^"]+)"/g;

/** Mochito con su gorro haciendo una pose del kit. «saltar» interpola los 8 cuadros; los demás pasan cuadro por cuadro. */
export function KitMochito({ pose, run = 0, loop = false, onDone, className, label }: { pose: KitPose; run?: number | string; loop?: boolean; onDone?: () => void; className?: string; label?: string }) {
  const u = useUid();
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const keys = POSES[pose];
  const ref = useRef<SVGGElement>(null);
  const done = useRef(onDone);
  useEffect(() => { done.current = onDone; }, [onDone]);

  useEffect(() => {
    let alive = true;
    const keys = POSES[pose];
    const finish = () => { if (alive) done.current?.(); };
    if (pose !== "saltar") {
      const step = pose === "soplar" ? 200 : 320;
      (async () => {
        setI(0);
        if (reduce) { setI(keys.length - 1); await sleep(600); finish(); return; }
        for (let k = 1; k < keys.length; k++) { await sleep(step); if (!alive) return; setI(k); }
        await sleep(pose === "soplar" ? 600 : 800);
        finish();
      })();
      return () => { alive = false; };
    }
    const g = ref.current;
    if (!g || reduce) { const t = setTimeout(finish, 600); return () => { alive = false; clearTimeout(t); }; }
    const frames = keys.map((k) => new Map([...art(k).matchAll(G_TRANSFORM)].map((m) => [m[1], (m[2].match(NUM) ?? []).map(Number)] as const)));
    const tpl = new Map([...art(keys[0]).matchAll(G_TRANSFORM)].map((m) => [m[1], m[2].replace(NUM, "§")] as const));
    const els = [...tpl.keys()].map((id) => [id, g.querySelector(`[id="${u}k-${id}"]`)] as const);
    const per = 120, total = per * frames.length * 2;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.max(0, loop ? now - t0 : Math.min(now - t0, total));
      const f = (t / per) % frames.length;
      const a = Math.floor(f), b = (a + 1) % frames.length, w = f - a;
      for (const [id, el] of els) {
        const A = frames[a].get(id), B = frames[b].get(id);
        if (!el || !A || !B || A.length !== B.length) continue;
        let n = 0;
        el.setAttribute("transform", tpl.get(id)!.replace(/§/g, () => { const v = A[n] + (B[n] - A[n]) * w; n++; return v.toFixed(2); }));
      }
      if (!alive) return;
      if (loop || t < total) raf = requestAnimationFrame(tick);
      else finish();
    };
    raf = requestAnimationFrame(tick);
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, [pose, run, loop, reduce, u]);

  return (
    <svg viewBox="-35 -155 330 525" className={cn("h-full w-auto overflow-visible", className)} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {pose === "saltar"
        ? <g ref={ref} dangerouslySetInnerHTML={{ __html: prefixIds(inner(art(keys[0])), `${u}k-`) }} />
        : keys.map((k, n) => <g key={k} display={n === i ? "inline" : "none"} dangerouslySetInnerHTML={{ __html: prefixIds(inner(art(k)), `${u}f${n}-`) }} />)}
    </svg>
  );
}

/** El gorro de fiesta del kit, en las coordenadas del rig (lienzo 254×364 → 100×143). Va dentro del grupo que sigue la cabeza. */
export function KitHat({ kind = "gorro" }: { kind?: "gorro" | "corona" }) {
  const u = useUid();
  const key = kind === "corona" ? "04_mochito/corona" : "04_mochito/gorro_fiesta";
  return <g transform={`scale(${100 / 254} ${143 / 364})`} dangerouslySetInnerHTML={{ __html: prefixIds(inner(art(key)), `${u}h-`) }} />;
}

// ── El pastel ───────────────────────────────────────────────────────

export const KIT_FLAVORS = ["vainilla", "chocolate", "fresa"] as const;
export const KIT_FROSTINGS = ["blanco", "rosa", "azul", "amarillo"] as const;
export const KIT_TOPS = ["chispas", "fresas", "estrellas", "cereza", "letrero"] as const;
const CANDLE_COLORS = ["#A8D8EC", "#F5A7B3", "#FDEB94", "#B9E3A8", "#D9C2F0"];
const TOP_RX = [0, 112, 78, 48];

export interface KitCakeProps {
  cake?: { flavor?: string; frosting?: string; top?: string; tiers?: number };
  name?: string;
  candles?: number;
  lit?: boolean[];
  /** Cambia este valor para que el pastel se arme otra vez (los pisos caen). */
  build?: number | string;
  onCandle?: (i: number) => void;
  className?: string;
  label?: string;
}

/** El pastel armado con los dibujos del kit: pisos, betún que escurre, adorno, velas con llama viva y humo al apagarse. */
export function KitCake({ cake, name, candles = 0, lit = [], build, onCandle, className, label }: KitCakeProps) {
  const u = useUid();
  const reduce = useReducedMotion();
  const svg = useRef<SVGSVGElement>(null);
  const tiers = Math.min(3, Math.max(1, cake?.tiers ?? 2));
  const flavor = KIT_FLAVORS.includes(cake?.flavor as never) ? cake!.flavor : "vainilla";
  const frosting = KIT_FROSTINGS.includes(cake?.frosting as never) ? cake!.frosting : "blanco";
  const top = KIT_TOPS.includes(cake?.top as never) ? cake!.top : "";
  const sign = top === "letrero";
  const base = 225 - (tiers - 1) * 60;
  const off = (3 - tiers) * 60;
  const [frame, setFrame] = useState(0);
  const [smoke, setSmoke] = useState<Record<number, number>>({});
  const prev = useRef<boolean[]>(lit);

  const n = Math.max(0, candles);
  const rx = TOP_RX[tiers] * (sign ? 0.5 : 0.82);
  const shift = sign ? TOP_RX[tiers] * 0.25 : 0;
  const rows = n > 4 ? 2 : 1;
  const cols = Math.ceil(n / rows);
  const scale = n <= 1 ? 1 : Math.max(0.5, Math.min(0.85, (rx * 2) / (cols * 15)));
  const slots = Array.from({ length: n }, (_, i) => {
    if (n === 1) return { x: sign ? TOP_RX[tiers] * 0.7 : 0, y: 0 };
    const row = rows === 2 ? i % 2 : 0;
    const inRow = rows === 2 ? (row === 0 ? Math.ceil(n / 2) : Math.floor(n / 2)) : n;
    const k = rows === 2 ? Math.floor(i / 2) : i;
    const span = rx * (row === 0 ? 1 : 0.82);
    const x = inRow === 1 ? 0 : -span + (2 * span * k) / (inRow - 1);
    return { x: x + shift, y: rows === 2 ? (row === 0 ? -7 : 6) : -Math.abs(Math.sin((i / Math.max(1, n - 1)) * Math.PI)) * 4 };
  });
  const order = slots.map((_, i) => i).sort((a, b) => slots[a].y - slots[b].y);
  const xs = slots.map((p) => p.x);
  const candleAt = (i: number) => `translate(${slots[i].x} ${slots[i].y}) translate(160 ${base}) scale(${scale}) translate(-160 ${-base})`;
  const anyLit = lit.some(Boolean);

  useEffect(() => {
    if (!anyLit || reduce) return;
    const t = setInterval(() => setFrame((f) => (f + 1) % 6), 110);
    return () => clearInterval(t);
  }, [anyLit, reduce]);

  useEffect(() => {
    const out = lit.map((on, i) => (prev.current[i] && !on ? i : -1)).filter((i) => i >= 0);
    prev.current = lit;
    if (out.length === 0 || reduce) return;
    let alive = true;
    (async () => {
      for (let k = 0; k < 4; k++) {
        if (!alive) return;
        setSmoke((s) => ({ ...s, ...Object.fromEntries(out.map((i) => [i, k + 1])) }));
        await sleep(150);
      }
      if (alive) setSmoke((s) => Object.fromEntries(Object.entries(s).filter(([i]) => !out.includes(Number(i)))));
    })();
    return () => { alive = false; };
  }, [lit, reduce]);

  useEffect(() => {
    const root = svg.current;
    if (!root || build === undefined || reduce) return;
    const q = (k: string) => root.querySelector(`[data-l="${k}"]`);
    let alive = true;
    const anims: (Animation | null)[] = [];
    const hide = (el: Element | null) => anims.push(play(el, [{ opacity: 0 }], { duration: 1 }, false));
    for (let i = 1; i <= tiers; i++) hide(q(`p${i}`));
    hide(q("adorno")); hide(q("velas"));
    (async () => {
      anims.push(play(q("plato"), [{ opacity: 0, transform: "scale(0.95)" }, { opacity: 1, transform: "scale(1)" }], { duration: 260, origin: [160, 290] }, false));
      await sleep(140);
      for (let i = 1; i <= tiers; i++) {
        if (!alive) return;
        const y = 281 - (i - 1) * 60;
        anims.push(play(q(`p${i}`), [{ opacity: 0, transform: "translateY(-240px)" }, { opacity: 1, transform: "translateY(0px)", offset: 0.7 }, { opacity: 1, transform: "translateY(0px)" }], { duration: 560 }, false));
        await sleep(390);
        anims.push(play(q(`p${i}`), [{ transform: "scale(1.03, 0.94)" }, { transform: "scale(1, 1)" }], { duration: 220, origin: [160, y] }, false));
        anims.push(play(q(`b${i}`), [{ transform: "scaleY(0.35)", opacity: 0.4 }, { transform: "scaleY(1)", opacity: 1 }], { duration: 420, origin: [160, y - 56] }, false));
        await sleep(130);
      }
      if (!alive) return;
      const ad = q("adorno");
      anims.push(play(ad, [{ opacity: 1 }], { duration: 1 }, false));
      const bits = ad ? [...ad.querySelectorAll(":scope > g > g > g")] : [];
      const list = bits.length ? bits : ad ? [...ad.children] : [];
      list.forEach((b, k) => anims.push(play(b, [{ opacity: 0, transform: "translateY(-90px)" }, { opacity: 1, transform: "translateY(0px)", offset: 0.75 }, { opacity: 1, transform: "translateY(-6px)", offset: 0.87 }, { opacity: 1, transform: "translateY(0px)" }], { duration: 520, delay: k * 45 }, false)));
      await sleep(380 + list.length * 45);
      if (!alive) return;
      anims.push(play(q("velas"), [{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "translateY(0px)" }], { duration: 320 }, false));
    })();
    return () => { alive = false; anims.forEach((a) => { if (a && a.playState !== "finished") a.finish(); }); };
  }, [build, tiers, flavor, frosting, top, reduce]);

  const anchor = sign ? (art(`01_pasteles/letrero_piso_${tiers}`).match(/data-text-anchor="([\d.]+) ([\d.]+)"/) ?? []).slice(1).map(Number) : [];
  const label2 = label ?? `Pastel de ${tiers} ${tiers === 1 ? "piso" : "pisos"}${n ? ` con ${n} ${n === 1 ? "vela" : "velas"}` : ""}`;

  return (
    <span className={cn("relative block h-full w-full", className)}>
      <svg ref={svg} viewBox="20 0 280 320" className="h-full w-full overflow-visible" role="img" aria-label={label2}>
        <Raw u={u} k="plato" html={inner(art("01_pasteles/plato"))} />
        {Array.from({ length: tiers }, (_, k) => k + 1).map((i) => (
          <g key={`${i}${flavor}${frosting}`} data-l={`p${i}`}>
            <Raw u={u} k={`r${i}`} html={inner(art(`01_pasteles/relleno_${flavor}_piso_${i}`))} />
            <Raw u={u} k={`b${i}`} html={inner(art(`01_pasteles/escurrido_${frosting}_piso_${i}`))} />
          </g>
        ))}
        {top && (
          <g data-l="adorno" key={`a${top}${tiers}`}>
            <Raw u={u} k="ad" html={inner(art(`01_pasteles/${top}_piso_${tiers}`))} />
            {sign && <text x={anchor[0]} y={anchor[1]} textAnchor="middle" dominantBaseline="middle" fontSize={(name?.length ?? 0) > 8 ? 13 : 17} fontWeight={800} fill="#80501F" className="font-heading">{(name ?? "").slice(0, 12)}</text>}
          </g>
        )}
        <g data-l="velas">
          {order.map((i) => (
            <g key={i} transform={candleAt(i)}>
              <g dangerouslySetInnerHTML={{ __html: prefixIds(inner(art(`01_pasteles/vela_piso_${tiers}`)).replace(/#A8D8EC/g, CANDLE_COLORS[i % CANDLE_COLORS.length]), `${u}v${i}-`) }} />
              <g transform={`translate(0 ${off})`}>
                {lit[i] && <g dangerouslySetInnerHTML={{ __html: prefixIds(inner(art(`01_pasteles/llama_0${((frame + i * 2) % 6) + 1}`)), `${u}l${i}-`) }} />}
                {!lit[i] && smoke[i] && <g dangerouslySetInnerHTML={{ __html: prefixIds(inner(art(`01_pasteles/humo_0${smoke[i]}`)), `${u}h${i}-`) }} />}
              </g>
            </g>
          ))}
        </g>
      </svg>
      {onCandle && n > 0 && (() => {
        const left = Math.min(...xs), right = Math.max(...xs);
        const toPct = (x: number) => ((160 + x - 20) / 280) * 100;
        const litLeft = lit.filter(Boolean).length;
        return (
          <button type="button" disabled={litLeft === 0} aria-label={`Soplar una velita (quedan ${litLeft} encendidas)`}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              const px = e.detail === 0 ? 0.5 : (e.clientX - r.left) / Math.max(1, r.width);
              const x = left + px * (right - left);
              const pick = lit.map((on, i) => (on ? i : -1)).filter((i) => i >= 0).sort((a, b) => Math.abs(xs[a] - x) - Math.abs(xs[b] - x))[0];
              if (pick !== undefined) onCandle(pick);
            }}
            className="absolute min-h-11 min-w-11 -translate-x-1/2 rounded-3xl disabled:cursor-default"
            style={{ left: `${(toPct(left) + toPct(right)) / 2}%`, width: `${Math.max(16, toPct(right) - toPct(left) + 12)}%`, top: `${((base - 78 * scale - 14) / 320) * 100}%`, height: `${((78 * scale + 22) / 320) * 100}%` }} />
        );
      })()}
    </span>
  );
}

// ── Cajas de regalo (vista 360) ────────────────────────────────────

export const KIT_BOXES = ["01_rayas", "02_lunares", "03_estrellas", "04_huellitas", "05_cuadros", "06_corazones", "07_dorado"] as const;
export const BOX_ANGLES = ["00_frente", "45_tres_cuartos", "90_lateral", "135_tres_cuartos_trasero", "180_atras", "225_tres_cuartos_trasero", "270_lateral", "315_tres_cuartos"] as const;
export type BoxPhase = "closed" | "shake" | "pull" | "lift" | "gone";
const boxOf = (day: number) => KIT_BOXES[Math.min(Math.max(day, 1), KIT_BOXES.length) - 1];
const BOX_VIEW = "40 70 240 220";

/** La caja del día. Cerrada se puede ver desde 8 lados (`angle` 0–7); al abrirla gira al frente, se sacude, se desata el moño, se van los listones y salta la tapa. */
export function KitBox({ day, phase = "closed", angle = 0, className }: { day: number; phase?: BoxPhase; angle?: number; className?: string }) {
  const u = useUid();
  const reduce = useReducedMotion();
  const svg = useRef<SVGSVGElement>(null);
  const box = boxOf(day);
  const view = phase === "closed" ? BOX_ANGLES[((angle % 8) + 8) % 8] : BOX_ANGLES[0];

  useEffect(() => {
    const root = svg.current;
    if (!root) return;
    const q = (id: string) => root.querySelector(`[id="${u}c-${id}"]`);
    const anims: (Animation | null)[] = [];
    if (phase === "closed") root.querySelectorAll("g").forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
    if (phase === "shake") anims.push(play(root.querySelector('[data-l="cuerpo"]'), [0, -6, 6, -5, 4, -2, 0].map((d) => ({ transform: `rotate(${d}deg)` })), { duration: 500, origin: [160, 250], easing: SWAY }, reduce));
    if (phase === "pull") {
      anims.push(play(q("mono"), [{ rotate: "0deg", scale: "1", opacity: 1 }, { rotate: "-14deg", scale: "1.08", opacity: 1, offset: 0.3 }, { rotate: "10deg", scale: "1", opacity: 1, offset: 0.55 }, { rotate: "24deg", scale: "0.95", opacity: 0, translate: "30px -50px" }], { duration: 360, origin: [160, 122] }, reduce));
      anims.push(play(q("liston_horizontal"), [{ translate: "0px 0px", opacity: 1 }, { translate: "150px 0px", opacity: 0 }], { duration: 320, delay: 80 }, reduce));
      anims.push(play(q("liston_vertical"), [{ translate: "0px 0px", opacity: 1 }, { translate: "0px 40px", opacity: 0 }], { duration: 320, delay: 80 }, reduce));
      anims.push(play(q("liston_tapa"), [{ opacity: 1 }, { opacity: 0 }], { duration: 240, delay: 80 }, reduce));
    }
    if (phase === "lift" || phase === "gone") {
      for (const id of ["mono", "liston_horizontal", "liston_vertical", "liston_tapa"]) anims.push(play(q(id), [{ opacity: 0 }], { duration: 1 }, true));
      anims.push(play(q("ensamble_tapa"), [{ translate: "0px 0px", rotate: "0deg", opacity: 1 }, { translate: "0px -70px", rotate: "-14deg", opacity: phase === "gone" ? 0 : 1 }], { duration: 380, origin: [87, 156] }, reduce));
    }
    return () => { void anims; };
  }, [phase, reduce, u, view]);

  return (
    <svg ref={svg} viewBox={BOX_VIEW} className={cn("h-full w-full overflow-visible", className)} aria-hidden>
      <g data-l="cuerpo" opacity={phase === "gone" ? 0 : 1} style={{ transition: "opacity 300ms" }}>
        <Raw key={view} u={u} k="c" html={inner(art(`360/01_regalos/${box}/${view}/cerrada`))} />
      </g>
    </svg>
  );
}

/** La caja ya abierta, vista por dentro; `children` sale de adentro. */
export function KitBoxOpen({ day, className, children }: { day: number; className?: string; children?: React.ReactNode }) {
  const u = useUid();
  return (
    <svg viewBox="40 20 240 270" className={cn("h-full w-full overflow-visible", className)} aria-hidden>
      <Raw u={u} k="abierta" html={inner(art(`360/01_regalos/${boxOf(day)}/00_frente/abierta`))} />
      {children}
    </svg>
  );
}

/** El montón de regalos: van cayendo uno por uno. */
export function KitPile({ className, label }: { className?: string; label?: string }) {
  const u = useUid();
  const reduce = useReducedMotion();
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const root = svg.current;
    if (!root || reduce) return;
    const gs = [...root.querySelectorAll(`[id^="${u}m-regalo_"]`)];
    const as = gs.map((g, k) => play(g, [{ translate: "0px -60px", opacity: 0 }, { translate: "0px 0px", opacity: 1 }], { duration: 480, delay: 80 + k * 60 }, false));
    return () => as.forEach((a) => a?.finish());
  }, [u, reduce]);
  return (
    <svg ref={svg} viewBox="0 -35 630 430" className={cn("h-full w-full overflow-visible", className)} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <Raw u={u} k="m" html={inner(art("360/03_montones/monton_00_frente"))} />
    </svg>
  );
}

/** Lluvia de confeti del kit: 4 cuadros que pasan una vez. */
export function KitConfettiRain({ run, className }: { run: number | string; className?: string }) {
  const u = useUid();
  const reduce = useReducedMotion();
  const [k, setK] = useState(-1);
  useEffect(() => {
    if (reduce) return;
    let alive = true;
    (async () => { for (let i = 0; i < 4; i++) { if (!alive) return; setK(i); await sleep(130); } if (alive) setK(-1); })();
    return () => { alive = false; };
  }, [run, reduce]);
  if (k < 0) return null;
  return <svg viewBox="0 0 320 320" className={cn("pointer-events-none h-full w-full overflow-visible", className)} aria-hidden><Raw u={u} k={`c${k}`} html={inner(art(`03_fiesta/confeti_lluvia_0${k + 1}`))} /></svg>;
}

// ── Fiesta ──────────────────────────────────────────────────────────

export const KIT_BALLOONS = ["rojo", "amarillo", "azul", "verde", "rosa", "lila"] as const;

/** Un globo que flota con su hilo. */
export function KitBalloon({ color, float = true, index = 0, className }: { color: string; float?: boolean; index?: number; className?: string }) {
  const u = useUid();
  const reduce = useReducedMotion();
  const g = useRef<SVGGElement>(null);
  const c = KIT_BALLOONS.includes(color as never) ? color : "rojo";
  useEffect(() => {
    if (!float || reduce || !g.current) return;
    const a = play(g.current, [{ transform: "translateY(0px) rotate(-3deg)" }, { transform: "translateY(-14px) rotate(3deg)" }], { duration: 2400 + index * 230, iterations: Infinity, direction: "alternate", easing: SWAY, delay: -index * 400, origin: [160, 300], fill: "none" }, false);
    return () => a?.cancel();
  }, [float, index, reduce]);
  return (
    <svg viewBox="70 0 180 320" className={cn("h-full w-auto overflow-visible", className)} aria-hidden>
      <g ref={g}>
        <Raw u={u} k="g" html={inner(art(`03_fiesta/globo_${c}`))} />
      </g>
    </svg>
  );
}

/** La guirnalda «FELIZ CUMPLE»: cada banderita se columpia. `shown` cuántas letras ya están colgadas (11 = todas). */
export function KitGarland({ shown = 11, className }: { shown?: number; className?: string }) {
  const u = useUid();
  const reduce = useReducedMotion();
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const root = svg.current;
    if (!root) return;
    const flags = [...root.querySelectorAll('[id*="banderita_"]')];
    flags.forEach((f, k) => { (f as SVGElement).style.opacity = k < shown ? "1" : "0"; });
    if (reduce) return;
    const as = flags.map((f, k) => play(f, [{ transform: "rotate(-5deg)" }, { transform: "rotate(5deg)" }], { duration: 1400, iterations: Infinity, direction: "alternate", easing: SWAY, delay: -k * 120, origin: pivotOf(f), fill: "none" }, false));
    return () => as.forEach((a) => a?.cancel());
  }, [shown, reduce]);
  return <svg ref={svg} viewBox="0 70 320 80" className={cn("h-auto w-full overflow-visible", className)} role="img" aria-label="Guirnalda FELIZ CUMPLE"><Raw u={u} k="gu" html={inner(art("03_fiesta/guirnalda_feliz_cumple"))} /></svg>;
}

/** La piñata (estrella o burrito): se columpia, se rompe en 4 cuadros según los golpes y suelta los dulces. */
export function KitPinata({ shape = "estrella", hits = 0, max = 4, swing = true, className }: { shape?: string; hits?: number; max?: number; swing?: boolean; className?: string }) {
  const u = useUid();
  const reduce = useReducedMotion();
  const svg = useRef<SVGSVGElement>(null);
  const burro = shape === "burrito";
  const stage = hits <= 0 ? 0 : hits >= max ? 4 : Math.min(3, Math.ceil((hits / max) * 3));
  const key = burro
    ? `360/02_fiesta/pinata/00_frente/${stage === 0 ? "entera" : `rotura_0${stage}`}`
    : stage === 0 ? "03_fiesta/pinata_entera" : `03_fiesta/pinata_rompiendo_0${stage}`;
  const prevHits = useRef(hits);
  useEffect(() => {
    const root = svg.current;
    if (!root) return;
    const anims: (Animation | null)[] = [];
    if (hits > prevHits.current) anims.push(play(root.querySelector('[data-l="palo"]'), [{ opacity: 0, transform: "rotate(40deg)" }, { opacity: 1, transform: "rotate(-30deg)", offset: 0.6 }, { opacity: 0, transform: "rotate(-34deg)" }], { duration: 420, origin: [79, 255] }, reduce));
    prevHits.current = hits;
    if (stage === 4) {
      root.querySelectorAll('[id*="dulce_"]').forEach((d, k) => anims.push(play(d, [{ opacity: 0, translate: "0px -120px" }, { opacity: 1, translate: "0px 0px" }], { duration: 560, delay: 120 + k * 50 }, reduce)));
    } else if (swing && !reduce) {
      anims.push(play(root.querySelector('[data-l="pin"]'), [{ transform: "rotate(-4deg)" }, { transform: "rotate(4deg)" }], { duration: 1600, iterations: Infinity, direction: "alternate", easing: SWAY, origin: [160, 10], fill: "none" }, false));
    }
    return () => anims.forEach((a) => { if (a && a.effect?.getTiming().iterations === Infinity) a.cancel(); });
  }, [hits, stage, swing, reduce]);
  return (
    <svg ref={svg} viewBox="0 0 320 320" className={cn("h-full w-full overflow-visible", className)} aria-hidden>
      <g data-l="pin" key={key}><Raw u={u} k={`p${stage}`} html={inner(art(key))} /></g>
      {stage === 4 && !burro && <g transform="translate(16 170) scale(0.9)"><Raw u={u} k="dulces" html={inner(art("03_fiesta/dulces"))} /></g>}
      <Raw u={u} k="palo" html={inner(art("03_fiesta/palo"))} style={{ opacity: 0 }} />
    </svg>
  );
}

/** El trofeo de cumpleaños con su brillo. */
export function KitTrophy({ className }: { className?: string }) {
  const u = useUid();
  const reduce = useReducedMotion();
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const b = svg.current?.querySelector(`[id="${u}t-brillo"]`);
    if (!b || reduce) return;
    const a = play(b, [{ opacity: 0.25, scale: "0.95" }, { opacity: 1, scale: "1.05" }], { duration: 900, iterations: Infinity, direction: "alternate", easing: SWAY, origin: pivotOf(b), fill: "none" }, false);
    return () => a?.cancel();
  }, [u, reduce]);
  return <svg ref={svg} viewBox="40 20 240 290" className={cn("h-full w-full overflow-visible", className)} aria-hidden><Raw u={u} k="t" html={inner(art("360/02_fiesta/trofeo/00_frente/trofeo"))} /></svg>;
}
