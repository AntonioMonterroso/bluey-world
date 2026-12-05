"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useLiveQuery } from "dexie-react-hooks";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeftRight, Eye, EyeOff, Lightbulb, Puzzle, Star, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MochitoFigure } from "@/components/mochito-figure";
import { HouseArt } from "@/components/mochito-house";
import { PuppyArt } from "@/components/puppy-art";
import { PuzzleArt } from "@/components/puzzle-art";
import { DEFAULT_PLAY, Result, rngFor, type Play } from "@/components/mini-games";
import { db } from "@/lib/db/db";
import { updateProfile, useProfile } from "@/lib/db/profile";
import { mochitoDo } from "@/lib/mochito-actions";
import { FRIENDS } from "@/lib/mochito-play";
import {
  PUZZLE_IMAGES, PUZZLE_SIZES, PUZZLE_THEMES, TAB, bestAlbum, doneCount, dropResult, imagesOf, isSolved, makeEdges, minSwaps,
  pieceScore, piecePath, shuffleTiles, starsFor, suggestedSize, swapScore, trayOrder, type PuzzleImageId, type PuzzleMode, type ThemeId,
} from "@/lib/puzzles-pro";
import { sfx } from "@/lib/sfx";
import { cn } from "@/lib/utils";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const K = 1 + 2 * TAB;
const TRAY_PX: Record<number, number> = { 2: 104, 3: 88, 4: 72, 5: 62, 6: 54 };

type Pic = { kind: "casita" } | { kind: "parque" } | { kind: "foto"; id: string; data: string } | { kind: "arte"; id: PuzzleImageId };
type Tab = ThemeId | "mochito";

const picKey = (p: Pic) => (p.kind === "foto" ? `foto:${p.id}` : p.kind === "arte" ? p.id : p.kind);
const ART_NAME = Object.fromEntries(PUZZLE_IMAGES.map((p) => [p.id, p.name])) as Record<string, string>;
const MOCHITO_IDS = ["casita", "parque"];
const ALL_IDS = [...MOCHITO_IDS, ...PUZZLE_IMAGES.map((p) => p.id)];

/** La imagen del rompecabezas a tamaño completo (cada pieza muestra un pedazo). */
function Picture({ pic, outfit, house }: { pic: Pic; outfit?: Record<string, string>; house?: Parameters<typeof HouseArt>[0]["house"] }) {
  // eslint-disable-next-line @next/next/no-img-element
  if (pic.kind === "foto") return <img src={pic.data} alt="" draggable={false} className="h-full w-full select-none object-cover" />;
  if (pic.kind === "arte") return <PuzzleArt id={pic.id} />;
  const park = pic.kind === "parque";
  return (
    <div className="relative h-full w-full" style={{ background: park ? "linear-gradient(#cfe8fb 0 66%, #9fdcb4 66% 100%)" : "linear-gradient(#d6ecfb 0 64%, #a5dcae 64% 100%)" }}>
      {park ? (
        <>
          <span className="absolute left-[6%] top-[10%] h-[10%] w-[24%] rounded-full bg-white" />
          <span className="absolute right-[8%] top-[6%] size-[16%] rounded-full bg-[#f6c744]" />
          <span className="absolute bottom-[8%] left-[4%] block h-[30%] w-[30%]"><PuppyArt friend={FRIENDS[0]} /></span>
          <span className="absolute bottom-[8%] right-[4%] block h-[30%] w-[30%]"><PuppyArt friend={FRIENDS[1]} /></span>
        </>
      ) : (
        <span className="absolute bottom-[10%] left-[3%] block h-[52%] w-[56%]"><HouseArt house={house} /></span>
      )}
      <span className={cn("absolute bottom-[4%] block h-[62%]", park ? "left-1/2 -translate-x-1/2" : "right-[6%]")}><MochitoFigure outfit={outfit} still /></span>
    </div>
  );
}

function AlbumStars({ n, big = false }: { n: number; big?: boolean }) {
  return (
    <span className="inline-flex gap-0.5" role="img" aria-label={n > 0 ? `${n} de 3 estrellas` : "Sin armar"}>
      {[0, 1, 2].map((i) => <Star key={i} aria-hidden className={cn(big ? "size-8" : "size-4", i < n ? "fill-[#f6c744] text-[#b9861a]" : "text-muted-foreground/50")} />)}
    </span>
  );
}

