"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Bone, ChessKnight, Eraser, Flashlight, Lightbulb, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEFAULT_PLAY, Result, rngFor, type Play } from "@/components/mini-games";
import { mochitoDo } from "@/lib/mochito-actions";
import {
  beamMake, beamScore, beamSpec, beamTrace, knightHint, knightMoves, knightScore, knightSpec, knightStart, m3Make, m3Resolve, m3Score, m3Spec, m3Swap, m3Valid,
  magicDone, magicLines, magicMake, magicScore, magicSpec, magicSum,
} from "@/lib/mochito-extra-11";
import { sfx } from "@/lib/sfx";
import { cn } from "@/lib/utils";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

// ---------- Junta tres ----------

const COOKIES = [
  { name: "galleta", color: "#c98b3a" },
  { name: "dona rosa", color: "#ef7fa6" },
  { name: "hueso", color: "#f2e8d5" },
  { name: "estrella", color: "#f6c744" },
  { name: "corazón", color: "#d6453d" },
  { name: "caramelo", color: "#3fb6b0" },
];

function CookieArt({ k }: { k: number }) {
  const c = COOKIES[k].color;
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden>
      {k === 0 && <><circle cx="20" cy="20" r="15" fill={c} stroke="#8a5a2e" strokeWidth="1.5" />{[[14, 14], [25, 16], [17, 25], [26, 26]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="2.4" fill="#5a3a1e" />)}</>}
      {k === 1 && <><circle cx="20" cy="20" r="15" fill={c} stroke="#b8507a" strokeWidth="1.5" /><circle cx="20" cy="20" r="5.5" fill="#fffaf0" stroke="#b8507a" strokeWidth="1.2" /></>}
      {k === 2 && <path d="M10 15 a4.5 4.5 0 1 1 6 -4 h8 a4.5 4.5 0 1 1 6 4 v10 a4.5 4.5 0 1 1 -6 4 h-8 a4.5 4.5 0 1 1 -6 -4z" fill={c} stroke="#a8977a" strokeWidth="1.5" />}
      {k === 3 && <path d="M20 5 l4.4 9.4 10.3 1.2 -7.6 7 2 10.2 -9.1 -5.1 -9.1 5.1 2 -10.2 -7.6 -7 10.3 -1.2z" fill={c} stroke="#c99a1e" strokeWidth="1.5" strokeLinejoin="round" />}
      {k === 4 && <path d="M20 33 C7 24 6 13 13 10 C17 8.5 19.5 11 20 13 C20.5 11 23 8.5 27 10 C34 13 33 24 20 33z" fill={c} stroke="#8a2a24" strokeWidth="1.5" />}
      {k === 5 && <><path d="M5 20 l6 -5 v10z M35 20 l-6 -5 v10z" fill={c} /><ellipse cx="20" cy="20" rx="10" ry="8" fill={c} stroke="#2a7a80" strokeWidth="1.5" /><path d="M14 16 l12 8" stroke="#fffaf0" strokeWidth="2" /></>}
    </svg>
  );
}

