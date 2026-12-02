"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Apple, ArrowUp, Bell, Bone, Car, Cat, CornerUpLeft, CornerUpRight, Fish, Flower2, Gift, Heart, Key, Moon, PawPrint, Star, Sun, Umbrella, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEFAULT_PLAY, Result, rngFor, type Play } from "@/components/mini-games";
import { mochitoDo } from "@/lib/mochito-actions";
import {
  CHANGE_ROUNDS, CMD_NAMES, FRACTION_ROUNDS, PROG_ROUNDS, RHYME_ROUNDS, changeMake, changeSpec, fractionMake, fractionWords, progMake, rhymeMake, runProgram,
  type ChangeRound, type Cmd, type FractionRound, type ProgState, type RhymeRound,
} from "@/lib/mochito-extra-16";
import { sfx } from "@/lib/sfx";
import { cn } from "@/lib/utils";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

// ---------- Programa a Mochito ----------

const CMD_ICON: Record<Cmd, typeof ArrowUp> = { F: ArrowUp, L: CornerUpLeft, R: CornerUpRight };

/** Arma el programa antes de empezar: avanza y gira hasta llegar al hueso sin chocar. */
export function ProgramGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const make = (first: boolean) => { const r = rngFor(play, first); return Array.from({ length: PROG_ROUNDS }, () => progMake(r, play.level)); };
  const [list, setList] = useState(() => make(true));
  const [k, setK] = useState(0);
  const [prog, setProg] = useState<Cmd[]>([]);
  const [shown, setShown] = useState<ProgState | null>(null);
  const [end, setEnd] = useState<"hueso" | "choque" | "corto" | null>(null);
  const [tries, setTries] = useState(0);
  const [score, setScore] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const over = k >= PROG_ROUNDS;
  const m = list[Math.min(k, PROG_ROUNDS - 1)];
  const me = shown ?? m.start;
  const running = shown !== null && end === null;

  useEffect(() => { if (over) void mochitoDo("game", { game: "Programa a Mochito" }); }, [over]);

  function add(c: Cmd) { if (running || end === "hueso" || prog.length >= m.max) return; setProg((p) => (p.length >= m.max ? p : [...p, c])); setEnd(null); setShown(null); sfx("click"); }
  function go() {
    if (!prog.length || running) return;
    timers.current.forEach(clearTimeout);
    const res = runProgram(prog, m.start, m.n, m.rocks, m.bone);
    setTries((t) => t + 1);
    setEnd(null);
    res.trail.forEach((s, i) => timers.current.push(setTimeout(() => { setShown(s); sfx("click"); }, i * 320)));
    timers.current.push(setTimeout(() => { setEnd(res.end); sfx(res.end === "hueso" ? "coin" : "sad"); }, res.trail.length * 320 + 80));
  }
  function next() {
    setScore(score + Math.max(0.4, 1 - (tries - 1) * 0.2) * (prog.length <= m.best + 1 ? 1 : 0.85));
    setK(k + 1); setProg([]); setShown(null); setEnd(null); setTries(0);
  }
  function again() { setList(make(false)); setK(0); setProg([]); setShown(null); setEnd(null); setTries(0); setScore(0); }

  return (
    <section aria-labelledby="g-programa" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-programa" className="text-3xl">Programa a Mochito</h2>
      <p className="text-muted-foreground">Pon las órdenes en fila y toca «¡Corre!». Mochito las sigue una por una: si choca con una roca, hay que arreglar el programa.</p>
      {!over && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Nivel {k + 1} de {PROG_ROUNDS} · Órdenes: {prog.length} de {m.max} · Se puede con {m.best}</p>
          <div className="mx-auto grid w-full max-w-sm gap-1 rounded-3xl bg-[#cfe8b8] p-2 dark:bg-[#3a5230]" style={{ gridTemplateColumns: `repeat(${m.n}, minmax(0, 1fr))` }}>
            {m.rocks.map((rock, i) => (
              <div key={i} className={cn("relative grid aspect-square place-items-center rounded-lg", rock ? "bg-[#8a8478]" : "bg-card/80")}>
                {i === m.bone && <Bone className="size-3/5 text-[#8a5a2e]" aria-label="Hueso" />}
                {i === me.at && <motion.span className="absolute grid size-4/5 place-items-center rounded-full bg-primary text-primary-foreground" initial={false} animate={{ transform: `rotate(${me.dir * 90}deg)` }} transition={{ duration: 0.2, ease: EASE_OUT }} aria-label="Mochito"><ArrowUp className="size-3/5" aria-hidden /></motion.span>}
              </div>
            ))}
          </div>
          <ol className="flex min-h-12 flex-wrap gap-1 rounded-2xl bg-secondary/60 p-2" aria-label="Programa">
            {prog.length ? prog.map((c, i) => { const I = CMD_ICON[c]; return <li key={i} className="grid size-9 place-items-center rounded-lg bg-card" title={CMD_NAMES[c]}><I className="size-5" aria-label={CMD_NAMES[c]} /></li>; }) : <li className="px-2 text-sm text-muted-foreground">Todavía no hay órdenes.</li>}
          </ol>
          {end === "hueso" ? (
            <>
              <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">¡Llegó al hueso con {prog.length} órdenes{prog.length <= m.best ? ", lo mínimo posible" : ""}!</p>
              <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={next}>{k + 1 < PROG_ROUNDS ? "Siguiente nivel" : "Ver resultado"}</Button>
            </>
          ) : (
            <>
              {end && <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">{end === "choque" ? "¡Pum! Chocó o se salió. Arregla el programa." : "Se acabaron las órdenes antes de llegar. Agrega más."}</p>}
              <div className="grid grid-cols-3 gap-2">
                {(["L", "F", "R"] as Cmd[]).map((c) => { const I = CMD_ICON[c]; return <Button key={c} variant="secondary" className="h-14 flex-col gap-0 rounded-2xl text-xs" disabled={running || prog.length >= m.max} onClick={() => add(c)} title={CMD_NAMES[c]}><I className="size-5" aria-hidden />{CMD_NAMES[c]}</Button>; })}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button className="h-12 rounded-2xl px-6 text-base" disabled={!prog.length || running} onClick={go}><PawPrint aria-hidden /> ¡Corre!</Button>
                <Button variant="outline" className="h-12 rounded-2xl" disabled={!prog.length || running} onClick={() => { setProg((p) => p.slice(0, -1)); setShown(null); setEnd(null); }}><Undo2 aria-hidden /> Quitar la última</Button>
                <Button variant="ghost" className="h-12 rounded-2xl" disabled={!prog.length || running} onClick={() => { setProg([]); setShown(null); setEnd(null); }}>Borrar todo</Button>
              </div>
            </>
          )}
        </>
      )}
      {over ? <Result game="programa" play={play} score={score / PROG_ROUNDS} onAgain={again} onExit={onExit} detail={`Resolviste los ${PROG_ROUNDS} niveles.`} /> : <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>}
    </section>
  );
}

