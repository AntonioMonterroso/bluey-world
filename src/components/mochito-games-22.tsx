"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Bone, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEFAULT_PLAY, Result, rngFor, type Play } from "@/components/mini-games";
import { mochitoDo } from "@/lib/mochito-actions";
import {
  COUNT_KINDS, COUNT_ROUNDS, ICE_ROUNDS, LETTER_ROUNDS, MAP_ROUNDS, countMake, countSpec, iceMake, lettersMake, mapClashes, mapMake, slide, type CountRound,
} from "@/lib/mochito-extra-15";
import { sfx } from "@/lib/sfx";
import { cn } from "@/lib/utils";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

// ---------- Ordena las letras ----------

/** Toca las letras en orden para formar la palabra. La pista dice qué es. */
export function LettersGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const reduce = useReducedMotion();
  const [list, setList] = useState(() => lettersMake(rngFor(play, true), play.level));
  const [k, setK] = useState(0);
  const [used, setUsed] = useState<number[]>([]);
  const [miss, setMiss] = useState(0);
  const [bad, setBad] = useState<{ i: number; n: number } | null>(null);
  const over = k >= LETTER_ROUNDS;
  const q = list[Math.min(k, LETTER_ROUNDS - 1)];
  const done = used.length === q.w.length;

  useEffect(() => { if (over) void mochitoDo("game", { game: "Ordena las letras" }); }, [over]);

  function tap(i: number) {
    if (done || used.includes(i)) return;
    if (q.tiles[i].ch !== q.w[used.length]) { setMiss((m) => m + 1); setBad((b) => ({ i, n: (b?.n ?? 0) + 1 })); sfx("sad"); return; }
    const willFinish = used.length + 1 === q.w.length;
    setUsed((u) => (u.includes(i) || q.tiles[i].ch !== q.w[u.length] ? u : [...u, i]));
    setBad(null); sfx(willFinish ? "success" : "click");
  }
  function next() { setK(k + 1); setUsed([]); setBad(null); }
  function again() { setList(lettersMake(rngFor(play, false), play.level)); setK(0); setUsed([]); setMiss(0); setBad(null); }

  return (
    <section aria-labelledby="g-letras" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-letras" className="text-3xl">Ordena las letras</h2>
      <p className="text-muted-foreground">Las letras de la palabra están revueltas. Tócalas en orden para formarla.</p>
      {!over && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Palabra {k + 1} de {LETTER_ROUNDS} · Pista: {q.hint}</p>
          <div className="flex flex-wrap justify-center gap-1.5" aria-label="Tu palabra">
            {q.w.split("").map((ch, i) => (
              <span key={i} className={cn("grid size-11 place-items-center rounded-xl border-2 text-xl font-bold", i < used.length ? "border-[#2f7a3e] bg-[#a7d39a] text-[#1d3a1a]" : "border-dashed border-border bg-card text-transparent")}>{i < used.length ? ch : "·"}</span>
            ))}
          </div>
          {!done ? (
            <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Letras">
              {q.tiles.map((t, i) => used.includes(i) ? null : (
                <motion.button key={`${k}-${i}`} type="button" onClick={() => tap(i)} aria-label={`Letra ${t.ch}`}
                  animate={bad?.i === i && !reduce ? { transform: ["translateX(0px)", "translateX(-5px)", "translateX(5px)", "translateX(0px)"] } : { transform: "translateX(0px)" }}
                  transition={{ duration: 0.25, ease: EASE_OUT }}
                  className={cn("grid size-14 place-items-center rounded-2xl border-4 text-2xl font-bold", bad?.i === i ? "border-[#c4453d] bg-[#f3b2ac] text-[#5a1d18]" : "border-border bg-card")}>{t.ch}</motion.button>
              ))}
            </div>
          ) : (
            <>
              <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">¡Es <span className="font-semibold">{q.w.toLowerCase()}</span>!</p>
              <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={next}>{k + 1 < LETTER_ROUNDS ? "Siguiente palabra" : "Ver resultado"}</Button>
            </>
          )}
        </>
      )}
      {over ? <Result game="letras" play={play} score={Math.max(0.2, 1 - miss * 0.04)} onAgain={again} onExit={onExit} detail={miss ? `Tuviste ${miss} ${miss === 1 ? "letra equivocada" : "letras equivocadas"}.` : "¡Sin una sola letra equivocada!"} /> : <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>}
    </section>
  );
}

// ---------- Laberinto de hielo ----------

