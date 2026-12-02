"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, FlaskConical, Paintbrush, Star } from "lucide-react";
import { finishAgility, finishCircus, finishMural, finishScience } from "@/lib/mochito-actions";
import {
  BALANCE_MS, BALANCE_SAFE, EXPERIMENTS, JUGGLE_COLORS, MURAL_PANELS, PAINTS, PAINT_NAMES, TEMPLATES,
  courseOf, courseTime, experimentOf, jumpGrade, juggleOf, markAt, ribbonOf, spotOf, wobble,
  type Agility, type ExperimentId, type Mural, type MuralPanel, type Science, type TemplateId,
} from "@/lib/mochito-extra-12";
import { sfx } from "@/lib/sfx";
import { cn } from "@/lib/utils";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
type Done = { after: number; before: number; medals: string[]; sticker: { name: string } | null } | null | undefined;
const btn = "min-h-11 rounded-2xl px-5 text-sm font-semibold active:scale-[0.97]";

function doneLine(r: Done, base: string) {
  if (!r) return base;
  if (r.after > r.before) return `${base} ¡Y subí al nivel ${r.after}!`;
  if (r.medals.length) return `${base} ¡Y gané la medalla «${r.medals[0]}»!`;
  if (r.sticker) return `${base} Me gané la pegatina «${r.sticker.name}».`;
  return base;
}

function DoneToday({ text, onClose, children }: { text: string; onClose: () => void; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-3xl bg-secondary/60 px-4 py-3 text-sm">{text}</p>
      {children}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>Volver</button>
    </div>
  );
}

