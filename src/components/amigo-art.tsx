"use client";

import { useEffect, useRef, useState } from "react";
import { AMIGOS_ART, type AmigoId, type AmigoMove } from "@/lib/amigos-art";
import { sfx } from "@/lib/sfx";
import { cn } from "@/lib/utils";

const FRAME_MS = 83;
const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";

/** Gira una parte un momento sin tocar su transform (usa la propiedad «rotate», que se suma). */
function wiggle(el: Element | null | undefined, origin: string, keys: number[], ms: number) {
  if (!(el instanceof SVGElement)) return;
  el.style.transformBox = "fill-box";
  el.style.transformOrigin = origin;
  el.animate(keys.map((d) => ({ rotate: `${d}deg` })), { duration: ms, easing: EASE });
}

/**
 * Lila, Tomás o Pepa, los amigos dibujados por piezas. Con `move` hace su animación
 * (saludar, saltar o celebrar) cada vez que cambia `run`; con `loop` la repite.
 * Parpadea solo, de vez en cuando. `unknown` lo deja en silueta, para los amigos que todavía no conoces.
 */
export function AmigoArt({ who, move: moveProp, run: runProp = 0, loop: loopProp = false, unknown = false, className }: { who: AmigoId; move?: AmigoMove; run?: number; loop?: boolean; unknown?: boolean; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const art = AMIGOS_ART[who];
  const [tap, setTap] = useState<{ move: AmigoMove; n: number } | null>(null);
  const move = tap?.move ?? moveProp;
  const run = tap ? -tap.n : runProp;
  const loop = tap ? false : loopProp;

  function touch(e: React.PointerEvent<SVGSVGElement>) {
    const svg = ref.current;
    if (!svg || unknown) return;
    const part = (e.target as Element).closest("[data-p]")?.getAttribute("data-p") ?? "";
    const q = (p: string) => svg.querySelector(`[data-p="${p}"]`);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const k = reduce ? 0.3 : 1;
    sfx("click");
    if (part.startsWith("oreja")) {
      wiggle(q(part), "50% 12%", [0, 22 * k, -14 * k, 9 * k, -5 * k, 0], 900);
    } else if (part === "cola") {
      const cola = q("cola"), torso = q("torso");
      const right = cola && torso && cola.getBoundingClientRect().left > torso.getBoundingClientRect().left;
      wiggle(cola, right ? "0% 80%" : "100% 80%", [0, 28 * k, -24 * k, 26 * k, -20 * k, 18 * k, -10 * k, 0], 1100);
    } else if (part === "nariz") {
      wiggle(q("cabeza"), "50% 90%", [0, -7 * k, -9 * k, 10 * k, 3 * k, 0], 900);
      for (const eye of [q("ojo_lejano"), q("ojo_cercano")]) if (eye instanceof SVGElement) { eye.style.transformBox = "fill-box"; eye.style.transformOrigin = "50% 50%"; eye.animate([{ scale: "1 1" }, { scale: "1 0.1", offset: 0.4 }, { scale: "1 0.1", offset: 0.6 }, { scale: "1 1" }], { duration: 700, easing: EASE }); }
    } else {
      const m: AmigoMove = part.startsWith("brazo") ? "saludar" : part === "torso" || part.startsWith("pierna") ? "saltar" : "celebrar";
      setTap((t) => ({ move: m, n: (t?.n ?? 0) + 1 }));
      wiggle(q("oreja_cercana"), "50% 12%", [0, 12 * k, -6 * k, 0], 600);
    }
  }

  useEffect(() => {
    const svg = ref.current;
    if (!svg || !move || unknown) return;
    const frames = art.moves[move];
    const parts = new Map<string, Element>();
    svg.querySelectorAll("[data-p]").forEach((el) => parts.set(el.getAttribute("data-p")!, el));
    const apply = (t: Record<string, string>) => { for (const [k, v] of Object.entries(t)) parts.get(k)?.setAttribute("transform", v); };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let i = 0;
    const id = window.setInterval(() => {
      if (i >= frames.length) {
        if (!loop) { window.clearInterval(id); apply(art.rest); if (run < 0) setTap(null); return; }
        i = 0;
      }
      apply(frames[i++]);
    }, FRAME_MS);
    return () => { window.clearInterval(id); apply(art.rest); };
  }, [art, move, run, loop, unknown]);

  useEffect(() => {
    const svg = ref.current;
    if (!svg || unknown) return;
    const eyes = [...svg.querySelectorAll<SVGGElement>('[data-p="ojo_lejano"], [data-p="ojo_cercano"]')];
    for (const e of eyes) { e.style.transformBox = "fill-box"; e.style.transformOrigin = "50% 50%"; }
    let timer = 0;
    const blink = () => eyes.forEach((e) => e.animate([{ scale: "1 1" }, { scale: "1 0.08", offset: 0.45 }, { scale: "1 1" }], { duration: 180, easing: "cubic-bezier(0.37, 0, 0.63, 1)" }));
    const next = () => {
      timer = window.setTimeout(() => {
        blink();
        if (Math.random() < 0.25) window.setTimeout(blink, 260);
        next();
      }, 2200 + Math.random() * 3800);
    };
    next();
    return () => window.clearTimeout(timer);
  }, [art, unknown]);

  return (
    <svg
      ref={ref}
      viewBox="0 0 254 364"
      className={cn("h-full w-full touch-manipulation overflow-visible", unknown && "opacity-40 [filter:brightness(0)_saturate(0)]", className)}
      aria-hidden
      onPointerDown={touch}
      dangerouslySetInnerHTML={{ __html: art.base }}
    />
  );
}
