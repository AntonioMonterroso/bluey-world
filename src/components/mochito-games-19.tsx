"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEFAULT_PLAY, Result, rngFor, type Play } from "@/components/mini-games";
import { mochitoDo } from "@/lib/mochito-actions";
import {
  BALL_R, BRICK_H, BRICK_TOP, FLOOD_COLORS, FLOOD_NAMES, PADDLE_Y, PATTERNS, SHAPES, SHAPE_COLORS, brickScore, brickSpec, brickStep, floodDone, floodFill, floodMake, floodScore,
  floodSpec, patternMake, sumOver, sumRow, sumScore, sumSpec, type Ball, type Item, type Pattern,
} from "@/lib/mochito-extra-12";
import { sfx } from "@/lib/sfx";
import { cn } from "@/lib/utils";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const BRICK_C = ["#d6453d", "#f08a24", "#f6c744", "#4a9a5b", "#3f74c4"];

// ---------- Rompe bloques ----------

/** Mueve la tabla para que la pelota rebote y rompa todos los bloques. Tienes 3 vidas. */
export function BreakoutGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const spec = brickSpec(play.level);
  const total = spec.rows * spec.cols;
  const fresh = () => Array(total).fill(true) as boolean[];
  const onPaddle = (x: number): Ball => ({ x, y: PADDLE_Y - BALL_R - 0.002, vx: 0, vy: 0 });
  const [view, setView] = useState(() => ({ ball: onPaddle(0.5), bricks: fresh(), paddle: 0.5 }));
  const [lives, setLives] = useState(3);
  const [running, setRunning] = useState(false);
  const live = useRef({ ball: onPaddle(0.5), bricks: fresh(), paddle: 0.5 });
  const board = useRef<HTMLDivElement>(null);
  const broken = view.bricks.filter((b) => !b).length;
  const won = broken === total;
  const lost = lives <= 0;
  const over = won || lost;

  useEffect(() => { if (over) void mochitoDo("game", { game: "Rompe bloques" }); }, [over]);
  useEffect(() => {
    if (!running) return;
    let id = 0, prev = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.03, (now - prev) / 1000);
      prev = now;
      const L = live.current;
      const r = brickStep(L.ball, dt, L.paddle, spec.paddle, L.bricks, spec.rows, spec.cols);
      L.ball = r.ball;
      if (r.hit.length) { L.bricks = L.bricks.map((b, i) => (r.hit.includes(i) ? false : b)); sfx("click"); }
      if (r.lost) {
        L.ball = onPaddle(L.paddle);
        setRunning(false); setLives((n) => n - 1); sfx("sad");
        setView({ ...L });
        return;
      }
      setView({ ball: L.ball, bricks: L.bricks, paddle: L.paddle });
      if (L.bricks.every((b) => !b)) { setRunning(false); sfx("success"); return; }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [running, spec.paddle, spec.rows, spec.cols]);

  function movePaddle(x: number) {
    const L = live.current;
    L.paddle = Math.max(spec.paddle / 2, Math.min(1 - spec.paddle / 2, x));
    if (!running) L.ball = onPaddle(L.paddle);
    setView({ ball: L.ball, bricks: L.bricks, paddle: L.paddle });
  }
  function launch() {
    if (running || over) return;
    const L = live.current;
    const sp = spec.speed;
    L.ball = { ...L.ball, vx: sp * 0.45 * (Math.random() < 0.5 ? -1 : 1), vy: -sp };
    setRunning(true); sfx("click");
  }
  function again() { live.current = { ball: onPaddle(0.5), bricks: fresh(), paddle: 0.5 }; setView({ ...live.current }); setLives(3); setRunning(false); }

  return (
    <section aria-labelledby="g-bloques" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-bloques" className="text-3xl">Rompe bloques</h2>
      <p className="text-muted-foreground">Mueve la tabla con el dedo, el ratón o las flechas. Que la pelota rebote y rompa todos los bloques. Si se te cae, pierdes una vida.</p>
      <p className="flex items-center gap-2 text-sm font-semibold" aria-live="polite">Bloques rotos: {broken} de {total} · <span className="flex gap-0.5" aria-label={`${lives} vidas`}>{[0, 1, 2].map((i) => <Heart key={i} className={cn("size-4", i < lives ? "fill-[#d6453d] text-[#d6453d]" : "text-muted-foreground")} aria-hidden />)}</span></p>
      <div
        ref={board}
        tabIndex={0}
        role="group"
        aria-label="Tablero. Flechas para mover la tabla, espacio para lanzar."
        onPointerMove={(e) => { const r = board.current?.getBoundingClientRect(); if (r) movePaddle((e.clientX - r.left) / r.width); }}
        onPointerDown={(e) => { const r = board.current?.getBoundingClientRect(); if (r) movePaddle((e.clientX - r.left) / r.width); launch(); }}
        onKeyDown={(e) => { if (e.key === "ArrowLeft") { e.preventDefault(); movePaddle(view.paddle - 0.06); } if (e.key === "ArrowRight") { e.preventDefault(); movePaddle(view.paddle + 0.06); } if (e.key === " ") { e.preventDefault(); launch(); } }}
        className="relative mx-auto aspect-[4/5] w-full max-w-sm touch-none overflow-hidden rounded-2xl bg-[#1d2433] outline-none focus-visible:ring-4 focus-visible:ring-primary"
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
          {view.bricks.map((b, i) => {
            if (!b) return null;
            const r = Math.floor(i / spec.cols), c = i % spec.cols, w = 100 / spec.cols;
            return <rect key={i} x={c * w + 0.5} y={(BRICK_TOP + r * BRICK_H) * 100 + 0.4} width={w - 1} height={BRICK_H * 100 - 0.8} rx={0.8} fill={BRICK_C[r % BRICK_C.length]} />;
          })}
          <rect x={(view.paddle - spec.paddle / 2) * 100} y={PADDLE_Y * 100} width={spec.paddle * 100} height={2.6} rx={1.3} fill="#f2e8d5" />
        </svg>
        <span className="absolute block rounded-full bg-[#f6c744]" style={{ left: `${(view.ball.x - BALL_R) * 100}%`, top: `${(view.ball.y - BALL_R) * 100}%`, width: `${BALL_R * 200}%`, aspectRatio: "1 / 1" }} aria-hidden />
        {!running && !over && <span className="pointer-events-none absolute inset-x-0 bottom-16 text-center text-sm font-semibold text-white/80">Toca para lanzar</span>}
      </div>
      {over ? (
        <Result game="bloques" play={play} score={brickScore(broken, total, lives)} onAgain={again} onExit={onExit} detail={won ? `¡Rompiste todos los bloques con ${lives} ${lives === 1 ? "vida" : "vidas"} de sobra!` : `Rompiste ${broken} de ${total} bloques.`} />
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button className="h-12 rounded-2xl px-6 text-base" disabled={running} onClick={launch}>Lanzar</Button>
          <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>
        </div>
      )}
    </section>
  );
}

