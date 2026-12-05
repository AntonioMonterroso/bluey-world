"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Cake, Check, Gift, Lock, PartyPopper, Sparkles } from "lucide-react";
import { CREDIT, Confetti, Fluent, GiftBoxArt, GiftReveal, GiftShelf } from "@/components/cumple-regalos";
import { DressedImage } from "@/components/dressed-image";
import type { House } from "@/components/mochito-house";
import { PuppyArt } from "@/components/puppy-art";
import { useProfile } from "@/lib/db/profile";
import {
  AGE_MAX, BALLOONS, BALLOON_COLORS, CAKE_FLAVORS, CAKE_FROSTING, CAKE_TOPS, CANDIES, GARLAND, GIFTS, MIN_GUESTS, PINATAS, PINATA_HITS, PUFFS, PARTY_BONUS, SURPRISES, TASKS, WEEK,
  candlesFor, cumpleOf, cumpleThisYear, faltan, garlandShuffle, pendingItems, readiness, taskDone, type CumpleState, type GiftItem, type TaskId,
} from "@/lib/cumple";
import { deliverGifts, finishParty, saveCumple } from "@/lib/cumple-actions";
import { FRIENDS } from "@/lib/mochito-play";
import { sfx } from "@/lib/sfx";
import { useIsClient } from "@/lib/use-is-client";
import { cn } from "@/lib/utils";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const btn = "min-h-11 rounded-2xl px-5 text-sm font-semibold active:scale-[0.97]";
const chip = "min-h-11 rounded-full border-2 px-4 text-sm font-semibold active:scale-[0.97]";
const DATE = (day: number) => `${3 + day} de diciembre`;

function readNow(): number | null {
  if (typeof window === "undefined") return null;
  if (process.env.NODE_ENV === "development") {
    const f = new URLSearchParams(window.location.search).get("fecha");
    if (f && /^\d{4}-\d{2}-\d{2}$/.test(f)) { const [y, m, d] = f.split("-").map(Number); return new Date(y, m - 1, d, 12).getTime(); }
  }
  return Date.now();
}
/** La hora de «ahora». En desarrollo se puede probar otra fecha con ?fecha=2026-12-10. */
function useCumpleNow() {
  const client = useIsClient();
  const [t] = useState(readNow);
  return client ? t : null;
}
const withFecha = (href: string) => {
  if (process.env.NODE_ENV !== "development" || typeof window === "undefined") return href;
  const f = new URLSearchParams(window.location.search).get("fecha");
  return f ? `${href}?fecha=${f}` : href;
};

const CONFETTI_C = ["#d6453d", "#f6c744", "#3f74c4", "#4a9a5b", "#ef7fa6", "#8a63c9"];
export { Confetti };

// ── Tarjeta en Inicio ───────────────────────────────────────────────