/** Cambia dos golosinas vecinas para juntar tres o más iguales en línea. Hay que llegar a la meta antes de que se acaben los movimientos. */
export function Match3Game({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const reduce = useReducedMotion();
  const spec = m3Spec(play.level);
  const { n } = spec;
  const [first] = useState(() => { const r = rngFor(play, true); return { r, board: m3Make(r, n, spec.kinds) }; });
  const rnd = useRef(first.r);
  const [board, setBoard] = useState(first.board);
  const [sel, setSel] = useState<number | null>(null);
  const [moves, setMoves] = useState(spec.moves);
  const [points, setPoints] = useState(0);
  const [busy, setBusy] = useState(false);
  const [pop, setPop] = useState<number[]>([]);
  const [msg, setMsg] = useState("Toca una golosina y luego una vecina para cambiarlas.");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const over = !busy && (points >= spec.goal || moves <= 0);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => { if (over) void mochitoDo("game", { game: "Junta tres" }); }, [over]);

  function tap(i: number) {
    if (busy || over) return;
    if (sel === null) { setSel(i); sfx("click"); return; }
    if (sel === i) { setSel(null); return; }
    const a = sel;
    if (!m3Valid(board, n, a, i)) {
      const near = Math.abs(a - i) === n || (Math.abs(a - i) === 1 && Math.floor(a / n) === Math.floor(i / n));
      setSel(near ? null : i); setMsg(near ? "Ese cambio no junta tres. Prueba otro." : "Toca una golosina que esté justo al lado."); if (near) sfx("sad");
      return;
    }
    setSel(null); setBusy(true); setMoves((m) => m - 1); setMsg("");
    const swapped = m3Swap(board, a, i);
    setBoard(swapped);
    const res = m3Resolve(swapped, n, spec.kinds, rnd.current);
    const gap = reduce ? 160 : 260;
    res.steps.forEach((st, k) => {
      timers.current.push(setTimeout(() => { setPop(st.cleared); sfx("coin"); }, 140 + k * gap * 2));
      timers.current.push(setTimeout(() => { setPop([]); setBoard(st.board); }, 140 + k * gap * 2 + gap));
    });
    timers.current.push(setTimeout(() => { setPoints((p) => p + res.points); setBusy(false); if (res.steps.length > 1) setMsg(`¡Cascada de ${res.steps.filter((s) => s.cleared.length).length}!`); }, 140 + res.steps.length * gap * 2));
  }
  function again() { rnd.current = rngFor(play, false); setBoard(m3Make(rnd.current, n, spec.kinds)); setMoves(spec.moves); setPoints(0); setSel(null); setMsg("Toca una golosina."); }

  return (
    <section aria-labelledby="g-juntatres" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-juntatres" className="text-3xl">Junta tres</h2>
      <p className="text-muted-foreground">Cambia de lugar dos golosinas vecinas para juntar tres o más iguales en fila o en columna. Desaparecen, caen otras y a veces se juntan solas. Llega a {spec.goal} puntos en {spec.moves} movimientos.</p>
      <div className="flex flex-col gap-1">
        <p className="text-sm font-semibold" aria-live="polite">Puntos: {points} de {spec.goal} · Movimientos: {moves}{msg && !over ? ` · ${msg}` : ""}</p>
        <div className="h-2 overflow-hidden rounded-full bg-secondary" aria-hidden><span className="block h-full w-full origin-left bg-primary transition-transform duration-300" style={{ transform: `scaleX(${Math.min(1, points / spec.goal)})` }} /></div>
      </div>
      <div className="mx-auto grid w-full max-w-sm gap-1 rounded-2xl bg-[#5a4526] p-1.5" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }} role="group" aria-label="Tablero de golosinas">
        {board.map((k, i) => (
          <button key={i} type="button" onClick={() => tap(i)} aria-label={`Fila ${Math.floor(i / n) + 1}, columna ${(i % n) + 1}: ${COOKIES[k]?.name ?? "vacío"}${sel === i ? ", elegida" : ""}`}
            className={cn("aspect-square rounded-lg bg-[#e8cf9d] p-0.5 transition-[transform,opacity] duration-200 dark:bg-[#cdb383]", sel === i && "ring-2 ring-white", pop.includes(i) && "opacity-0")}
            style={{ transform: pop.includes(i) && !reduce ? "scale(0.6)" : sel === i ? "scale(1.06)" : "scale(1)" }}>
            {k >= 0 && <CookieArt k={k} />}
          </button>
        ))}
      </div>
      {over ? (
        <Result game="juntatres" play={play} score={m3Score(points, spec.goal)} onAgain={again} onExit={onExit} detail={points >= spec.goal ? `¡Meta cumplida con ${points} puntos y te sobraron ${moves} movimientos!` : `Juntaste ${points} de ${spec.goal} puntos.`} />
      ) : (
        <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>
      )}
    </section>
  );
}

// ---------- Rayo de luz ----------

