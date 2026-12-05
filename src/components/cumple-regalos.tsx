"use client";

import { createPortal } from "react-dom";
import Image from "next/image";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Coins, X } from "lucide-react";
import { DressedImage } from "@/components/dressed-image";
import { HouseArt, type House } from "@/components/mochito-house";
import { StickerArt } from "@/components/mochito-stickers";
import { ThingArt } from "@/components/mochito-things";
import { PuppyArt } from "@/components/puppy-art";
import { asset } from "@/lib/base";
import { GIFTS, PARTY_OUTFIT, WEEK, shelf, type CumpleState, type GiftItem } from "@/lib/cumple";
import { openGift, saveCumplePhoto, wearPartyOutfit } from "@/lib/cumple-actions";
import { wearById } from "@/lib/game/wardrobe";
import { FRIENDS } from "@/lib/mochito-play";
import { STICKERS } from "@/lib/mochito-stickers";
import { sfx } from "@/lib/sfx";
import { cn } from "@/lib/utils";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const CONFETTI_C = ["#d6453d", "#f6c744", "#3f74c4", "#4a9a5b", "#ef7fa6", "#8a63c9"];
const btn = "min-h-11 rounded-2xl px-5 text-sm font-semibold active:scale-[0.97]";
export const CREDIT = "Dibujos de regalos y fiesta: Fluent Emoji © Microsoft Corporation, licencia MIT";

/** Un dibujo de Fluent Emoji de public/regalos. */
export function Fluent({ name, className, alt = "" }: { name: string; className?: string; alt?: string }) {
  return <Image src={asset(`/regalos/${name}.svg`)} alt={alt} width={32} height={32} unoptimized draggable={false} className={cn("select-none", className)} />;
}

/** Confeti que cae una vez. Con movimiento reducido, solo aparece quieto. */
export function Confetti({ pieces = 36 }: { pieces?: number }) {
  const reduce = useReducedMotion();
  const bits = useMemo(() => Array.from({ length: pieces }, (_, i) => ({ x: (i * 37) % 100, d: (i % 7) * 0.12, r: (i * 53) % 360, c: CONFETTI_C[i % CONFETTI_C.length], w: 6 + (i % 3) * 2 })), [pieces]);
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {bits.map((b, i) => (
        <motion.span key={i} className="absolute top-0 block rounded-sm" style={{ left: `${b.x}%`, width: b.w, height: b.w * 1.6, background: b.c }}
          initial={reduce ? { opacity: 0 } : { opacity: 1, transform: `translateY(-20px) rotate(${b.r}deg)` }}
          animate={reduce ? { opacity: 0.9, transform: `translateY(${20 + ((i * 29) % 70)}%) rotate(${b.r}deg)` } : { opacity: [1, 1, 0], transform: [`translateY(-20px) rotate(${b.r}deg)`, `translateY(320px) rotate(${b.r + 360}deg)`] }}
          transition={reduce ? { duration: 0.3 } : { duration: 2.4, delay: b.d, ease: EASE_OUT }} />
      ))}
    </div>
  );
}

// ── Las cajas ───────────────────────────────────────────────────────

type Pattern = "dots" | "stripes" | "stars" | "hearts" | "zigzag" | "confetti" | "sparkle";
/** Una caja distinta para cada día: papel, listón, moño y tamaño. */
export const BOXES: { body: string; lid: string; ribbon: string; bow: string; pattern: Pattern; size: number; paper: string }[] = [
  { body: "#7fd1ae", lid: "#5fbf94", ribbon: "#f8312f", bow: "#f8312f", pattern: "dots", size: 0.72, paper: "verde con puntitos" },
  { body: "#c3aaf5", lid: "#9a7ee0", ribbon: "#fcd53f", bow: "#ffb02e", pattern: "stripes", size: 0.76, paper: "lila con rayas" },
  { body: "#8fd0f7", lid: "#4fa8e0", ribbon: "#ef7fa6", bow: "#e0467a", pattern: "stars", size: 0.8, paper: "celeste con estrellas" },
  { body: "#f9b8d2", lid: "#ef7fa6", ribbon: "#ffffff", bow: "#ffffff", pattern: "hearts", size: 0.84, paper: "rosa con corazones" },
  { body: "#ffc46b", lid: "#f59a2c", ribbon: "#3f74c4", bow: "#3f74c4", pattern: "zigzag", size: 0.88, paper: "naranja en zigzag" },
  { body: "#a5dc86", lid: "#6ab04c", ribbon: "#ca0b4a", bow: "#f8312f", pattern: "confetti", size: 0.94, paper: "verde con confeti" },
  { body: "#fcd53f", lid: "#ffb02e", ribbon: "#ca0b4a", bow: "#f8312f", pattern: "sparkle", size: 1, paper: "dorado y brillante" },
];