/** Mochito resbala hasta chocar con una roca o la orilla. Llega al hueso con los menos movimientos. */
export function IceGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const make = (first: boolean) => { const r = rngFor(play, first); return Array.from({ length: ICE_ROUNDS }, () => iceMake(r, play.level)); };
  const [list, setList] = useState(() => make(true));
  const [k, setK] = useState(0);
  const m = list[Math.min(k, ICE_ROUNDS - 1)];
  const [at, setAt] = useState(m.start);
  const [moves, setMoves] = useState(0);
  const [score, setScore] = useState(0);
  const over = k >= ICE_ROUNDS;
  const won = !over && at === m.bone;
  const go = useRef<(d: number) => void>(() => {});

  useEffect(() => { if (over) void mochitoDo("game", { game: "Laberinto de hielo" }); }, [over]);
  useEffect(() => {
    go.current = (d) => {
      if (over || won) return;
      const to = slide(m.rocks, m.n, at, d, m.bone);
      if (to === at) { sfx("click"); return; }
      setAt(to); setMoves((x) => x + 1); sfx(to === m.bone ? "success" : "click");
    };
  });
  useEffect(() => {
    const keys: Record<string, number> = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 };
    const onKey = (e: KeyboardEvent) => { if (e.key in keys) { e.preventDefault(); go.current(keys[e.key]); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function next() { setScore(score + Math.min(1, m.best / Math.max(1, moves))); const nm = list[k + 1]; setK(k + 1); setMoves(0); if (nm) setAt(nm.start); }
  function reset() { setAt(m.start); setMoves(0); }
  function again() { const l = make(false); setList(l); setK(0); setAt(l[0].start); setMoves(0); setScore(0); }
  const cell = 100 / m.n;

  return (
    <section aria-labelledby="g-hielo" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-hielo" className="text-3xl">Laberinto de hielo</h2>
      <p className="text-muted-foreground">El hielo resbala: Mochito no se detiene hasta chocar con una roca o la orilla. Llévalo al hueso.</p>
      {!over && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Lago {k + 1} de {ICE_ROUNDS} · Movimientos: {moves} (se puede en {m.best})</p>
          <div className="relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-3xl bg-[#d8eef8] dark:bg-[#2c4a5e]" role="img" aria-label="Lago congelado con rocas, el hueso y Mochito">
            {m.rocks.map((r, i) => r ? <span key={i} className="absolute rounded-xl bg-[#7a7a86]" style={{ left: `${(i % m.n) * cell + 1}%`, top: `${Math.floor(i / m.n) * cell + 1}%`, width: `${cell - 2}%`, height: `${cell - 2}%` }} /> : null)}
            <span className="absolute grid place-items-center" style={{ left: `${(m.bone % m.n) * cell}%`, top: `${Math.floor(m.bone / m.n) * cell}%`, width: `${cell}%`, height: `${cell}%` }}><Bone className="size-3/5 text-[#8a5a2e]" /></span>
            <span className="absolute left-0 top-0 grid place-items-center transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]" style={{ width: `${cell}%`, height: `${cell}%`, transform: `translate(${(at % m.n) * 100}%, ${Math.floor(at / m.n) * 100}%)` }}>
              <span className="block size-4/5 rounded-full border-4 border-[#8a5a2e] bg-[#f4e3c3]" />
            </span>
          </div>
          {!won ? (
            <div className="mx-auto grid w-48 grid-cols-3 gap-2">
              <span /><Button variant="secondary" className="h-12 rounded-2xl" aria-label="Arriba" onClick={() => go.current(0)}><ArrowUp className="size-5" /></Button><span />
              <Button variant="secondary" className="h-12 rounded-2xl" aria-label="Izquierda" onClick={() => go.current(3)}><ArrowLeft className="size-5" /></Button>
              <Button variant="secondary" className="h-12 rounded-2xl" aria-label="Volver a empezar" onClick={reset}><RotateCcw className="size-5" /></Button>
              <Button variant="secondary" className="h-12 rounded-2xl" aria-label="Derecha" onClick={() => go.current(1)}><ArrowRight className="size-5" /></Button>
              <span /><Button variant="secondary" className="h-12 rounded-2xl" aria-label="Abajo" onClick={() => go.current(2)}><ArrowDown className="size-5" /></Button><span />
            </div>
          ) : (
            <>
              <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">¡Llegó al hueso en {moves} {moves === 1 ? "movimiento" : "movimientos"}!{moves <= m.best ? " Lo menos posible." : ` Se podía en ${m.best}.`}</p>
              <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={next}>{k + 1 < ICE_ROUNDS ? "Siguiente lago" : "Ver resultado"}</Button>
            </>
          )}
        </>
      )}
      {over ? <Result game="hielo" play={play} score={score / ICE_ROUNDS} onAgain={again} onExit={onExit} detail={`Cruzaste los ${ICE_ROUNDS} lagos congelados.`} /> : <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>}
    </section>
  );
}

// ---------- Colorea el mapa ----------

const MAP_C = ["#ef7fa6", "#7cc6f2", "#f6d860", "#8bc77a"];
const MAP_N = ["Rosado", "Celeste", "Amarillo", "Verde"];

/** Pinta cada región sin que dos vecinas tengan el mismo color. */
export function MapGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const make = (first: boolean) => { const r = rngFor(play, first); return Array.from({ length: MAP_ROUNDS }, () => mapMake(r, play.level)); };
  const [list, setList] = useState(() => make(true));
  const [k, setK] = useState(0);
  const m = list[Math.min(k, MAP_ROUNDS - 1)];
  const [paint, setPaint] = useState<(number | null)[]>(() => Array(m.regions).fill(null));
  const [brush, setBrush] = useState(0);
  const [clashes, setClashes] = useState(0);
  const over = k >= MAP_ROUNDS;
  const bad = mapClashes(m.adj, paint);
  const won = !over && paint.every((p) => p !== null) && bad.size === 0;

  useEffect(() => { if (over) void mochitoDo("game", { game: "Colorea el mapa" }); }, [over]);

  function tap(region: number) {
    if (won) return;
    const np = paint.map((p, j) => (j === region ? brush : p));
    const clash = [...m.adj[region]].some((n) => np[n] === brush);
    if (clash) setClashes((c) => c + 1);
    setPaint(np);
    const done = np.every((p) => p !== null) && mapClashes(m.adj, np).size === 0;
    sfx(done ? "success" : clash ? "sad" : "click");
  }
  function next() { const nm = list[k + 1]; setK(k + 1); if (nm) setPaint(Array(nm.regions).fill(null)); }
  function again() { const l = make(false); setList(l); setK(0); setPaint(Array(l[0].regions).fill(null)); setClashes(0); }

  return (
    <section aria-labelledby="g-mapa" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-mapa" className="text-3xl">Colorea el mapa</h2>
      <p className="text-muted-foreground">Toca una región para pintarla. Dos regiones que se tocan no pueden quedar del mismo color.</p>
      {!over && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Mapa {k + 1} de {MAP_ROUNDS} · {(() => { const f = paint.filter((p) => p === null).length; return f === 1 ? "Falta 1 región" : `Faltan ${f} regiones`; })()}{bad.size ? ` · ${bad.size} chocan (con borde rojo)` : ""}</p>
          <div className="mx-auto grid w-full max-w-md overflow-hidden rounded-2xl border-2 border-[#5a4526]" style={{ gridTemplateColumns: `repeat(${m.w}, minmax(0, 1fr))` }}>
            {m.cell.map((reg, i) => {
              const r = Math.floor(i / m.w), c = i % m.w;
              const edge = (rr: number, cc: number) => rr < 0 || rr >= m.h || cc < 0 || cc >= m.w || m.cell[rr * m.w + cc] !== reg;
              const p = paint[reg];
              const line = bad.has(reg) ? "#d6453d" : "#5a4526";
              return (
                <button key={i} type="button" onClick={() => tap(reg)} aria-label={`Región ${reg + 1}${p !== null ? `, ${MAP_N[p].toLowerCase()}` : ", sin pintar"}`}
                  className="aspect-square active:opacity-80"
                  style={{
                    background: p !== null ? MAP_C[p] : "#f4efe6",
                    borderTop: edge(r - 1, c) ? `2px solid ${line}` : "none", borderBottom: edge(r + 1, c) ? `2px solid ${line}` : "none",
                    borderLeft: edge(r, c - 1) ? `2px solid ${line}` : "none", borderRight: edge(r, c + 1) ? `2px solid ${line}` : "none",
                  }} />
              );
            })}
          </div>
          {!won ? (
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Color">
              {MAP_C.slice(0, m.colors).map((c, i) => <button key={c} type="button" role="radio" aria-checked={brush === i} aria-label={MAP_N[i]} onClick={() => setBrush(i)} className={cn("size-12 rounded-full border-4 active:scale-[0.97]", brush === i ? "border-primary" : "border-border")} style={{ background: c }} />)}
            </div>
          ) : (
            <>
              <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">¡Mapa terminado! Ninguna vecina se repite.</p>
              <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={next}>{k + 1 < MAP_ROUNDS ? "Siguiente mapa" : "Ver resultado"}</Button>
            </>
          )}
        </>
      )}
      {over ? <Result game="mapa" play={play} score={Math.max(0.3, 1 - clashes * 0.05)} onAgain={again} onExit={onExit} detail={clashes ? `Pintaste ${clashes} ${clashes === 1 ? "vez" : "veces"} una región igual que su vecina.` : "¡Sin un solo choque de colores!"} /> : <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>}
    </section>
  );
}

