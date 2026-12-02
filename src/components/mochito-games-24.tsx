"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Hand } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEFAULT_PLAY, Result, rngFor, type Play } from "@/components/mini-games";
import { mochitoDo } from "@/lib/mochito-actions";
import {
  CAL_ROUNDS, MONTHS, OPP_ROUNDS, PAY_ITEMS, PAY_ROUNDS, SYL_ROUNDS, WEEKDAYS, calMake, oppMake, payMake, sylMake, sylParts,
  type CalRound, type OppRound, type PayRound,
} from "@/lib/mochito-extra-17";
import { useMoney } from "@/lib/use-money";
import { sfx } from "@/lib/sfx";
import { cn } from "@/lib/utils";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const okCls = "border-[#2f7a3e] bg-[#a7d39a] text-[#1d3a1a]";
const badCls = "border-[#c4453d] bg-[#f3b2ac] text-[#5a1d18]";

// ---------- Paga exacto ----------

/** Paga justo lo que cuesta con las monedas y billetes que traes en el monedero. */
export function PayGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const fmt = useMoney();
  const reduce = useReducedMotion();
  const make = (first: boolean) => { const r = rngFor(play, first); return Array.from({ length: PAY_ROUNDS }, () => payMake(r, play.level)); };
  const [list, setList] = useState<PayRound[]>(() => make(true));
  const [k, setK] = useState(0);
  const [given, setGiven] = useState<number[]>([]);
  const [verdict, setVerdict] = useState<"ok" | "mas" | "menos" | null>(null);
  const [right, setRight] = useState(0);
  const over = k >= PAY_ROUNDS;
  const q = list[Math.min(k, PAY_ROUNDS - 1)];
  const sum = Math.round(given.reduce((s, i) => s + q.wallet[i], 0) * 100) / 100;

  useEffect(() => { if (over) void mochitoDo("game", { game: "Paga exacto" }); }, [over]);

  function toggle(i: number) { if (verdict) return; setGiven((g) => (g.includes(i) ? g.filter((x) => x !== i) : [...g, i])); sfx("click"); }
  function pay() {
    const diff = Math.round((sum - q.price) * 100);
    const v = diff === 0 ? "ok" : diff > 0 ? "mas" : "menos";
    setVerdict(v);
    if (v === "ok") { setRight((r) => r + 1); sfx("cash"); } else sfx("sad");
  }
  function next() { setVerdict(null); setGiven([]); setK(k + 1); }
  const piece = (v: number, i: number, on: boolean) => {
    const bill = v >= 5;
    return (
      <button key={i} type="button" aria-pressed={on} aria-label={`${fmt(v)}${on ? ", en el mostrador" : ""}`} disabled={!!verdict} onClick={() => toggle(i)}
        className={cn("flex min-h-12 items-center justify-center border-2 font-semibold active:scale-[0.97] disabled:opacity-70", bill ? "min-w-20 rounded-xl border-[#3f7a4a] bg-[#cfe8c8] px-2 text-[#1d3a1a]" : "size-12 rounded-full border-[#a8892a] bg-[#f3d77a] text-xs text-[#4a3a0a]")}>
        {fmt(v)}
      </button>
    );
  };

  return (
    <section aria-labelledby="g-paga" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-paga" className="text-3xl">Paga exacto</h2>
      <p className="text-muted-foreground">Paga justo lo que cuesta, ni más ni menos, con lo que traes en el monedero.</p>
      {!over && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Compra {k + 1} de {PAY_ROUNDS} · Aciertos: {right}</p>
          <motion.div key={k} initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "scale(0.95)" }} animate={{ opacity: 1, transform: "scale(1)" }} transition={{ duration: 0.25, ease: EASE_OUT }} className="flex items-baseline justify-between rounded-3xl bg-secondary/60 px-5 py-4">
            <span className="text-lg">{PAY_ITEMS[q.item]}</span><span className="font-heading text-3xl">{fmt(q.price)}</span>
          </motion.div>
          <div className="flex flex-col gap-2 rounded-3xl border-2 border-dashed border-border p-3">
            <p className="text-xs font-semibold text-muted-foreground">En el mostrador · llevas {fmt(sum)}</p>
            <div className="flex min-h-12 flex-wrap gap-2">{given.length ? given.map((i) => piece(q.wallet[i], i, true)) : <span className="self-center text-sm text-muted-foreground">Toca monedas y billetes del monedero.</span>}</div>
          </div>
          <div className="flex flex-col gap-2 rounded-3xl bg-[#efe2d0] p-3 dark:bg-[#4a3a2e]">
            <p className="text-xs font-semibold">Tu monedero</p>
            <div className="flex flex-wrap gap-2">{q.wallet.map((v, i) => (given.includes(i) ? null : piece(v, i, false)))}</div>
          </div>
          {!verdict ? (
            <Button className="h-12 w-fit rounded-2xl px-6 text-base" disabled={!given.length} onClick={pay}>Pagar</Button>
          ) : (
            <>
              <p className={cn("rounded-2xl border-2 px-3 py-2 text-sm", verdict === "ok" ? okCls : badCls)} aria-live="polite">{verdict === "ok" ? "¡Justo! Ni un centavo de más." : verdict === "mas" ? `Te pasaste por ${fmt(sum - q.price)}.` : `Te faltan ${fmt(q.price - sum)}.`}</p>
              <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={next}>{k + 1 < PAY_ROUNDS ? "Siguiente compra" : "Ver resultado"}</Button>
            </>
          )}
        </>
      )}
      {over ? <Result game="paga" play={play} score={right / PAY_ROUNDS} onAgain={() => { setList(make(false)); setK(0); setGiven([]); setVerdict(null); setRight(0); }} onExit={onExit} detail={`Pagaste justo ${right} de ${PAY_ROUNDS} veces.`} /> : <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>}
    </section>
  );
}