// ---------- Inunda de color ----------

/** Cambia el color de la esquina para que la mancha crezca hasta cubrir todo el tablero. */
export function FloodGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const spec = floodSpec(play.level);
  const { n } = spec;
  const [puz, setPuz] = useState(() => floodMake(rngFor(play, true), n, spec.colors, spec.slack));
  const [b, setB] = useState(puz.board);
  const [moves, setMoves] = useState(0);
  const won = floodDone(b);
  const lost = !won && moves >= puz.limit;
  const over = won || lost;

  useEffect(() => { if (over) void mochitoDo("game", { game: "Inunda de color" }); }, [over]);

  function pick(c: number) {
    if (over || c === b[0]) return;
    const nb = floodFill(b, n, c);
    setB(nb); setMoves(moves + 1); sfx(floodDone(nb) ? "success" : "click");
  }
  function again() { const p = floodMake(rngFor(play, false), n, spec.colors, spec.slack); setPuz(p); setB(p.board); setMoves(0); }

  return (
    <section aria-labelledby="g-inunda" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-inunda" className="text-3xl">Inunda de color</h2>
      <p className="text-muted-foreground">La mancha empieza en la esquina de arriba a la izquierda. Escoge un color: la mancha se pinta de ese color y se junta con las casillas vecinas iguales. Cubre todo el tablero en {puz.limit} pasos o menos.</p>
      <p className="text-sm font-semibold" aria-live="polite">Pasos: {moves} de {puz.limit}</p>
      <div className="mx-auto grid w-full max-w-sm overflow-hidden rounded-2xl border-4 border-[#5a4526]" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }} role="img" aria-label={`Tablero de ${n} por ${n}`}>
        {b.map((v, i) => <span key={i} className="block aspect-square transition-colors duration-200" style={{ background: FLOOD_COLORS[v] }} />)}
      </div>
      {!over && (
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Colores">
          {Array.from({ length: spec.colors }, (_, c) => <button key={c} type="button" onClick={() => pick(c)} disabled={c === b[0]} aria-label={FLOOD_NAMES[c]} className="size-12 rounded-2xl border-4 border-black/10 active:scale-[0.97] disabled:opacity-40" style={{ background: FLOOD_COLORS[c] }} />)}
        </div>
      )}
      {over ? (
        <Result game="inunda" play={play} score={floodScore(moves, puz.limit, won)} onAgain={again} onExit={onExit} detail={won ? `¡Todo de un color en ${moves} pasos!` : "Se acabaron los pasos. ¡Casi lo cubres todo!"} />
      ) : (
        <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>
      )}
    </section>
  );
}