function Chip({ on, onClick, children, label }: { on: boolean; onClick: () => void; children: ReactNode; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      aria-label={label}
      className={cn(
        "inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 px-4 text-sm font-semibold transition-[transform,background-color] duration-150 active:scale-[0.97]",
        on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-secondary",
      )}
    >
      {children}
    </button>
  );
}

interface Run { pic: Pic; n: number; mode: PuzzleMode; key: number; first: boolean }
interface End { score: number; stars: number; detail: string; best: boolean }
type Finish = (score: number, detail: string) => void;

/** Rompecabezas de Mochito: muchos dibujos por tema, piezas de verdad o cambiar piezas, de 2×2 a 6×6. */
export function PuzzleGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const { profile } = useProfile();
  const photos = useLiveQuery(() => db.mochito_photos.orderBy("at").reverse().limit(6).toArray(), []);
  const album = profile.mochito_puzzles;
  const [tab, setTab] = useState<Tab>("mochito");
  const [mode, setMode] = useState<PuzzleMode>("piezas");
  const [size, setSize] = useState(() => suggestedSize(play.level));
  const [run, setRun] = useState<Run | null>(null);
  const [end, setEnd] = useState<End | null>(null);
  const [count, setCount] = useState(0);

  useEffect(() => { if (end) void mochitoDo("game", { game: "Rompecabezas de Mochito" }); }, [end]);

  const art = (p: Pic) => <Picture pic={p} outfit={profile.mochito_outfit} house={profile.mochito_house} />;
  const nameOf = (p: Pic) => (p.kind === "arte" ? ART_NAME[p.id] : p.kind === "casita" ? "Su casita" : p.kind === "parque" ? "En el parque" : "Foto del álbum");

  function start(p: Pic) {
    sfx("click");
    setRun({ pic: p, n: size, mode, key: count, first: count === 0 });
    setCount((c) => c + 1);
    setEnd(null);
  }
  function again() {
    if (!run) return;
    setRun({ ...run, key: count, first: false });
    setCount((c) => c + 1);
    setEnd(null);
  }
  function otherImage() { setRun(null); setEnd(null); }
  const finish: Finish = (score, detail) => {
    if (!run) return;
    const stars = starsFor(score);
    const next = bestAlbum(album, picKey(run.pic), stars);
    if (next) void updateProfile({ mochito_puzzles: next });
    setEnd({ score, stars, detail, best: next !== null });
  };

  const total = doneCount(album, ALL_IDS);
  const options: Pic[] = tab === "mochito"
    ? [{ kind: "casita" }, { kind: "parque" }, ...(photos ?? []).map((p) => ({ kind: "foto" as const, id: p.id, data: p.data }))]
    : imagesOf(tab).map((p) => ({ kind: "arte" as const, id: p.id }));

  if (!run) {
    return (
      <section aria-labelledby="g-rompe" className="flex w-full max-w-3xl flex-col gap-5">
        <h2 id="g-rompe" className="text-3xl">Rompecabezas de Mochito</h2>
        <p className="text-muted-foreground">Escoge cómo armarlo, de qué tamaño y luego toca un dibujo.</p>

        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold">Cómo armar</p>
          <div className="flex flex-wrap gap-2">
            <Chip on={mode === "piezas"} onClick={() => setMode("piezas")}><Puzzle className="size-4" aria-hidden />Piezas de verdad</Chip>
            <Chip on={mode === "cambiar"} onClick={() => setMode("cambiar")}><ArrowLeftRight className="size-4" aria-hidden />Cambiar piezas</Chip>
          </div>
          <p className="text-xs text-muted-foreground">
            {mode === "piezas" ? "Arrastra cada pieza a su lugar, o tócala y luego toca su lugar." : "Toca dos piezas para cambiarlas de lugar hasta que quede armado."}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold">Tamaño</p>
          <div className="flex flex-wrap gap-2">
            {PUZZLE_SIZES.map((s) => (
              <Chip key={s} on={size === s} onClick={() => setSize(s)} label={`${s} por ${s}, ${s * s} piezas${s === suggestedSize(play.level) ? ", sugerido" : ""}`}>
                {s}×{s}
                {s === suggestedSize(play.level) && <span className="text-[0.7rem] font-normal opacity-80">sugerido</span>}
              </Chip>
            ))}
          </div>
        </div>

        <p className="inline-flex items-center gap-2 font-semibold">
          <Trophy className="size-5 text-[#b9861a]" aria-hidden />
          Armados: <span className="tabular-nums">{total} de {ALL_IDS.length}</span>
        </p>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Temas">
          <Chip on={tab === "mochito"} onClick={() => setTab("mochito")} label={`Mochito, ${doneCount(album, MOCHITO_IDS)} de ${MOCHITO_IDS.length} armados`}>
            Mochito <span className="tabular-nums text-xs opacity-80">{doneCount(album, MOCHITO_IDS)}/{MOCHITO_IDS.length}</span>
          </Chip>
          {PUZZLE_THEMES.map((t) => {
            const ids = imagesOf(t.id).map((p) => p.id);
            const d = doneCount(album, ids);
            return (
              <Chip key={t.id} on={tab === t.id} onClick={() => setTab(t.id)} label={`${t.name}, ${d} de ${ids.length} armados`}>
                {t.name} <span className="tabular-nums text-xs opacity-80">{d}/{ids.length}</span>
              </Chip>
            );
          })}
        </div>

        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {options.map((o, k) => {
            const st = album?.[picKey(o)] ?? 0;
            const name = o.kind === "foto" ? `Foto ${k - 1}` : nameOf(o);
            return (
              <li key={picKey(o)}>
                <button
                  type="button"
                  onClick={() => start(o)}
                  aria-label={`${name}. ${st > 0 ? `${st} de 3 estrellas` : "Sin armar"}`}
                  className="flex w-full flex-col items-center gap-1.5 rounded-3xl border-2 border-border bg-card p-2 text-sm font-semibold transition-[transform,border-color] duration-150 hover:border-primary active:scale-[0.97]"
                >
                  <span className="block aspect-square w-full overflow-hidden rounded-2xl">{art(o)}</span>
                  <span className="line-clamp-1">{name}</span>
                  <AlbumStars n={st} />
                </button>
              </li>
            );
          })}
        </ul>
        {tab === "mochito" && (photos ?? []).length === 0 && <p className="text-sm text-muted-foreground">Las fotos que le tomes a Mochito en su álbum también salen aquí.</p>}
        <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base active:scale-[0.97]" onClick={onExit}>Salir</Button>
      </section>
    );
  }

  const picture = art(run.pic);
  return (
    <section aria-labelledby="g-rompe" className="flex w-full max-w-3xl flex-col gap-4">
      <h2 id="g-rompe" className="text-3xl">Rompecabezas de Mochito</h2>
      <div className="flex flex-wrap items-center gap-3">
        <span role="img" aria-label="Así se ve armada" className="block size-16 shrink-0 overflow-hidden rounded-xl border-2 border-border">{picture}</span>
        <div className="min-w-0">
          <p className="font-heading text-xl">{nameOf(run.pic)}</p>
          <p className="text-sm text-muted-foreground">{run.mode === "piezas" ? "Piezas de verdad" : "Cambiar piezas"} · {run.n}×{run.n}</p>
        </div>
      </div>
      {run.mode === "piezas" ? (
        <PieceBoard key={run.key} n={run.n} play={play} first={run.first} picture={picture} done={end !== null} onDone={finish} onOther={otherImage} onExit={onExit} />
      ) : (
        <SwapBoard key={run.key} n={run.n} play={play} first={run.first} picture={picture} done={end !== null} onDone={finish} onOther={otherImage} onExit={onExit} />
      )}
      {end && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-col items-center gap-1 rounded-3xl border-2 border-[#f6c744] bg-card p-4 text-center">
            <p className="text-sm font-semibold text-muted-foreground">Estrellas para tu álbum</p>
            <AlbumStars n={end.stars} big />
            {end.best && <p className="text-sm font-semibold">¡Nueva mejor marca para este dibujo!</p>}
          </div>
          <Result game="rompecabezas" play={play} score={end.score} onAgain={again} onExit={onExit} detail={end.detail} />
          <Button variant="outline" className="h-12 w-fit self-center rounded-2xl px-6 text-base active:scale-[0.97]" onClick={otherImage}>Otra imagen</Button>
        </div>
      )}
    </section>
  );
}