/** La cuenta regresiva en Inicio: aparece desde el 1 de diciembre y hasta una semana después del cumpleaños. */
export function CumpleCard() {
  const now = useCumpleNow();
  const { profile } = useProfile();
  if (now === null) return null;
  const c = cumpleOf(now);
  if (!c.teaser && !c.inWeek && !c.after) return null;
  const s = cumpleThisYear(profile.cumple, c.year);
  const name = profile.nickname || profile.name;
  const giftReady = c.inWeek && !(s.gifts ?? []).includes(c.day);
  return (
    <section aria-labelledby="cumple-card" className={cn("relative overflow-hidden rounded-[2rem] p-5 md:p-6", c.isDay ? "bg-[#fde3ec] dark:bg-[#4a2433]" : "bg-[#fff1d6] dark:bg-[#4a3a1e]")}>
      {c.isDay && <Confetti pieces={24} />}
      <div className="relative flex items-center gap-4">
        <div className="grid size-20 shrink-0 place-items-center rounded-3xl bg-card text-center shadow-sm">
          {c.isDay ? <Cake className="size-10 text-primary" aria-hidden /> : c.after ? <PartyPopper className="size-10 text-primary" aria-hidden /> : <span className="flex flex-col leading-none"><span className="text-3xl font-bold text-primary">{c.daysLeft}</span><span className="text-[11px] font-semibold text-muted-foreground">{c.daysLeft === 1 ? "día" : "días"}</span></span>}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h2 id="cumple-card" className="text-xl md:text-2xl">
            {c.isDay ? `¡Feliz cumpleaños${name ? `, ${name}` : ""}!` : c.after ? "¡Qué fiesta tan bonita!" : c.inWeek ? "Semana de tu cumpleaños" : "¡Se acerca tu cumpleaños!"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {c.isDay ? "Hoy es tu día. Mochito y tus amigos te esperan en la fiesta." : c.after ? "Ya cumpliste. Mira cómo quedó tu fiesta." : c.inWeek ? `Día ${c.day} de ${WEEK} · ${faltan(c.daysLeft)} para el 10 de diciembre.${giftReady ? " Tu regalo de hoy ya llegó." : ""}` : `${faltan(c.daysLeft)}. El 4 de diciembre empieza la semana de regalos.`}
          </p>
          <Link href={withFecha("/cumple")} className={cn(btn, "mt-1 inline-flex w-fit items-center gap-1.5 bg-primary text-primary-foreground")}>
            {c.isDay ? <><PartyPopper className="size-4" aria-hidden />¡A la fiesta!</> : giftReady ? <><Gift className="size-4" aria-hidden />Abrir el regalo de hoy</> : c.inWeek ? "Preparar la fiesta" : "Ver"}
          </Link>
        </div>
      </div>
    </section>
  );
}

// ── Dibujos ─────────────────────────────────────────────────────────

export function CakeArt({ cake, name, candles = 0, lit = [], age }: { cake?: CumpleState["cake"]; name?: string; candles?: number; lit?: boolean[]; age?: number }) {
  const flavor = CAKE_FLAVORS.find((f) => f.id === cake?.flavor)?.color ?? "#f4e3b5";
  const frost = CAKE_FROSTING.find((f) => f.id === cake?.frosting)?.color ?? "#fffaf0";
  const top = cake?.top;
  return (
    <svg viewBox="0 0 120 100" className="h-full w-full" aria-hidden>
      <ellipse cx="60" cy="93" rx="50" ry="5" fill="rgb(0 0 0 / 0.1)" />
      <rect x="14" y="60" width="92" height="30" rx="6" fill={flavor} />
      <rect x="22" y="36" width="76" height="28" rx="6" fill={flavor} />
      <path d="M22 44 q6 8 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 V38 a6 6 0 0 0 -6 -6 H28 a6 6 0 0 0 -6 6z" fill={frost} />
      <path d="M14 68 q6 8 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t10 0 V64 a6 6 0 0 0 -6 -6 H20 a6 6 0 0 0 -6 6z" fill={frost} />
      {top === "chispas" && Array.from({ length: 16 }, (_, i) => <rect key={i} x={24 + ((i * 17) % 72)} y={39 + ((i * 7) % 6)} width="4" height="1.6" rx="0.8" fill={CONFETTI_C[i % 6]} transform={`rotate(${(i * 40) % 180} ${26 + ((i * 17) % 72)} ${40 + ((i * 7) % 6)})`} />)}
      {top === "fresas" && [30, 46, 62, 78, 92].map((x) => <path key={x} d={`M${x} 40 q-4 -1 -3 4 q2 4 3 5 q1 -1 3 -5 q1 -5 -3 -4z`} fill="#d6453d" />)}
      {top === "estrellas" && [32, 52, 72, 90].map((x) => <path key={x} d={`M${x} 37 l1.5 3 3.3 .4 -2.4 2.2 .7 3.2 -3.1 -1.7 -3.1 1.7 .7 -3.2 -2.4 -2.2 3.3 -.4z`} fill="#f6c744" />)}
      {name && <text x="60" y="82" textAnchor="middle" fontSize={name.length > 10 ? 6 : 8} fontWeight="700" fill="#d6453d">{name}</text>}
      {Array.from({ length: candles }, (_, i) => {
        const x = 60 - ((candles - 1) * 6.5) / 2 + i * 6.5;
        return (
          <g key={i}>
            <rect x={x - 1.6} y="20" width="3.2" height="14" rx="1" fill={CONFETTI_C[i % 6]} />
            {lit[i] && <path d={`M${x} 11 q3 4 0 8 q-3 -4 0 -8z`} fill="#f6a623" />}
            {lit[i] && <circle cx={x} cy="16" r="1.4" fill="#fff3b0" />}
          </g>
        );
      })}
      {age !== undefined && age > 10 && <text x="60" y="10" textAnchor="middle" fontSize="9" fontWeight="800" fill="#d6453d">{age}</text>}
    </svg>
  );
}

function PinataArt({ shape, broken }: { shape?: string; broken?: boolean }) {
  const c = "#ef7fa6";
  return (
    <svg viewBox="0 0 80 80" className="h-full w-full" aria-hidden>
      <path d="M40 0 V14" stroke="#8a5a2e" strokeWidth="1.5" />
      <g opacity={broken ? 0.35 : 1} transform={broken ? "rotate(18 40 40)" : undefined}>
        {shape === "burrito" ? (
          <g><rect x="18" y="30" width="40" height="22" rx="8" fill="#9ad0f5" /><rect x="50" y="18" width="14" height="22" rx="5" fill="#9ad0f5" /><path d="M54 18 l-2 -8 l5 6z M61 18 l2 -8 l-5 6z" fill="#9ad0f5" />{[22, 30, 38, 46, 54].map((x, i) => <rect key={x} x={x} y="34" width="4" height="14" fill={CONFETTI_C[i]} opacity="0.8" />)}<rect x="22" y="50" width="5" height="14" fill="#9ad0f5" /><rect x="48" y="50" width="5" height="14" fill="#9ad0f5" /></g>
        ) : shape === "hueso" ? (
          <path d="M18 34 a8 8 0 1 1 10 -8 h24 a8 8 0 1 1 10 8 v12 a8 8 0 1 1 -10 8 h-24 a8 8 0 1 1 -10 -8z" fill="#f2e8d5" stroke="#c9b48a" strokeWidth="1.5" />
        ) : (
          <g>
            <circle cx="40" cy="40" r="14" fill={c} />
            {[0, 72, 144, 216, 288].map((a, i) => <path key={a} d="M40 26 l6 -14 l6 14z" fill={CONFETTI_C[i]} transform={`rotate(${a} 40 40)`} />)}
          </g>
        )}
      </g>
      {broken && Array.from({ length: 12 }, (_, i) => <circle key={i} cx={20 + ((i * 13) % 44)} cy={62 + ((i * 5) % 14)} r="2.4" fill={CONFETTI_C[i % 6]} />)}
    </svg>
  );
}

/** El salón de la fiesta: se va decorando con cada tarea. */
function PartyRoom({ s, name, mochito = true }: { s: CumpleState; name?: string; mochito?: boolean }) {
  const letters = GARLAND.split("");
  return (
    <div className="relative overflow-hidden rounded-3xl bg-[#fff6e9] p-3 dark:bg-[#3a2f24]">
      <div className="flex h-10 items-start justify-center gap-0.5" aria-hidden>
        {s.garland && letters.map((ch, i) => (ch === " " ? <span key={i} className="w-2" /> : <span key={i} className="grid h-7 w-[1.15rem] place-items-center text-[11px] font-bold text-white sm:w-6" style={{ background: CONFETTI_C[i % 6], clipPath: "polygon(0 0,100% 0,100% 75%,50% 100%,0 75%)" }}>{ch}</span>))}
      </div>
      <div className="grid grid-cols-[2rem_1fr_2rem] items-end gap-1 sm:grid-cols-[4rem_1fr_4rem] sm:gap-2">
        <div className="flex flex-col items-center gap-1" aria-hidden>
          {(s.balloons ?? []).slice(0, 3).map((c, i) => <span key={i} className="block h-8 w-6 rounded-full" style={{ background: c }} />)}
        </div>
        <div className="flex min-w-0 items-end justify-center gap-1 sm:gap-2">
          {mochito && <span className="block h-20 shrink-0 sm:h-24"><DressedImage char="mochito" outfit={{ head: "wear:fiesta" }} className="h-20 sm:h-24" alt="" /></span>}
          <span className="block h-16 w-20 shrink-0 sm:h-20 sm:w-24">{s.cake ? <CakeArt cake={s.cake} name={name} /> : <span className="grid h-full place-items-center rounded-2xl border-2 border-dashed border-border text-[10px] text-muted-foreground">pastel</span>}</span>
          <span className="block h-16 w-14 shrink-0 sm:h-20 sm:w-16">{s.pinata ? <PinataArt shape={s.pinata.shape} /> : <span className="grid h-full place-items-center rounded-2xl border-2 border-dashed border-border text-[10px] text-muted-foreground">piñata</span>}</span>
        </div>
        <div className="flex flex-col items-center gap-1" aria-hidden>
          {(s.balloons ?? []).slice(3, 6).map((c, i) => <span key={i} className="block h-8 w-6 rounded-full" style={{ background: c }} />)}
        </div>
      </div>
      {(s.invited?.length ?? 0) > 0 && (
        <div className="mt-2 flex justify-center gap-1" aria-label={`Invitados: ${(s.invited ?? []).map((id) => FRIENDS.find((f) => f.id === id)?.name).join(", ")}`} role="img">
          {(s.invited ?? []).map((id) => { const f = FRIENDS.find((x) => x.id === id); return f ? <span key={id} className="block size-9"><PuppyArt friend={f} /></span> : null; })}
        </div>
      )}
      <p className="mt-2 text-center text-xs font-semibold text-muted-foreground">Fiesta lista: {readiness(s)} de {TASKS.length}</p>
    </div>
  );
}

// ── Tareas ──────────────────────────────────────────────────────────

function TaskInvites({ s, onSave }: { s: CumpleState; onSave: (p: Partial<CumpleState>) => void }) {
  const [sel, setSel] = useState<string[]>(s.invited ?? []);
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm">Toca a los amigos de Mochito que quieres invitar (al menos {MIN_GUESTS}).</p>
      <div className="grid grid-cols-4 gap-2">
        {FRIENDS.map((f) => {
          const on = sel.includes(f.id);
          return (
            <button key={f.id} type="button" aria-pressed={on} onClick={() => { setSel(on ? sel.filter((x) => x !== f.id) : [...sel, f.id]); sfx("click"); }} className={cn("flex flex-col items-center gap-1 rounded-2xl border-2 p-1.5 text-[11px] font-semibold active:scale-[0.97]", on ? "border-primary bg-primary/10" : "border-border bg-card")}>
              <span className="block size-12"><PuppyArt friend={f} /></span>{f.name}
            </button>
          );
        })}
      </div>
      <button type="button" disabled={sel.length < MIN_GUESTS} onClick={() => { onSave({ invited: sel }); sfx("success"); }} className={cn(btn, "self-start bg-primary text-primary-foreground disabled:opacity-50")}>Enviar {sel.length} {sel.length === 1 ? "invitación" : "invitaciones"}</button>
    </div>
  );
}