// ---------- Suma diez ----------

type Cell = { id: number; v: number };

/** Toca números que sumen 10 para quitarlos. Cada rato sube una fila nueva: que no lleguen hasta arriba. */
export function SumTenGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const reduce = useReducedMotion();
  const spec = sumSpec(play.level);
  const [first] = useState(() => {
    const r = rngFor(play, true);
    let id = 0;
    let c: Cell[][] = Array.from({ length: spec.cols }, () => []);
    for (let k = 0; k < spec.start; k++) { const row = sumRow(r, spec.cols).map((v) => ({ id: id++, v })); c = c.map((col, i) => [row[i], ...col]); }
    return { r, c, id };
  });
  const rnd = useRef(first.r);
  const nextId = useRef(first.id);
  const makeRow = () => sumRow(rnd.current, spec.cols).map((v) => ({ id: nextId.current++, v }));
  const [cols, setCols] = useState<Cell[][]>(first.c);
  const [sel, setSel] = useState<number[]>([]);
  const [cleared, setCleared] = useState(0);
  const [msg, setMsg] = useState("");
  const won = cleared >= spec.goal;
  const lost = !won && sumOver(cols.map((c) => c.map((x) => x.v)), spec.rows);
  const over = won || lost;

  useEffect(() => { if (over) void mochitoDo("game", { game: "Suma diez" }); }, [over]);
  useEffect(() => {
    if (over) return;
    const id = setInterval(() => { const row = makeRow(); setCols((c) => c.map((col, i) => [row[i], ...col])); }, spec.every);
    return () => clearInterval(id);
  });

  const valueOf = (id: number) => cols.flat().find((x) => x.id === id)?.v ?? 0;
  const sum = sel.reduce((s, id) => s + valueOf(id), 0);
  function tap(id: number) {
    if (over) return;
    if (sel.includes(id)) { setSel(sel.filter((x) => x !== id)); return; }
    const ns = [...sel, id];
    const s = ns.reduce((a, x) => a + valueOf(x), 0);
    if (s === 10) { setCols(cols.map((col) => col.filter((x) => !ns.includes(x.id)))); setSel([]); setCleared(cleared + 1); setMsg("¡Diez!"); sfx("coin"); return; }
    if (s > 10) { setSel([]); setMsg(`Te pasaste: ${s}. Empieza otra suma.`); sfx("sad"); return; }
    setSel(ns); setMsg(""); sfx("click");
  }
  function again() {
    rnd.current = rngFor(play, false);
    let c: Cell[][] = Array.from({ length: spec.cols }, () => []);
    for (let k = 0; k < spec.start; k++) { const row = makeRow(); c = c.map((col, i) => [row[i], ...col]); }
    setCols(c); setSel([]); setCleared(0); setMsg("");
  }

  return (
    <section aria-labelledby="g-sumadiez" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-sumadiez" className="text-3xl">Suma diez</h2>
      <p className="text-muted-foreground">Toca números que juntos sumen 10 (pueden ser dos, tres o más) y desaparecen. Cada {Math.round(spec.every / 1000)} segundos sube una fila nueva: no dejes que una columna llegue arriba. Haz {spec.goal} sumas para ganar.</p>
      <p className="text-sm font-semibold" aria-live="polite">Sumas: {cleared} de {spec.goal} · Llevas {sum}{msg ? ` · ${msg}` : ""}</p>
      <div className="mx-auto grid w-full max-w-sm gap-1 rounded-2xl bg-[#3a2f5a] p-1.5" style={{ gridTemplateColumns: `repeat(${spec.cols}, minmax(0, 1fr))` }} role="group" aria-label="Columnas de números">
        {cols.map((col, c) => (
          <div key={c} className="relative flex flex-col-reverse gap-1" style={{ height: `${spec.rows * 2.9}rem` }}>
            <span className="pointer-events-none absolute inset-x-0 top-0 block h-0.5 bg-[#d6453d]/70" aria-hidden />
            {col.slice(0, spec.rows + 1).map((x) => (
              <motion.button key={x.id} layout={!reduce} transition={{ duration: 0.2, ease: EASE_OUT }} type="button" onClick={() => tap(x.id)} aria-pressed={sel.includes(x.id)} aria-label={`${x.v}`}
                className={cn("grid h-11 shrink-0 place-items-center rounded-xl text-lg font-bold active:scale-[0.97]", sel.includes(x.id) ? "bg-[#f6c744] text-[#3a2f5a]" : "bg-[#fbf3e2] text-[#3a2f5a]")}>
                {x.v}
              </motion.button>
            ))}
          </div>
        ))}
      </div>
      {over ? (
        <Result game="sumadiez" play={play} score={sumScore(cleared, spec.goal)} onAgain={again} onExit={onExit} detail={won ? `¡${cleared} sumas de diez!` : `Una columna llegó arriba. Hiciste ${cleared} sumas.`} />
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="h-12 rounded-2xl px-5" disabled={!sel.length} onClick={() => setSel([])}>Soltar</Button>
          <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>
        </div>
      )}
    </section>
  );
}

