"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Flag, RotateCcw, Shovel, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEFAULT_PLAY, Result, rngFor, type Play } from "@/components/mini-games";
import { mochitoDo } from "@/lib/mochito-actions";
import {
  BALL_COLORS, BALL_NAMES, SOKO_LEVELS, hashiCross, hashiDeg, hashiDone, hashiMake, hashiPairs, hashiScore, hashiSpec, msCount, msMake, msOpen, msScore, msSpec,
  msWon, pairKey, sokoDone, sokoParse, sokoScore, sokoStep, sokoStuck, sortDeal, sortDone, sortMove, sortScore, sortSpec, type Soko, type SokoDir,
} from "@/lib/mochito-extra-10";
import { sfx } from "@/lib/sfx";
import { cn } from "@/lib/utils";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

// ---------- Empuja las cajas ----------

const KEY_DIR: Record<string, SokoDir> = { ArrowUp: "arriba", ArrowDown: "abajo", ArrowLeft: "izquierda", ArrowRight: "derecha" };

/** Mochito empuja las cajas hasta las marcas. Solo empuja (no jala) y de una caja a la vez. */
export function SokobanGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const levels = SOKO_LEVELS[play.level];
  const [idx, setIdx] = useState(() => Math.floor(rngFor(play, true)() * levels.length) % levels.length);
  const lv = levels[idx];
  const [hist, setHistState] = useState<Soko[]>(() => [sokoParse(lv.rows)]);
  const histRef = useRef(hist);
  const setHist = (h: Soko[]) => { histRef.current = h; setHistState(h); };
  const [undos, setUndos] = useState(0);
  const s = hist[hist.length - 1];
  const won = sokoDone(s);
  const stuck = !won && sokoStuck(s);
  const board = useRef<HTMLDivElement>(null);

  useEffect(() => { if (won) void mochitoDo("game", { game: "Empuja las cajas" }); }, [won]);

  function go(dir: SokoDir) {
    const h = histRef.current;
    const cur = h[h.length - 1];
    if (sokoDone(cur)) return;
    const m = sokoStep(cur, dir);
    if (!m) { sfx("sad"); return; }
    setHist([...h, m.s]);
    sfx(sokoDone(m.s) ? "success" : m.pushed ? "coin" : "click");
  }
  function undo() { const h = histRef.current; if (h.length < 2 || sokoDone(h[h.length - 1])) return; setHist(h.slice(0, -1)); setUndos((u) => u + 1); sfx("click"); }
  function restart() { setHist([sokoParse(lv.rows)]); sfx("click"); }
  function tapCell(i: number) {
    const cur = histRef.current[histRef.current.length - 1];
    const r = Math.floor(i / cur.w), c = i % cur.w, mr = Math.floor(cur.me / cur.w), mc = cur.me % cur.w;
    if (r === mr && c === mc + 1) go("derecha"); else if (r === mr && c === mc - 1) go("izquierda");
    else if (c === mc && r === mr + 1) go("abajo"); else if (c === mc && r === mr - 1) go("arriba");
  }
  function again() { const ni = (idx + 1) % levels.length; setIdx(ni); setHist([sokoParse(levels[ni].rows)]); setUndos(0); }
  const moves = hist.length - 1;
  const onGoal = s.boxes.filter((b) => s.goals.includes(b)).length;

  return (
    <section aria-labelledby="g-cajas" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-cajas" className="text-3xl">Empuja las cajas</h2>
      <p className="text-muted-foreground">Lleva cada caja a una marca. Mochito solo puede empujar, no jalar, y no puede con dos cajas a la vez. Muévete con las flechas, con el teclado o tocando la casilla de al lado. Nivel {idx + 1} de {levels.length}.</p>
      <p className="text-sm font-semibold" aria-live="polite">Cajas en su marca: {onGoal} de {s.boxes.length} · Pasos: {moves}{stuck ? " · Esa caja quedó atorada en una esquina: deshaz o empieza otra vez." : ""}</p>
      <div
        ref={board}
        tabIndex={0}
        role="group"
        aria-label="Bodega. Usa las flechas del teclado para mover a Mochito."
        onKeyDown={(e) => { const d = KEY_DIR[e.key]; if (d) { e.preventDefault(); go(d); } else if (e.key.toLowerCase() === "z") undo(); }}
        className="mx-auto grid w-full max-w-sm gap-0.5 rounded-2xl bg-[#5a4526] p-1 outline-none focus-visible:ring-4 focus-visible:ring-primary"
        style={{ gridTemplateColumns: `repeat(${s.w}, minmax(0, 1fr))` }}
      >
        {s.walls.map((wall, i) => {
          const goal = s.goals.includes(i);
          const box = s.boxes.includes(i);
          const me = s.me === i;
          return (
            <div key={i} onClick={() => tapCell(i)} className={cn("relative grid aspect-square place-items-center rounded-md", wall ? "bg-[#8a5a2e] shadow-[inset_0_-3px_0_rgb(0_0_0/0.2)]" : "bg-[#e8cf9d] dark:bg-[#cdb383]")} aria-hidden>
              {goal && !box && <span className="block size-1/3 rounded-full border-2 border-dashed border-[#4a9a5b] bg-[#4a9a5b]/25" />}
              {box && <span className={cn("absolute inset-[10%] grid place-items-center rounded-md border-2 transition-colors duration-150", goal ? "border-[#2f6b3a] bg-[#4a9a5b]" : "border-[#6b4423] bg-[#c98b3a]")}><span className="block h-0.5 w-2/3 rotate-45 bg-black/20" /></span>}
              {me && (
                <span className="absolute inset-[12%] block rounded-full bg-[#b07a45]">
                  <span className="absolute -left-0.5 top-0 block h-1/2 w-1/3 rounded-full bg-[#6b4423]" />
                  <span className="absolute -right-0.5 top-0 block h-1/2 w-1/3 rounded-full bg-[#6b4423]" />
                  <span className="absolute left-1/2 top-1/2 block size-1.5 -translate-x-1/2 rounded-full bg-[#2b2622]" />
                </span>
              )}
            </div>
          );
        })}
      </div>
      {won ? (
        <Result game="cajas" play={play} score={sokoScore(moves, lv.par, undos)} onAgain={again} onExit={onExit} detail={moves <= lv.par ? `¡Perfecto! En el mínimo: ${moves} pasos.` : `¡Todas las cajas en su lugar en ${moves} pasos! Se puede en ${lv.par}.`} />
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <div className="grid grid-cols-3 gap-1" role="group" aria-label="Flechas">
            <span />
            <Button aria-label="Arriba" className="size-12 rounded-2xl" onClick={() => go("arriba")}><ArrowUp className="size-5" aria-hidden /></Button>
            <span />
            <Button aria-label="Izquierda" className="size-12 rounded-2xl" onClick={() => go("izquierda")}><ArrowLeft className="size-5" aria-hidden /></Button>
            <Button aria-label="Abajo" className="size-12 rounded-2xl" onClick={() => go("abajo")}><ArrowDown className="size-5" aria-hidden /></Button>
            <Button aria-label="Derecha" className="size-12 rounded-2xl" onClick={() => go("derecha")}><ArrowRight className="size-5" aria-hidden /></Button>
          </div>
          <div className="flex flex-col gap-2">
            <Button variant="outline" className="h-11 rounded-2xl px-4" disabled={hist.length < 2} onClick={undo}><Undo2 className="mr-1.5 size-4" aria-hidden />Deshacer</Button>
            <Button variant="outline" className="h-11 rounded-2xl px-4" onClick={restart}><RotateCcw className="mr-1.5 size-4" aria-hidden />Empezar otra vez</Button>
          </div>
          <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>
        </div>
      )}
    </section>
  );
}