function TaskBalloons({ s, onSave }: { s: CumpleState; onSave: (p: Partial<CumpleState>) => void }) {
  const [done, setDone] = useState<string[]>(s.balloons ?? []);
  const [color, setColor] = useState<string>(BALLOON_COLORS[0]);
  const [puffs, setPuffs] = useState(0);
  function puff() {
    if (done.length >= BALLOONS) return;
    const p = puffs + 1;
    sfx("click");
    if (p < PUFFS) { setPuffs(p); return; }
    const next = [...done, color];
    setDone(next); setPuffs(0); sfx("coin");
    if (next.length >= BALLOONS) onSave({ balloons: next });
  }
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm" aria-live="polite">Escoge un color y sopla {PUFFS} veces para inflar cada globo. Llevas {done.length} de {BALLOONS}.</p>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Color del globo">
        {BALLOON_COLORS.map((c, i) => <button key={c} type="button" role="radio" aria-checked={color === c} aria-label={["Rojo", "Amarillo", "Azul", "Verde", "Rosa", "Morado"][i]} onClick={() => setColor(c)} className={cn("size-11 rounded-full border-4 active:scale-[0.97]", color === c ? "border-foreground" : "border-transparent")} style={{ background: c }} />)}
      </div>
      <div className="flex min-h-28 items-end justify-center gap-2 rounded-3xl bg-secondary/60 p-3">
        {done.map((c, i) => <span key={i} className="block h-14 w-10 rounded-full" style={{ background: c }} aria-hidden />)}
        {done.length < BALLOONS && <span className="block rounded-full transition-transform duration-200" style={{ background: color, width: 40, height: 56, transform: `scale(${0.35 + (puffs / PUFFS) * 0.65})`, transformOrigin: "bottom" }} aria-hidden />}
      </div>
      {done.length < BALLOONS && <button type="button" onClick={puff} className={cn(btn, "self-start bg-primary text-primary-foreground")}>Soplar</button>}
    </div>
  );
}