// ---------- Opuestos ----------

/** Une cada palabra con su contrario: una de la izquierda y una de la derecha. */
export function OppositesGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const make = (first: boolean) => { const r = rngFor(play, first); return Array.from({ length: OPP_ROUNDS }, () => oppMake(r, play.level)); };
  const [list, setList] = useState<OppRound[]>(() => make(true));
  const [k, setK] = useState(0);
  const [selL, setSelL] = useState<number | null>(null);
  const [selR, setSelR] = useState<number | null>(null);
  const [done, setDone] = useState<number[]>([]);
  const [wrong, setWrong] = useState<[number, number] | null>(null);
  const [errors, setErrors] = useState(0);
  const [total, setTotal] = useState(0);
  const over = k >= OPP_ROUNDS;
  const q = list[Math.min(k, OPP_ROUNDS - 1)];
  const all = list.reduce((s, x) => s + x.left.length, 0);

  useEffect(() => { if (over) void mochitoDo("game", { game: "Opuestos" }); }, [over]);

  function check(l: number, r: number) {
    if (q.match[l] === r) { setDone((d) => [...d, l]); setTotal((t) => t + 1); sfx("coin"); }
    else { setWrong([l, r]); setErrors((e) => e + 1); sfx("sad"); }
    setSelL(null); setSelR(null);
  }
  function tapL(i: number) { if (done.includes(i)) return; setWrong(null); if (selR !== null) check(i, selR); else { setSelL(i); sfx("click"); } }
  function tapR(i: number) { if (q.match.some((m, l) => m === i && done.includes(l))) return; setWrong(null); if (selL !== null) check(selL, i); else { setSelR(i); sfx("click"); } }
  const roundDone = done.length === q.left.length;
  const cell = (on: boolean, matched: boolean, bad: boolean) => cn("min-h-12 w-full rounded-2xl border-4 px-2 text-base font-semibold active:scale-[0.97]", matched ? okCls : bad ? badCls : on ? "border-primary bg-primary/10" : "border-border bg-card");

  return (
    <section aria-labelledby="g-opuestos" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-opuestos" className="text-3xl">Opuestos</h2>
      <p className="text-muted-foreground">Toca una palabra y luego su contrario, como «día» y «noche».</p>
      {!over && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Ronda {k + 1} de {OPP_ROUNDS} · Parejas: {done.length} de {q.left.length}{errors ? ` · Equivocaciones: ${errors}` : ""}</p>
          <div className="grid grid-cols-2 gap-3">
            <ul className="flex flex-col gap-2">{q.left.map((w, i) => <li key={w}><button type="button" aria-pressed={selL === i} disabled={done.includes(i)} onClick={() => tapL(i)} className={cell(selL === i, done.includes(i), wrong?.[0] === i)}>{w}</button></li>)}</ul>
            <ul className="flex flex-col gap-2">{q.right.map((w, i) => { const matched = q.match.some((m, l) => m === i && done.includes(l)); return <li key={w}><button type="button" aria-pressed={selR === i} disabled={matched} onClick={() => tapR(i)} className={cell(selR === i, matched, wrong?.[1] === i)}>{w}</button></li>; })}</ul>
          </div>
          {wrong && <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">«{q.left[wrong[0]].toLowerCase()}» y «{q.right[wrong[1]].toLowerCase()}» no son contrarios. Prueba otra.</p>}
          {roundDone && <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={() => { setK(k + 1); setDone([]); setWrong(null); }}>{k + 1 < OPP_ROUNDS ? "Siguiente ronda" : "Ver resultado"}</Button>}
        </>
      )}
      {over ? <Result game="opuestos" play={play} score={Math.max(0, (all - errors) / all)} onAgain={() => { setList(make(false)); setK(0); setDone([]); setErrors(0); setTotal(0); setWrong(null); }} onExit={onExit} detail={`Uniste ${total} parejas con ${errors} ${errors === 1 ? "equivocación" : "equivocaciones"}.`} /> : <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>}
    </section>
  );
}

