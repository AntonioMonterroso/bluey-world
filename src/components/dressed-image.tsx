"use client";

import Image from "next/image";
import { useId } from "react";
import { ART, makeCtx, type ArtCtx } from "@/components/wardrobe-art";
import { getCharacter } from "@/lib/characters";
import { anchorsFor } from "@/lib/game/anchors";
import { parseWear, type Tweak } from "@/lib/game/outfit";
import { wearById } from "@/lib/game/wardrobe";
import { cn } from "@/lib/utils";

/** Punto de giro y tamaño de cada ranura (dónde "se apoya" la prenda). */
function pivot(slot: string | undefined, c: ArtCtx): [number, number] {
  switch (slot) {
    case "head": return [c.cx, c.top];
    case "face": return [c.ex, c.ey];
    case "neck": return [c.tx, c.tt];
    case "body": return [c.tx, c.tt + c.h / 2];
    case "hand": return [c.hr, c.hy];
    case "feet": return [c.tx, c.fy];
    default: return [c.W / 2, c.H / 2];
  }
}

/** Color propio y posición ajustada de una prenda. */
function place(id: string, t: Tweak, c: ArtCtx) {
  const [px, py] = pivot(wearById(id)?.slot, c);
  const moved = t.x || t.y || t.s !== 1 || t.r;
  return {
    transform: moved ? `translate(${t.x} ${t.y}) translate(${px} ${py}) rotate(${t.r}) scale(${t.s}) translate(${-px} ${-py})` : undefined,
    style: t.c ? ({ ["--primary" as string]: `#${t.c}` } as React.CSSProperties) : undefined,
  };
}

/** Imagen del personaje con su ropa encima (y detrás, la capa y el fondo). */
export function DressedImage({
  char,
  outfit,
  className,
  imgClassName,
  priority,
  alt,
  part,
  follow = false,
}: {
  char: string;
  outfit?: Record<string, string>;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  alt?: string;
  part?: "back" | "front";
  follow?: boolean;
}) {
  const c = getCharacter(char);
  const anchors = anchorsFor(char);
  const arts = anchors && outfit ? Object.values(outfit).map((v) => { const { id, tweak } = parseWear(v); return { id, tweak, art: ART[id] }; }).filter((x) => x.art) : [];
  const ctx = anchors ? makeCtx(anchors, c.h / c.w) : null;
  const uid = useId().replace(/:/g, "");
  const followStyle = (slot?: string): React.CSSProperties | undefined => !follow ? undefined : slot === "head" || slot === "face" ? { transform: "var(--mochi-head, none)" } : { opacity: "var(--mochi-body-o, 1)" };
  const layer = (name: "back" | "front") => {
    const items = arts.filter((x) => x.art.layer === name && !x.art.fit);
    if (!ctx || items.length === 0) return null;
    return (
      <svg
        viewBox={`0 0 ${ctx.W} ${ctx.H}`}
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        aria-hidden
      >
        {items.map((x) => <g key={x.id} style={followStyle(wearById(x.id)?.slot)}><g data-slot={wearById(x.id)?.slot} {...place(x.id, x.tweak, ctx)}>{x.art.render(ctx)}</g></g>)}
      </svg>
    );
  };

  /** La ropa que se ajusta: recortada con la silueta del dibujo y con sus líneas y sombras encima, para que se vea puesta. */
  const fitLayer = () => {
    const items = arts.filter((x) => x.art.fit || x.art.fitPart);
    if (!ctx || items.length === 0) return null;
    const body = items.map((x) => <g key={x.id} {...place(x.id, x.tweak, ctx)}>{(x.art.fitPart ?? x.art.render)(ctx)}</g>);
    return (
      <svg
        viewBox={`0 0 ${ctx.W} ${ctx.H}`}
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{ ...(follow ? { opacity: "var(--mochi-body-o, 1)" } : null), maskImage: `url(${c.src})`, WebkitMaskImage: `url(${c.src})`, maskSize: "100% 100%", WebkitMaskSize: "100% 100%", maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat" }}
        aria-hidden
      >
        <defs>
          <filter id={`w${uid}`}><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0" /></filter>
          <filter id={`i${uid}`}>
            <feColorMatrix type="saturate" values="0" />
            <feConvolveMatrix order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true" />
            <feComponentTransfer><feFuncR type="table" tableValues="1 0.1 0 0" /><feFuncG type="table" tableValues="1 0.1 0 0" /><feFuncB type="table" tableValues="1 0.1 0 0" /></feComponentTransfer>
          </filter>
          <mask id={`m${uid}`} maskUnits="userSpaceOnUse" x="0" y="0" width={ctx.W} height={ctx.H}><g filter={`url(#w${uid})`}>{body}</g></mask>
        </defs>
        {body}
        <image href={c.src} x="0" y="0" width={ctx.W} height={ctx.H} preserveAspectRatio="none" filter={`url(#i${uid})`} mask={`url(#m${uid})`} style={{ mixBlendMode: "multiply" }} opacity={0.6} />
      </svg>
    );
  };

  if (part) {
    return (
      <span data-dressed="" aria-hidden className={cn("pointer-events-none absolute inset-0", className)}>
        {part === "back" ? layer("back") : <>{fitLayer()}{layer("front")}</>}
      </span>
    );
  }

  return (
    <span data-dressed="" className={cn("relative inline-flex align-bottom", className)} style={{ aspectRatio: `${c.w} / ${c.h}` }}>
      {layer("back")}
      <Image
        src={c.src}
        alt={alt ?? c.name}
        width={c.w}
        height={c.h}
        priority={priority}
        draggable={false}
        className={cn("relative h-full w-auto select-none object-contain", imgClassName)}
      />
      {fitLayer()}
      {layer("front")}
    </span>
  );
}