function TaskGarland({ s, year, onSave }: { s: CumpleState; year: number; onSave: (p: Partial<CumpleState>) => void }) {
  const flags = useMemo(() => garlandShuffle(year), [year]);
  const word = GARLAND.replace(/ /g, "");
  const [hung, setHung] = useState<number[]>(s.garland ? flags.map((_, i) => i) : []);
  const [msg, setMsg] = useState("");
  const next = word[hung.length];
  function hang(k: number) {
    if (hung.includes(k)) return;
    if (flags[k].ch !== next) { setMsg(`Esa es la ${flags[k].ch}. Ahora va la ${next}.`); sfx("sad"); return; }
    const h = [...hung, k];
    setHung(h); setMsg(""); sfx("click");
    if (h.length === word.length) { sfx("success"); onSave({ garland: true }); }
  }
  const shown = hung.map((k) => flags[k].ch).join("");
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm" aria-live="polite">{msg || `Cuelga las letras en orden para que diga «${GARLAND}».`}</p>
      <p className="min-h-8 rounded-2xl bg-secondary/60 px-3 py-1 text-center text-xl font-bold tracking-widest">{shown.slice(0, 5)}{shown.length > 5 ? ` ${shown.slice(5)}` : ""}</p>
      <div className="flex flex-wrap justify-center gap-1.5">
        {flags.map((f, k) => <button key={k} type="button" disabled={hung.includes(k)} onClick={() => hang(k)} className="grid h-12 w-10 place-items-center text-lg font-bold text-white active:scale-[0.97] disabled:opacity-25" style={{ background: CONFETTI_C[k % 6], clipPath: "polygon(0 0,100% 0,100% 75%,50% 100%,0 75%)" }}>{f.ch}</button>)}
      </div>
    </div>
  );
}