// ---------- El calendario ----------

/** Días de la semana y meses del año: qué día será, cuál fue ayer, qué mes sigue. */
export function CalendarGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const reduce = useReducedMotion();
  const make = (first: boolean) => { const r = rngFor(play, first); return Array.from({ length: CAL_ROUNDS }, () => calMake(r, play.level)); };
  const [list, setList] = useState<CalRound[]>(() => make(true));
  const [k, setK] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const over = k >= CAL_ROUNDS;
  const q = list[Math.min(k, CAL_ROUNDS - 1)];
  const months = q.kind === "mes" || q.kind === "mesantes";
  const names: readonly string[] = months ? MONTHS : WEEKDAYS;
  const back = q.kind === "ayer" || q.kind === "mesantes";
  const path = Array.from({ length: q.n + 1 }, (_, i) => names[(((q.base + (back ? -i : i)) % names.length) + names.length) % names.length]);
  const help = play.level !== "dificil";

  useEffect(() => { if (over) void mochitoDo("game", { game: "El calendario" }); }, [over]);

  function choose(i: number) { if (picked !== null) return; setPicked(i); if (i === q.ok) { setRight(right + 1); sfx("coin"); } else sfx("sad"); }

  return (
    <section aria-labelledby="g-calendario" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-calendario" className="text-3xl">El calendario</h2>
      <p className="text-muted-foreground">La semana tiene 7 días y el año, 12 meses. Después del último, se vuelve a empezar.</p>
      {!over && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Pregunta {k + 1} de {CAL_ROUNDS} · Aciertos: {right}</p>
          <motion.p key={k} initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "scale(0.95)" }} animate={{ opacity: 1, transform: "scale(1)" }} transition={{ duration: 0.25, ease: EASE_OUT }} className="rounded-3xl bg-secondary/60 px-4 py-5 text-center font-heading text-2xl">{q.text}</motion.p>
          {help && (
            <ol className={cn("grid gap-1 text-center text-[11px] font-semibold", months ? "grid-cols-6 sm:grid-cols-12" : "grid-cols-7")} aria-label={months ? "Meses del año" : "Días de la semana"}>
              {names.map((d, i) => <li key={d} className={cn("rounded-lg px-0.5 py-1", i === q.base ? "bg-primary text-primary-foreground" : picked !== null && d === q.answer ? okCls : "bg-card")}>{months ? cap(d).slice(0, 3) : cap(d).slice(0, 2)}</li>)}
            </ol>
          )}
          <div className="grid gap-2 sm:grid-cols-2">
            {q.options.map((o, i) => <button key={o} type="button" disabled={picked !== null} onClick={() => choose(i)} className={cn("min-h-12 rounded-2xl border-4 text-lg font-semibold active:scale-[0.97]", picked !== null && i === q.ok ? okCls : picked === i ? badCls : "border-border bg-card")}>{cap(o)}</button>)}
          </div>
          {picked !== null && (
            <>
              <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite"><span className="font-semibold">{picked === q.ok ? "¡Bien! " : `Era ${q.answer}. `}</span>Contando{back ? " hacia atrás" : ""}: {path.join(" → ")}.</p>
              <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={() => { setPicked(null); setK(k + 1); }}>{k + 1 < CAL_ROUNDS ? "Siguiente" : "Ver resultado"}</Button>
            </>
          )}
        </>
      )}
      {over ? <Result game="calendario" play={play} score={right / CAL_ROUNDS} onAgain={() => { setList(make(false)); setK(0); setPicked(null); setRight(0); }} onExit={onExit} detail={`Acertaste ${right} de ${CAL_ROUNDS}.`} /> : <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>}
    </section>
  );
}

