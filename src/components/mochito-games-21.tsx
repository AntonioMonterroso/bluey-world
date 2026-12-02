"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Eraser, Sailboat } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEFAULT_PLAY, Result, rngFor, type Play } from "@/components/mini-games";
import { mochitoDo } from "@/lib/mochito-actions";
import {
  BALANCE_ROUNDS, BALANCE_THINGS, MIRROR_ROUNDS, ODD_ROUNDS, RIVER_PUZZLES, balanceMake, balanceSpec, fewestWeights, mirrorCheck, mirrorMake, mirrorWant, oddMake, riverCross,
  riverDone, riverSolve, riverStart, riverTrouble, tilt, type OddRound,
} from "@/lib/mochito-extra-14";
import { sfx } from "@/lib/sfx";
import { cn } from "@/lib/utils";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

// ---------- Completa el espejo ----------

const MIRROR_C = ["", "#d6453d", "#3f74c4", "#f6c744"];
const MIRROR_N = ["Borrar", "Rojo", "Azul", "Amarillo"];

/** Pinta la mitad derecha para que quede igual que la izquierda vista en un espejo. Tres dibujos por partida. */
export function MirrorGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const make = (first: boolean) => { const r = rngFor(play, first); return Array.from({ length: MIRROR_ROUNDS }, () => mirrorMake(r, play.level)); };
  const [list, setList] = useState(() => make(true));
  const [k, setK] = useState(0);
  const m = list[Math.min(k, MIRROR_ROUNDS - 1)];
  const half = m.w / 2;
  const [right, setRight] = useState<number[]>(() => Array(m.h * half).fill(0));
  const [brush, setBrush] = useState(1);
  const [checked, setChecked] = useState<number | null>(null);
  const [total, setTotal] = useState(0);
  const over = k >= MIRROR_ROUNDS;

  useEffect(() => { if (over) void mochitoDo("game", { game: "Completa el espejo" }); }, [over]);

  function paint(i: number) { if (checked !== null) return; setRight(right.map((x, j) => (j === i ? (x === brush ? 0 : brush) : x))); sfx("click"); }
  function check() { const w = mirrorCheck(m.left, m.w, m.h, right); setChecked(w); setTotal(total + w); sfx(w === 0 ? "coin" : "sad"); }
  function next() { const nm = list[k + 1]; setK(k + 1); setChecked(null); if (nm) setRight(Array(nm.h * (nm.w / 2)).fill(0)); }
  function again() { const l = make(false); setList(l); setK(0); setChecked(null); setTotal(0); setRight(Array(l[0].h * (l[0].w / 2)).fill(0)); }

  return (
    <section aria-labelledby="g-espejo" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-espejo" className="text-3xl">Completa el espejo</h2>
      <p className="text-muted-foreground">La línea del medio es un espejo. Pinta el lado derecho para que sea el reflejo del izquierdo.</p>
      {!over && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Dibujo {k + 1} de {MIRROR_ROUNDS}</p>
          <div className="mx-auto grid w-full max-w-md gap-0.5 rounded-2xl bg-secondary/60 p-1" style={{ gridTemplateColumns: `repeat(${m.w}, minmax(0, 1fr))` }}>
            {Array.from({ length: m.h * m.w }, (_, i) => {
              const r = Math.floor(i / m.w), c = i % m.w;
              if (c < half) return <span key={i} className={cn("aspect-square rounded-sm bg-card", c === half - 1 && "mr-0.5")} style={{ background: MIRROR_C[m.left[r * half + c]] || undefined }} aria-hidden />;
              const j = r * half + (c - half);
              const bad = checked !== null && right[j] !== mirrorWant(m.left, m.w, r, c);
              return <button key={i} type="button" onClick={() => paint(j)} aria-label={`Fila ${r + 1}, columna ${c + 1}${right[j] ? `, ${MIRROR_N[right[j]].toLowerCase()}` : ""}`} className={cn("aspect-square rounded-sm border bg-card active:scale-[0.97]", c === half && "shadow-[-4px_0_0_0_#3f74c4]", bad ? "border-2 border-[#c4453d]" : "border-border")} style={{ background: MIRROR_C[right[j]] || undefined }} />;
            })}
          </div>
          {checked === null ? (
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex gap-2" role="radiogroup" aria-label="Color">
                {Array.from({ length: m.colors }, (_, i) => i + 1).map((c) => <button key={c} type="button" role="radio" aria-checked={brush === c} aria-label={MIRROR_N[c]} onClick={() => setBrush(c)} className={cn("size-11 rounded-full border-4 active:scale-[0.97]", brush === c ? "border-primary" : "border-border")} style={{ background: MIRROR_C[c] }} />)}
              </div>
              <Button variant="secondary" className="h-11 rounded-2xl" onClick={() => setRight(right.map(() => 0))}><Eraser className="size-4" aria-hidden /> Borrar todo</Button>
              <Button className="h-11 rounded-2xl px-6" onClick={check}>Revisar</Button>
            </div>
          ) : (
            <>
              <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">{checked === 0 ? "¡Reflejo perfecto!" : checked === 1 ? "1 cuadrito no quedó como en el espejo (marcado en rojo)." : `${checked} cuadritos no quedaron como en el espejo (marcados en rojo).`}</p>
              <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={next}>{k + 1 < MIRROR_ROUNDS ? "Siguiente dibujo" : "Ver resultado"}</Button>
            </>
          )}
        </>
      )}
      {over ? <Result game="espejo" play={play} score={Math.max(0.2, 1 - total * 0.06)} onAgain={again} onExit={onExit} detail={total ? `Tuviste ${total} ${total === 1 ? "cuadrito equivocado" : "cuadritos equivocados"} en total.` : "¡Los tres reflejos perfectos!"} /> : <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>}
    </section>
  );
}