// ---------- ¿Qué cambió? ----------

const THINGS = [
  { I: Apple, name: "manzana", c: "#d6453d" }, { I: Star, name: "estrella", c: "#f6c744" }, { I: Heart, name: "corazón", c: "#ef7fa6" }, { I: Bone, name: "hueso", c: "#c9a27a" },
  { I: Car, name: "carro", c: "#3f74c4" }, { I: Cat, name: "gato", c: "#8a5a2e" }, { I: Fish, name: "pez", c: "#f08a24" }, { I: Sun, name: "sol", c: "#f6b93b" },
  { I: Moon, name: "luna", c: "#8a63c9" }, { I: Umbrella, name: "paraguas", c: "#2f9c9a" }, { I: Bell, name: "campana", c: "#c99a1e" }, { I: Flower2, name: "flor", c: "#e05a9a" },
  { I: Gift, name: "regalo", c: "#4a9a5b" }, { I: Key, name: "llave", c: "#6b6a5a" },
];
function Thing({ i, big }: { i: number; big?: boolean }) {
  const t = THINGS[i];
  return <t.I className={big ? "size-10" : "size-9"} style={{ color: t.c }} aria-label={t.name} />;
}

/** Mira las cosas, se tapan y algo cambia: ¿qué falta o qué es nuevo? */
export function ChangeGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const reduce = useReducedMotion();
  const { ms } = changeSpec(play.level);
  const make = (first: boolean) => { const r = rngFor(play, first); return Array.from({ length: CHANGE_ROUNDS }, () => changeMake(r, play.level)); };
  const [list, setList] = useState<ChangeRound[]>(() => make(true));
  const [k, setK] = useState(0);
  const [phase, setPhase] = useState<"mira" | "tapa" | "busca" | "listo">("mira");
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const over = k >= CHANGE_ROUNDS;
  const q = list[Math.min(k, CHANGE_ROUNDS - 1)];
  const cols = q.before.length <= 4 ? 2 : q.before.length <= 6 ? 3 : 4;

  useEffect(() => { if (over) void mochitoDo("game", { game: "¿Qué cambió?" }); }, [over]);

  function ready() {
    timers.current.forEach(clearTimeout);
    timers.current.push(setTimeout(() => { setPhase("tapa"); sfx("click"); }, ms));
    timers.current.push(setTimeout(() => setPhase("busca"), ms + 700));
  }
  function start() { setPhase("mira"); ready(); }
  function choose(v: number) {
    if (phase !== "busca") return;
    setPicked(v); setPhase("listo");
    const ok = q.kind === "falta" ? v === q.before[q.spot] : v === q.spot;
    if (ok) { setRight(right + 1); sfx("coin"); } else sfx("sad");
  }
  function next() { setK(k + 1); setPicked(null); setPhase("mira"); ready(); }
  function again() { setList(make(false)); setK(0); setPicked(null); setRight(0); setPhase("mira"); ready(); }
  const [started, setStarted] = useState(false);
  const ok = picked !== null && (q.kind === "falta" ? picked === q.before[q.spot] : picked === q.spot);

  return (
    <section aria-labelledby="g-quecambio" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-quecambio" className="text-3xl">¿Qué cambió?</h2>
      <p className="text-muted-foreground">Mira bien las cosas. Se van a tapar y algo va a cambiar: puede que falte una o que aparezca una nueva.</p>
      {!over && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Ronda {k + 1} de {CHANGE_ROUNDS} · Aciertos: {right}{phase === "mira" && started ? " · ¡Memoriza!" : ""}</p>
          <div className="relative mx-auto grid w-full max-w-sm gap-2 rounded-3xl bg-secondary/60 p-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {(phase === "mira" ? q.before : q.after).map((v, i) => {
              const canTap = phase === "busca" && q.kind === "nuevo" && v !== null;
              return (
                <button key={i} type="button" disabled={!canTap} onClick={() => choose(i)} className={cn("grid aspect-square place-items-center rounded-2xl bg-card", phase === "listo" && i === q.spot && "ring-4 ring-[#2f7a3e]", phase === "listo" && q.kind === "nuevo" && picked === i && i !== q.spot && "ring-4 ring-[#c4453d]", canTap && "active:scale-[0.97]")} aria-label={v === null ? "Lugar vacío" : THINGS[v].name}>
                  {v !== null && <Thing i={v} />}
                </button>
              );
            })}
            {phase === "tapa" && <motion.div className="absolute inset-0 grid place-items-center rounded-3xl bg-primary text-lg font-bold text-primary-foreground" initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "scaleY(0.95)" }} animate={{ opacity: 1, transform: "scaleY(1)" }} transition={{ duration: 0.2, ease: EASE_OUT }}>¡Ojos cerrados!</motion.div>}
          </div>
          {!started && <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={() => { setStarted(true); start(); }}>¡Listo, a mirar!</Button>}
          {phase === "busca" && (q.kind === "falta" ? (
            <>
              <p className="text-sm font-semibold">¿Qué falta?</p>
              <div className="flex flex-wrap justify-center gap-2">{q.options.map((v) => <button key={v} type="button" onClick={() => choose(v)} className="grid size-16 place-items-center rounded-2xl border-4 border-border bg-card active:scale-[0.97]"><Thing i={v} big /></button>)}</div>
            </>
          ) : <p className="text-sm font-semibold">Hay algo nuevo. ¡Tócalo!</p>)}
          {phase === "listo" && (
            <>
              <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite"><span className="font-semibold">{ok ? "¡Bien visto! " : "Casi. "}</span>{q.kind === "falta" ? `Faltaba: ${THINGS[q.before[q.spot]].name}.` : `Lo nuevo era: ${THINGS[q.after[q.spot]!].name} (antes había ${THINGS[q.before[q.spot]].name === "llave" ? "una llave" : `un${["manzana", "estrella", "luna", "flor", "campana", "llave"].includes(THINGS[q.before[q.spot]].name) ? "a" : ""} ${THINGS[q.before[q.spot]].name}`}).`}</p>
              <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={next}>{k + 1 < CHANGE_ROUNDS ? "Siguiente" : "Ver resultado"}</Button>
            </>
          )}
        </>
      )}
      {over ? <Result game="quecambio" play={play} score={right / CHANGE_ROUNDS} onAgain={again} onExit={onExit} detail={`Acertaste ${right} de ${CHANGE_ROUNDS}.`} /> : <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>}
    </section>
  );
}