// ---------- Cuenta las sílabas ----------

/** Aplaude una vez por cada sílaba de la palabra y luego revisa. */
export function SyllableGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const reduce = useReducedMotion();
  const make = (first: boolean) => sylMake(rngFor(play, first), play.level);
  const [list, setList] = useState<string[]>(() => make(true));
  const [k, setK] = useState(0);
  const [claps, setClaps] = useState(0);
  const [checked, setChecked] = useState(false);
  const [right, setRight] = useState(0);
  const over = k >= SYL_ROUNDS;
  const word = list[Math.min(k, list.length - 1)];
  const parts = sylParts(word);
  const ok = claps === parts.length;

  useEffect(() => { if (over) void mochitoDo("game", { game: "Cuenta las sílabas" }); }, [over]);

  function clap() { if (checked) return; setClaps((c) => Math.min(c + 1, 9)); sfx("click"); }
  function check() { setChecked(true); if (ok) { setRight((r) => r + 1); sfx("coin"); } else sfx("sad"); }

  return (
    <section aria-labelledby="g-silabas" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-silabas" className="text-3xl">Cuenta las sílabas</h2>
      <p className="text-muted-foreground">Di la palabra despacio y aplaude una vez por cada golpe de voz: «cho-co-la-te» son 4 aplausos.</p>
      {!over && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Palabra {k + 1} de {SYL_ROUNDS} · Aciertos: {right}</p>
          <motion.p key={k} initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "scale(0.95)" }} animate={{ opacity: 1, transform: "scale(1)" }} transition={{ duration: 0.25, ease: EASE_OUT }} className="rounded-3xl bg-secondary/60 py-6 text-center font-heading text-4xl tracking-wide">
            {checked ? parts.map((p, i) => <span key={i}>{i > 0 && <span className="mx-1 text-primary" aria-hidden>·</span>}{p}</span>) : parts.join("")}
          </motion.p>
          <div className="flex items-center gap-3">
            <button type="button" onClick={clap} disabled={checked} className="flex min-h-16 flex-1 items-center justify-center gap-2 rounded-3xl bg-[#f0c040] text-xl font-semibold text-[#2b2622] active:scale-[0.97] disabled:opacity-50"><Hand className="size-6" aria-hidden /> ¡Aplauso!</button>
            <span className="min-w-20 text-center font-heading text-3xl" aria-live="polite" aria-label={`${claps} ${claps === 1 ? "aplauso" : "aplausos"}`}>{claps}</span>
          </div>
          <div className="flex flex-wrap gap-1" aria-hidden>{Array.from({ length: claps }, (_, i) => <span key={i} className="block size-4 rounded-full bg-primary" />)}</div>
          {!checked ? (
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" className="h-12 rounded-2xl px-6 text-base" disabled={!claps} onClick={() => setClaps(0)}>Empezar de nuevo</Button>
              <Button className="h-12 rounded-2xl px-6 text-base" disabled={!claps} onClick={check}>Listo</Button>
            </div>
          ) : (
            <>
              <p className={cn("rounded-2xl border-2 px-3 py-2 text-sm", ok ? okCls : badCls)} aria-live="polite"><span className="font-semibold">{ok ? "¡Justo! " : `Aplaudiste ${claps}, pero son ${parts.length}. `}</span>{cap(parts.join("-").toLowerCase())}: {parts.length} {parts.length === 1 ? "sílaba" : "sílabas"}.</p>
              <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={() => { setChecked(false); setClaps(0); setK(k + 1); }}>{k + 1 < SYL_ROUNDS ? "Siguiente" : "Ver resultado"}</Button>
            </>
          )}
        </>
      )}
      {over ? <Result game="silabas" play={play} score={right / SYL_ROUNDS} onAgain={() => { setList(make(false)); setK(0); setClaps(0); setChecked(false); setRight(0); }} onExit={onExit} detail={`Contaste bien ${right} de ${SYL_ROUNDS} palabras.`} /> : <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>}
    </section>
  );
}