// ---------- La balanza ----------

/** Pon pesas en el plato de la derecha hasta que la balanza quede derecha. Mejor con las menos pesas posibles. */
export function BalanceGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const reduce = useReducedMotion();
  const { weights } = balanceSpec(play.level);
  const [list, setList] = useState(() => balanceMake(rngFor(play, true), play.level));
  const [k, setK] = useState(0);
  const [pan, setPan] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const over = k >= BALANCE_ROUNDS;
  const target = list[Math.min(k, BALANCE_ROUNDS - 1)];
  const sum = pan.reduce((a, b) => a + b, 0);
  const best = fewestWeights(target, weights);
  const done = sum === target;
  const a = tilt(target, sum);
  const thing = BALANCE_THINGS[(target + k) % BALANCE_THINGS.length];

  useEffect(() => { if (over) void mochitoDo("game", { game: "La balanza" }); }, [over]);

  function add(w: number) {
    if (done) return;
    sfx(sum + w === target ? "coin" : "click");
    setPan((p) => (p.reduce((x, y) => x + y, 0) === target ? p : [...p, w].sort((x, y) => y - x)));
  }
  function remove(i: number) { if (done) return; setPan((p) => p.filter((_, j) => j !== i)); sfx("click"); }
  function next() { setScore(score + (pan.length <= best ? 1 : 0.5)); setK(k + 1); setPan([]); }
  function again() { setList(balanceMake(rngFor(play, false), play.level)); setK(0); setPan([]); setScore(0); }

  return (
    <section aria-labelledby="g-balanza" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-balanza" className="text-3xl">La balanza</h2>
      <p className="text-muted-foreground">Pon pesas a la derecha hasta que pese lo mismo que lo de la izquierda. Toca una pesa del plato para quitarla.</p>
      {!over && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Ronda {k + 1} de {BALANCE_ROUNDS}: {thing} pesa {target} kilos. Llevas {sum}.</p>
          <div className="relative mx-auto h-48 w-full max-w-md">
            <motion.div className="absolute left-[8%] right-[8%] top-10" animate={{ transform: `rotate(${(reduce ? 0.5 : 1) * a * 14}deg)` }} transition={{ duration: 0.35, ease: EASE_OUT }}>
              <div className="h-2 rounded-full bg-[#5a4526]" />
              <div className="absolute -left-2 top-2 flex h-20 w-28 flex-col items-center justify-end">
                <span className="mb-1 grid min-h-12 w-24 place-items-center rounded-2xl bg-[#4a9a5b] px-1 text-center text-xs font-bold text-white">{thing}</span>
                <span className="block h-2 w-28 rounded-full bg-[#8a5a2e]" />
              </div>
              <div className="absolute -right-2 top-2 flex h-20 w-32 flex-col items-center justify-end">
                <span className="mb-1 flex flex-wrap items-end justify-center gap-0.5">
                  {pan.map((w, i) => <button key={i} type="button" onClick={() => remove(i)} aria-label={`Quitar pesa de ${w}`} className="grid min-h-8 min-w-8 place-items-center rounded-lg bg-[#5a6a74] px-1 text-xs font-bold text-white active:scale-[0.97]">{w}</button>)}
                </span>
                <span className="block h-2 w-32 rounded-full bg-[#8a5a2e]" />
              </div>
            </motion.div>
            <div className="absolute bottom-0 left-1/2 h-36 w-3 -translate-x-1/2 rounded-full bg-[#5a4526]" />
            <div className="absolute bottom-0 left-1/2 h-3 w-24 -translate-x-1/2 rounded-full bg-[#5a4526]" />
          </div>
          {!done ? (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Pesas">
              {weights.map((w) => <button key={w} type="button" onClick={() => add(w)} className="grid size-14 place-items-center rounded-2xl bg-[#5a6a74] text-lg font-bold text-white active:scale-[0.97]">{w}</button>)}
            </div>
          ) : (
            <>
              <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">¡Quedó derechita! Usaste {pan.length} {pan.length === 1 ? "pesa" : "pesas"}{pan.length <= best ? ": lo menos posible." : `; se podía con ${best}.`}</p>
              <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={next}>{k + 1 < BALANCE_ROUNDS ? "Siguiente" : "Ver resultado"}</Button>
            </>
          )}
          {!done && sum > target && <p className="text-sm text-[#a3352d] dark:text-[#f3b2ac]">¡Se pasó! Quita alguna pesa.</p>}
        </>
      )}
      {over ? <Result game="balanza" play={play} score={score / BALANCE_ROUNDS} onAgain={again} onExit={onExit} detail={`Equilibraste las ${BALANCE_ROUNDS} balanzas.`} /> : <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>}
    </section>
  );
}