/** Un reloj que avanza mientras `on` está prendido (para lo que se mueve con el tiempo). */
function useClock(on: boolean) {
  const [t, setT] = useState(0);
  const start = useRef(0);
  useEffect(() => {
    if (!on) return;
    start.current = performance.now();
    let id = 0;
    const tick = () => { setT(performance.now() - start.current); id = requestAnimationFrame(tick); };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [on]);
  return on ? t : 0;
}

/** El equilibrista: la barra se mueve sola y las flechas la corrigen. Termina al caerse o al llegar. */
function useBalance(seed: number, onEnd: (ok: boolean) => void) {
  const [phase, setPhase] = useState<"idle" | "on" | "ok" | "fell">("idle");
  const [t, setT] = useState(0);
  const [offset, setOffset] = useState(0);
  const off = useRef(0);
  const end = useRef(onEnd);
  useEffect(() => { end.current = onEnd; });
  useEffect(() => {
    if (phase !== "on") return;
    const start = performance.now();
    let id = 0;
    const tick = () => {
      const now = performance.now() - start;
      const bar = wobble(now, seed) + off.current;
      if (Math.abs(bar - 0.5) > BALANCE_SAFE) { setPhase("fell"); end.current(false); return; }
      if (now >= BALANCE_MS) { setPhase("ok"); end.current(true); return; }
      setT(now);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [phase, seed]);
  return {
    phase, t,
    bar: phase === "on" ? wobble(t, seed) + offset : 0.5,
    start: () => { off.current = 0; setOffset(0); setT(0); setPhase("on"); },
    lean: (d: number) => { off.current += d; setOffset(off.current); },
  };
}

function Stars({ n }: { n: number }) {
  return <span className="flex gap-1" aria-label={`${n} de 3 estrellas`} role="img">{[0, 1, 2].map((i) => <Star key={i} className={cn("size-6", i < n ? "fill-[#f6c744] text-[#c99a1e]" : "text-muted-foreground")} aria-hidden />)}</span>;
}

// ── Ir al circo ─────────────────────────────────────────────────────

/** El circo: repite los malabares del payaso, mantén al equilibrista y aplaude cuando el reflector lo ilumina. Una función al día. */
export function CircusScene({ day, done, onLine, onClose }: { day: string; done: boolean; onLine: (s: string) => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [seq] = useState(() => juggleOf(day));
  const [step, setStep] = useState<"malabares" | "equilibrio" | "aplauso" | "fin">("malabares");
  const [stars, setStars] = useState(0);
  const [msg, setMsg] = useState("");
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);
  const [watching, setWatching] = useState(false);
  const [lit, setLit] = useState<number | null>(null);
  const [pos, setPos] = useState(0);
  const [missed, setMissed] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const balance = useBalance(day.length, (ok) => {
    if (ok) { setStars((s) => s + 1); setMsg("¡Llegó al otro lado! Una estrella."); sfx("coin"); }
    else { setMsg("¡Uy! Se bajó de la cuerda. No pasa nada, lo hizo muy bien."); sfx("sad"); }
  });
  const bal = balance.phase;
  const balancing = bal === "on";
  const t = balance.t;
  const [clapOn, setClapOn] = useState(false);
  const ct = useClock(clapOn);
  const [claps, setClaps] = useState<boolean[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const bar = balance.bar;

  if (done && step === "malabares" && !watching && pos === 0) return <DoneToday text="Hoy ya fuimos al circo. Todavía me río del payaso. Mañana hay otra función." onClose={onClose} />;

  function watch() {
    timers.current.forEach(clearTimeout);
    setWatching(true); setPos(0); setMissed(false); setMsg("Mira el orden de las pelotas…");
    seq.forEach((c, i) => {
      timers.current.push(setTimeout(() => { setLit(c); sfx("click"); }, 300 + i * 650));
      timers.current.push(setTimeout(() => setLit(null), 300 + i * 650 + 420));
    });
    timers.current.push(setTimeout(() => { setWatching(false); setMsg("¡Tu turno! Lánzalas en el mismo orden."); }, 400 + seq.length * 650));
  }
  function toss(c: number) {
    if (watching || step !== "malabares") return;
    setLit(c); timers.current.push(setTimeout(() => setLit(null), 200));
    if (c !== seq[pos]) { setMissed(true); setMsg(`Esa no: tocaba la ${JUGGLE_COLORS[seq[pos]].id}. Sigue con la siguiente.`); sfx("sad"); }
    else sfx("click");
    if (pos + 1 < seq.length) { setPos(pos + 1); return; }
    const ok = !missed && c === seq[pos];
    if (ok) setStars((s) => s + 1);
    setMsg(ok ? "¡Malabares perfectos! Una estrella." : "¡Bien! El payaso casi se equivoca contigo.");
    setStep("equilibrio"); setPos(0);
    onLine("Ahora sale el equilibrista. ¡Ayúdalo a no caerse!");
  }
  function lean(d: number) { if (balancing) { balance.lean(d); sfx("click"); } }
  function clap() {
    if (!clapOn) return;
    const ok = (() => { const p = spotOf(ct); return p > 0.4 && p < 0.6; })();
    const next = [...claps, ok];
    setClaps(next); sfx(ok ? "coin" : "click");
    if (next.length >= 3) {
      setClapOn(false);
      const good = next.filter(Boolean).length;
      const total = stars + (good >= 2 ? 1 : 0);
      if (good >= 2) setStars(total);
      if (sent.current) return;
      sent.current = true;
      setStep("fin");
      void finishCircus(total).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, total >= 3 ? "¡Tres estrellas! El payaso me regaló su nariz roja." : "¡Qué función! Me encantaron los malabares.")); });
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2"><p className="text-sm font-semibold">Función de hoy</p><Stars n={stars} /></div>
      {step === "malabares" && (
        <>
          <p className="min-h-5 text-sm" aria-live="polite">{msg || "El payaso va a lanzar 5 pelotas. Mira el orden y luego repítelo."}</p>
          <div className="flex h-28 items-end justify-center gap-3 rounded-3xl bg-[#3a2f5a] p-4">
            {JUGGLE_COLORS.map((c, i) => (
              <motion.span key={c.id} className="block size-10 rounded-full border-2 border-white/30" style={{ background: c.color }} animate={{ transform: lit === i && !reduce ? "translateY(-40px)" : "translateY(0px)", opacity: lit === null || lit === i ? 1 : 0.55 }} transition={{ duration: 0.25, ease: EASE_OUT }} aria-hidden />
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={watch} disabled={watching} className={cn(btn, "bg-primary text-primary-foreground disabled:opacity-50")}>{pos === 0 && !msg ? "Ver al payaso" : "Ver otra vez"}</button>
          </div>
          <div className="grid grid-cols-4 gap-2" role="group" aria-label="Pelotas">
            {JUGGLE_COLORS.map((c, i) => <button key={c.id} type="button" disabled={watching} onClick={() => toss(i)} aria-label={`Pelota ${c.id}`} className="h-14 rounded-2xl border-2 border-black/10 active:scale-[0.97] disabled:opacity-50" style={{ background: c.color }} />)}
          </div>
        </>
      )}
      {step === "equilibrio" && (
        <>
          <p className="min-h-5 text-sm" aria-live="polite">{msg || "La cuerda se mueve sola. Usa las flechas para que el equilibrista no se salga de la zona verde."}</p>
          <div className="relative h-24 overflow-hidden rounded-3xl bg-[#3a2f5a]" tabIndex={0} onKeyDown={(e) => { if (e.key === "ArrowLeft") { e.preventDefault(); lean(-0.1); } if (e.key === "ArrowRight") { e.preventDefault(); lean(0.1); } }} aria-label="Cuerda floja. Flechas para inclinarse." role="group">
            <span className="absolute inset-y-6 block rounded-full bg-[#4a9a5b]/40" style={{ left: `${(0.5 - BALANCE_SAFE) * 100}%`, right: `${(0.5 - BALANCE_SAFE) * 100}%` }} aria-hidden />
            <span className="absolute inset-x-0 top-1/2 block h-0.5 bg-white/60" aria-hidden />
            <span className="absolute top-3 block h-14 w-3 -translate-x-1/2 rounded-full bg-[#f6c744]" style={{ left: `${Math.max(0, Math.min(1, bar)) * 100}%` }} aria-hidden />
            {balancing && <span className="absolute bottom-1 right-2 text-xs text-white/80">{Math.max(0, Math.ceil((BALANCE_MS - t) / 1000))} s</span>}
          </div>
          <div className="flex flex-wrap gap-2">
            {bal === "idle" && <button type="button" onClick={() => { setMsg(""); balance.start(); }} className={cn(btn, "bg-primary text-primary-foreground")}>¡Que empiece!</button>}
            {balancing && (
              <>
                <button type="button" onClick={() => lean(-0.1)} aria-label="Inclinar a la izquierda" className={cn(btn, "bg-card border-2 border-border")}><ArrowLeft className="size-5" aria-hidden /></button>
                <button type="button" onClick={() => lean(0.1)} aria-label="Inclinar a la derecha" className={cn(btn, "bg-card border-2 border-border")}><ArrowRight className="size-5" aria-hidden /></button>
              </>
            )}
            {(bal === "ok" || bal === "fell") && <button type="button" onClick={() => { setStep("aplauso"); setMsg(""); onLine("¡Último acto! Aplaude cuando la luz ilumine al artista."); }} className={cn(btn, "bg-primary text-primary-foreground")}>Siguiente acto</button>}
          </div>
        </>
      )}
      {step === "aplauso" && (
        <>
          <p className="min-h-5 text-sm" aria-live="polite">Aplausos: {claps.filter(Boolean).length} buenos de {claps.length}. Aplaude cuando el reflector esté sobre la estrella del circo (en medio). Tienes 3.</p>
          <div className="relative h-24 overflow-hidden rounded-3xl bg-[#1d1830]">
            <span className="absolute left-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#ef7fa6]" aria-hidden><Star className="size-7 fill-[#fffaf0] text-[#fffaf0]" /></span>
            {clapOn && <span className="absolute top-0 block h-full w-16 -translate-x-1/2 bg-[radial-gradient(closest-side,rgb(255_240_180/0.7),transparent)]" style={{ left: `${spotOf(ct) * 100}%` }} aria-hidden />}
          </div>
          {!clapOn ? <button type="button" onClick={() => setClapOn(true)} className={cn(btn, "self-start bg-primary text-primary-foreground")}>Prender el reflector</button> : <button type="button" onClick={clap} className={cn(btn, "self-start bg-primary text-primary-foreground")}>¡Aplaudir!</button>}
        </>
      )}
      {step === "fin" && <p className="text-sm">¡Fin de la función! Ganaste {stars} {stars === 1 ? "estrella" : "estrellas"} y {coins} monedas.</p>}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{step === "fin" ? "Volver" : "Salir"}</button>
    </div>
  );
}

// ── Feria de ciencias ───────────────────────────────────────────────

/** La feria de ciencias: predice qué va a pasar, pruébalo y aprende por qué. Un experimento al día. */
export function ScienceScene({ day, science, onLine, onClose }: { day: string; science?: Science; onLine: (s: string) => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  const done = science?.last === day;
  const [exp] = useState(() => experimentOf(day, Object.keys(science?.done ?? {})));
  const [k, setK] = useState(0);
  const [guess, setGuess] = useState<number | null>(null);
  const [tested, setTested] = useState(false);
  const [right, setRight] = useState(0);
  const [fin, setFin] = useState(false);
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);
  const album = { ...science?.done, ...(fin ? { [exp.id]: 1 } : {}) };

  if (done && !fin) return <DoneToday text="Hoy ya fuimos a la feria de ciencias. Mi cuaderno quedó lleno de notas." onClose={onClose}><Lab done={album} /></DoneToday>;

  const q = exp.qs[k];
  function test() {
    if (guess === null) return;
    setTested(true);
    if (guess === q.ok) { setRight((r) => r + 1); sfx("coin"); } else sfx("sad");
  }
  function next() {
    if (k + 1 < exp.qs.length) { setK(k + 1); setGuess(null); setTested(false); sfx("click"); return; }
    if (sent.current) return;
    sent.current = true;
    setFin(true);
    void finishScience(exp.id as ExperimentId, right).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, right >= 3 ? "¡Listón azul! Somos científicos de verdad." : "¡Qué divertido es experimentar!")); });
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3 rounded-3xl p-3 text-white" style={{ background: exp.color }}>
        <FlaskConical className="size-7 shrink-0" aria-hidden />
        <div><p className="text-xs opacity-80">Experimento de hoy</p><p className="font-semibold">{exp.name}</p></div>
      </div>
      {!fin ? (
        <>
          <p className="text-sm">Prueba {k + 1} de {exp.qs.length}: <span className="font-semibold">{q.q}</span>. ¿Qué crees que pasará?</p>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Tu predicción">
            {q.a.map((a, i) => <button key={a} type="button" role="radio" aria-checked={guess === i} disabled={tested} onClick={() => { setGuess(i); sfx("click"); }} className={cn("min-h-11 rounded-full border-2 px-4 text-sm font-semibold active:scale-[0.97]", tested && i === q.ok ? "border-[#2f7a3e] bg-[#a7d39a] text-[#1d3a1a]" : guess === i ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}>{a}</button>)}
          </div>
          {!tested ? (
            <button type="button" disabled={guess === null} onClick={test} className={cn(btn, "self-start bg-primary text-primary-foreground disabled:opacity-50")}>¡A probar!</button>
          ) : (
            <>
              <motion.p initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(6px)" }} animate={{ opacity: 1, transform: "translateY(0px)" }} transition={{ duration: 0.3, ease: EASE_OUT }} className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">
                <span className="font-semibold">{guess === q.ok ? "¡Bien predicho! " : `Pasó otra cosa: ${q.a[q.ok].toLowerCase()}. `}</span>{q.why}
              </motion.p>
              <button type="button" onClick={next} className={cn(btn, "self-start bg-primary text-primary-foreground")}>{k + 1 < exp.qs.length ? "Siguiente prueba" : "Ver mi listón"}</button>
            </>
          )}
        </>
      ) : (
        <>
          <div className="flex items-center gap-3">
            <span className="grid size-14 place-items-center rounded-full text-xs font-bold text-white" style={{ background: ribbonOf(right).color }} aria-hidden>{right}/3</span>
            <p className="text-sm">¡{ribbonOf(right).name}! Acertaste {right} de 3. Ganaste {coins} monedas.</p>
          </div>
          <Lab done={album} />
        </>
      )}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{fin ? "Volver" : "Salir"}</button>
    </div>
  );
}

function Lab({ done }: { done: Partial<Record<string, number>> }) {
  const n = EXPERIMENTS.filter((e) => (done[e.id] ?? 0) > 0).length;
  return (
    <section aria-labelledby="cuaderno" className="flex flex-col gap-2">
      <h3 id="cuaderno" className="text-sm font-semibold">Cuaderno de experimentos <span className="font-normal text-muted-foreground">({n} de {EXPERIMENTS.length})</span></h3>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {EXPERIMENTS.map((e) => { const on = (done[e.id] ?? 0) > 0; return <li key={e.id} className={cn("flex min-h-11 items-center gap-2 rounded-2xl p-2 text-xs font-semibold", on ? "bg-card" : "bg-secondary/60 text-muted-foreground")}><span className="block size-3 shrink-0 rounded-full" style={{ background: on ? e.color : "currentColor", opacity: on ? 1 : 0.3 }} aria-hidden />{on ? e.name : "?"}</li>; })}
      </ul>
    </section>
  );
}

// ── Pintar un mural ─────────────────────────────────────────────────

/** Una plantilla del mural: cada parte se puede tocar para escogerla. */
export function TemplateArt({ tpl, colors, sel, onPart }: { tpl: TemplateId; colors: (number | null)[]; sel?: number | null; onPart?: (i: number) => void }) {
  const fill = (i: number) => (colors[i] !== null && colors[i] !== undefined && colors[i]! >= 0 ? PAINTS[colors[i]!] : "#f4efe6");
  const part = (i: number, d: string) => <path key={i} d={d} fill={fill(i)} stroke={sel === i ? "#d6453d" : "#5a4526"} strokeWidth={sel === i ? 2.2 : 1.2} strokeLinejoin="round" onClick={onPart ? () => onPart(i) : undefined} className={onPart ? "cursor-pointer" : undefined} />;
  const P: Record<TemplateId, string[]> = {
    sol: ["M0 0 H100 V70 H0 Z", "M78 22 m-12 0 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0", "M18 34 q4 -12 16 -8 q8 -10 18 0 q10 0 8 10 H18 q-6 0 0 -2z", "M0 70 q25 -10 50 0 t50 0 V100 H0 Z"],
    casa: ["M24 50 H76 V92 H24 Z", "M18 52 L50 20 L82 52 Z", "M44 66 H56 V92 H44 Z", "M30 58 H40 V68 H30 Z M60 58 H70 V68 H60 Z"],
    arbol: ["M50 12 a30 26 0 1 0 0.1 0 Z", "M44 56 H56 V92 H44 Z", "M36 30 a4 4 0 1 0 0.1 0 M60 26 a4 4 0 1 0 0.1 0 M56 44 a4 4 0 1 0 0.1 0 M38 46 a4 4 0 1 0 0.1 0", "M0 88 H100 V100 H0 Z"],
    flor: ["M50 20 a12 12 0 1 1 -0.1 0 M32 38 a12 12 0 1 1 -0.1 0 M68 38 a12 12 0 1 1 -0.1 0 M38 58 a12 12 0 1 1 -0.1 0 M62 58 a12 12 0 1 1 -0.1 0", "M50 34 a9 9 0 1 1 -0.1 0 Z", "M48 54 H52 V96 H48 Z M52 76 q12 -8 16 -2 q-8 6 -16 4z", "M0 0 H100 V100 H0 Z"],
    mochito: ["M50 22 C74 22 80 44 78 60 C76 80 62 88 50 88 C38 88 24 80 22 60 C20 44 26 22 50 22 Z", "M24 30 C10 34 8 56 18 66 C24 58 26 44 30 32 Z M76 30 C90 34 92 56 82 66 C76 58 74 44 70 32 Z", "M50 62 m-7 0 a7 5 0 1 0 14 0 a7 5 0 1 0 -14 0", "M0 0 H100 V100 H0 Z"],
    arcoiris: ["M8 80 A42 42 0 0 1 92 80 H82 A32 32 0 0 0 18 80 Z", "M18 80 A32 32 0 0 1 82 80 H72 A22 22 0 0 0 28 80 Z", "M28 80 A22 22 0 0 1 72 80 H62 A12 12 0 0 0 38 80 Z", "M0 0 H100 V100 H0 Z"],
  };
  const order = tpl === "flor" || tpl === "mochito" || tpl === "arcoiris" ? [3, 0, 1, 2] : [0, 1, 2, 3];
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
      {order.map((i) => part(i, P[tpl][i]))}
      {tpl === "mochito" && <><circle cx="40" cy="48" r="4" fill="#2b2622" /><circle cx="60" cy="48" r="4" fill="#2b2622" /><path d="M44 72 q6 5 12 0" stroke="#2b2622" strokeWidth="1.6" fill="none" /></>}
    </svg>
  );
}

