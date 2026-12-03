"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Apple, Bell, BookOpen, Bone, Cat, Clock, Cookie, Egg, Fish, KeyRound, Moon, PawPrint, Pencil, Phone, Plane, Scissors, Star, Sun, Umbrella } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEFAULT_PLAY, Result, rngFor, type Play } from "@/components/mini-games";
import { mochitoDo } from "@/lib/mochito-actions";
import {
  COMPASS_ROUNDS, GROUP_ROUNDS, RIDDLES, RIDDLE_ROUNDS, SUB_ROUNDS, compassMake, groupMake, moveText, riddleMake, subMake,
  type CompassRound, type GroupRound, type RiddleId, type RiddleRound, type SubRound,
} from "@/lib/mochito-extra-19";
import { sfx } from "@/lib/sfx";
import { cn } from "@/lib/utils";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const okCls = "border-[#2f7a3e] bg-[#a7d39a] text-[#1d3a1a]";
const badCls = "border-[#c4453d] bg-[#f3b2ac] text-[#5a1d18]";
const optCls = (shown: boolean, right: boolean, picked: boolean) => cn("min-h-14 rounded-2xl border-4 text-2xl font-semibold active:scale-[0.97]", shown && right ? okCls : picked ? badCls : "border-border bg-card");

// ---------- Grupos iguales ----------

/** Platos con la misma cantidad de huesitos: ¿cuántos hay en total? */
export function GroupsGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const reduce = useReducedMotion();
  const make = (first: boolean) => { const r = rngFor(play, first); return Array.from({ length: GROUP_ROUNDS }, () => groupMake(r, play.level)); };
  const [list, setList] = useState<GroupRound[]>(() => make(true));
  const [k, setK] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const over = k >= GROUP_ROUNDS;
  const q = list[Math.min(k, GROUP_ROUNDS - 1)];

  useEffect(() => { if (over) void mochitoDo("game", { game: "Grupos iguales" }); }, [over]);
  function choose(i: number) { if (picked !== null) return; setPicked(i); if (i === q.ok) { setRight(right + 1); sfx("coin"); } else sfx("sad"); }
  const sums = Array.from({ length: q.groups }, () => q.each).join(" + ");

  return (
    <section aria-labelledby="g-grupos" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-grupos" className="text-3xl">Grupos iguales</h2>
      <p className="text-muted-foreground">Cuando todos los platos tienen lo mismo, puedes contar de grupo en grupo. Eso es multiplicar.</p>
      {!over && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Pregunta {k + 1} de {GROUP_ROUNDS} · Aciertos: {right}</p>
          <motion.ul key={k} initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "scale(0.95)" }} animate={{ opacity: 1, transform: "scale(1)" }} transition={{ duration: 0.25, ease: EASE_OUT }} className="flex flex-wrap justify-center gap-3" aria-label={`${q.groups} platos con ${q.each} huesitos cada uno`}>
            {Array.from({ length: q.groups }, (_, g) => <li key={g} className="flex w-24 flex-wrap justify-center gap-1 rounded-full border-4 border-[#d9cfc0] bg-white p-3 dark:bg-[#3a3430]" aria-hidden>{Array.from({ length: q.each }, (_, i) => <Bone key={i} className="size-4 text-[#b08a5a]" />)}</li>)}
          </motion.ul>
          <p className="text-center text-lg">{q.groups} platos con {q.each} huesitos cada uno. ¿Cuántos huesitos hay?</p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">{q.options.map((o, i) => <button key={o} type="button" disabled={picked !== null} onClick={() => choose(i)} className={optCls(picked !== null, i === q.ok, picked === i)}>{o}</button>)}</div>
          {picked !== null && (
            <>
              <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite"><span className="font-semibold">{picked === q.ok ? "¡Bien! " : `Eran ${q.groups * q.each}. `}</span>{sums} = {q.groups} × {q.each} = {q.groups * q.each}.</p>
              <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={() => { setPicked(null); setK(k + 1); }}>{k + 1 < GROUP_ROUNDS ? "Siguiente" : "Ver resultado"}</Button>
            </>
          )}
        </>
      )}
      {over ? <Result game="grupos" play={play} score={right / GROUP_ROUNDS} onAgain={() => { setList(make(false)); setK(0); setPicked(null); setRight(0); }} onExit={onExit} detail={`Acertaste ${right} de ${GROUP_ROUNDS}.`} /> : <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>}
    </section>
  );
}

// ---------- Restas con galletas ----------