const BODY = "M24.8881 30H7.11191C5.94084 30 5 29.0705 5 27.9136V15L15.8771 11.9399L27 15V27.9136C27 29.0606 26.0592 30 24.8881 30Z";
const BOW = "M27 5.84722C27 2.46288 22.9547 0.740668 20.5335 3.08368L16 7.47933L11.4665 3.08368C9.04531 0.730655 5 2.46288 5 5.84722C5 7.03876 5.95655 8 7.14223 8L16 10.1696L24.8578 8C26.0435 7.98999 27 7.02874 27 5.84722Z";
const LID = "M27.6615 8H4.33845C3.5993 8 3 8.60086 3 9.34192V13.6581C3 14.3991 3.5993 15 4.33845 15H27.6615C28.4007 15 29 14.3991 29 13.6581V9.34192C29 8.60086 28.4007 8 27.6615 8Z";
const KNOT = "M16.0049 3C14.3443 3 13 4.36912 13 6.0604V8H19V6.0604C19.0098 4.36912 17.6655 3 16.0049 3Z";

function PatternArt({ p }: { p: Pattern }) {
  const w = "#ffffff";
  switch (p) {
    case "dots": return <g fill={w} opacity="0.55">{[[8, 18], [11, 23], [8, 28], [22, 18], [25, 23], [22, 28]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.1" />)}</g>;
    case "stripes": return <g stroke={w} strokeWidth="1.2" opacity="0.5">{[4, 9, 14, 19, 24, 29].map((x) => <path key={x} d={`M${x} 14 L${x - 6} 31`} />)}</g>;
    case "stars": return <g fill="#fff6c9" opacity="0.9">{[[8.5, 19], [23, 21], [9, 26.5], [24, 27.5]].map(([x, y]) => <path key={`${x}`} d={`M${x} ${y - 1.8}l.55 1.2 1.3.15-.95.9.25 1.3-1.15-.65-1.15.65.25-1.3-.95-.9 1.3-.15z`} />)}</g>;
    case "hearts": return <g fill="#e0467a" opacity="0.6">{[[8.5, 19.5], [23.5, 20], [9, 26.5], [23, 27]].map(([x, y]) => <path key={`${x}`} d={`M${x} ${y + 1.2}c-2-1.3-2.4-2.8-1.4-3.4.6-.4 1.2-.1 1.4.4.2-.5.8-.8 1.4-.4 1 .6.6 2.1-1.4 3.4z`} />)}</g>;
    case "zigzag": return <g stroke={w} strokeWidth="1" fill="none" opacity="0.6">{[19, 24, 28.5].map((y) => <path key={y} d={`M4 ${y} l2-2 2 2 2-2 2 2 2-2 2 2 2-2 2 2 2-2 2 2 2-2 2 2`} />)}</g>;
    case "confetti": return <g opacity="0.85">{Array.from({ length: 10 }, (_, i) => <rect key={i} x={6 + ((i * 7) % 20)} y={17 + ((i * 5) % 11)} width="1.6" height="0.8" rx="0.3" fill={CONFETTI_C[i % 6]} transform={`rotate(${(i * 50) % 180} ${7 + ((i * 7) % 20)} ${17 + ((i * 5) % 11)})`} />)}</g>;
    case "sparkle": return <g fill="#fff8d6" opacity="0.95">{[[8.5, 20], [23.5, 19], [9.5, 27], [22.5, 26.5]].map(([x, y]) => <path key={`${x}`} d={`M${x} ${y - 2}q.3 1.7 2 2-1.7.3-2 2-.3-1.7-2-2 1.7-.3 2-2z`} />)}</g>;
  }
}

/** La caja de regalo del día (con su tapa y su moño aparte para poder abrirla). */
export function GiftBoxArt({ day, phase = "closed", className }: { day: number; phase?: "closed" | "shake" | "pull" | "lift" | "gone"; className?: string }) {
  const b = BOXES[Math.min(Math.max(day, 1), BOXES.length) - 1];
  const reduce = useReducedMotion();
  const clip = `gb${useId().replace(/:/g, "")}`;
  const pulled = phase === "pull" || phase === "lift" || phase === "gone";
  const lifted = phase === "lift" || phase === "gone";
  const t = (d: number) => ({ duration: reduce ? 0.2 : d, ease: EASE_OUT });
  const piece = { transformBox: "fill-box" as const, transformOrigin: "50% 100%" };
  return (
    <motion.svg viewBox="0 -4 32 36" className={cn("h-full w-full overflow-visible", className)} aria-hidden
      animate={phase === "shake" && !reduce ? { transform: ["rotate(0deg)", "rotate(-7deg)", "rotate(6deg)", "rotate(-4deg)", "rotate(3deg)", "rotate(0deg)"] } : { transform: "rotate(0deg)" }}
      transition={t(0.5)} style={{ transformOrigin: "50% 90%" }}>
      <defs><clipPath id={clip}><path d={BODY} /></clipPath></defs>
      <motion.g animate={{ opacity: phase === "gone" ? 0 : 1 }} transition={t(0.3)}>
        <path d={BODY} fill={b.body} />
        <g clipPath={`url(#${clip})`}><PatternArt p={b.pattern} /></g>
        <rect x="13" y="15" width="6" height="15" fill={b.ribbon} stroke="rgb(0 0 0 / 0.12)" strokeWidth="0.3" />
        <path d="M5 15 H27 V16.4 H5 Z" fill="rgb(0 0 0 / 0.12)" />
      </motion.g>
      <motion.g style={piece} animate={lifted ? (reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(-10px) rotate(-16deg)" }) : { opacity: 1, transform: "translateY(0px) rotate(0deg)" }} transition={t(0.45)}>
        <path d={LID} fill={b.lid} />
        <rect x="13" y="8" width="6" height="7" fill={b.ribbon} stroke="rgb(0 0 0 / 0.12)" strokeWidth="0.3" />
        <path d="M5 8.6 H11 V9.4 H5 Z" fill="#fff" opacity="0.35" />
      </motion.g>
      <motion.g style={{ ...piece, transformOrigin: "50% 80%" }} animate={pulled ? (reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(-12px) rotate(22deg)" }) : { opacity: 1, transform: "translateY(0px) rotate(0deg)" }} transition={t(0.35)}>
        <path d={BOW} fill={b.bow} stroke="rgb(0 0 0 / 0.15)" strokeWidth="0.3" />
        <path d={KNOT} fill={b.ribbon} stroke="rgb(0 0 0 / 0.15)" strokeWidth="0.3" />
      </motion.g>
    </motion.svg>
  );
}

// ── Lo que trae cada regalo ─────────────────────────────────────────

interface Who { character: string; house?: House; mochitoOutfit?: Record<string, string> }

function ItemArt({ item, who }: { item: GiftItem; who: Who }) {
  if (item.kind === "pet") return <ThingArt id={item.id} />;
  if (item.kind === "sticker") { const st = STICKERS.find((x) => x.id === item.id); return st ? <StickerArt sticker={st} outfit={who.mochitoOutfit} className="h-full" /> : null; }
  if (item.kind === "casa") return <HouseArt house={{ ...who.house, decor: { ...who.house?.decor, [item.id]: true } }} />;
  if (item.kind === "wear") { const slot = wearById(item.id)?.slot ?? "head"; return <DressedImage char={who.character} outfit={{ [slot]: item.id }} className="h-full" alt="" />; }
  return <Fluent name="camera_with_flash" className="h-full w-auto" />;
}

/** La lista de lo que se queda (con su dibujito). */
function ItemList({ items, who }: { items: GiftItem[]; who: Who }) {
  return (
    <ul className="grid grid-cols-2 gap-2">
      {items.map((it) => (
        <li key={`${it.kind}-${it.id}`} className="flex items-center gap-2 rounded-2xl bg-secondary/60 p-2">
          <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-card p-1"><ItemArt item={it} who={who} /></span>
          <span className="text-xs font-semibold leading-tight">{it.name}</span>
        </li>
      ))}
    </ul>
  );
}

// ── Foto de recuerdo ────────────────────────────────────────────────

function svgToImage(svg: SVGSVGElement, w: number, h: number): Promise<HTMLImageElement> {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  const from = [svg, ...svg.querySelectorAll("*")];
  const to = [clone, ...clone.querySelectorAll("*")];
  from.forEach((el, i) => {
    const cs = getComputedStyle(el);
    const t = to[i] as SVGElement;
    for (const prop of ["fill", "stroke", "stroke-width", "opacity", "fill-opacity", "stroke-opacity", "stroke-linecap", "stroke-linejoin", "font-weight", "font-size"]) {
      const v = cs.getPropertyValue(prop);
      if (v) t.style.setProperty(prop, v);
    }
  });
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(w));
  clone.setAttribute("height", String(h));
  clone.removeAttribute("class");
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: "image/svg+xml" }));
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = (e) => { URL.revokeObjectURL(url); reject(e); };
    img.src = url;
  });
}
const within = <T,>(p: Promise<T>, ms: number) => Promise.race([p, new Promise<null>((r) => setTimeout(() => r(null), ms))]);