// ---------- Rimas ----------

/** ¿Qué palabra rima? Se fija en cómo termina cada palabra. */
export function RhymeGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const reduce = useReducedMotion();
  const make = (first: boolean) => { const r = rngFor(play, first); return Array.from({ length: RHYME_ROUNDS }, () => rhymeMake(r, play.level)); };
  const [list, setList] = useState<RhymeRound[]>(() => make(true));
  const [k, setK] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const over = k >= RHYME_ROUNDS;
  const q = list[Math.min(k, RHYME_ROUNDS - 1)];
  const ending = (w: string) => { const v = w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); const m = v.match(/[aeiou][^aeiou]*[aeiou]?[^aeiou]*$/); return m ? m[0] : v.slice(-3); };

  useEffect(() => { if (over) void mochitoDo("game", { game: "Rimas" }); }, [over]);

  function choose(i: number) { if (picked !== null) return; setPicked(i); if (i === q.ok) { setRight(right + 1); sfx("coin"); } else sfx("sad"); }

  return (
    <section aria-labelledby="g-rimas" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-rimas" className="text-3xl">Rimas</h2>
      <p className="text-muted-foreground">Dos palabras riman cuando terminan con el mismo sonido, como «gato» y «pato».</p>
      {!over && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Palabra {k + 1} de {RHYME_ROUNDS} · Aciertos: {right}</p>
          <motion.p key={k} initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "scale(0.95)" }} animate={{ opacity: 1, transform: "scale(1)" }} transition={{ duration: 0.25, ease: EASE_OUT }} className="rounded-3xl bg-secondary/60 py-6 text-center font-heading text-4xl tracking-wide">{q.word}</motion.p>
          <p className="text-center text-sm">¿Cuál rima con <span className="font-semibold">{q.word.toLowerCase()}</span>?</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {q.options.map((o, i) => <button key={o} type="button" disabled={picked !== null} onClick={() => choose(i)} className={cn("min-h-14 rounded-2xl border-4 text-xl font-semibold active:scale-[0.97]", picked !== null && i === q.ok ? "border-[#2f7a3e] bg-[#a7d39a] text-[#1d3a1a]" : picked === i ? "border-[#c4453d] bg-[#f3b2ac] text-[#5a1d18]" : "border-border bg-card")}>{o}</button>)}
          </div>
          {picked !== null && (
            <>
              <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite"><span className="font-semibold">{picked === q.ok ? "¡Rima! " : "No rima. "}</span>{q.word.toLowerCase()} y {q.options[q.ok].toLowerCase()} terminan en «-{ending(q.options[q.ok])}».</p>
              <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={() => { setPicked(null); setK(k + 1); }}>{k + 1 < RHYME_ROUNDS ? "Siguiente" : "Ver resultado"}</Button>
            </>
          )}
        </>
      )}
      {over ? <Result game="rimas" play={play} score={right / RHYME_ROUNDS} onAgain={() => { setList(make(false)); setK(0); setPicked(null); setRight(0); }} onExit={onExit} detail={`Encontraste ${right} de ${RHYME_ROUNDS} rimas.`} /> : <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>}
    </section>
  );
}