// ---------- Cuenta rápido ----------

function CountItem({ kind }: { kind: number }) {
  if (kind === 0) return <Bone className="size-full text-[#8a5a2e]" aria-hidden />;
  if (kind === 1) return <svg viewBox="0 0 40 40" className="size-full" aria-hidden><path d="M20 3 l5 11 12 1.3 -9 8 2.6 12 -10.6 -6.2 -10.6 6.2 2.6 -12 -9 -8 12 -1.3z" fill="#f6c744" stroke="#c99a1e" strokeWidth="1.5" /></svg>;
  return <svg viewBox="0 0 40 40" className="size-full" aria-hidden><circle cx="20" cy="20" r="15" fill="#d6453d" /><path d="M5 20 h30 M20 5 q8 15 0 30" stroke="#fff" strokeWidth="2" fill="none" /></svg>;
}

/** Aparecen cosas un momento: ¿cuántas había? Ocho rondas. */
export function CountGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const reduce = useReducedMotion();
  const { ms } = countSpec(play.level);
  const make = (first: boolean) => { const r = rngFor(play, first); return Array.from({ length: COUNT_ROUNDS }, () => countMake(r, play.level)); };
  const [list, setList] = useState<CountRound[]>(() => make(true));
  const [k, setK] = useState(0);
  const [phase, setPhase] = useState<"listo" | "ver" | "contar">("listo");
  const [pick, setPick] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const over = k >= COUNT_ROUNDS;
  const q = list[Math.min(k, COUNT_ROUNDS - 1)];
  const kind = COUNT_KINDS[q.ask];
  const fem = q.ask !== 0;

  useEffect(() => { if (over) void mochitoDo("game", { game: "Cuenta rápido" }); }, [over]);

  function show() { setPhase("ver"); sfx("click"); timer.current = setTimeout(() => setPhase("contar"), ms); }
  function choose(n: number) { if (pick !== null) return; setPick(n); if (n === q.answer) { setRight(right + 1); sfx("coin"); } else sfx("sad"); }
  function next() { setK(k + 1); setPick(null); setPhase("listo"); }
  function again() { setList(make(false)); setK(0); setPick(null); setPhase("listo"); setRight(0); }

  return (
    <section aria-labelledby="g-cuenta" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-cuenta" className="text-3xl">Cuenta rápido</h2>
      <p className="text-muted-foreground">Las cosas aparecen solo un momento. Cuenta las que te pregunten.</p>
      {!over && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Ronda {k + 1} de {COUNT_ROUNDS} · Aciertos: {right} · Cuenta {fem ? "las" : "los"} {kind.many}</p>
          <div className="relative mx-auto aspect-[10/6] w-full max-w-md overflow-hidden rounded-3xl bg-card" role="img" aria-label={phase === "ver" ? "Cosas para contar" : "Tablero vacío"}>
            {phase === "ver" && q.items.map((it, i) => (
              <motion.span key={i} className="absolute block size-[13%]" style={{ left: `${it.x - 6}%`, top: `${(it.y / 62) * 100 - 9}%` }} initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "scale(0.95)" }} animate={{ opacity: 1, transform: "scale(1)" }} transition={{ duration: 0.15, ease: EASE_OUT }}>
                <CountItem kind={it.kind} />
              </motion.span>
            ))}
            {phase === "listo" && <div className="grid size-full place-items-center p-4 text-center text-sm text-muted-foreground">Cuando estés listo, toca «Mirar» y fíjate bien.</div>}
            {phase === "contar" && <div className="grid size-full place-items-center p-4 text-center text-lg font-semibold">¿{fem ? "Cuántas" : "Cuántos"} {kind.many} había?</div>}
          </div>
          {phase === "listo" && <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={show}>Mirar</Button>}
          {phase === "contar" && (
            <>
              <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="¿Cuántas había?">
                {q.options.map((n) => <button key={n} type="button" disabled={pick !== null} onClick={() => choose(n)} className={cn("grid size-16 place-items-center rounded-2xl border-4 text-2xl font-bold active:scale-[0.97]", pick !== null && n === q.answer ? "border-[#2f7a3e] bg-[#a7d39a] text-[#1d3a1a]" : pick === n ? "border-[#c4453d] bg-[#f3b2ac] text-[#5a1d18]" : "border-border bg-card")}>{n}</button>)}
              </div>
              {pick !== null && (
                <>
                  <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">{pick === q.answer ? "¡Exacto! " : "Casi. "}Había {q.answer} {q.answer === 1 ? kind.one : kind.many}.</p>
                  <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={next}>{k + 1 < COUNT_ROUNDS ? "Siguiente" : "Ver resultado"}</Button>
                </>
              )}
            </>
          )}
        </>
      )}
      {over ? <Result game="cuenta" play={play} score={right / COUNT_ROUNDS} onAgain={again} onExit={onExit} detail={`Acertaste ${right} de ${COUNT_ROUNDS} conteos.`} /> : <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>}
    </section>
  );
}