async function snapshot(stage: HTMLElement, caption: string) {
  const sr = stage.getBoundingClientRect();
  const W = 720, k = W / sr.width, H = Math.round(sr.height * k), BAR = 84;
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H + BAR;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#ffe3ec"); g.addColorStop(1, "#fff1d6");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const nodes = [...stage.querySelectorAll("img, svg")].filter((n) => !(n.parentElement?.closest("svg")));
  for (const n of nodes) {
    const r = n.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const x = (r.left - sr.left) * k, y = (r.top - sr.top) * k, w = r.width * k, h = r.height * k;
    if (n instanceof HTMLImageElement) {
      if (!(n.complete && n.naturalWidth)) await within(n.decode().catch(() => undefined), 1500);
      if (n.complete && n.naturalWidth) ctx.drawImage(n, x, y, w, h);
    } else if (n instanceof SVGSVGElement) {
      const img = await within(svgToImage(n, w, h).catch(() => null), 1500);
      if (img) ctx.drawImage(img, x, y, w, h);
    }
  }
  ctx.fillStyle = "#ffffff"; ctx.fillRect(0, H, W, BAR);
  ctx.fillStyle = "#3b2a2a"; ctx.font = "600 30px Georgia, serif";
  ctx.fillText(caption, 28, H + 50);
  return canvas.toDataURL("image/jpeg", 0.88);
}