// ---------- Cruza el río ----------

const RIVER_C: Record<string, string> = { zorro: "#e0743a", gallina: "#f4efe6", maiz: "#f6c744", gusano: "#ef9fae", lobo: "#7a7a86", cabra: "#d9c6a8", col: "#8bbf6a", gato: "#5a4526", raton: "#b9b4ae" };

/** Lleva a todos al otro lado en la balsa sin dejar solos a los que se pelean. */
export function RiverGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const p = RIVER_PUZZLES[play.level];
  const [s, setS] = useState(() => riverStart(p));
  const [raft, setRaft] = useState<string[]>([]);
  const [trips, setTrips] = useState(0);
  const [oops, setOops] = useState(0);
  const [msg, setMsg] = useState(`En la balsa caben Mochito y ${p.cap === 1 ? "uno más" : "dos más"}.`);
  const [best] = useState(() => riverSolve(p));
  const over = riverDone(s);
  const name = (id: string) => p.items.find((i) => i.id === id)!.name;

  useEffect(() => { if (over) void mochitoDo("game", { game: "Cruza el río" }); }, [over]);

  function toggle(id: string) {
    if (over || s.side[id] !== s.raft) return;
    if (raft.includes(id)) { setRaft(raft.filter((x) => x !== id)); sfx("click"); return; }
    if (raft.length >= p.cap) { setMsg("¡Ya no cabe nadie más en la balsa!"); sfx("sad"); return; }
    setRaft([...raft, id]); sfx("click");
  }
  function cross() {
    const n = riverCross(s, raft);
    const bad = riverTrouble(p, n);
    if (bad) { setOops(oops + 1); setMsg(`¡Alto! Si se van, ${articleOf(bad[0])} se come ${objOf(bad[1])}. Mejor otro plan.`); sfx("sad"); return; }
    setS(n); setRaft([]); setTrips(trips + 1); setMsg(riverDone(n) ? "¡Todos cruzaron sanos y salvos!" : "Remamos al otro lado."); sfx(riverDone(n) ? "success" : "click");
  }
  function again() { setS(riverStart(p)); setRaft([]); setTrips(0); setOops(0); setMsg("¡Otra vez desde el principio!"); }

  const bank = (side: 0 | 1) => (
    <div className="flex min-h-40 flex-1 flex-col items-center gap-2 rounded-2xl bg-[#8bbf6a] p-2 dark:bg-[#3a5230]">
      <p className="text-xs font-bold text-[#1d3a1a] dark:text-white">{side === 0 ? "Esta orilla" : "La otra orilla"}</p>
      {p.items.filter((i) => s.side[i.id] === side && !raft.includes(i.id)).map((i) => (
        <button key={i.id} type="button" onClick={() => toggle(i.id)} disabled={side !== s.raft || over} className="flex min-h-11 w-full items-center gap-2 rounded-xl bg-card px-2 text-sm font-semibold active:scale-[0.97] disabled:active:scale-100">
          <span className="block size-4 shrink-0 rounded-full border border-black/20" style={{ background: RIVER_C[i.id] }} aria-hidden />{i.name}
        </button>
      ))}
    </div>
  );

  return (
    <section aria-labelledby="g-rio" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-rio" className="text-3xl">Cruza el río</h2>
      <p className="text-muted-foreground">
        Mochito rema la balsa. Nunca dejes solos {p.eats.map(([a, b]) => `${objOf(a)} con ${articleOf(b)}`).join(", ")}: se lo comen si Mochito no está.
      </p>
      <p className="text-sm font-semibold" aria-live="polite">{msg} · Viajes: {trips}</p>
      <div className="flex gap-2">
        {bank(0)}
        <div className="flex w-24 flex-col items-center justify-center gap-2 rounded-2xl bg-[#7cc6f2] p-2 dark:bg-[#2c5f86]">
          <motion.div className="flex w-full flex-col items-center gap-1 rounded-xl bg-[#8a5a2e] p-1.5" animate={{ transform: `translateY(${s.raft === 0 ? -8 : 8}px)` }} transition={{ duration: 0.3, ease: EASE_OUT }}>
            <Sailboat className="size-5 text-white" aria-label="Balsa con Mochito" />
            {raft.map((id) => <button key={id} type="button" onClick={() => toggle(id)} className="w-full rounded-lg bg-card px-1 py-1 text-xs font-semibold active:scale-[0.97]">{name(id)}</button>)}
          </motion.div>
          <p className="text-center text-[10px] font-semibold text-[#1d2b4a] dark:text-white">{s.raft === 0 ? "← aquí" : "allá →"}</p>
        </div>
        {bank(1)}
      </div>
      {!over ? (
        <div className="flex flex-wrap gap-2">
          <Button className="h-12 rounded-2xl px-6 text-base" onClick={cross}>Cruzar {raft.length ? `con ${raft.map(name).join(" y ").toLowerCase()}` : "solo"}</Button>
          <Button variant="secondary" className="h-12 rounded-2xl px-5 text-base" onClick={again}>Empezar de nuevo</Button>
          <Button variant="outline" className="h-12 rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>
        </div>
      ) : (
        <Result game="rio" play={play} score={Math.max(0.3, Math.min(1, best / Math.max(best, trips)) - oops * 0.05)} onAgain={again} onExit={onExit} detail={`Lo lograste en ${trips} viajes (lo mínimo son ${best}).`} />
      )}
    </section>
  );
}
function objOf(id: string) {
  const a = articleOf(id);
  if (id === "maiz" || id === "col") return a;
  return a.startsWith("el ") ? `al ${a.slice(3)}` : `a ${a}`;
}
function articleOf(id: string) {
  const fem = ["gallina", "cabra"];
  const n: Record<string, string> = { zorro: "zorro", gallina: "gallina", maiz: "maíz", gusano: "gusano", lobo: "lobo", cabra: "cabra", col: "repollo", gato: "gato", raton: "ratón" };
  return `${fem.includes(id) ? "la" : "el"} ${n[id] ?? id}`;
}

