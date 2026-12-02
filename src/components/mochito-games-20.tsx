"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUp, Bone, PawPrint, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEFAULT_PLAY, Result, rngFor, type Play } from "@/components/mini-games";
import { mochitoDo } from "@/lib/mochito-actions";
import {
  ARROW_ROUNDS, CLOCK_ROUNDS, DOT_ROUNDS, arrowsMake, clockAdd, clockMake, clockStep, dotLabel, dotsMake, dotsScore, followArrows, handAngles, placeAt, rotate, shapeMake, timeWords,
  type Cell, type ClockRound,
} from "@/lib/mochito-extra-13";
import { sfx } from "@/lib/sfx";
import { cn } from "@/lib/utils";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// ---------- Arma la figura ----------

const PIECE_C = ["#d6453d", "#3f74c4", "#f6c744", "#4a9a5b", "#8a63c9", "#f08a24", "#ef7fa6", "#2f9c9a"];

function PieceArt({ cells, color, unit = 16 }: { cells: Cell[]; color: string; unit?: number }) {
  const rows = Math.max(...cells.map((c) => c[0])) + 1, cols = Math.max(...cells.map((c) => c[1])) + 1;
  return (
    <svg width={cols * unit} height={rows * unit} viewBox={`0 0 ${cols} ${rows}`} aria-hidden>
      {cells.map(([r, c], i) => <rect key={i} x={c + 0.05} y={r + 0.05} width="0.9" height="0.9" rx="0.18" fill={color} />)}
      <circle cx={cells[0][1] + 0.5} cy={cells[0][0] + 0.5} r="0.16" fill="#fff" />
    </svg>
  );
}