interface BoardProps { n: number; play: Play; first: boolean; picture: ReactNode; done: boolean; onDone: Finish; onOther: () => void; onExit: () => void }

function Controls({ onHelp, hints, done, onOther, onExit, extra }: { onHelp: () => void; hints: number; done: boolean; onOther: () => void; onExit: () => void; extra?: ReactNode }) {
  if (done) return null;
  return (
    <div className="flex flex-wrap gap-2">
      <Button className="h-12 rounded-2xl px-5 text-base active:scale-[0.97]" onClick={onHelp}>
        <Lightbulb className="size-5" aria-hidden />Ayuda{hints > 0 && <span className="tabular-nums text-sm opacity-80">({hints})</span>}
      </Button>
      {extra}
      <Button variant="outline" className="h-12 rounded-2xl px-5 text-base active:scale-[0.97]" onClick={onOther}>Otra imagen</Button>
      <Button variant="outline" className="h-12 rounded-2xl px-5 text-base active:scale-[0.97]" onClick={onExit}>Salir</Button>
    </div>
  );
}

const helpHint = (total: number) => `Cada ayuda baja un poquito las estrellas${total <= 4 ? "" : ", pero no mucho"}.`;

function SwapBoard({ n, play, first, picture, done, onDone, onOther, onExit }: BoardProps) {
  const reduce = useReducedMotion();
  const [init] = useState(() => {
    const p = shuffleTiles(rngFor(play, first), n);
    return { perm: p, min: minSwaps(p) };
  });
  const [perm, setPerm] = useState(init.perm);
  const [pick, setPick] = useState<number | null>(null);
  const [target, setTarget] = useState<number | null>(null);
  const [swaps, setSwaps] = useState(0);
  const [hints, setHints] = useState(0);
  const [msg, setMsg] = useState("");
  const total = n * n;
  const solved = isSolved(perm);

  function tap(i: number) {
    if (solved) return;
    if (pick === null) { setPick(i); sfx("click"); return; }
    if (pick === i) { setPick(null); setTarget(null); return; }
    const next = [...perm];
    [next[pick], next[i]] = [next[i], next[pick]];
    const s = swaps + 1;
    setPerm(next); setSwaps(s); setPick(null); setTarget(null);
    const good = (next[i] === i ? 1 : 0) + (next[pick] === pick ? 1 : 0);
    sfx(good ? "coin" : "click");
    setMsg(good === 2 ? "¡Dos piezas en su lugar!" : good ? "¡Una pieza en su lugar!" : "");
    if (isSolved(next)) {
      const h = hints > 0 ? ` y ${hints} ${hints === 1 ? "ayuda" : "ayudas"}` : "";
      onDone(swapScore(s, init.min, hints, total), `Lo armaste con ${s} cambios (el mínimo era ${init.min})${h}.`);
    }
  }
  function help() {
    const i = perm.findIndex((t, k) => t !== k);
    if (i < 0) return;
    sfx("click");
    setHints((h) => h + 1); setPick(i); setTarget(perm[i]);
    setMsg("Esta pieza ya está elegida: tócale al lugar que brilla.");
  }

  return (
    <>
      <p className="text-muted-foreground">Toca una pieza y luego otra para cambiarlas. Se arma con {init.min} cambios como mínimo.</p>
      <div className="flex flex-wrap items-center gap-4 text-sm font-semibold">
        <span>Cambios: <span className="tabular-nums">{swaps}</span></span>
        <span>En su lugar: <span className="tabular-nums">{perm.filter((x, i) => x === i).length} de {total}</span></span>
        {hints > 0 && <span>Ayudas: <span className="tabular-nums">{hints}</span></span>}
      </div>
      <div className={cn("grid aspect-square w-full max-w-md overflow-hidden rounded-2xl border-4 border-[#f2e3c6] dark:border-[#5a4a38]", solved ? "gap-0" : "gap-0.5 bg-[#f2e3c6] dark:bg-[#5a4a38]")} style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
        {perm.map((tile, i) => {
          const r = Math.floor(tile / n), c = tile % n;
          return (
            <motion.button
              key={tile}
              layout={!reduce}
              transition={{ duration: 0.2, ease: EASE_OUT }}
              type="button"
              onClick={() => tap(i)}
              disabled={solved}
              aria-label={`Pieza ${tile + 1}, en el lugar ${i + 1}${pick === i ? ", elegida" : ""}${target === i ? ", aquí va la pieza elegida" : ""}`}
              aria-pressed={pick === i}
              className={cn("relative aspect-square overflow-hidden", pick === i && "z-10 outline-4 -outline-offset-4 outline-primary", target === i && "z-10 outline-4 -outline-offset-4 outline-[#f6c744]")}
            >
              <span className="pointer-events-none absolute block" style={{ width: `${n * 100}%`, height: `${n * 100}%`, left: `${-c * 100}%`, top: `${-r * 100}%` }}>{picture}</span>
              {target === i && <span className="pointer-events-none absolute inset-0 animate-pulse bg-[#f6c744]/40" aria-hidden />}
            </motion.button>
          );
        })}
      </div>
      <p role="status" className="min-h-6 text-sm font-semibold">{msg}</p>
      <Controls onHelp={help} hints={hints} done={done} onOther={onOther} onExit={onExit} />
      {!done && hints === 0 && <p className="text-xs text-muted-foreground">{helpHint(total)}</p>}
    </>
  );
}