// ---------- ¿Cuál no va? ----------

/** De cuatro cosas, una no es del grupo. Encuéntrala. */
export function OddGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const reduce = useReducedMotion();
  const make = (first: boolean) => { const r = rngFor(play, first); return Array.from({ length: ODD_ROUNDS }, () => oddMake(r, play.level)); };
  const [list, setList] = useState<OddRound[]>(() => make(true));
  const [k, setK] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const over = k >= ODD_ROUNDS;
  const q = list[Math.min(k, ODD_ROUNDS - 1)];

  useEffect(() => { if (over) void mochitoDo("game", { game: "¿Cuál no va?" }); }, [over]);

  function choose(i: number) { if (picked !== null) return; setPicked(i); if (i === q.odd) { setRight(right + 1); sfx("coin"); } else sfx("sad"); }

  return (
    <section aria-labelledby="g-nova" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-nova" className="text-3xl">¿Cuál no va?</h2>
      <p className="text-muted-foreground">Tres son del mismo grupo y una no. ¿Cuál es la intrusa?</p>
      {!over && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Pregunta {k + 1} de {ODD_ROUNDS} · Aciertos: {right}</p>
          <motion.div key={k} initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateX(16px)" }} animate={{ opacity: 1, transform: "translateX(0px)" }} transition={{ duration: 0.25, ease: EASE_OUT }} className="grid grid-cols-2 gap-2" role="group" aria-label="Opciones">
            {q.items.map((it, i) => (
              <button key={it} type="button" disabled={picked !== null} onClick={() => choose(i)} className={cn("min-h-16 rounded-2xl border-4 px-3 text-lg font-semibold active:scale-[0.97]", picked !== null && i === q.odd ? "border-[#2f7a3e] bg-[#a7d39a] text-[#1d3a1a]" : picked === i ? "border-[#c4453d] bg-[#f3b2ac] text-[#5a1d18]" : "border-border bg-card")}>{it}</button>
            ))}
          </motion.div>
          {picked !== null && (
            <>
              <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite"><span className="font-semibold">{picked === q.odd ? "¡Sí! " : `Era ${q.items[q.odd].toLowerCase()}. `}</span>Los demás son {q.group}.</p>
              <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={() => { setPicked(null); setK(k + 1); }}>{k + 1 < ODD_ROUNDS ? "Siguiente" : "Ver resultado"}</Button>
            </>
          )}
        </>
      )}
      {over ? <Result game="nova" play={play} score={right / ODD_ROUNDS} onAgain={() => { setList(make(false)); setK(0); setPicked(null); setRight(0); }} onExit={onExit} detail={`Encontraste ${right} de ${ODD_ROUNDS} intrusas.`} /> : <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>}
    </section>
  );
}