// ---------- ¿Qué sigue? ----------

function ItemArt({ it, big }: { it: Item; big?: boolean }) {
  const size = big ? "size-12" : "size-10";
  if (it.kind === "num") return <span className={cn("grid place-items-center rounded-xl bg-card font-bold", size, big ? "text-2xl" : "text-xl")}>{it.v}</span>;
  if (it.kind === "dots") return <span className={cn("grid grid-cols-3 place-content-center gap-0.5 rounded-xl bg-card p-1", size)}>{Array.from({ length: it.v }, (_, i) => <span key={i} className="block size-1.5 rounded-full bg-[#3f74c4]" />)}</span>;
  const c = SHAPE_COLORS[it.color];
  return (
    <svg viewBox="0 0 40 40" className={size}>
      {it.shape === 0 && <circle cx="20" cy="20" r="15" fill={c} />}
      {it.shape === 1 && <rect x="6" y="6" width="28" height="28" rx="4" fill={c} />}
      {it.shape === 2 && <path d="M20 5 L36 34 H4 Z" fill={c} />}
      {it.shape === 3 && <path d="M20 4 l4.6 10 10.9 1.2 -8.1 7.4 2.3 10.8 -9.7 -5.6 -9.7 5.6 2.3 -10.8 -8.1 -7.4 10.9 -1.2z" fill={c} />}
      {it.shape === 4 && <path d="M20 35 C6 25 5 13 12 10 C16 8.5 19 11 20 13 C21 11 24 8.5 28 10 C35 13 34 25 20 35z" fill={c} />}
    </svg>
  );
}
const itemName = (it: Item) => (it.kind === "fig" ? `${SHAPES[it.shape]} ${["rojo", "azul", "amarillo", "verde", "morado"][it.color]}` : it.kind === "num" ? `${it.v}` : `${it.v} ${it.v === 1 ? "puntito" : "puntitos"}`);