// ---------- Charcos escondidos ----------

const COUNT_C = ["", "#3f74c4", "#2f7a3e", "#c4453d", "#5b3fa0", "#8a3a2e", "#2a7a80", "#2b2622", "#6b6460"];

/** Destapa el jardín sin pisar los charcos. Cada casilla dice cuántos charcos tiene alrededor. */
export function PuddlesGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const reduce = useReducedMotion();
  const { n, m } = msSpec(play.level);
  const [first, setFirst] = useState(true);
  const [mines, setMines] = useState<boolean[] | null>(null);
  const [open, setOpen] = useState<boolean[]>(() => Array(n * n).fill(false));
  const [flags, setFlags] = useState<boolean[]>(() => Array(n * n).fill(false));
  const [mode, setMode] = useState<"abrir" | "bandera">("abrir");
  const [boom, setBoom] = useState<number | null>(null);
  const [focus, setFocus] = useState(Math.floor((n * n) / 2));
  const cells = useRef<(HTMLButtonElement | null)[]>([]);
  const won = !!mines && boom === null && msWon(mines, open);
  const over = won || boom !== null;

  useEffect(() => { if (over) void mochitoDo("game", { game: "Charcos escondidos" }); }, [over]);

  function dig(i: number) {
    if (over || flags[i] || open[i]) return;
    let mm = mines;
    if (!mm) { mm = msMake(rngFor(play, first), n, m, i); setMines(mm); setFirst(false); }
    if (mm[i]) { setBoom(i); setOpen(open.map((o, k) => o || mm![k])); sfx("sad"); return; }
    const no = msOpen(mm, n, open, i, flags);
    setOpen(no); sfx(msWon(mm, no) ? "success" : "click");
  }
  function flag(i: number) { if (over || open[i]) return; setFlags(flags.map((f, k) => (k === i ? !f : f))); sfx("click"); }
  function act(i: number) { setFocus(i); if (mode === "bandera") flag(i); else dig(i); }
  function key(e: React.KeyboardEvent, i: number) {
    const r = Math.floor(i / n), c = i % n;
    const to = e.key === "ArrowUp" && r > 0 ? i - n : e.key === "ArrowDown" && r < n - 1 ? i + n : e.key === "ArrowLeft" && c > 0 ? i - 1 : e.key === "ArrowRight" && c < n - 1 ? i + 1 : -1;
    if (to >= 0) { e.preventDefault(); setFocus(to); cells.current[to]?.focus(); return; }
    if (e.key.toLowerCase() === "f") { e.preventDefault(); flag(i); }
  }
  function again() { setMines(null); setOpen(Array(n * n).fill(false)); setFlags(Array(n * n).fill(false)); setBoom(null); setMode("abrir"); }
  const left = m - flags.filter(Boolean).length;

  return (
    <section aria-labelledby="g-charcos" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-charcos" className="text-3xl">Charcos escondidos</h2>
      <p className="text-muted-foreground">Hay {m} charcos escondidos en el jardín. Destapa todas las casillas secas sin pisar ninguno. El número de cada casilla dice cuántos charcos hay en las 8 de alrededor. Marca con banderita donde creas que hay uno (o con la tecla F).</p>
      <p className="text-sm font-semibold" aria-live="polite">Banderitas por poner: {left}{boom !== null ? " · ¡Chapuzón! Pisaste un charco." : won ? " · ¡Jardín destapado!" : ""}</p>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Qué hace el toque">
        <Button role="radio" aria-checked={mode === "abrir"} variant={mode === "abrir" ? "default" : "outline"} className="h-11 rounded-2xl px-4" onClick={() => setMode("abrir")}><Shovel className="mr-1.5 size-4" aria-hidden />Destapar</Button>
        <Button role="radio" aria-checked={mode === "bandera"} variant={mode === "bandera" ? "default" : "outline"} className="h-11 rounded-2xl px-4" onClick={() => setMode("bandera")}><Flag className="mr-1.5 size-4" aria-hidden />Banderita</Button>
      </div>
      <div className="mx-auto grid w-full max-w-sm gap-0.5 rounded-2xl bg-[#3f6b33] p-1" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }} role="grid" aria-label="Jardín">
        {Array.from({ length: n * n }, (_, i) => {
          const o = open[i];
          const isMine = !!mines?.[i];
          const cnt = mines && o && !isMine ? msCount(mines, n, i) : 0;
          const label = o ? (isMine ? "charco" : cnt ? `${cnt} charcos alrededor` : "seca, sin charcos alrededor") : flags[i] ? "con banderita" : "tapada";
          return (
            <button
              key={i}
              ref={(el) => { cells.current[i] = el; }}
              type="button"
              tabIndex={i === focus ? 0 : -1}
              onClick={() => act(i)}
              onContextMenu={(e) => { e.preventDefault(); flag(i); }}
              onKeyDown={(e) => key(e, i)}
              aria-label={`Fila ${Math.floor(i / n) + 1}, columna ${(i % n) + 1}: ${label}`}
              className={cn("grid aspect-square place-items-center rounded-[5px] text-sm font-bold focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-white", o ? (isMine ? (boom === i ? "bg-[#3f74c4]" : "bg-[#7fb0dd]") : "bg-[#e8cf9d] dark:bg-[#cdb383]") : "bg-[#6aa84f] shadow-[inset_0_-3px_0_rgb(0_0_0/0.18)] active:scale-[0.97]")}
            >
              {o && !isMine && cnt > 0 && <span style={{ color: COUNT_C[cnt] }}>{cnt}</span>}
              {o && isMine && <motion.span initial={reduce ? false : { opacity: 0, transform: "scale(0.95)" }} animate={{ opacity: 1, transform: "scale(1)" }} transition={{ duration: 0.2, ease: EASE_OUT }} className="block h-1/3 w-1/2 rounded-full bg-[#2f5f9a]" aria-hidden />}
              {!o && flags[i] && <Flag className="size-1/2 text-[#d6453d]" aria-hidden />}
            </button>
          );
        })}
      </div>
      {over ? (
        <Result game="charcos" play={play} score={msScore(won, open, mines ?? [])} onAgain={again} onExit={onExit} detail={won ? "¡Ni una pata mojada! Encontraste todo el jardín seco." : "¡Splash! Mochito quedó empapado. Los charcos azules eran los escondidos."} />
      ) : (
        <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>
      )}
    </section>
  );
}