/** La foto de recuerdo: tú, Mochito y tus invitados en la fiesta. Con `save`, se guarda sola en el álbum de Mochito (una vez). */
export function SouvenirPhoto({ s, now, name, character, outfit, save }: { s: CumpleState; now: number; name?: string; character: string; outfit?: Record<string, string>; save: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const [saved, setSaved] = useState<"no" | "si" | "error">("no");
  const guests = (s.invited ?? []).map((id) => FRIENDS.find((f) => f.id === id)).filter((f): f is (typeof FRIENDS)[number] => !!f).slice(0, 4);
  const year = new Date(now).getFullYear();
  useEffect(() => {
    if (!save) return;
    const id = setTimeout(() => {
      if (!stage.current) return;
      snapshot(stage.current, `Mi cumpleaños con Mochito · 10 de diciembre de ${year}`)
        .then((data) => saveCumplePhoto(now, data))
        .then(() => setSaved("si"), () => setSaved("error"));
    }, 900);
    return () => clearTimeout(id);
  }, [save, now, year]);
  return (
    <figure className="flex flex-col gap-1.5">
      <div ref={stage} className="relative h-52 overflow-hidden rounded-3xl bg-[linear-gradient(#ffe3ec,#fff1d6)] sm:h-60">
        <svg viewBox="0 0 200 40" className="absolute inset-x-0 top-0 h-auto w-full" aria-hidden>
          <path d="M-4 4 Q100 26 204 4" stroke="#8a6a4f" strokeWidth="0.8" fill="none" />
          {Array.from({ length: 12 }, (_, i) => { const t = (i + 0.5) / 12, x = -4 + 208 * t, y = 4 + 44 * t * (1 - t); return <path key={i} d={`M${x - 6} ${y} L${x + 6} ${y} L${x} ${y + 11} Z`} fill={CONFETTI_C[i % 6]} />; })}
          <text x="100" y="36" textAnchor="middle" fontSize="9" fontWeight="700" fill="#b8325a">{`¡Feliz cumpleaños${name ? `, ${name}` : ""}!`}</text>
        </svg>
        <span className="absolute left-2 top-10 block w-10 sm:w-12"><Fluent name="balloon" className="h-auto w-full" /></span>
        <span className="absolute right-2 top-12 block w-9 sm:w-11"><Fluent name="balloon" className="h-auto w-full" /></span>
        <div className="absolute inset-x-0 bottom-2 flex items-end justify-center gap-1 px-2">
          <span className="block h-28 shrink-0 sm:h-32"><DressedImage char={character} outfit={{ ...outfit, head: "wear:x-corona-cumple" }} className="h-28 sm:h-32" alt="" /></span>
          <span className="block h-24 shrink-0 sm:h-28"><DressedImage char="mochito" outfit={{ head: "wear:fiesta" }} className="h-24 sm:h-28" alt="" /></span>
          <span className="block h-16 w-20 shrink-0"><CakeMini /></span>
          {guests.map((f) => <span key={f.id} className="block size-12 shrink-0 sm:size-14"><PuppyArt friend={f} /></span>)}
        </div>
      </div>
      <figcaption className="text-xs text-muted-foreground" aria-live="polite">
        {saved === "si" ? "Foto guardada en el álbum de fotos de Mochito." : saved === "error" ? "No se pudo guardar la foto esta vez. Vuelve a abrir la vitrina para intentarlo." : save ? "Guardando la foto en el álbum de Mochito…" : "Tu foto de recuerdo con Mochito y tus invitados."}
      </figcaption>
    </figure>
  );
}

function CakeMini() {
  return (
    <svg viewBox="0 0 60 48" className="h-full w-full" aria-hidden>
      <rect x="8" y="22" width="44" height="22" rx="4" fill="#f4e3b5" />
      <path d="M8 28 q4 6 8 0 t8 0 t8 0 t8 0 t8 0 t4 0 V26 a4 4 0 0 0 -4 -4 H12 a4 4 0 0 0 -4 4z" fill="#ef7fa6" />
      {[20, 30, 40].map((x, i) => <g key={x}><rect x={x - 1.5} y="10" width="3" height="12" rx="1" fill={CONFETTI_C[i + 2]} /><path d={`M${x} 3 q3 4 0 7 q-3 -3 0 -7z`} fill="#f6a623" /></g>)}
    </svg>
  );
}

// ── Abrir el regalo ─────────────────────────────────────────────────

type Phase = "closed" | "shake" | "pull" | "lift" | "gone";
const dayDate = (at: number) => `${new Date(at).getDate()} de diciembre`;

/** La ventana para abrir un regalo (o volver a verlo desde la vitrina). Se cierra con el botón, la X o Escape. */
export function GiftReveal({ day, mode, now, s, name, character, outfit, house, mochitoOutfit, onClose }: {
  day: number; mode: "abrir" | "ver"; now: number; s: CumpleState; name?: string; character: string; outfit?: Record<string, string>; house?: House; mochitoOutfit?: Record<string, string>; onClose: () => void;
}) {
  const reduce = useReducedMotion();
  const gift = GIFTS[day - 1];
  const [phase, setPhase] = useState<Phase>(mode === "ver" ? "gone" : "closed");
  const [worn, setWorn] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const first = useRef<HTMLButtonElement>(null);
  const done = useRef<HTMLButtonElement>(null);
  const shown = phase === "gone";
  const titleId = useId();
  const who: Who = { character, house, mochitoOutfit };
  const at = shelf(s, new Date(now).getFullYear()).find((x) => x.day === day)?.at ?? now;

  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeRef.current(); };
    window.addEventListener("keydown", onKey);
    const t = timers.current;
    return () => { window.removeEventListener("keydown", onKey); t.forEach(clearTimeout); };
  }, []);
  useEffect(() => { (shown ? done.current : first.current)?.focus(); }, [shown]);

  function open() {
    if (phase !== "closed") return;
    sfx("click");
    void openGift(now, day);
    if (reduce) { setPhase("gone"); sfx("cash"); return; }
    setPhase("shake");
    timers.current.push(setTimeout(() => setPhase("pull"), 520));
    timers.current.push(setTimeout(() => { setPhase("lift"); sfx("coin"); }, 880));
    timers.current.push(setTimeout(() => { setPhase("gone"); sfx("cash"); }, 1300));
  }

  const party = Object.fromEntries(Object.entries(PARTY_OUTFIT).filter(([slot]) => slot !== "face" || (s.gifts ?? []).includes(6)));

  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-3" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <motion.div role="dialog" aria-modal="true" aria-labelledby={titleId}
        initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "scale(0.95)" }} animate={{ opacity: 1, transform: "scale(1)" }} transition={{ duration: 0.25, ease: EASE_OUT }}
        className="relative flex max-h-[92dvh] w-full max-w-md flex-col gap-3 overflow-y-auto overflow-x-hidden rounded-[2rem] bg-card p-5 shadow-xl">
        {shown && <Confetti pieces={day === WEEK ? 48 : 30} />}
        <button type="button" onClick={onClose} aria-label="Cerrar" className="absolute right-3 top-3 z-10 grid size-11 place-items-center rounded-full bg-secondary active:scale-[0.97]"><X className="size-5" aria-hidden /></button>
        <p className="relative pr-12 text-xs font-semibold text-muted-foreground">{mode === "ver" ? `Llegó el ${dayDate(at)}` : `Regalo del día ${day} de ${WEEK}`}</p>
        <h2 id={titleId} className="relative pr-12 text-2xl">{shown ? gift.label : day === WEEK ? "¡El regalo más grande!" : "¡Llegó tu regalo!"}</h2>

        {!shown && (
          <div className="relative flex flex-col items-center gap-3">
            <button ref={first} type="button" onClick={open} disabled={phase !== "closed"} aria-label={`Abrir la caja ${BOXES[day - 1].paper}`}
              className="grid aspect-square w-full max-w-64 place-items-center rounded-3xl active:scale-[0.97] disabled:active:scale-100">
              <span className="block" style={{ width: `${BOXES[day - 1].size * 100}%` }}><GiftBoxArt day={day} phase={phase} /></span>
            </button>
            <p className="text-sm text-muted-foreground" aria-live="polite">{phase === "closed" ? "Toca la caja para jalar el listón." : phase === "shake" ? "¿Qué será?" : "¡Se abre la tapa!"}</p>
          </div>
        )}

        {shown && (
          <motion.div className="relative flex flex-col gap-3" initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(24px) scale(0.95)" }} animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }} transition={{ duration: reduce ? 0.2 : 0.6, ease: EASE_OUT }}>
            <div className="mx-auto grid size-36 place-items-center rounded-full bg-[radial-gradient(circle,#fff6c9_0%,transparent_70%)] sm:size-40" role="status">
              <Fluent name={gift.img} className="h-28 w-28 sm:h-32 sm:w-32" alt={gift.label} />
            </div>
            <p className="text-center text-sm">{gift.what}</p>
            <p className="flex items-center justify-center gap-1.5 text-sm font-semibold"><Coins className="size-4 text-[#b7791f]" aria-hidden />+{gift.coins} monedas · +{gift.xp} de experiencia</p>
            <ItemList items={gift.items} who={who} />
            {day === WEEK && (
              <>
                <SouvenirPhoto s={s} now={now} name={name} character={character} outfit={outfit} save={!(s.got ?? []).includes("foto|foto")} />
                <button type="button" onClick={() => { void wearPartyOutfit(party); setWorn(true); sfx("success"); }} disabled={worn} className={cn(btn, "border-2 border-primary bg-card disabled:opacity-60")}>
                  {worn ? "¡Ya traes tu conjunto de fiesta!" : "Ponerme el conjunto de fiesta"}
                </button>
              </>
            )}
            <button ref={done} type="button" onClick={onClose} className={cn(btn, "bg-primary text-primary-foreground")}>{mode === "ver" ? "Cerrar" : "¡Gracias!"}</button>
          </motion.div>
        )}
      </motion.div>
    </div>
  , document.body);
}