function Wall({ panels, today }: { panels: MuralPanel[]; today?: number }) {
  return (
    <div className="grid grid-cols-3 gap-1 rounded-3xl bg-[#c9b8a8] p-2 dark:bg-[#5a4a3e]" role="img" aria-label={`Mural: ${panels.length} de ${MURAL_PANELS} paneles pintados`}>
      {Array.from({ length: MURAL_PANELS }, (_, i) => (
        <div key={i} className={cn("aspect-square overflow-hidden rounded-lg", i === today ? "ring-2 ring-primary" : "", panels[i] ? "" : "bg-[#efe6da] dark:bg-[#6a5a4e]")}>
          {panels[i] && <TemplateArt tpl={panels[i].tpl} colors={panels[i].colors} />}
        </div>
      ))}
    </div>
  );
}

/** El mural: cada día se pinta un panel nuevo con una plantilla y tus colores. Con la pared llena se empieza otra. */
export function MuralScene({ day, mural, onLine, onClose }: { day: string; mural?: Mural; onLine: (s: string) => void; onClose: () => void }) {
  const done = mural?.last === day;
  const full = (mural?.panels?.length ?? 0) >= MURAL_PANELS;
  const base = full ? [] : mural?.panels ?? [];
  const [tpl, setTpl] = useState<TemplateId | null>(null);
  const [colors, setColors] = useState<(number | null)[]>([]);
  const [sel, setSel] = useState<number | null>(0);
  const [fin, setFin] = useState(false);
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);

  if (done && !fin) return <DoneToday text="Hoy ya pintamos. Tengo pintura hasta en las orejas. Mañana sigue otro panel." onClose={onClose}><Wall panels={mural?.panels ?? []} /></DoneToday>;

  const t = TEMPLATES.find((x) => x.id === tpl);
  function paint(c: number) {
    if (sel === null || !t) return;
    const next = colors.map((x, i) => (i === sel ? c : x));
    setColors(next); sfx("click");
    const empty = next.findIndex((x) => x === null);
    setSel(empty >= 0 ? empty : sel);
  }
  const ready = !!t && colors.every((c) => c !== null);
  function save() {
    if (!tpl || !ready || sent.current) return;
    sent.current = true;
    const panel = { tpl, colors: colors as number[] };
    setFin(true);
    void finishMural(panel).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, "¡Quedó precioso! Lo voy a ver todos los días.")); });
  }
  const shown = fin && tpl ? [...base, { tpl, colors: colors as number[] }] : base;

  return (
    <div className="flex flex-col gap-3">
      <Wall panels={shown} today={fin ? undefined : base.length} />
      {!fin && !t && (
        <>
          <p className="text-sm">{full ? "¡La pared está llena! Empezamos una pared nueva. " : ""}¿Qué pintamos hoy en el panel {base.length + 1}?</p>
          <div className="grid grid-cols-3 gap-2">
            {TEMPLATES.map((x) => (
              <button key={x.id} type="button" onClick={() => { setTpl(x.id); setColors(x.parts.map(() => null)); setSel(0); sfx("click"); }} className="flex flex-col items-center gap-1 rounded-2xl border-2 border-border bg-card p-1.5 text-xs font-semibold active:scale-[0.97]">
                <span className="block size-16"><TemplateArt tpl={x.id} colors={x.parts.map(() => null)} /></span>{x.name}
              </button>
            ))}
          </div>
        </>
      )}
      {!fin && t && (
        <>
          <div className="mx-auto size-48"><TemplateArt tpl={t.id} colors={colors} sel={sel} onPart={(i) => { setSel(i); sfx("click"); }} /></div>
          <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Parte a pintar">
            {t.parts.map((p, i) => <button key={p} type="button" role="radio" aria-checked={sel === i} onClick={() => setSel(i)} className={cn("min-h-11 rounded-full border-2 px-3 text-xs font-semibold active:scale-[0.97]", sel === i ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}>{p}{colors[i] !== null ? " ✓" : ""}</button>)}
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Colores">
            {PAINTS.map((c, i) => <button key={c} type="button" onClick={() => paint(i)} aria-label={`Pintar de ${PAINT_NAMES[i]}`} className="size-11 rounded-full border-2 border-black/15 active:scale-[0.97]" style={{ background: c }} />)}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={!ready} onClick={save} className={cn(btn, "bg-primary text-primary-foreground disabled:opacity-50")}><Paintbrush className="mr-1.5 inline size-4" aria-hidden />Listo, ¡al mural!</button>
            <button type="button" onClick={() => { setTpl(null); setColors([]); }} className={cn(btn, "border-2 border-border bg-card")}>Otra plantilla</button>
          </div>
        </>
      )}
      {fin && <p className="text-sm">¡Panel pintado! Ganaste {coins} monedas.</p>}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{fin ? "Volver" : "Salir"}</button>
    </div>
  );
}