/** Había unas galletas y Mochito se comió algunas: tacha las que se comió y di cuántas quedan. */
export function SubtractGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const make = (first: boolean) => { const r = rngFor(play, first); return Array.from({ length: SUB_ROUNDS }, () => subMake(r, play.level)); };
  const [list, setList] = useState<SubRound[]>(() => make(true));
  const [k, setK] = useState(0);
  const [crossed, setCrossed] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const over = k >= SUB_ROUNDS;
  const q = list[Math.min(k, SUB_ROUNDS - 1)];

  useEffect(() => { if (over) void mochitoDo("game", { game: "Restas con galletas" }); }, [over]);
  function cross(i: number) { if (picked !== null) return; setCrossed((c) => (c.includes(i) ? c.filter((x) => x !== i) : c.length >= q.eaten ? c : [...c, i])); sfx("click"); }
  function choose(i: number) { if (picked !== null) return; setPicked(i); if (i === q.ok) { setRight(right + 1); sfx("coin"); } else sfx("sad"); }

  return (
    <section aria-labelledby="g-restas" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-restas" className="text-3xl">Restas con galletas</h2>
      <p className="text-muted-foreground">Toca las galletas que se comió Mochito para tacharlas y cuenta las que quedan.</p>
      {!over && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Pregunta {k + 1} de {SUB_ROUNDS} · Aciertos: {right}</p>
          <p className="text-center text-lg">Había <span className="font-semibold">{q.total}</span> galletas y Mochito se comió <span className="font-semibold">{q.eaten}</span>. ¿Cuántas quedan?</p>
          <ul className="flex flex-wrap justify-center gap-2" aria-label={`Tachaste ${crossed.length} de ${q.eaten}`}>
            {Array.from({ length: q.total }, (_, i) => { const x = crossed.includes(i); return <li key={i}><button type="button" aria-pressed={x} aria-label={x ? `Galleta ${i + 1}, comida` : `Galleta ${i + 1}`} onClick={() => cross(i)} className="relative flex size-12 items-center justify-center rounded-full bg-[#f3e2c4] active:scale-[0.97] dark:bg-[#4a3a2e]"><Cookie className={cn("size-8 text-[#b07a3a]", x && "opacity-30")} aria-hidden />{x && <span className="absolute h-1 w-10 rotate-45 rounded bg-[#c4453d]" aria-hidden />}</button></li>; })}
          </ul>
          <p className="text-center text-xs text-muted-foreground" aria-live="polite">Tachaste {crossed.length} de {q.eaten}.</p>
          <div className="grid grid-cols-3 gap-2">{q.options.map((o, i) => <button key={o} type="button" disabled={picked !== null} onClick={() => choose(i)} className={optCls(picked !== null, i === q.ok, picked === i)}>{o}</button>)}</div>
          {picked !== null && (
            <>
              <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite"><span className="font-semibold">{picked === q.ok ? "¡Bien! " : `Quedaban ${q.total - q.eaten}. `}</span>{q.total} − {q.eaten} = {q.total - q.eaten}.</p>
              <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={() => { setPicked(null); setCrossed([]); setK(k + 1); }}>{k + 1 < SUB_ROUNDS ? "Siguiente" : "Ver resultado"}</Button>
            </>
          )}
        </>
      )}
      {over ? <Result game="restas" play={play} score={right / SUB_ROUNDS} onAgain={() => { setList(make(false)); setK(0); setPicked(null); setCrossed([]); setRight(0); }} onExit={onExit} detail={`Acertaste ${right} de ${SUB_ROUNDS}.`} /> : <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>}
    </section>
  );
}

// ---------- La brújula ----------

/** Sigue las indicaciones de la brújula y toca dónde termina Mochito. */
export function CompassGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const make = (first: boolean) => { const r = rngFor(play, first); return Array.from({ length: COMPASS_ROUNDS }, () => compassMake(r, play.level)); };
  const [list, setList] = useState<CompassRound[]>(() => make(true));
  const [k, setK] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const over = k >= COMPASS_ROUNDS;
  const q = list[Math.min(k, COMPASS_ROUNDS - 1)];

  useEffect(() => { if (over) void mochitoDo("game", { game: "La brújula" }); }, [over]);
  function choose(i: number) { if (picked !== null || i === q.start) return; setPicked(i); if (i === q.end) { setRight(right + 1); sfx("coin"); } else sfx("sad"); }

  return (
    <section aria-labelledby="g-brujula" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-brujula" className="text-3xl">La brújula</h2>
      <p className="text-muted-foreground">El norte está arriba, el sur abajo, el este a la derecha y el oeste a la izquierda.</p>
      {!over && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Mapa {k + 1} de {COMPASS_ROUNDS} · Aciertos: {right}</p>
          <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-base">Mochito camina {q.moves.map(moveText).join(", luego ")}. <span className="font-semibold">Toca dónde termina.</span></p>
          <div className="flex items-start gap-3">
            <div className="grid w-full max-w-sm flex-1 gap-1" style={{ gridTemplateColumns: `repeat(${q.n}, minmax(0, 1fr))` }}>
              {Array.from({ length: q.n * q.n }, (_, i) => {
                const start = i === q.start, end = picked !== null && i === q.end, bad = picked === i && i !== q.end;
                return <button key={i} type="button" disabled={picked !== null || start} aria-label={start ? "Aquí está Mochito" : `Fila ${Math.floor(i / q.n) + 1}, columna ${(i % q.n) + 1}`} onClick={() => choose(i)} className={cn("flex aspect-square items-center justify-center rounded-lg border-2 active:scale-[0.97]", end ? okCls : bad ? badCls : start ? "border-primary bg-primary/15" : "border-[#c9dcb8] bg-[#e4f0d8] dark:border-[#3a4a30] dark:bg-[#2a3a24]")}>{start ? <PawPrint className="size-5 text-primary" aria-hidden /> : end ? <Bone className="size-5" aria-hidden /> : null}</button>;
              })}
            </div>
            <div className="relative size-16 shrink-0 rounded-full border-2 border-border bg-card text-[10px] font-bold" aria-hidden>
              <span className="absolute left-1/2 top-0.5 -translate-x-1/2 text-[#c4453d]">N</span>
              <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2">S</span>
              <span className="absolute right-1 top-1/2 -translate-y-1/2">E</span>
              <span className="absolute left-1 top-1/2 -translate-y-1/2">O</span>
            </div>
          </div>
          {picked !== null && (
            <>
              <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">{picked === q.end ? "¡Justo ahí llegó!" : "Ahí no llegaba. El hueso marca dónde terminó."}</p>
              <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={() => { setPicked(null); setK(k + 1); }}>{k + 1 < COMPASS_ROUNDS ? "Siguiente mapa" : "Ver resultado"}</Button>
            </>
          )}
        </>
      )}
      {over ? <Result game="brujula" play={play} score={right / COMPASS_ROUNDS} onAgain={() => { setList(make(false)); setK(0); setPicked(null); setRight(0); }} onExit={onExit} detail={`Llegaste bien ${right} de ${COMPASS_ROUNDS} veces.`} /> : <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>}
    </section>
  );
}