// ---------- Ordena las pelotas ----------

/** Pasa pelotas entre tubos hasta que cada tubo tenga un solo color. Solo encima de su mismo color o en un tubo vacío. */
export function BallSortGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const spec = sortSpec(play.level);
  const [hist, setHist] = useState<number[][][]>(() => [sortDeal(rngFor(play, true), spec.colors, spec.cap, spec.empty)]);
  const [sel, setSel] = useState<number | null>(null);
  const [undos, setUndos] = useState(0);
  const [msg, setMsg] = useState("Toca un tubo para tomar la pelota de arriba.");
  const t = hist[hist.length - 1];
  const won = sortDone(t, spec.cap);

  useEffect(() => { if (won) void mochitoDo("game", { game: "Ordena las pelotas" }); }, [won]);

  function tap(i: number) {
    if (won) return;
    if (sel === null) {
      if (!t[i].length) { sfx("sad"); return; }
      setSel(i); setMsg(`Tomaste la pelota ${BALL_NAMES[t[i][t[i].length - 1]]}. ¿A qué tubo va?`); sfx("click"); return;
    }
    if (i === sel) { setSel(null); setMsg("La dejaste donde estaba."); return; }
    const nt = sortMove(t, sel, i, spec.cap);
    if (!nt) { setMsg(t[i].length >= spec.cap ? "Ese tubo ya está lleno." : "Solo va encima de una pelota del mismo color, o en un tubo vacío."); sfx("sad"); return; }
    setHist([...hist, nt]); setSel(null); setMsg("Toca otro tubo."); sfx(sortDone(nt, spec.cap) ? "success" : "coin");
  }
  function undo() { if (hist.length < 2 || won) return; setHist(hist.slice(0, -1)); setSel(null); setUndos(undos + 1); sfx("click"); }
  function again() { setHist([sortDeal(rngFor(play, false), spec.colors, spec.cap, spec.empty)]); setSel(null); setUndos(0); setMsg("Toca un tubo."); }
  const moves = hist.length - 1;

  return (
    <section aria-labelledby="g-pelotas" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-pelotas" className="text-3xl">Ordena las pelotas</h2>
      <p className="text-muted-foreground">Deja cada tubo con pelotas de un solo color. Toca un tubo para tomar la de arriba y luego otro para soltarla: solo cae encima de su mismo color o en un tubo vacío. Caben {spec.cap} en cada tubo.</p>
      <p className="text-sm font-semibold" aria-live="polite">Movimientos: {moves}{won ? "" : ` · ${msg}`}</p>
      <div className={cn("mx-auto grid w-full max-w-md gap-2 rounded-3xl bg-secondary/60 p-3", t.length > 6 ? "grid-cols-5" : "grid-cols-5 sm:grid-cols-[repeat(var(--n),minmax(0,1fr))]")} style={{ "--n": t.length } as React.CSSProperties}>
        {t.map((tube, i) => (
          <button key={i} type="button" onClick={() => tap(i)} aria-label={`Tubo ${i + 1}: ${tube.length ? tube.map((b) => BALL_NAMES[b]).join(", ") : "vacío"}${sel === i ? ", elegido" : ""}`}
            className={cn("mx-auto flex w-12 flex-col-reverse items-center gap-1 rounded-b-3xl rounded-t-lg border-2 px-1 pb-1.5 pt-6 active:scale-[0.97]", sel === i ? "border-primary bg-primary/15" : "border-border bg-card")}
            style={{ height: `${spec.cap * 2.25 + 2.25}rem` }}>
            {tube.map((b, j) => (
              <motion.span key={`${j}-${b}`} layout transition={{ duration: 0.2, ease: EASE_OUT }} className="block" aria-hidden>
                <span className="block size-8 rounded-full border border-black/15 transition-transform duration-150" style={{ background: BALL_COLORS[b], transform: sel === i && j === tube.length - 1 ? "translateY(-12px)" : "translateY(0px)" }} />
              </motion.span>
            ))}
          </button>
        ))}
      </div>
      {won ? (
        <Result game="pelotas" play={play} score={sortScore(moves, spec.colors, undos)} onAgain={again} onExit={onExit} detail={`¡Todas ordenadas en ${moves} movimientos!`} />
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="h-12 rounded-2xl px-5" disabled={hist.length < 2} onClick={undo}><Undo2 className="mr-1.5 size-4" aria-hidden />Deshacer</Button>
          <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>
        </div>
      )}
    </section>
  );
}