/** Mira la serie y escoge lo que sigue. Ocho series por partida. */
export function PatternGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const reduce = useReducedMotion();
  const rnd = useRef<() => number>(Math.random);
  const [list, setList] = useState<Pattern[]>(() => { const r = rngFor(play, true); return Array.from({ length: PATTERNS }, () => patternMake(r, play.level)); });
  const [k, setK] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const over = k >= PATTERNS;

  useEffect(() => { if (over) void mochitoDo("game", { game: "¿Qué sigue?" }); }, [over]);

  const p = list[Math.min(k, PATTERNS - 1)];
  function choose(i: number) {
    if (picked !== null) return;
    setPicked(i);
    if (i === p.ok) { setRight(right + 1); sfx("coin"); } else sfx("sad");
  }
  function next() { setPicked(null); setK(k + 1); }
  function again() { rnd.current = rngFor(play, false); setList(Array.from({ length: PATTERNS }, () => patternMake(rnd.current, play.level))); setK(0); setPicked(null); setRight(0); }

  return (
    <section aria-labelledby="g-quesigue" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-quesigue" className="text-3xl">¿Qué sigue?</h2>
      <p className="text-muted-foreground">Mira la serie con atención y escoge lo que va en el signo de pregunta.</p>
      {!over && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Serie {k + 1} de {PATTERNS} · Aciertos: {right}</p>
          <motion.div key={k} initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateX(16px)" }} animate={{ opacity: 1, transform: "translateX(0px)" }} transition={{ duration: 0.25, ease: EASE_OUT }}
            className="flex flex-wrap items-center justify-center gap-1.5 rounded-3xl bg-secondary/60 p-3" role="img" aria-label={`Serie: ${p.seq.map(itemName).join(", ")}, y luego ¿qué sigue?`}>
            {p.seq.map((it, i) => <ItemArt key={i} it={it} />)}
            <span className="grid size-10 place-items-center rounded-xl border-2 border-dashed border-primary text-xl font-bold text-primary">?</span>
          </motion.div>
          <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Opciones">
            {p.options.map((o, i) => (
              <button key={i} type="button" onClick={() => choose(i)} disabled={picked !== null} aria-label={itemName(o)}
                className={cn("grid size-16 place-items-center rounded-2xl border-4 active:scale-[0.97]", picked !== null && i === p.ok ? "border-[#2f7a3e] bg-[#a7d39a]" : picked === i ? "border-[#c4453d] bg-[#f3b2ac]" : "border-border bg-card")}>
                <ItemArt it={o} big />
              </button>
            ))}
          </div>
          {picked !== null && (
            <>
              <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite"><span className="font-semibold">{picked === p.ok ? "¡Sí! " : "Era otro. "}</span>{p.why}</p>
              <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={next}>{k + 1 < PATTERNS ? "Siguiente serie" : "Ver resultado"}</Button>
            </>
          )}
        </>
      )}
      {over ? (
        <Result game="quesigue" play={play} score={right / PATTERNS} onAgain={again} onExit={onExit} detail={`Acertaste ${right} de ${PATTERNS} series.`} />
      ) : (
        <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>
      )}
    </section>
  );
}