function TaskCake({ s, name, onSave }: { s: CumpleState; name?: string; onSave: (p: Partial<CumpleState>) => void }) {
  const [cake, setCake] = useState(s.cake ?? { flavor: "", frosting: "", top: "" });
  const ready = !!(cake.flavor && cake.frosting && cake.top);
  const group = (label: string, key: "flavor" | "frosting" | "top", opts: readonly { id: string; name: string }[]) => (
    <div className="flex flex-col gap-1.5">
      <p className="text-sm font-semibold">{label}</p>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
        {opts.map((o) => <button key={o.id} type="button" role="radio" aria-checked={cake[key] === o.id} onClick={() => { setCake({ ...cake, [key]: o.id }); sfx("click"); }} className={cn(chip, cake[key] === o.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}>{o.name}</button>)}
      </div>
    </div>
  );
  return (
    <div className="flex flex-col gap-3">
      <div className="mx-auto h-32 w-40"><CakeArt cake={ready ? cake : { flavor: cake.flavor, frosting: cake.frosting, top: cake.top }} name={name} /></div>
      {group("Sabor", "flavor", CAKE_FLAVORS)}
      {group("Betún", "frosting", CAKE_FROSTING)}
      {group("Decoración", "top", CAKE_TOPS)}
      <button type="button" disabled={!ready} onClick={() => { onSave({ cake }); sfx("success"); }} className={cn(btn, "self-start bg-primary text-primary-foreground disabled:opacity-50")}>¡Este es mi pastel!</button>
    </div>
  );
}

function TaskPinata({ s, onSave }: { s: CumpleState; onSave: (p: Partial<CumpleState>) => void }) {
  const [shape, setShape] = useState(s.pinata?.shape ?? "");
  const [candies, setCandies] = useState(s.pinata?.candies ?? 0);
  function add() {
    if (!shape || candies >= CANDIES) return;
    const c = candies + 1;
    setCandies(c); sfx("click");
    if (c >= CANDIES) { sfx("success"); onSave({ pinata: { shape, candies: c } }); }
  }
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-semibold">¿Qué piñata quieres?</p>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Piñata">
        {PINATAS.map((p) => <button key={p.id} type="button" role="radio" aria-checked={shape === p.id} disabled={candies > 0 && shape !== p.id} onClick={() => { setShape(p.id); sfx("click"); }} className={cn(chip, "disabled:opacity-50", shape === p.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}>{p.name}</button>)}
      </div>
      {shape && (
        <>
          <div className="mx-auto h-28 w-28"><PinataArt shape={shape} /></div>
          <p className="text-sm" aria-live="polite">Dulces adentro: {candies} de {CANDIES}</p>
          {candies < CANDIES && <button type="button" onClick={add} className={cn(btn, "self-start bg-primary text-primary-foreground")}>Echar un dulce</button>}
        </>
      )}
    </div>
  );
}

function TaskBags({ s, onSave }: { s: CumpleState; onSave: (p: Partial<CumpleState>) => void }) {
  const [bags, setBags] = useState<Record<string, string>>(s.bags ?? {});
  const invited = s.invited ?? [];
  if (invited.length < MIN_GUESTS) return <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm">Primero haz las invitaciones: así sabemos para quién es cada bolsita.</p>;
  const ready = invited.every((f) => bags[f]);
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm">Escoge una sorpresa para la bolsita de cada invitado.</p>
      {invited.map((id) => {
        const f = FRIENDS.find((x) => x.id === id);
        if (!f) return null;
        return (
          <div key={id} className="flex items-center gap-2">
            <span className="block size-10 shrink-0"><PuppyArt friend={f} /></span>
            <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={`Sorpresa para ${f.name}`}>
              {SURPRISES.map((x) => <button key={x.id} type="button" role="radio" aria-checked={bags[id] === x.id} onClick={() => { setBags({ ...bags, [id]: x.id }); sfx("click"); }} className={cn("min-h-11 rounded-full border-2 px-3 text-xs font-semibold active:scale-[0.97]", bags[id] === x.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}>{x.name}</button>)}
            </div>
          </div>
        );
      })}
      <button type="button" disabled={!ready} onClick={() => { onSave({ bags }); sfx("success"); }} className={cn(btn, "self-start bg-primary text-primary-foreground disabled:opacity-50")}>Bolsitas listas</button>
    </div>
  );
}

// ── La fiesta del 10 ────────────────────────────────────────────────

function Party({ s, now, name, character, outfit, onGift }: { s: CumpleState; now: number; name?: string; character: string; outfit?: Record<string, string>; onGift: () => void }) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState<"edad" | "llegan" | "velas" | "pinata" | "regalo" | "fin">(s.party ? "fin" : s.age ? "llegan" : "edad");
  const [age, setAge] = useState(s.age ?? 8);
  const candles = candlesFor(age);
  const [lit, setLit] = useState<boolean[]>(() => Array(candles).fill(true));
  const [hits, setHits] = useState(0);
  const [prize, setPrize] = useState<typeof PARTY_BONUS | null>(null);
  const sent = useRef(false);
  const guests = (s.invited ?? []).map((id) => FRIENDS.find((f) => f.id === id)).filter(Boolean) as typeof FRIENDS;

  function blow(i: number) {
    if (!lit[i]) return;
    const n = lit.map((x, k) => (k === i ? false : x));
    setLit(n); sfx("click");
    if (n.every((x) => !x)) { sfx("success"); setTimeout(() => setStep("pinata"), 900); }
  }
  function blowHard() {
    const left = lit.map((x, k) => (x ? k : -1)).filter((k) => k >= 0);
    const n = lit.map((x, k) => (left.slice(0, 2).includes(k) ? false : x));
    setLit(n); sfx("click");
    if (n.every((x) => !x)) { sfx("success"); setTimeout(() => setStep("pinata"), 900); }
  }
  function hit() {
    const h = hits + 1;
    setHits(h); sfx(h >= PINATA_HITS ? "success" : "click");
    if (h >= PINATA_HITS) setTimeout(() => setStep("regalo"), 1200);
  }
  function open() {
    if (sent.current) return;
    sent.current = true;
    onGift();
    void finishParty(now, age).then((r) => { setPrize(r ?? PARTY_BONUS); setStep("fin"); });
  }

  return (
    <section aria-labelledby="fiesta" className="relative flex flex-col gap-3 overflow-hidden rounded-3xl bg-[#fde3ec] p-4 dark:bg-[#4a2433]">
      {(step === "fin" || step === "regalo") && <Confetti />}
      <h2 id="fiesta" className="relative text-2xl">¡Tu fiesta de cumpleaños!</h2>
      {step === "edad" && (
        <div className="relative flex flex-col gap-3">
          <p className="text-sm">¿Cuántos años cumples? Son las velitas del pastel.</p>
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Uno menos" onClick={() => setAge(Math.max(1, age - 1))} className="grid size-12 place-items-center rounded-2xl bg-card text-2xl font-bold active:scale-[0.97]">−</button>
            <span className="min-w-12 text-center text-4xl font-bold" aria-live="polite">{age}</span>
            <button type="button" aria-label="Uno más" onClick={() => setAge(Math.min(AGE_MAX, age + 1))} className="grid size-12 place-items-center rounded-2xl bg-card text-2xl font-bold active:scale-[0.97]">+</button>
          </div>
          <button type="button" onClick={() => { setLit(Array(candlesFor(age)).fill(true)); void saveCumple(now, { age }); setStep("llegan"); sfx("door"); }} className={cn(btn, "self-start bg-primary text-primary-foreground")}>¡Que empiece la fiesta!</button>
        </div>
      )}
      {step === "llegan" && (
        <div className="relative flex flex-col gap-3">
          <p className="text-sm">¡Llegaron tus invitados! Todos traen gorrito de fiesta.</p>
          <div className="flex flex-wrap items-end justify-center gap-2">
            <span className="block h-28"><DressedImage char={character} outfit={{ ...outfit, ...(outfit?.head ? {} : { head: "wear:fiesta" }) }} className="h-28" alt={`Tú${name ? `, ${name}` : ""}, en tu fiesta`} /></span>
            <span className="block h-24"><DressedImage char="mochito" outfit={{ head: "wear:fiesta" }} className="h-24" alt="Mochito con gorro de fiesta" /></span>
            {guests.map((f, i) => (
              <motion.span key={f.id} className="block size-14" initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(16px)" }} animate={{ opacity: 1, transform: "translateY(0px)" }} transition={{ duration: 0.4, delay: 0.15 + i * 0.08, ease: EASE_OUT }}>
                <PuppyArt friend={f} />
              </motion.span>
            ))}
          </div>
          {guests.length === 0 && <p className="text-xs text-muted-foreground">No mandaste invitaciones, pero Mochito vino con todo su cariño.</p>}
          <button type="button" onClick={() => { setStep("velas"); sfx("click"); }} className={cn(btn, "self-start bg-primary text-primary-foreground")}>Sacar el pastel</button>
        </div>
      )}
      {step === "velas" && (
        <div className="relative flex flex-col gap-3">
          <p className="text-sm" aria-live="polite">Todos cantan las mañanitas. Pide un deseo y sopla cada velita (tócalas).</p>
          <div className="relative mx-auto h-44 w-56">
            <CakeArt cake={s.cake} name={name} candles={candles} lit={lit} age={age} />
            <div className="absolute inset-x-0 top-0 flex h-1/3 justify-center" role="group" aria-label="Velitas">
              {lit.map((on, i) => <button key={i} type="button" onClick={() => blow(i)} aria-label={`Vela ${i + 1}${on ? ", encendida" : ", apagada"}`} className="h-full flex-1 max-w-11" />)}
            </div>
          </div>
          <p className="text-center text-xs text-muted-foreground" aria-live="polite">Quedan {lit.filter(Boolean).length} {lit.filter(Boolean).length === 1 ? "velita" : "velitas"} encendidas.</p>
          <button type="button" onClick={blowHard} disabled={lit.every((x) => !x)} className={cn(btn, "self-center bg-primary text-primary-foreground disabled:opacity-50")}>Soplar fuerte</button>
        </div>
      )}
      {step === "pinata" && (
        <div className="relative flex flex-col items-center gap-3">
          <p className="self-start text-sm" aria-live="polite">¡A romper la piñata! Golpes: {hits} de {PINATA_HITS}.</p>
          <motion.button type="button" onClick={hit} disabled={hits >= PINATA_HITS} aria-label="Pegarle a la piñata" className="h-40 w-40 active:scale-[0.97]" animate={reduce ? undefined : { transform: hits % 2 ? "rotate(8deg)" : "rotate(-8deg)" }} transition={{ duration: 0.18, ease: EASE_OUT }}>
            <PinataArt shape={s.pinata?.shape ?? "estrella"} broken={hits >= PINATA_HITS} />
          </motion.button>
        </div>
      )}
      {step === "regalo" && (
        <div className="relative flex flex-col items-center gap-3">
          <p className="text-sm">Mochito te trae el regalo más grande de todos.</p>
          <button type="button" onClick={open} className="grid size-44 place-items-center rounded-3xl active:scale-[0.97]" aria-label="Abrir el regalo de cumpleaños"><GiftBoxArt day={WEEK} /></button>
        </div>
      )}
      {step === "fin" && (
        <div className="relative flex flex-col gap-2">
          <p className="text-lg font-semibold">¡Feliz cumpleaños{name ? `, ${name}` : ""}!</p>
          <p className="text-sm">{prize ? `Ganaste ${prize.coins} monedas y ${prize.xp} de experiencia. ` : ""}Tus amigos se llevaron sus bolsitas y Mochito se comió las migajas del pastel. Tu regalo grande y la foto de recuerdo quedaron en la vitrina.</p>
          <div className="mx-auto h-28 w-36"><CakeArt cake={s.cake} name={name} candles={candlesFor(s.age ?? age)} age={s.age ?? age} /></div>
        </div>
      )}
    </section>
  );
}