/** Gira los espejos para que la luz de la linterna llegue hasta el hueso. */
export function BeamGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const spec = beamSpec(play.level);
  const { n } = spec;
  const [puz, setPuz] = useState(() => beamMake(rngFor(play, true), n, spec.turns, spec.decoys, spec.flips));
  const [mirrors, setMirrors] = useState(puz.mirrors);
  const [taps, setTaps] = useState(0);
  const trace = beamTrace(puz, mirrors);
  const won = trace.hit;

  useEffect(() => { if (won) { sfx("success"); void mochitoDo("game", { game: "Rayo de luz" }); } }, [won]);

  function flip(i: number) {
    if (won || !mirrors[i]) return;
    setMirrors({ ...mirrors, [i]: mirrors[i] === "/" ? "\\" : "/" }); setTaps(taps + 1); sfx("click");
  }
  function again() { const p = beamMake(rngFor(play, false), n, spec.turns, spec.decoys, spec.flips); setPuz(p); setMirrors(p.mirrors); setTaps(0); }
  const cell = 100 / n;
  const ctr = (i: number) => [((i % n) + 0.5) * cell, (Math.floor(i / n) + 0.5) * cell];
  const pts = [[0, (puz.row + 0.5) * cell], ...trace.path.map(ctr)];
  const last = trace.path[trace.path.length - 1];
  if (!won && last !== undefined) {
    const [x, y] = ctr(last);
    const [px, py] = pts[pts.length - 2];
    const dx = Math.sign(x - px), dy = Math.sign(y - py);
    const m = mirrors[last];
    const [ex, ey] = m ? (m === "/" ? [-dy, -dx] : [dy, dx]) : [dx, dy];
    pts.push([x + ex * cell * 0.5, y + ey * cell * 0.5]);
  }

  return (
    <section aria-labelledby="g-rayo" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-rayo" className="text-3xl">Rayo de luz</h2>
      <p className="text-muted-foreground">La linterna alumbra desde la izquierda. Toca un espejo para girarlo y que la luz rebote hasta el hueso. Ojo: hay espejos que no se necesitan.</p>
      <p className="text-sm font-semibold" aria-live="polite">Giros: {taps}{won ? " · ¡La luz llegó al hueso!" : ""}</p>
      <div className="flex items-center gap-1">
        <div className="relative" style={{ width: "2.5rem", height: 0 }} aria-hidden>
          <Flashlight className="absolute size-8 -rotate-90 text-[#f6c744]" style={{ top: `calc(${((puz.row + 0.5) / n) * 100}% - 1rem)` }} />
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-sm rounded-2xl bg-[#1d2433] p-0">
          <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }} role="group" aria-label="Tablero de espejos">
            {Array.from({ length: n * n }, (_, i) => {
              const m = mirrors[i];
              return (
                <button key={i} type="button" onClick={() => flip(i)} disabled={!m} aria-label={i === puz.target ? "Hueso" : m ? `Espejo en fila ${Math.floor(i / n) + 1}, columna ${(i % n) + 1}, inclinado ${m === "/" ? "a la derecha" : "a la izquierda"}` : `Fila ${Math.floor(i / n) + 1}, columna ${(i % n) + 1}, vacía`}
                  className={cn("relative grid place-items-center border border-white/5", m && "active:scale-[0.97]")}>
                  {i === puz.target && <Bone className={cn("size-3/5", won ? "text-[#f6c744]" : "text-[#f2e8d5]")} aria-hidden />}
                  {m && <span className="block h-[8%] w-[80%] rounded-full bg-[#bfe3f5] shadow-[0_0_6px_#bfe3f5] transition-transform duration-150" style={{ transform: `rotate(${m === "/" ? -45 : 45}deg)` }} aria-hidden />}
                </button>
              );
            })}
          </div>
          <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
            <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="#f6c744" strokeWidth={1.4} strokeLinejoin="round" opacity={0.9} />
          </svg>
        </div>
      </div>
      {won ? (
        <Result game="rayo" play={play} score={beamScore(taps, puz.minFlips)} onAgain={again} onExit={onExit} detail={taps <= puz.minFlips ? `¡Perfecto! En el mínimo: ${taps} giros.` : `¡Hueso iluminado en ${taps} giros! Se podía en ${puz.minFlips}.`} />
      ) : (
        <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>
      )}
    </section>
  );
}

// ---------- Cuadrado mágico ----------