// ── La vitrina ──────────────────────────────────────────────────────

/** El estante con los regalos que ya llegaron este año. Toca uno para volver a verlo. */
export function GiftShelf({ s, year, onView }: { s: CumpleState; year: number; onView: (day: number) => void }) {
  const got = shelf(s, year);
  const rows = [GIFTS.slice(0, 4).map((_, i) => i + 1), GIFTS.slice(4).map((_, i) => i + 5)];
  return (
    <section aria-labelledby="vitrina" className="flex flex-col gap-2">
      <h2 id="vitrina" className="text-xl">Tu vitrina de regalos</h2>
      <p className="text-sm text-muted-foreground">{got.length === 0 ? "Aquí se van a quedar tus regalos de este año." : `Tienes ${got.length} de ${GIFTS.length} regalos. Toca uno para volver a verlo.`}</p>
      <div className="flex flex-col gap-3 rounded-3xl border-4 border-[#b98a55] bg-[#f3e4c8] p-3 dark:border-[#6b4a2b] dark:bg-[#3b2c1e]">
        {rows.map((row, r) => (
          <ul key={r} className="grid grid-cols-4 gap-2 border-b-8 border-[#b98a55] pb-1 dark:border-[#6b4a2b]">
            {row.map((day) => {
              const g = got.find((x) => x.day === day);
              return (
                <li key={day} className="flex flex-col items-center">
                  {g ? (
                    <button type="button" onClick={() => { onView(day); sfx("click"); }} aria-label={`${g.gift.label}, llegó el ${dayDate(g.at)}`} className="flex min-h-11 w-full flex-col items-center gap-0.5 rounded-2xl p-1 active:scale-[0.97]">
                      <Fluent name={g.gift.img} className="size-12 sm:size-14" />
                      <span className="text-[11px] font-semibold text-[#5a3b2e] dark:text-[#f3e4c8]">{dayDate(g.at)}</span>
                    </button>
                  ) : (
                    <span className="flex w-full flex-col items-center gap-0.5 p-1" role="img" aria-label={`Regalo del ${3 + day} de diciembre: todavía no llega`}>
                      <span className="grid size-12 place-items-center rounded-2xl border-2 border-dashed border-[#b98a55]/70 text-sm font-bold text-[#8a6a4f] sm:size-14 dark:text-[#d9c3a0]">{day}</span>
                      <span className="text-[11px] text-[#6f5440] dark:text-[#d9c3a0]">{3 + day} de dic.</span>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        ))}
      </div>
    </section>
  );
}