// ── Circuito de agilidad ────────────────────────────────────────────

/** El circuito: en cada obstáculo, toca «¡Salta!» cuando la marca esté en la zona verde. Un circuito al día. */
export function AgilityScene({ day, agility, onLine, onClose }: { day: string; agility?: Agility; onLine: (s: string) => void; onClose: () => void }) {
  const done = agility?.last === day;
  const [course] = useState(() => courseOf(day));
  const [k, setK] = useState(0);
  const [grades, setGrades] = useState<string[]>([]);
  const [running, setRunning] = useState(false);
  const t = useClock(running);
  const [last, setLast] = useState<string | null>(null);
  const [fin, setFin] = useState<{ time: number; record: boolean; coins: number } | null>(null);
  const sent = useRef(false);

  if (done && !fin) return <DoneToday text={`Hoy ya corrimos el circuito. Mi mejor tiempo es ${agility?.best ?? "—"} segundos.`} onClose={onClose} />;

  const ob = course[Math.min(k, course.length - 1)];
  const mark = running ? markAt(t, ob.speed) : 0;
  const zone = ob.ob.zone;
  function jump() {
    if (!running) return;
    const g = jumpGrade(mark, ob.center, zone);
    const next = [...grades, g];
    setGrades(next); setLast(g); sfx(g === "tropezon" ? "sad" : "coin");
    if (k + 1 < course.length) { setK(k + 1); return; }
    setRunning(false);
    if (sent.current) return;
    sent.current = true;
    const time = courseTime(next);
    const clean = next.every((x) => x !== "tropezon");
    void finishAgility(time, clean).then((r) => { setFin({ time, record: !!r?.record, coins: r?.coins ?? 0 }); sfx("success"); onLine(doneLine(r, clean ? "¡Sin un tropezón! Soy un rayo." : "¡Uf, qué carrera! Necesito agua.")); });
  }

  return (
    <div className="flex flex-col gap-3" onKeyDown={(e) => { if (e.key === " " && running) { e.preventDefault(); jump(); } }}>
      {!fin ? (
        <>
          <p className="min-h-5 text-sm" aria-live="polite">Obstáculo {k + 1} de {course.length}: {ob.ob.name}. {last ? (last === "perfecto" ? "¡Perfecto!" : last === "bien" ? "¡Bien!" : "¡Tropezón!") : "Toca «¡Salta!» cuando la marca esté en lo verde."}</p>
          <div className="relative h-16 overflow-hidden rounded-3xl bg-[#e8cf9d] dark:bg-[#5a4526]" aria-hidden>
            <span className="absolute inset-y-2 block rounded-xl bg-[#4a9a5b]/50" style={{ left: `${(ob.center - zone / 2) * 100}%`, width: `${zone * 100}%` }} />
            <span className="absolute inset-y-2 block rounded-xl bg-[#4a9a5b]" style={{ left: `${(ob.center - zone / 8) * 100}%`, width: `${(zone / 4) * 100}%` }} />
            <span className="absolute inset-y-0 block w-1.5 -translate-x-1/2 bg-[#d6453d]" style={{ left: `${mark * 100}%` }} />
          </div>
          <div className="flex gap-1" aria-label="Obstáculos" role="img">
            {course.map((c, i) => <span key={i} className={cn("flex-1 rounded-full py-1 text-center text-[10px] font-semibold", i < grades.length ? (grades[i] === "tropezon" ? "bg-[#f3b2ac]" : "bg-[#a7d39a]") : i === k ? "bg-primary text-primary-foreground" : "bg-secondary")}>{c.ob.name}</span>)}
          </div>
          {!running ? <button type="button" onClick={() => { setRunning(true); sfx("click"); }} className={cn(btn, "self-start bg-primary text-primary-foreground")}>¡En sus marcas!</button> : <button type="button" onClick={jump} className={cn(btn, "h-14 self-stretch bg-primary text-lg text-primary-foreground")}>¡Salta!</button>}
        </>
      ) : (
        <p className="text-sm">¡Meta! Tiempo: {fin.time} segundos{fin.record ? ", ¡tu nuevo récord!" : "."} {grades.filter((g) => g === "perfecto").length} saltos perfectos. Ganaste {fin.coins} monedas.</p>
      )}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{fin ? "Volver" : "Salir"}</button>
    </div>
  );
}