/** Acomoda las piezas para llenar toda la figura. Se pueden girar; el puntito blanco va donde toques. */
export function ShapeGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const [g, setG] = useState(() => shapeMake(rngFor(play, true), play.level));
  const [rot, setRot] = useState<Cell[][]>(() => g.pieces);
  const [placed, setPlaced] = useState<(number[] | null)[]>(() => g.pieces.map(() => null));
  const [sel, setSel] = useState<number | null>(0);
  const [hover, setHover] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [msg, setMsg] = useState("Escoge una pieza y toca dónde va su puntito blanco.");
  const taken: (number | null)[] = Array(g.w * g.h).fill(null);
  placed.forEach((cells, p) => cells?.forEach((i) => (taken[i] = p)));
  const over = placed.every(Boolean);

  useEffect(() => { if (over) void mochitoDo("game", { game: "Arma la figura" }); }, [over]);

  const ghost = sel !== null && hover !== null && !placed[sel] ? placeAt(rot[sel], Math.floor(hover / g.w), hover % g.w, g.w, g.h, taken) : null;
  function tap(i: number) {
    if (over) return;
    const p = taken[i];
    if (p !== null) { setPlaced(placed.map((x, j) => (j === p ? null : x))); setSel(p); setMsg("Quitaste esa pieza. Ponla en otro lado."); sfx("click"); return; }
    if (sel === null || placed[sel]) { setMsg("Primero escoge una pieza de abajo."); return; }
    const cells = placeAt(rot[sel], Math.floor(i / g.w), i % g.w, g.w, g.h, taken);
    if (!cells) { setMsg("Ahí no cabe. Prueba en otro lugar o gírala."); sfx("sad"); return; }
    const np = placed.map((x, j) => (j === sel ? cells : x));
    setPlaced(np); setMoves(moves + 1); sfx("coin");
    const free = np.findIndex((x) => !x);
    setSel(free >= 0 ? free : null);
    setMsg(free >= 0 ? "¡Encajó! Sigue con otra." : "¡La figura quedó completa!");
  }
  function turn() { if (sel === null || placed[sel]) return; setRot(rot.map((c, j) => (j === sel ? rotate(c) : c))); sfx("click"); }
  function again() {
    const ng = shapeMake(rngFor(play, false), play.level);
    setG(ng); setRot(ng.pieces); setPlaced(ng.pieces.map(() => null)); setSel(0); setMoves(0); setMsg("Escoge una pieza y toca dónde va su puntito blanco.");
  }

  return (
    <section aria-labelledby="g-figura" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-figura" className="text-3xl">Arma la figura</h2>
      <p className="text-muted-foreground">Llena todo el tablero con las piezas, sin que sobre ni falte. Puedes girarlas. Toca una pieza puesta para quitarla.</p>
      <p className="text-sm font-semibold" aria-live="polite">{msg}</p>
      <div className="mx-auto grid w-full max-w-sm gap-1 rounded-3xl bg-secondary/60 p-2" style={{ gridTemplateColumns: `repeat(${g.w}, minmax(0, 1fr))` }} onPointerLeave={() => setHover(null)}>
        {taken.map((p, i) => (
          <button key={i} type="button" onClick={() => tap(i)} onPointerEnter={() => setHover(i)} aria-label={`Casilla fila ${Math.floor(i / g.w) + 1}, columna ${(i % g.w) + 1}${p !== null ? ", ocupada" : ""}`}
            className={cn("aspect-square rounded-lg border-2 active:scale-[0.97]", p === null ? "border-dashed border-border bg-card" : "border-transparent", ghost?.includes(i) && "ring-2 ring-primary")}
            style={p !== null ? { background: PIECE_C[p % PIECE_C.length] } : ghost?.includes(i) ? { background: `${PIECE_C[sel! % PIECE_C.length]}66` } : undefined} />
        ))}
      </div>
      {!over && (
        <>
          <div className="flex flex-wrap items-center justify-center gap-3" role="radiogroup" aria-label="Piezas">
            {rot.map((cells, p) => placed[p] ? null : (
              <button key={p} type="button" role="radio" aria-checked={sel === p} aria-label={`Pieza de ${cells.length} cuadritos`} onClick={() => { setSel(p); sfx("click"); }}
                className={cn("grid min-h-14 min-w-14 place-items-center rounded-2xl border-4 p-2 active:scale-[0.97]", sel === p ? "border-primary bg-card" : "border-transparent bg-secondary/60")}>
                <PieceArt cells={cells} color={PIECE_C[p % PIECE_C.length]} />
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" className="h-12 rounded-2xl px-5 text-base" onClick={turn} disabled={sel === null || !!placed[sel]}><RotateCw className="size-5" aria-hidden /> Girar</Button>
            <Button variant="outline" className="h-12 rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>
          </div>
        </>
      )}
      {over && <Result game="figura" play={play} score={Math.max(0.5, g.pieces.length / Math.max(g.pieces.length, moves))} onAgain={again} onExit={onExit} detail={`Pusiste ${g.pieces.length} piezas en ${moves} movimientos.`} />}
    </section>
  );
}

// ---------- ¿Qué hora es? ----------

function ClockFace({ h, m }: { h: number; m: number }) {
  const a = handAngles(h, m);
  return (
    <svg viewBox="0 0 100 100" className="size-44" role="img" aria-label="Reloj de agujas">
      <circle cx="50" cy="50" r="46" fill="#fffaf0" stroke="#5a4526" strokeWidth="3" />
      {Array.from({ length: 60 }, (_, i) => { const t = (i * 6 * Math.PI) / 180; const r1 = i % 5 ? 42 : 39; return <line key={i} x1={50 + r1 * Math.sin(t)} y1={50 - r1 * Math.cos(t)} x2={50 + 44 * Math.sin(t)} y2={50 - 44 * Math.cos(t)} stroke="#5a4526" strokeWidth={i % 5 ? 0.6 : 1.6} />; })}
      {Array.from({ length: 12 }, (_, i) => { const t = (((i + 1) * 30) * Math.PI) / 180; return <text key={i} x={50 + 32 * Math.sin(t)} y={50 - 32 * Math.cos(t) + 3.4} textAnchor="middle" fontSize="9" fontWeight="700" fill="#2b2622">{i + 1}</text>; })}
      <line x1="50" y1="50" x2={50 + 20 * Math.sin((a.hour * Math.PI) / 180)} y2={50 - 20 * Math.cos((a.hour * Math.PI) / 180)} stroke="#d6453d" strokeWidth="4.4" strokeLinecap="round" />
      <line x1="50" y1="50" x2={50 + 33 * Math.sin((a.minute * Math.PI) / 180)} y2={50 - 33 * Math.cos((a.minute * Math.PI) / 180)} stroke="#3f74c4" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="50" cy="50" r="3" fill="#2b2622" />
    </svg>
  );
}
const digital = (h: number, m: number) => `${h}:${String(m).padStart(2, "0")}`;

/** Lee el reloj de agujas o ponlo en la hora que te piden. La aguja corta (roja) marca la hora; la larga (azul), los minutos. */
export function ClockGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const reduce = useReducedMotion();
  const make = (first: boolean) => { const r = rngFor(play, first); return Array.from({ length: CLOCK_ROUNDS }, (_, i) => clockMake(r, play.level, i)); };
  const [list, setList] = useState<ClockRound[]>(() => make(true));
  const [k, setK] = useState(0);
  const [hand, setHand] = useState({ h: 12, m: 0 });
  const [answer, setAnswer] = useState<{ ok: boolean; pick?: number } | null>(null);
  const [right, setRight] = useState(0);
  const step = clockStep(play.level);
  const over = k >= CLOCK_ROUNDS;
  const q = list[Math.min(k, CLOCK_ROUNDS - 1)];

  useEffect(() => { if (over) void mochitoDo("game", { game: "¿Qué hora es?" }); }, [over]);

  function check(ok: boolean, pick?: number) {
    if (answer) return;
    setAnswer({ ok, pick });
    if (ok) { setRight(right + 1); sfx("coin"); } else sfx("sad");
  }
  function next() { setAnswer(null); setHand({ h: 12, m: 0 }); setK(k + 1); }
  function again() { setList(make(false)); setK(0); setRight(0); setAnswer(null); setHand({ h: 12, m: 0 }); }
  const nudge = (mins: number) => { if (!answer) { setHand(clockAdd(hand.h, hand.m, mins)); sfx("click"); } };

  return (
    <section aria-labelledby="g-hora" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-hora" className="text-3xl">¿Qué hora es?</h2>
      <p className="text-muted-foreground">La aguja corta y roja marca la hora. La larga y azul marca los minutos.</p>
      {!over && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Reloj {k + 1} de {CLOCK_ROUNDS} · Aciertos: {right}</p>
          <motion.div key={k} initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateX(16px)" }} animate={{ opacity: 1, transform: "translateX(0px)" }} transition={{ duration: 0.25, ease: EASE_OUT }} className="flex flex-col items-center gap-3">
            {q.mode === "leer" ? (
              <>
                <p className="text-lg font-semibold">¿Qué hora marca el reloj?</p>
                <ClockFace h={q.h} m={q.m} />
                <div className="flex flex-col gap-2 self-stretch sm:flex-row sm:justify-center" role="group" aria-label="Opciones">
                  {q.options.map((o, i) => {
                    const ok = o.h === q.h && o.m === q.m;
                    return <button key={i} type="button" disabled={!!answer} onClick={() => check(ok, i)} className={cn("min-h-12 rounded-2xl border-4 px-4 text-sm font-semibold active:scale-[0.97]", answer && ok ? "border-[#2f7a3e] bg-[#a7d39a] text-[#1d3a1a]" : answer?.pick === i ? "border-[#c4453d] bg-[#f3b2ac] text-[#5a1d18]" : "border-border bg-card")}>{cap(timeWords(o.h, o.m))}</button>;
                  })}
                </div>
              </>
            ) : (
              <>
                <p className="text-lg font-semibold">Pon el reloj en: <span className="text-primary">{timeWords(q.h, q.m)}</span></p>
                <ClockFace h={hand.h} m={hand.m} />
                <p className="text-sm text-muted-foreground" aria-live="polite">Ahora marca {timeWords(hand.h, hand.m)} ({digital(hand.h, hand.m)})</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <Button variant="secondary" className="h-12 rounded-2xl" disabled={!!answer} onClick={() => nudge(-60)}>− 1 hora</Button>
                  <Button variant="secondary" className="h-12 rounded-2xl" disabled={!!answer} onClick={() => nudge(60)}>+ 1 hora</Button>
                  <Button variant="secondary" className="h-12 rounded-2xl" disabled={!!answer} onClick={() => nudge(-step)}>− {step} min</Button>
                  <Button variant="secondary" className="h-12 rounded-2xl" disabled={!!answer} onClick={() => nudge(step)}>+ {step} min</Button>
                </div>
                {!answer && <Button className="h-12 rounded-2xl px-6 text-base" onClick={() => check(hand.h === q.h && hand.m === q.m)}>¡Listo!</Button>}
              </>
            )}
          </motion.div>
          {answer && (
            <>
              <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite"><span className="font-semibold">{answer.ok ? "¡Muy bien! " : "Casi. "}</span>Eran {timeWords(q.h, q.m)}: {digital(q.h, q.m)}.</p>
              <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={next}>{k + 1 < CLOCK_ROUNDS ? "Siguiente reloj" : "Ver resultado"}</Button>
            </>
          )}
        </>
      )}
      {over ? <Result game="hora" play={play} score={right / CLOCK_ROUNDS} onAgain={again} onExit={onExit} detail={`Acertaste ${right} de ${CLOCK_ROUNDS} relojes.`} /> : <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>}
    </section>
  );
}