/** Pon los números que faltan para que cada fila, columna y diagonal sume lo mismo. */
export function MagicGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const spec = magicSpec(play.level);
  const { n } = spec;
  const target = magicSum(n);
  const [puz, setPuz] = useState(() => magicMake(rngFor(play, true), n, spec.given));
  const [b, setB] = useState(puz.fixed);
  const [sel, setSel] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState("Toca una casilla vacía y luego un número.");
  const won = magicDone(b, n);
  const lines = magicLines(b, n);
  const cellsOf = (k: number) => (k < n ? Array.from({ length: n }, (_, c) => k * n + c) : k < 2 * n ? Array.from({ length: n }, (_, r) => r * n + (k - n)) : k === 2 * n ? Array.from({ length: n }, (_, j) => j * n + j) : Array.from({ length: n }, (_, j) => j * n + (n - 1 - j)));
  const partial = (k: number) => cellsOf(k).reduce((a, i) => a + b[i], 0);

  useEffect(() => { if (won) { sfx("success"); void mochitoDo("game", { game: "Cuadrado mágico" }); } }, [won]);

  function put(v: number) {
    if (won || sel === null || puz.fixed[sel]) return;
    const nb = b.map((x, i) => (i === sel ? v : x === v && !puz.fixed[i] ? 0 : x));
    const before = magicLines(b, n), after = magicLines(nb, n);
    const bad = after.some((s, k) => s !== null && before[k] === null && s !== target);
    if (bad) { setMistakes(mistakes + 1); setMsg(`Esa línea ya está llena pero no suma ${target}. Cambia algún número.`); sfx("sad"); } else { setMsg(""); sfx("click"); }
    setB(nb);
  }
  function clear() { if (sel === null || puz.fixed[sel]) return; setB(b.map((x, i) => (i === sel ? 0 : x))); }
  function again() { const p = magicMake(rngFor(play, false), n, spec.given); setPuz(p); setB(p.fixed); setSel(null); setMistakes(0); setMsg("Toca una casilla vacía."); }
  const sumCls = (s: number | null) => cn("grid place-items-center text-xs font-bold", s === null ? "text-muted-foreground" : s === target ? "text-[#2f7a3e]" : "text-[#c4453d]");
  const sumOf = (k: number) => <span className={sumCls(lines[k])} aria-label={`Suma ${lines[k] ?? partial(k)}${lines[k] === null ? ", incompleta" : lines[k] === target ? ", bien" : ", no da"}`}>{lines[k] ?? partial(k)}</span>;

  return (
    <section aria-labelledby="g-magico" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-magico" className="text-3xl">Cuadrado mágico</h2>
      <p className="text-muted-foreground">Usa los números del 1 al {n * n}, una vez cada uno. Cada fila, cada columna y las dos diagonales tienen que sumar {target}. Las sumas se ponen verdes cuando están bien.</p>
      <p className="text-sm font-semibold" aria-live="polite">{won ? "¡Todas las líneas suman " + target + "!" : msg || `Cada línea suma ${target}.`}</p>
      <div className="mx-auto grid w-full max-w-xs gap-1" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr)) 2rem` }}>
        {Array.from({ length: n }, (_, r) => (
          <div key={r} className="contents">
            {Array.from({ length: n }, (_, c) => {
              const i = r * n + c;
              const fixed = !!puz.fixed[i];
              return (
                <button key={i} type="button" onClick={() => { if (!fixed) { setSel(i); sfx("click"); } }} aria-label={`Fila ${r + 1}, columna ${c + 1}: ${b[i] || "vacía"}${fixed ? ", fija" : ""}${sel === i ? ", elegida" : ""}`}
                  className={cn("grid aspect-square place-items-center rounded-xl text-2xl font-bold", fixed ? "bg-secondary text-foreground" : "border-2 border-dashed border-primary/40 bg-card text-primary", sel === i && "ring-4 ring-primary")}>
                  {b[i] || ""}
                </button>
              );
            })}
            {sumOf(r)}
          </div>
        ))}
        {Array.from({ length: n }, (_, c) => <span key={c} className="contents">{sumOf(n + c)}</span>)}
        <span />
      </div>
      <p className="flex justify-center gap-4 text-xs text-muted-foreground"><span className="flex gap-1">Diagonal ↘ {sumOf(2 * n)}</span><span className="flex gap-1">Diagonal ↙ {sumOf(2 * n + 1)}</span></p>
      {!won && (
        <div className="flex flex-wrap justify-center gap-1.5" role="group" aria-label="Números">
          {Array.from({ length: n * n }, (_, k) => k + 1).filter((v) => !puz.fixed.includes(v)).map((v) => (
            <button key={v} type="button" onClick={() => put(v)} disabled={sel === null} className={cn("size-11 rounded-xl text-lg font-bold active:scale-[0.97] disabled:opacity-40", b.includes(v) ? "bg-secondary text-muted-foreground" : "bg-primary text-primary-foreground")}>{v}</button>
          ))}
          <button type="button" onClick={clear} disabled={sel === null} aria-label="Borrar la casilla" className="grid size-11 place-items-center rounded-xl border-2 border-border bg-card active:scale-[0.97] disabled:opacity-40"><Eraser className="size-5" aria-hidden /></button>
        </div>
      )}
      {won ? (
        <Result game="magico" play={play} score={magicScore(mistakes)} onAgain={again} onExit={onExit} detail={mistakes ? `¡Cuadrado mágico! Te corregiste ${mistakes} ${mistakes === 1 ? "vez" : "veces"}.` : "¡Cuadrado mágico perfecto, sin una sola línea mal!"} />
      ) : (
        <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>
      )}
    </section>
  );
}

// ---------- Salto del caballo ----------

/** Mueve el caballo en forma de L y pisa todas las casillas, sin repetir ninguna. */
export function KnightGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const reduce = useReducedMotion();
  const { r: rows, c: cols } = knightSpec(play.level);
  const total = rows * cols;
  const [path, setPath] = useState<number[]>(() => [knightStart(rngFor(play, true), rows, cols)]);
  const [undos, setUndos] = useState(0);
  const [hints, setHints] = useState(0);
  const [hint, setHint] = useState<number | null>(null);
  const visited = Array.from({ length: total }, (_, i) => path.includes(i));
  const at = path[path.length - 1];
  const moves = knightMoves(at, rows, cols, visited);
  const won = path.length === total;
  const stuck = !won && moves.length === 0;

  useEffect(() => { if (won) { sfx("success"); void mochitoDo("game", { game: "Salto del caballo" }); } }, [won]);

  function go(i: number) {
    if (won || !moves.includes(i)) { if (!won && !visited[i]) sfx("sad"); return; }
    setPath([...path, i]); setHint(null); sfx("click");
  }
  function undo() { if (path.length < 2 || won) return; setPath(path.slice(0, -1)); setUndos(undos + 1); setHint(null); }
  function askHint() {
    const h = knightHint(rows, cols, visited, at);
    setHints(hints + 1);
    setHint(h ?? -1);
  }
  function again() { setPath([knightStart(rngFor(play, false), rows, cols)]); setUndos(0); setHints(0); setHint(null); }

  return (
    <section aria-labelledby="g-caballo" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-caballo" className="text-3xl">Salto del caballo</h2>
      <p className="text-muted-foreground">El caballo salta en forma de L: dos casillas para un lado y una para el otro. Pisa todas las casillas sin repetir ninguna. Las que brillan son a donde puede saltar.</p>
      <p className="text-sm font-semibold" aria-live="polite">Casillas pisadas: {path.length} de {total}{stuck ? " · ¡Sin salidas! Deshaz unos saltos o pide una pista." : hint === -1 ? " · Desde aquí ya no se puede terminar: deshaz algunos saltos." : ""}</p>
      <div className="mx-auto grid w-full max-w-sm gap-0.5 overflow-hidden rounded-2xl border-4 border-[#5a4526]" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }} role="group" aria-label="Tablero">
        {Array.from({ length: total }, (_, i) => {
          const dark = (Math.floor(i / cols) + (i % cols)) % 2 === 1;
          const step = path.indexOf(i);
          const can = moves.includes(i);
          return (
            <button key={i} type="button" onClick={() => go(i)} aria-label={`Fila ${Math.floor(i / cols) + 1}, columna ${(i % cols) + 1}: ${i === at ? "aquí está el caballo" : step >= 0 ? `pisada, salto ${step + 1}` : can ? "puede saltar aquí" : "libre"}`}
              className={cn("relative grid aspect-square place-items-center text-xs font-bold", dark ? "bg-[#c98b3a]" : "bg-[#f2e1b8]", step >= 0 && i !== at && "bg-[#8aa86a] text-white", can && "ring-4 ring-inset ring-primary/60", hint === i && "ring-[#f6c744]")}>
              {i === at ? (
                <motion.span key={at} initial={reduce ? false : { opacity: 0, transform: "scale(0.95)" }} animate={{ opacity: 1, transform: "scale(1)" }} transition={{ duration: 0.2, ease: EASE_OUT }}><ChessKnight className="size-7 text-[#2b2622]" aria-hidden /></motion.span>
              ) : step >= 0 ? step + 1 : null}
            </button>
          );
        })}
      </div>
      {won ? (
        <Result game="caballo" play={play} score={knightScore(undos, hints)} onAgain={again} onExit={onExit} detail={undos || hints ? `¡Recorrido completo! Deshiciste ${undos} y pediste ${hints} ${hints === 1 ? "pista" : "pistas"}.` : "¡Recorrido perfecto, sin deshacer ni pedir pistas!"} />
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="h-12 rounded-2xl px-5" disabled={path.length < 2} onClick={undo}><Undo2 className="mr-1.5 size-4" aria-hidden />Deshacer</Button>
          <Button variant="outline" className="h-12 rounded-2xl px-5" onClick={askHint}><Lightbulb className="mr-1.5 size-4" aria-hidden />Pista</Button>
          <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>
        </div>
      )}
    </section>
  );
}