interface DragStart { i: number; id: number; x0: number; y0: number; moved: boolean; rect: DOMRect | null }

function PieceBoard({ n, play, first, picture, done, onDone, onOther, onExit }: BoardProps) {
  const reduce = useReducedMotion();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const total = n * n;
  const [init] = useState(() => {
    const rnd = rngFor(play, first);
    const edges = makeEdges(rnd, n);
    return { paths: edges.map(piecePath), tray: trayOrder(rnd, n) };
  });
  const [tray, setTray] = useState(init.tray);
  const [placed, setPlaced] = useState<boolean[]>(() => new Array(total).fill(false));
  const [sel, setSel] = useState<number | null>(null);
  const [hint, setHint] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [hints, setHints] = useState(0);
  const [msg, setMsg] = useState("");
  const [guide, setGuide] = useState(true);
  const [back, setBack] = useState<{ i: number; k: number } | null>(null);
  const [drag, setDrag] = useState<{ i: number; x: number; y: number; size: number } | null>(null);
  const board = useRef<HTMLDivElement>(null);
  const start = useRef<DragStart | null>(null);
  const skipUntil = useRef(0);
  const left = tray.length;

  function place(i: number) {
    const m = moves + 1;
    setMoves(m);
    setPlaced((p) => p.map((v, k) => v || k === i));
    setTray((t) => t.filter((x) => x !== i));
    setSel(null);
    if (hint === i) setHint(null);
    if (left - 1 === 0) {
      const h = hints > 0 ? ` y ${hints} ${hints === 1 ? "ayuda" : "ayudas"}` : "";
      setMsg("");
      onDone(pieceScore(m, total, hints), `Pusiste ${total} piezas en ${m} intentos${h}.`);
    } else {
      sfx("coin");
      setMsg("¡Encajó!");
    }
  }
  function wrong(i: number) {
    setMoves((m) => m + 1);
    setSel(null);
    setBack((b) => ({ i, k: (b?.k ?? 0) + 1 }));
    sfx("sad");
    setMsg("Ese no es su lugar. La pieza regresó a la bandeja.");
  }
  function tapSlot(k: number) {
    if (done) return;
    if (sel === null) { setMsg("Primero toca una pieza de la bandeja."); return; }
    if (sel === k) place(sel); else wrong(sel);
  }
  function tapPiece(i: number, at: number) {
    if (at < skipUntil.current) return;
    sfx("click");
    setSel((s) => (s === i ? null : i));
    setMsg("");
  }
  function help() {
    const i = sel !== null && !placed[sel] ? sel : hint !== null && !placed[hint] ? hint : tray.length > 0 ? tray[0] : null;
    if (i === null) return;
    sfx("click");
    setHints((h) => h + 1); setHint(i); setSel(i);
    setMsg("Mira: la pieza que brilla va en el lugar que brilla.");
  }

  function down(e: RPointerEvent<HTMLButtonElement>, i: number) {
    if (e.button !== 0 || done) return;
    start.current = { i, id: e.pointerId, x0: e.clientX, y0: e.clientY, moved: false, rect: null };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: RPointerEvent<HTMLButtonElement>) {
    const s = start.current;
    if (!s || s.id !== e.pointerId) return;
    if (!s.moved) {
      if (Math.hypot(e.clientX - s.x0, e.clientY - s.y0) < 6) return;
      s.moved = true;
      s.rect = board.current?.getBoundingClientRect() ?? null;
    }
    const size = s.rect ? (s.rect.width * K) / n : 80;
    setDrag({ i: s.i, x: e.clientX, y: e.clientY, size });
  }
  function up(e: RPointerEvent<HTMLButtonElement>) {
    const s = start.current;
    if (!s || s.id !== e.pointerId) return;
    start.current = null;
    if (!s.moved) return;
    skipUntil.current = e.timeStamp + 400;
    setDrag(null);
    if (!s.rect) return;
    const res = dropResult((e.clientX - s.rect.left) / s.rect.width, (e.clientY - s.rect.top) / s.rect.height, n, s.i);
    if (res === "pega") place(s.i);
    else if (res === "otro") wrong(s.i);
  }
  function cancel() { start.current = null; setDrag(null); }

  function pieceView(i: number) {
    const r = Math.floor(i / n), c = i % n;
    const clip: CSSProperties = { clipPath: `url(#${uid}-${i})`, WebkitClipPath: `url(#${uid}-${i})` };
    return (
      <span className="pointer-events-none relative block h-full w-full">
        <span className="absolute inset-0 overflow-hidden" style={clip}>
          <span className="absolute block" style={{ width: `${(n / K) * 100}%`, height: `${(n / K) * 100}%`, left: `${(-(c - TAB) / K) * 100}%`, top: `${(-(r - TAB) / K) * 100}%` }}>{picture}</span>
        </span>
        <svg viewBox="0 0 1 1" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
          <path d={init.paths[i]} fill="none" stroke="#ffffff" strokeOpacity={0.85} strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
          <path d={init.paths[i]} fill="none" stroke="#3d2f2b" strokeOpacity={0.35} strokeWidth={0.6} vectorEffect="non-scaling-stroke" />
        </svg>
      </span>
    );
  }

  const boxStyle = (i: number): CSSProperties => {
    const r = Math.floor(i / n), c = i % n;
    return { left: `${((c - TAB) / n) * 100}%`, top: `${((r - TAB) / n) * 100}%`, width: `${(K / n) * 100}%`, height: `${(K / n) * 100}%` };
  };
  const inMove = reduce ? { opacity: 0.4 } : { opacity: 0.4, transform: "scale(1.06)" };
  const inDone = reduce ? { opacity: 1 } : { opacity: 1, transform: "scale(1)" };

  return (
    <>
      <svg width={0} height={0} className="absolute" aria-hidden focusable="false">
        <defs>
          {init.paths.map((d, i) => <clipPath key={i} id={`${uid}-${i}`} clipPathUnits="objectBoundingBox"><path d={d} /></clipPath>)}
        </defs>
      </svg>
      <p className="text-muted-foreground">Arrastra cada pieza a su lugar. También puedes tocar una pieza y luego tocar su lugar. Si queda cerquita, se pega sola.</p>
      <div className="flex flex-wrap items-center gap-4 text-sm font-semibold">
        <span>Colocadas: <span className="tabular-nums">{total - left} de {total}</span></span>
        <span>Intentos: <span className="tabular-nums">{moves}</span></span>
        {hints > 0 && <span>Ayudas: <span className="tabular-nums">{hints}</span></span>}
      </div>
      <div ref={board} className="relative aspect-square w-full max-w-md rounded-xl bg-[#f2e3c6] ring-4 ring-[#f2e3c6] dark:bg-[#3a3128] dark:ring-[#5a4a38]">
        {guide && !done && <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl opacity-20" aria-hidden>{picture}</div>}
        {Array.from({ length: total }, (_, k) => {
          if (placed[k]) return null;
          const r = Math.floor(k / n), c = k % n;
          return (
            <button
              key={`s${k}`}
              type="button"
              onClick={() => tapSlot(k)}
              aria-label={`Lugar de la fila ${r + 1}, columna ${c + 1}${hint === k ? ", aquí va la pieza que brilla" : ""}`}
              className={cn(
                "absolute border border-dashed border-[#b99c6e]/70 transition-[background-color] duration-150 focus-visible:z-20 focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-primary dark:border-[#8a7458]/70",
                sel !== null && "hover:bg-primary/15",
                hint === k && "z-10 animate-pulse bg-[#f6c744]/50 outline-4 -outline-offset-4 outline-[#f6c744]",
              )}
              style={{ left: `${(c / n) * 100}%`, top: `${(r / n) * 100}%`, width: `${100 / n}%`, height: `${100 / n}%` }}
            />
          );
        })}
        {placed.map((p, i) => p && (
          <motion.div key={`p${i}`} className="pointer-events-none absolute" style={boxStyle(i)} initial={inMove} animate={inDone} transition={{ duration: 0.22, ease: EASE_OUT }}>
            {pieceView(i)}
          </motion.div>
        ))}
      </div>
      <p role="status" className="min-h-6 text-sm font-semibold">{msg}</p>

      {left > 0 && !done && (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold">Bandeja · faltan {left}</p>
          <ul className="grid w-full max-w-2xl gap-2 rounded-2xl bg-secondary/60 p-2" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${TRAY_PX[n]}px, 1fr))` }}>
            {tray.map((i) => (
              <li key={`${i}-${back?.i === i ? back.k : 0}`}>
                <motion.button
                  type="button"
                  initial={back?.i === i ? (reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(-8px)" }) : false}
                  animate={reduce ? { opacity: 1 } : { opacity: 1, transform: "translateY(0px)" }}
                  transition={{ duration: 0.24, ease: EASE_OUT }}
                  onClick={(e) => tapPiece(i, e.timeStamp)}
                  onPointerDown={(e) => down(e, i)}
                  onPointerMove={move}
                  onPointerUp={up}
                  onPointerCancel={cancel}
                  aria-pressed={sel === i}
                  aria-label={`Pieza ${i + 1}${sel === i ? ", elegida: ahora toca su lugar" : ""}${hint === i ? ", la que brilla" : ""}`}
                  className={cn(
                    "relative block aspect-square w-full touch-none select-none rounded-xl transition-[opacity,background-color] duration-150 active:scale-[0.97] hover:bg-card",
                    sel === i && "bg-card outline-4 -outline-offset-2 outline-primary",
                    hint === i && "bg-[#f6c744]/30 outline-4 -outline-offset-2 outline-[#f6c744]",
                    drag?.i === i && "opacity-30",
                  )}
                >
                  {pieceView(i)}
                </motion.button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Controls
        onHelp={help}
        hints={hints}
        done={done}
        onOther={onOther}
        onExit={onExit}
        extra={
          <Button variant="outline" aria-pressed={guide} className="h-12 rounded-2xl px-5 text-base active:scale-[0.97]" onClick={() => setGuide((g) => !g)}>
            {guide ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}{guide ? "Quitar guía" : "Ver guía"}
          </Button>
        }
      />
      {!done && hints === 0 && <p className="text-xs text-muted-foreground">{helpHint(total)}</p>}

      {drag && typeof document !== "undefined" && createPortal(
        <div
          aria-hidden
          className="pointer-events-none fixed left-0 top-0 z-[100] drop-shadow-xl"
          style={{ width: drag.size, height: drag.size, transform: `translate(${drag.x - drag.size / 2}px, ${drag.y - drag.size / 2}px)` }}
        >
          {pieceView(drag.i)}
        </div>,
        document.body,
      )}
    </>
  );
}