// ---------- Fracciones de pizza ----------

function Pizza({ den, left, size = 140 }: { den: number; left: number; size?: number }) {
  const slice = (i: number) => {
    const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / den, a1 = a0 + (2 * Math.PI) / den;
    const r = 44;
    return `M50 50 L${50 + r * Math.cos(a0)} ${50 + r * Math.sin(a0)} A${r} ${r} 0 ${den === 1 ? 1 : 0} 1 ${50 + r * Math.cos(a1)} ${50 + r * Math.sin(a1)} Z`;
  };
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
      <circle cx="50" cy="50" r="46" fill="none" stroke="#c9a27a" strokeWidth="1.5" strokeDasharray="3 3" />
      {Array.from({ length: den }, (_, i) => (
        <g key={i}>
          {i < left ? (
            <>
              <path d={slice(i)} fill="#e0a84a" stroke="#8a5a2e" strokeWidth="1.5" />
              <path d={slice(i)} fill="#d6453d" transform="translate(50 50) scale(0.82) translate(-50 -50)" />
              {(() => { const a = -Math.PI / 2 + ((i + 0.5) * 2 * Math.PI) / den; return <><circle cx={50 + 24 * Math.cos(a)} cy={50 + 24 * Math.sin(a)} r="4" fill="#f6d860" /><circle cx={50 + 34 * Math.cos(a)} cy={50 + 34 * Math.sin(a)} r="3" fill="#f4efe6" /></>; })()}
            </>
          ) : <path d={slice(i)} fill="none" stroke="#c9a27a" strokeWidth="0.8" strokeDasharray="2 2" />}
        </g>
      ))}
    </svg>
  );
}
const fracLabel = (num: number, den: number) => (
  <span className="flex items-center gap-2"><span className="inline-flex flex-col items-center leading-none tabular-nums"><span>{num}</span><span className="my-0.5 block h-0.5 w-5 bg-current" /><span>{den}</span></span><span className="text-sm font-normal">{fractionWords(num, den)}</span></span>
);