// ---------- Une los puntos ----------

/** Toca los números en orden y aparece un dibujo escondido. Tres dibujos por partida. */
export function DotsGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const reduce = useReducedMotion();
  const [pics, setPics] = useState(() => dotsMake(rngFor(play, true), play.level));
  const [k, setK] = useState(0);
  const [next, setNext] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const over = k >= DOT_ROUNDS;
  const pic = pics[Math.min(k, DOT_ROUNDS - 1)];
  const pts = pic.pts;
  const done = next >= pts.length;
  const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;

  useEffect(() => { if (over) void mochitoDo("game", { game: "Une los puntos" }); }, [over]);

  function hit(i: number) {
    if (done) return;
    if (i === next) { setNext(next + 1); setWrong(null); sfx(next + 1 === pts.length ? "success" : "click"); return; }
    setMistakes(mistakes + 1); setWrong(i); sfx("sad");
  }
  function onPointer(e: React.PointerEvent<SVGSVGElement>) {
    const box = svg.current?.getBoundingClientRect();
    if (!box) return;
    const x = ((e.clientX - box.left) / box.width) * 100, y = ((e.clientY - box.top) / box.height) * 100;
    let best = -1, d = 9;
    pts.forEach((p, i) => { const dd = Math.hypot(p[0] - x, p[1] - y); if (dd < d) { d = dd; best = i; } });
    if (best >= 0) hit(best);
  }
  function nextPic() { setK(k + 1); setNext(0); setWrong(null); }
  function again() { setPics(dotsMake(rngFor(play, false), play.level)); setK(0); setNext(0); setMistakes(0); setWrong(null); }
  const line = pts.slice(0, Math.max(1, next)).map((p) => p.join(",")).join(" ");

  return (
    <section aria-labelledby="g-puntos" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-puntos" className="text-3xl">Une los puntos</h2>
      <p className="text-muted-foreground">Toca los números en orden{play.level === "dificil" ? ", que van de dos en dos" : ""}. Al final se ve qué dibujo era.</p>
      {!over && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Dibujo {k + 1} de {DOT_ROUNDS} · {done ? `¡Es ${pic.name}!` : `Sigue el ${dotLabel(next, play.level)}`}</p>
          <svg ref={svg} viewBox="-4 -4 108 108" className="mx-auto aspect-square w-full max-w-md touch-none rounded-3xl bg-card" onPointerDown={onPointer} role="group" aria-label="Puntos para unir">
            {done && <motion.polygon points={pts.map((p) => p.join(",")).join(" ")} fill={pic.color} stroke="#2b2622" strokeWidth="1.2" strokeLinejoin="round" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduce ? 0.1 : 0.5, ease: EASE_OUT }} />}
            {!done && next > 1 && <polyline points={line} fill="none" stroke="#2b2622" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round" />}
            {!done && pts.map((p, i) => {
              const dx = p[0] - cx, dy = p[1] - cy, len = Math.hypot(dx, dy) || 1;
              return (
                <g key={i}>
                  <circle cx={p[0]} cy={p[1]} r={i === next ? 2.6 : 1.8} fill={i < next ? "#2b2622" : i === next ? "#d6453d" : wrong === i ? "#c4453d" : "#5a4526"}
                    tabIndex={0} role="button" aria-label={`Punto ${dotLabel(i, play.level)}`} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hit(i); } }} className="outline-none focus-visible:stroke-primary focus-visible:stroke-[1.5]" />
                  <text x={p[0] + (dx / len) * 5} y={p[1] + (dy / len) * 5 + 1.6} textAnchor="middle" fontSize="4.6" fontWeight="700" fill={wrong === i ? "#c4453d" : "#2b2622"} pointerEvents="none">{dotLabel(i, play.level)}</text>
                </g>
              );
            })}
          </svg>
          {done && <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={nextPic}>{k + 1 < DOT_ROUNDS ? "Siguiente dibujo" : "Ver resultado"}</Button>}
        </>
      )}
      {over ? <Result game="puntos" play={play} score={dotsScore(mistakes)} onAgain={again} onExit={onExit} detail={mistakes ? `Tuviste ${mistakes} ${mistakes === 1 ? "equivocación" : "equivocaciones"}.` : "¡Sin una sola equivocación!"} /> : <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>}
    </section>
  );
}