// ── Página ──────────────────────────────────────────────────────────

function GiftBox({ day, state, gift, onOpen }: { day: number; state: "abierto" | "listo" | "cerrado"; gift: (typeof GIFTS)[number]; onOpen: () => void }) {
  const big = day === WEEK;
  return (
    <button type="button" onClick={onOpen} disabled={state === "cerrado"} aria-label={`Regalo del ${DATE(day)}: ${state === "abierto" ? `abierto, ${gift.label}. Tócalo para verlo` : state === "listo" ? "listo para abrir" : "todavía no llega"}`}
      className={cn("relative flex flex-col items-center justify-center gap-1 rounded-2xl border-2 p-2 text-center active:scale-[0.97] disabled:active:scale-100", big ? "col-span-3 sm:col-span-1" : "", state === "listo" ? "border-primary bg-primary/10" : state === "abierto" ? "border-border bg-card" : "border-dashed border-border bg-secondary/40")}>
      <span className="text-[11px] font-semibold text-muted-foreground">{DATE(day)}</span>
      <span className={cn("relative grid place-items-center", big ? "size-16" : "size-12")}>
        {state === "abierto" ? <Fluent name={gift.img} className="size-full" /> : <span className={cn("block", state === "cerrado" && "opacity-50 grayscale")} style={{ width: `${70 + day * 4}%` }}><GiftBoxArt day={day} /></span>}
        {state === "abierto" && <Check className="absolute -right-1 -top-1 size-5 rounded-full bg-[#2f7a3e] p-0.5 text-white" aria-hidden />}
        {state === "cerrado" && <Lock className="absolute size-5 text-muted-foreground" aria-hidden />}
      </span>
      <span className="text-xs font-semibold">{state === "abierto" ? `+${gift.coins}` : state === "listo" ? "¡Ábrelo!" : big ? "¡El máximo!" : `Día ${day}`}</span>
    </button>
  );
}