/** ¿Qué parte de la pizza quedó? Y en los niveles altos, ¿cuál tiene más? */
export function FractionGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const reduce = useReducedMotion();
  const make = (first: boolean) => { const r = rngFor(play, first); return Array.from({ length: FRACTION_ROUNDS }, () => fractionMake(r, play.level)); };
  const [list, setList] = useState<FractionRound[]>(() => make(true));
  const [k, setK] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const over = k >= FRACTION_ROUNDS;
  const q = list[Math.min(k, FRACTION_ROUNDS - 1)];

  useEffect(() => { if (over) void mochitoDo("game", { game: "Fracciones de pizza" }); }, [over]);

  function choose(i: number) { if (picked !== null) return; setPicked(i); if (i === q.ok) { setRight(right + 1); sfx("coin"); } else sfx("sad"); }
  const okOpt = q.options[q.ok];

  return (
    <section aria-labelledby="g-fracciones" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-fracciones" className="text-3xl">Fracciones de pizza</h2>
      <p className="text-muted-foreground">Cuenta los pedazos que quedan y en cuántos se partió la pizza.</p>
      {!over && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Pizza {k + 1} de {FRACTION_ROUNDS} · Aciertos: {right}</p>
          <motion.div key={k} initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateX(16px)" }} animate={{ opacity: 1, transform: "translateX(0px)" }} transition={{ duration: 0.25, ease: EASE_OUT }} className="flex flex-col items-center gap-2">
            {q.kind === "queda" ? (
              <>
                <Pizza den={q.den} left={q.left} />
                <p className="text-center text-sm">La pizza se partió en {q.den} pedazos iguales. ¿Qué parte quedó?</p>
              </>
            ) : <p className="text-center text-sm">¿Cuál de las dos pizzas tiene más?</p>}
          </motion.div>
          <div className={cn("grid gap-2", q.kind === "mas" ? "grid-cols-2" : "sm:grid-cols-3")}>
            {q.options.map((o, i) => (
              <button key={i} type="button" disabled={picked !== null} onClick={() => choose(i)} className={cn("flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl border-4 p-2 text-lg font-semibold active:scale-[0.97]", picked !== null && i === q.ok ? "border-[#2f7a3e] bg-[#a7d39a] text-[#1d3a1a]" : picked === i ? "border-[#c4453d] bg-[#f3b2ac] text-[#5a1d18]" : "border-border bg-card")}>
                {q.kind === "mas" && <Pizza den={o.den} left={o.num} size={110} />}
                {fracLabel(o.num, o.den)}
              </button>
            ))}
          </div>
          {picked !== null && (
            <>
              <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite"><span className="font-semibold">{picked === q.ok ? "¡Correcto! " : "Era otra. "}</span>{q.kind === "queda" ? `${q.left === 1 ? "Quedó 1" : `Quedaron ${q.left}`} de ${q.den} pedazos: ${fractionWords(q.left, q.den)}.` : `${cap(fractionWords(okOpt.num, okOpt.den))} es más que ${fractionWords(q.options[1 - q.ok].num, q.options[1 - q.ok].den)}.`}</p>
              <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={() => { setPicked(null); setK(k + 1); }}>{k + 1 < FRACTION_ROUNDS ? "Siguiente pizza" : "Ver resultado"}</Button>
            </>
          )}
        </>
      )}
      {over ? <Result game="fracciones" play={play} score={right / FRACTION_ROUNDS} onAgain={() => { setList(make(false)); setK(0); setPicked(null); setRight(0); }} onExit={onExit} detail={`Acertaste ${right} de ${FRACTION_ROUNDS} pizzas.`} /> : <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>}
    </section>
  );
}