// ---------- Adivinanzas ----------

const RIDDLE_ICON: Record<RiddleId, typeof Sun> = { reloj: Clock, luna: Moon, libro: BookOpen, paraguas: Umbrella, llave: KeyRound, tijeras: Scissors, huevo: Egg, campana: Bell, lapiz: Pencil, sol: Sun, pez: Fish, avion: Plane, manzana: Apple, estrella: Star, telefono: Phone, gato: Cat };

/** Mochito lee una adivinanza y escoges la respuesta entre dibujos. */
export function RiddleGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const reduce = useReducedMotion();
  const make = (first: boolean) => riddleMake(rngFor(play, first), play.level);
  const [list, setList] = useState<RiddleRound[]>(() => make(true));
  const [k, setK] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const over = k >= RIDDLE_ROUNDS;
  const q = list[Math.min(k, list.length - 1)];
  const r = (id: RiddleId) => RIDDLES.find((x) => x.id === id)!;

  useEffect(() => { if (over) void mochitoDo("game", { game: "Adivinanzas" }); }, [over]);
  function choose(i: number) { if (picked !== null) return; setPicked(i); if (i === q.ok) { setRight(right + 1); sfx("coin"); } else sfx("sad"); }

  return (
    <section aria-labelledby="g-adivinanzas" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-adivinanzas" className="text-3xl">Adivinanzas</h2>
      <p className="text-muted-foreground">Lee con calma: cada pista ayuda.</p>
      {!over && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Adivinanza {k + 1} de {RIDDLE_ROUNDS} · Aciertos: {right}</p>
          <motion.p key={k} initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "scale(0.95)" }} animate={{ opacity: 1, transform: "scale(1)" }} transition={{ duration: 0.25, ease: EASE_OUT }} className="rounded-3xl bg-secondary/60 px-5 py-5 text-center font-heading text-xl">«{r(q.id).text}» ¿Qué es?</motion.p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {q.options.map((o, i) => { const Icon = RIDDLE_ICON[o]; return <button key={o} type="button" disabled={picked !== null} aria-label={r(o).name} onClick={() => choose(i)} className={cn("flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl border-4 active:scale-[0.97]", picked !== null && i === q.ok ? okCls : picked === i ? badCls : "border-border bg-card")}><Icon className="size-8" aria-hidden />{picked !== null && <span className="text-xs font-semibold">{r(o).name}</span>}</button>; })}
          </div>
          {picked !== null && (
            <>
              <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite"><span className="font-semibold">{picked === q.ok ? "¡Adivinaste! " : "¡Casi! "}</span>{r(q.id).name.startsWith("Las ") ? "Eran" : "Era"} {r(q.id).name.toLowerCase()}.</p>
              <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={() => { setPicked(null); setK(k + 1); }}>{k + 1 < RIDDLE_ROUNDS ? "Siguiente" : "Ver resultado"}</Button>
            </>
          )}
        </>
      )}
      {over ? <Result game="adivinanzas" play={play} score={right / RIDDLE_ROUNDS} onAgain={() => { setList(make(false)); setK(0); setPicked(null); setRight(0); }} onExit={onExit} detail={`Adivinaste ${right} de ${RIDDLE_ROUNDS}.`} /> : <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>}
    </section>
  );
}