// ---------- Islas y puentes ----------

/** Une las islas con puentes en línea recta. Cada isla dice cuántos puentes lleva; los puentes no se cruzan y todo debe quedar unido. */
export function BridgesGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const { n, k } = hashiSpec(play.level);
  const [map, setMap] = useState(() => hashiMake(rngFor(play, true), n, k));
  const [bridges, setBridges] = useState<Record<string, number>>({});
  const [sel, setSel] = useState<number | null>(null);
  const [changes, setChanges] = useState(0);
  const [msg, setMsg] = useState("Toca una isla y luego otra en línea recta para poner un puente.");
  const { islands } = map;
  const pairs = hashiPairs(islands);
  const won = hashiDone(islands, bridges);
  const deg = hashiDeg(islands, bridges);

  useEffect(() => { if (won) void mochitoDo("game", { game: "Islas y puentes" }); }, [won]);

  function tap(i: number) {
    if (won) return;
    if (sel === null) { setSel(i); setMsg("Ahora toca la isla a la que va el puente."); sfx("click"); return; }
    if (sel === i) { setSel(null); setMsg("Toca una isla."); return; }
    const pr = pairs.find(([a, b]) => (a === sel && b === i) || (a === i && b === sel));
    if (!pr) { setMsg("Esas dos no se ven en línea recta (o hay otra isla en medio). Toca otra."); setSel(i); sfx("sad"); return; }
    const kk = pairKey(pr[0], pr[1]);
    const cur = bridges[kk] ?? 0;
    const nxt = (cur + 1) % 3;
    if (cur === 0) {
      const block = Object.entries(bridges).find(([q, w]) => w > 0 && hashiCross(islands, pr, q.split("-").map(Number) as [number, number]));
      if (block) { setMsg("Ese puente cruzaría a otro. Los puentes no se pueden cruzar."); setSel(null); sfx("sad"); return; }
    }
    setBridges({ ...bridges, [kk]: nxt }); setChanges(changes + 1); setSel(null);
    setMsg(nxt === 0 ? "Quitaste el puente." : nxt === 1 ? "Un puente. Tócalas otra vez para hacerlo doble." : "Puente doble. Otra vez para quitarlo.");
    const nb = { ...bridges, [kk]: nxt };
    sfx(hashiDone(islands, nb) ? "success" : nxt ? "coin" : "click");
  }
  function again() { setMap(hashiMake(rngFor(play, false), n, k)); setBridges({}); setSel(null); setChanges(0); setMsg("Toca una isla."); }
  function clear() { setBridges({}); setSel(null); sfx("click"); }
  const pct = (v: number) => `${((v + 0.5) / n) * 100}%`;
  const ok = islands.filter((_, i) => deg[i] === islands[i].need).length;

  return (
    <section aria-labelledby="g-puentes" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-puentes" className="text-3xl">Islas y puentes</h2>
      <p className="text-muted-foreground">Cada isla dice cuántos puentes llegan a ella. Los puentes van en línea recta, pueden ser sencillos o dobles, no se cruzan y al final todas las islas deben quedar unidas. Toca dos islas para poner, doblar o quitar un puente.</p>
      <p className="text-sm font-semibold" aria-live="polite">Islas completas: {ok} de {islands.length}{won ? "" : ` · ${msg}`}</p>
      <div className="relative mx-auto aspect-square w-full max-w-sm rounded-3xl bg-[#4fa3c9] dark:bg-[#1f4f6a]">
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
          {Object.entries(bridges).map(([kk, w]) => {
            if (!w) return null;
            const [a, b] = kk.split("-").map(Number).map((x) => islands[x]);
            const x1 = ((a.c + 0.5) / n) * 100, y1 = ((a.r + 0.5) / n) * 100, x2 = ((b.c + 0.5) / n) * 100, y2 = ((b.r + 0.5) / n) * 100;
            const h = a.r === b.r;
            const off = w === 2 ? 1.6 : 0;
            return (
              <g key={kk} stroke="#8a5a2e" strokeWidth="1.6" strokeLinecap="round">
                <line x1={x1 + (h ? 0 : -off)} y1={y1 + (h ? -off : 0)} x2={x2 + (h ? 0 : -off)} y2={y2 + (h ? -off : 0)} />
                {w === 2 && <line x1={x1 + (h ? 0 : off)} y1={y1 + (h ? off : 0)} x2={x2 + (h ? 0 : off)} y2={y2 + (h ? off : 0)} />}
              </g>
            );
          })}
        </svg>
        {islands.map((p, i) => {
          const full = deg[i] === p.need, over = deg[i] > p.need;
          return (
            <button key={i} type="button" onClick={() => tap(i)} aria-label={`Isla en fila ${p.r + 1}, columna ${p.c + 1}: necesita ${p.need}, tiene ${deg[i]}${sel === i ? ", elegida" : ""}`}
              className={cn("absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 text-sm font-bold transition-colors duration-150 active:scale-[0.97]", sel === i ? "border-primary bg-primary text-primary-foreground" : full ? "border-[#2f6b3a] bg-[#a7d39a] text-[#1d3a1a]" : over ? "border-[#a33] bg-[#f3b2ac] text-[#5a1a14]" : "border-[#c9a66b] bg-[#f2e1b8] text-[#3a3330]")}
              style={{ left: pct(p.c), top: pct(p.r), width: `${Math.min(80 / n, 11)}%`, height: `${Math.min(80 / n, 11)}%`, minWidth: 34, minHeight: 34 }}>
              {p.need}
            </button>
          );
        })}
      </div>
      {won ? (
        <Result game="puentes" play={play} score={hashiScore(changes, islands.length)} onAgain={again} onExit={onExit} detail="¡Todas las islas unidas! Mochito ya puede visitarlas sin mojarse." />
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="h-12 rounded-2xl px-5" onClick={clear}><RotateCcw className="mr-1.5 size-4" aria-hidden />Quitar todos</Button>
          <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>
        </div>
      )}
    </section>
  );
}