// ---------- Camino de flechas ----------

/** Cada casilla tiene una flecha. ¿Desde cuál casita llega Mochito al hueso siguiendo las flechas? */
export function ArrowsGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const make = (first: boolean) => { const r = rngFor(play, first); return Array.from({ length: ARROW_ROUNDS }, () => arrowsMake(r, play.level)); };
  const [list, setList] = useState(() => make(true));
  const [k, setK] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [walk, setWalk] = useState<number[]>([]);
  const [end, setEnd] = useState<"hueso" | "fuera" | "vuelta" | null>(null);
  const [right, setRight] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const over = k >= ARROW_ROUNDS;
  const g = list[Math.min(k, ARROW_ROUNDS - 1)];

  useEffect(() => { if (over) void mochitoDo("game", { game: "Camino de flechas" }); }, [over]);

  function choose(h: number) {
    if (pick !== null) return;
    setPick(h); sfx("click");
    const res = followArrows(g.grid, g.n, g.bone, h);
    res.path.forEach((_, i) => timers.current.push(setTimeout(() => setWalk(res.path.slice(0, i + 1)), i * 220)));
    timers.current.push(setTimeout(() => {
      setEnd(res.end);
      if (res.end === "hueso") { setRight((r) => r + 1); sfx("coin"); } else sfx("sad");
    }, res.path.length * 220 + 120));
  }
  function next() { timers.current.forEach(clearTimeout); setK(k + 1); setPick(null); setWalk([]); setEnd(null); }
  function again() { timers.current.forEach(clearTimeout); setList(make(false)); setK(0); setPick(null); setWalk([]); setEnd(null); setRight(0); }
  const at = walk[walk.length - 1];

  return (
    <section aria-labelledby="g-flechas" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-flechas" className="text-3xl">Camino de flechas</h2>
      <p className="text-muted-foreground">Mochito camina siguiendo las flechas. Piensa bien: ¿desde qué casita numerada llega al hueso?</p>
      {!over && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Jardín {k + 1} de {ARROW_ROUNDS} · Aciertos: {right}</p>
          <div className="mx-auto grid w-full max-w-sm gap-1 rounded-3xl bg-[#cfe8b8] p-2 dark:bg-[#3a5230]" style={{ gridTemplateColumns: `repeat(${g.n}, minmax(0, 1fr))` }}>
            {g.grid.map((d, i) => {
              const house = g.houses.indexOf(i);
              const isHouse = house >= 0;
              const trail = walk.includes(i);
              const Tag = isHouse ? "button" : "div";
              return (
                <Tag key={i} {...(isHouse ? { type: "button" as const, onClick: () => choose(i), disabled: pick !== null, "aria-label": `Casita ${house + 1}` } : {})}
                  className={cn("relative grid aspect-square place-items-center rounded-lg", i === g.bone ? "bg-[#f6e7c8]" : trail ? "bg-[#f6d860]" : "bg-card/80", isHouse && "border-4 border-[#c0563a] active:scale-[0.97]", isHouse && pick === i && "border-primary")}>
                  {i === g.bone ? <Bone className="size-3/5 text-[#8a5a2e]" aria-label="Hueso" /> : <ArrowUp className="size-1/2 text-[#5a4526]" style={{ transform: `rotate(${d * 90}deg)` }} aria-hidden />}
                  {isHouse && <span className="absolute -left-1 -top-1 grid size-5 place-items-center rounded-full bg-[#c0563a] text-[10px] font-bold text-white">{house + 1}</span>}
                  {at === i && <PawPrint className="absolute size-3/5 text-[#2b2622]" aria-hidden />}
                </Tag>
              );
            })}
          </div>
          {end && (
            <>
              <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">
                <span className="font-semibold">{end === "hueso" ? "¡Llegó al hueso! " : end === "fuera" ? "¡Uy! Se salió del jardín. " : "¡Uy! Se quedó dando vueltas. "}</span>
                {end !== "hueso" && `La buena era la casita ${g.houses.indexOf(g.ok) + 1}.`}
              </p>
              <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={next}>{k + 1 < ARROW_ROUNDS ? "Siguiente jardín" : "Ver resultado"}</Button>
            </>
          )}
        </>
      )}
      {over ? <Result game="flechas" play={play} score={right / ARROW_ROUNDS} onAgain={again} onExit={onExit} detail={`Acertaste ${right} de ${ARROW_ROUNDS} jardines.`} /> : <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>}
    </section>
  );
}
