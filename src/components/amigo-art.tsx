"use client";

import { useEffect, useRef } from "react";
import { AMIGOS_ART, type AmigoId, type AmigoMove } from "@/lib/amigos-art";
import { cn } from "@/lib/utils";

const FRAME_MS = 83;

/**
 * Lila, Tomás o Pepa, los amigos dibujados por piezas. Con `move` hace su animación
 * (saludar, saltar o celebrar) cada vez que cambia `run`; con `loop` la repite.
 * Parpadea solo, de vez en cuando. `unknown` lo deja en silueta, para los amigos que todavía no conoces.
 */
export function AmigoArt({ who, move, run = 0, loop = false, unknown = false, className }: { who: AmigoId; move?: AmigoMove; run?: number; loop?: boolean; unknown?: boolean; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const art = AMIGOS_ART[who];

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
        if (!loop) { window.clearInterval(id); apply(art.rest); return; }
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
      className={cn("h-full w-full overflow-visible", unknown && "opacity-40 [filter:brightness(0)_saturate(0)]", className)}
      aria-hidden
      dangerouslySetInnerHTML={{ __html: art.base }}
    />
  );
}