const itemsText = (items: GiftItem[]) => items.map((it) => it.name.charAt(0).toLowerCase() + it.name.slice(1)).join(", ");

export function CumplePage() {
  const now = useCumpleNow();
  const { ready, profile } = useProfile();
  const [openTask, setOpenTask] = useState<TaskId | null>(null);
  const [reveal, setReveal] = useState<{ day: number; mode: "abrir" | "ver" } | null>(null);
  const [arrived, setArrived] = useState<GiftItem[]>([]);
  const justOpened = useRef(new Set<number>());
  const year = now === null ? 0 : cumpleOf(now).year;
  const pending = ready && now !== null ? pendingItems(cumpleThisYear(profile.cumple, year)).length : 0;
  useEffect(() => {
    if (now === null || pending === 0) return;
    void deliverGifts(now).then((got) => {
      const items = got.filter((x) => !justOpened.current.has(x.day)).map((x) => x.item);
      if (items.length) setArrived((a) => [...a, ...items]);
    });
  }, [now, pending]);
  if (now === null || !ready) return null;

  const c = cumpleOf(now);
  const s = cumpleThisYear(profile.cumple, c.year);
  const name = profile.nickname || profile.name || undefined;
  const save = (p: Partial<CumpleState>) => { void saveCumple(now, p); setOpenTask(null); };

  const claim = (day: number) => {
    const mode = (s.gifts ?? []).includes(day) ? "ver" : "abrir";
    if (mode === "abrir") justOpened.current.add(day);
    setReveal({ day, mode }); sfx("click");
  };

  const active = c.inWeek || c.after;
  const closeReveal = () => setReveal(null);
  return (
    <div className="flex flex-col gap-5">
      <section className="relative overflow-hidden rounded-[2rem] bg-[#fff1d6] p-5 dark:bg-[#4a3a1e]">
        {c.isDay && <Confetti />}
        <div className="relative flex items-center gap-4">
          <div className="flex flex-1 flex-col gap-1">
            <h1 className="text-3xl md:text-4xl">{c.isDay ? `¡Feliz cumpleaños${name ? `, ${name}` : ""}!` : "Tu semana de cumpleaños"}</h1>
            <p className="text-muted-foreground">
              {c.isDay ? "Hoy es el gran día. Abre tu regalo máximo y empieza la fiesta." : c.inWeek ? `Día ${c.day} de ${WEEK}. ${faltan(c.daysLeft)} para el 10 de diciembre.` : c.teaser ? `${faltan(c.daysLeft)}. Del 4 al 10 de diciembre hay un regalo cada día y preparamos la fiesta juntos.` : c.after ? "Así quedó tu fiesta. ¡El próximo año la hacemos otra vez!" : "Tu cumpleaños es el 10 de diciembre. Una semana antes empiezan los regalos."}
            </p>
          </div>
          {!c.isDay && (c.inWeek || c.teaser) && <div className="grid size-20 shrink-0 place-items-center rounded-3xl bg-card"><span className="flex flex-col items-center leading-none"><span className="text-3xl font-bold text-primary">{c.daysLeft}</span><span className="text-[11px] font-semibold text-muted-foreground">{c.daysLeft === 1 ? "día" : "días"}</span></span></div>}
        </div>
      </section>

      <section aria-labelledby="regalos" className="flex flex-col gap-2">
        <h2 id="regalos" className="text-xl">Un regalo cada día</h2>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-7">
          {GIFTS.map((g, i) => {
            const day = i + 1;
            const state = (s.gifts ?? []).includes(day) ? "abierto" : c.inWeek && day <= c.day ? "listo" : "cerrado";
            return <GiftBox key={day} day={day} state={state} gift={g} onOpen={() => claim(day)} />;
          })}
        </div>
        {arrived.length > 0 && (
          <p className="flex items-center gap-2 rounded-2xl bg-primary/10 px-4 py-3 text-sm font-semibold" role="status">
            <Sparkles className="size-4 shrink-0 text-primary" aria-hidden />Llegó lo que traían tus regalos: {itemsText(arrived)}.
          </p>
        )}
      </section>

      {active && (
        <section aria-labelledby="salon" className="flex flex-col gap-2">
          <h2 id="salon" className="text-xl">El salón de la fiesta</h2>
          <PartyRoom s={s} name={name} />
        </section>
      )}

      {c.isDay && <Party s={s} now={now} name={name} character={profile.character} outfit={profile.outfit} onGift={() => { if (!(s.gifts ?? []).includes(WEEK)) claim(WEEK); }} />}

      {(s.gifts?.length ?? 0) > 0 || active ? <GiftShelf s={s} year={c.year} onView={(day) => setReveal({ day, mode: "ver" })} /> : null}

      {(c.inWeek || c.teaser) && (
        <section aria-labelledby="preparativos" className="flex flex-col gap-2">
          <h2 id="preparativos" className="text-xl">Preparar la fiesta</h2>
          <p className="text-sm text-muted-foreground">Cada día se abre una tarea nueva. Si se te pasó un día, puedes hacerla después.</p>
          <ul className="flex flex-col gap-2">
            {TASKS.map((t, i) => {
              const day = i + 1;
              const open = c.inWeek && day <= c.day;
              const done = taskDone(s, t.id);
              return (
                <li key={t.id} className={cn("flex flex-col gap-3 rounded-3xl border-2 p-3", done ? "border-[#8aa86a] bg-card" : open ? "border-primary/40 bg-card" : "border-dashed border-border bg-secondary/40")}>
                  <div className="flex items-center gap-3">
                    <span className={cn("grid size-10 shrink-0 place-items-center rounded-2xl text-sm font-bold", done ? "bg-[#8aa86a] text-white" : open ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground")}>{done ? <Check className="size-5" aria-hidden /> : open ? day : <Lock className="size-4" aria-hidden />}</span>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="font-semibold">{t.name}</span>
                      <span className="text-xs text-muted-foreground">{open ? t.text : `Se abre el ${DATE(day)}`}</span>
                    </div>
                    {open && openTask !== t.id && <button type="button" onClick={() => { setOpenTask(t.id); sfx("click"); }} className={cn(btn, "shrink-0 px-4", done ? "border-2 border-border bg-card" : "bg-primary text-primary-foreground")}>{done ? "Cambiar" : "Hacer"}</button>}
                  </div>
                  {openTask === t.id && (
                    <div className="flex flex-col gap-3 border-t border-border pt-3">
                      {t.id === "invitaciones" && <TaskInvites s={s} onSave={save} />}
                      {t.id === "globos" && <TaskBalloons s={{ ...s, balloons: undefined }} onSave={save} />}
                      {t.id === "guirnalda" && <TaskGarland s={{ ...s, garland: false }} year={c.year} onSave={save} />}
                      {t.id === "pastel" && <TaskCake s={s} name={name} onSave={save} />}
                      {t.id === "pinata" && <TaskPinata s={{ ...s, pinata: undefined }} onSave={save} />}
                      {t.id === "bolsitas" && <TaskBags s={s} onSave={save} />}
                      <button type="button" onClick={() => setOpenTask(null)} className={cn(btn, "self-start bg-secondary")}>Cerrar</button>
                    </div>
                  )}
                </li>
              );
            })}
            <li className={cn("flex items-center gap-3 rounded-3xl border-2 p-3", c.isDay ? "border-primary bg-primary/10" : "border-dashed border-border bg-secondary/40")}>
              <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground"><PartyPopper className="size-5" aria-hidden /></span>
              <div className="flex flex-col"><span className="font-semibold">¡La fiesta!</span><span className="text-xs text-muted-foreground">{c.isDay ? "¡Es hoy! Está más arriba." : "El 10 de diciembre: pastel, velitas, piñata y el regalo más grande."}</span></div>
            </li>
          </ul>
        </section>
      )}

      {reveal && (
        <GiftReveal key={reveal.day} day={reveal.day} mode={reveal.mode} now={now} s={s} name={name} character={profile.character} outfit={profile.outfit}
          house={profile.mochito_house as House | undefined} mochitoOutfit={profile.mochito_outfit} onClose={closeReveal} />
      )}

      <p className="text-center text-xs text-muted-foreground">{CREDIT}.</p>
    </div>
  );
}
