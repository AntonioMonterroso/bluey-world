"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, CalendarDays, Check, Search, Shuffle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SceneArt } from "@/components/diff-scenes";
import { DEFAULT_PLAY, Result, rngFor, type Play } from "@/components/mini-games";
import { COUNT_OPTIONS, DIFF_SCENES, dailyRound, dailyStoreKey, diffHit, diffRound, diffScore, hintZone, sceneOf } from "@/lib/diff-pro";
import { dayKey } from "@/lib/game/engine";
import { mochitoDo } from "@/lib/mochito-actions";
import { sfx } from "@/lib/sfx";
import { cn } from "@/lib/utils";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const NONE: ReadonlySet<string> = new Set();
const LEVEL_TEXT = { facil: "3 o 4", normal: "6", dificil: "de 8 a 10" } as const;

interface Round { sceneId: string; ids: string[]; daily: string | null }

function readDaily(key: string): string | null {
  try { return typeof localStorage === "undefined" ? null : localStorage.getItem(dailyStoreKey(key)); } catch { return null; }
}
function saveDaily(key: string, value: string) {
  try { localStorage.setItem(dailyStoreKey(key), value); } catch { return; }
}

/** Encuentra las diferencias: muchas escenas, muchas diferencias, lupa y las del día. */
export function DiffGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const reduce = useReducedMotion();
  const [round, setRound] = useState<Round | null>(() => (play.seedKey ? { ...diffRound(rngFor(play, true), play.level, null, null), daily: null } : null));
  const [today] = useState(() => dayKey(Date.now()));
  const [dailyDone, setDailyDone] = useState<string | null>(() => readDaily(dayKey(Date.now())));
  const [count, setCount] = useState<number | null>(null);
  const [found, setFound] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [hints, setHints] = useState(0);
  const [gaveUp, setGaveUp] = useState(false);
  const [miss, setMiss] = useState<{ x: number; y: number; side: number; n: number } | null>(null);
  const [hint, setHint] = useState<{ x: number; y: number; r: number; n: number } | null>(null);
  const [roundNo, setRoundNo] = useState(0);
  const hintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scene = round ? sceneOf(round.sceneId) : null;
  const total = round?.ids.length ?? 0;
  const done = !!round && (found.length >= total || gaveUp);

  useEffect(() => { if (done) void mochitoDo("game", { game: "Encuentra las diferencias" }); }, [done]);
  useEffect(() => () => { if (hintTimer.current) clearTimeout(hintTimer.current); }, []);

  function start(r: Round) {
    if (hintTimer.current) clearTimeout(hintTimer.current);
    setRound(r);
    setFound([]);
    setMistakes(0);
    setHints(0);
    setGaveUp(false);
    setMiss(null);
    setHint(null);
    setRoundNo((k) => k + 1);
    sfx("click");
  }
  function startScene(id: string | null) { start({ ...diffRound(rngFor(play, false), play.level, id, count), daily: null }); }
  function startDaily() { const key = dayKey(Date.now()); start({ ...dailyRound(key), daily: key }); }

  function markDaily(got: number) {
    if (!round?.daily) return;
    const v = `${got}/${total}`;
    saveDaily(round.daily, v);
    if (round.daily === today) setDailyDone(v);
  }

  function tap(e: React.PointerEvent<HTMLDivElement>, side: number) {
    if (!round || !scene || done) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100, y = ((e.clientY - r.top) / r.height) * 75;
    const left = round.ids.filter((d) => !found.includes(d));
    const hit = diffHit(x, y, scene, left);
    if (hit) {
      setFound((f) => (f.includes(hit) ? f : [...f, hit]));
      setHint(null);
      sfx("coin");
      if (left.length === 1) markDaily(total);
      return;
    }
    setMistakes((m) => m + 1);
    setMiss((m) => ({ x, y, side, n: (m?.n ?? 0) + 1 }));
    sfx("click");
  }

  function lupa() {
    if (!round || !scene || done) return;
    const left = scene.changes.filter((c) => round.ids.includes(c.id) && !found.includes(c.id));
    if (!left.length) return;
    const rnd = rngFor(play, false);
    const z = hintZone(left[Math.floor(rnd() * left.length)], rnd);
    setHints((h) => h + 1);
    setHint((h) => ({ ...z, n: (h?.n ?? 0) + 1 }));
    if (hintTimer.current) clearTimeout(hintTimer.current);
    hintTimer.current = setTimeout(() => setHint(null), 1800);
    sfx("click");
  }

  function giveUp() {
    setGaveUp(true);
    markDaily(found.length);
  }

  if (!round || !scene) {
    return (
      <section aria-labelledby="g-dif" className="flex w-full max-w-5xl flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h2 id="g-dif" className="text-3xl">Encuentra las diferencias</h2>
          <p className="text-muted-foreground">Elige un dibujo. Hay {DIFF_SCENES.length} escenas y cada una esconde muchos cambios.</p>
        </div>

        <button
          type="button"
          onClick={startDaily}
          className="flex min-h-16 items-center gap-4 rounded-3xl border-2 border-amber-300 bg-amber-100 p-4 text-left text-amber-950 transition-transform active:scale-[0.97] hover:border-amber-500 dark:border-amber-700 dark:bg-amber-900/40 dark:text-amber-50"
        >
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-amber-300 text-amber-950 dark:bg-amber-600 dark:text-amber-50"><CalendarDays className="size-6" aria-hidden /></span>
          <span className="flex flex-col">
            <span className="font-heading text-xl">Diferencias del día</span>
            <span className="text-sm">
              {dailyDone
                ? `Ya la hiciste hoy: ${dailyDone.replace("/", " de ")}. Puedes jugarla otra vez.`
                : "La misma escena para toda la familia. Seis diferencias."}
            </span>
          </span>
          {dailyDone && <Check className="ml-auto size-6 shrink-0" aria-label="Hecha hoy" />}
        </button>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 font-semibold">¿Cuántas?</legend>
          <div className="flex flex-wrap gap-2">
            {[null, ...COUNT_OPTIONS].map((n) => (
              <button
                key={n ?? "nivel"}
                type="button"
                aria-pressed={count === n}
                onClick={() => { setCount(n); sfx("click"); }}
                className={cn(
                  "min-h-11 min-w-11 rounded-2xl border-2 px-4 text-base font-semibold transition-transform active:scale-[0.97]",
                  count === n ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:border-primary",
                )}
              >
                {n === null ? `Según el nivel (${LEVEL_TEXT[play.level]})` : n}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => startScene(null)}
            className="flex flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-primary/60 bg-card p-3 text-center transition-transform active:scale-[0.97] hover:border-primary"
          >
            <span className="grid aspect-[4/3] w-full place-items-center rounded-2xl bg-muted"><Shuffle className="size-10 text-primary" aria-hidden /></span>
            <span className="font-semibold">Escena sorpresa</span>
          </button>
          {DIFF_SCENES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => startScene(s.id)}
              className="flex flex-col gap-2 rounded-3xl border-2 border-border bg-card p-3 text-left transition-transform active:scale-[0.97] hover:border-primary"
            >
              <span className="relative block aspect-[4/3] w-full overflow-hidden rounded-2xl"><SceneArt id={s.id} changed={NONE} /></span>
              <span className="flex items-baseline justify-between gap-2">
                <span className="font-semibold">{s.name}</span>
                <span className="text-xs text-muted-foreground">{s.changes.length} cambios</span>
              </span>
            </button>
          ))}
        </div>

        <div>
          <Button variant="outline" className="h-12 rounded-2xl px-6 text-base active:scale-[0.97]" onClick={onExit}>Salir</Button>
        </div>
      </section>
    );
  }

  const changed = new Set(round.ids);
  const shown = scene.changes.filter((c) => found.includes(c.id) || (gaveUp && round.ids.includes(c.id)));
  const missing = scene.changes.filter((c) => round.ids.includes(c.id) && !found.includes(c.id));
  const fade = { duration: reduce ? 0.2 : 0.3, ease: EASE_OUT };

  const picture = (side: number) => (
    <div
      className="relative aspect-[4/3] w-full cursor-pointer touch-manipulation select-none overflow-hidden rounded-3xl border-4 border-[#f2e3c6] dark:border-[#5a4a35]"
      onPointerDown={(e) => tap(e, side)}
      role="img"
      aria-label={side === 0 ? "Dibujo original" : "Dibujo con cambios"}
    >
      <SceneArt id={scene.id} changed={side === 1 ? changed : NONE} />
      <svg viewBox="0 0 100 75" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
        <AnimatePresence>
          {hint && (
            <motion.circle
              key={hint.n}
              cx={hint.x}
              cy={hint.y}
              r={hint.r}
              fill="rgb(255 246 194 / 0.45)"
              stroke="#f6c744"
              strokeWidth="0.8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0.2 : 0.35, ease: EASE_OUT }}
            />
          )}
        </AnimatePresence>
        {shown.map((c) => {
          const ok = found.includes(c.id);
          return (
            <motion.circle
              key={c.id}
              cx={c.x}
              cy={c.y}
              r={c.r}
              fill="none"
              stroke={ok ? "#d6453d" : "#4b4b4b"}
              strokeWidth={ok ? 1.1 : 0.9}
              strokeDasharray={ok ? undefined : "2 1.5"}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={fade}
            />
          );
        })}
      </svg>
      {miss && miss.side === side && (
        <motion.span
          key={miss.n}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-destructive"
          style={{ left: `${miss.x}%`, top: `${(miss.y / 75) * 100}%` }}
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: reduce ? 0.3 : 0.7, ease: EASE_OUT }}
          aria-hidden
        >
          <X className="size-7 drop-shadow-[0_1px_1px_rgb(255_255_255/0.9)]" strokeWidth={3} />
        </motion.span>
      )}
    </div>
  );

  const score = diffScore(found.length, total, mistakes, hints, gaveUp);

  return (
    <section aria-labelledby="g-dif" className="flex w-full max-w-6xl flex-col gap-4">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 id="g-dif" className="text-3xl">{scene.name}</h2>
        {round.daily && <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-950 dark:bg-amber-900/50 dark:text-amber-50">Diferencias del día</span>}
      </div>
      <p className="text-muted-foreground">El segundo dibujo tiene {total} cambios. Toca donde veas uno, en cualquiera de los dos.</p>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm font-semibold" aria-live="polite">
        <span>Encontradas: <span className="tabular-nums">{found.length} de {total}</span></span>
        <span className="text-muted-foreground">Toques de más: <span className="tabular-nums">{mistakes}</span></span>
        <span className="text-muted-foreground">Lupas: <span className="tabular-nums">{hints}</span></span>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {picture(0)}
        {picture(1)}
      </div>

      {(found.length > 0 || gaveUp) && (
        <ul className="flex flex-wrap gap-2 text-sm" aria-label="Cambios">
          {scene.changes.filter((c) => found.includes(c.id)).map((c) => (
            <li key={c.id} className="flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-emerald-950 dark:bg-emerald-900/50 dark:text-emerald-50"><Check className="size-4" aria-hidden />{c.label}</li>
          ))}
          {gaveUp && missing.map((c) => (
            <li key={c.id} className="rounded-full border border-dashed border-muted-foreground px-3 py-1 text-muted-foreground">{c.label}</li>
          ))}
        </ul>
      )}

      {done ? (
        <div className="flex flex-col gap-3">
          <Result
            key={roundNo}
            game="diferencias"
            play={play}
            score={score}
            onAgain={() => (round.daily ? startDaily() : startScene(scene.id))}
            onExit={onExit}
            detail={gaveUp
              ? `Encontraste ${found.length} de ${total}. Las que faltaban quedaron punteadas.`
              : hints > 0
                ? `¡Las ${total}! Usaste ${hints === 1 ? "una lupa" : `${hints} lupas`}. Mochito dice: «¡Buen ojo!»`
                : `¡Las ${total} diferencias! Mochito dice: «¡Qué ojos tan buenos tienes!»`}
          />
          <div>
            <Button variant="outline" className="h-12 rounded-2xl px-6 text-base active:scale-[0.97]" onClick={() => setRound(null)}><ArrowLeft className="size-5" aria-hidden />Elegir otra escena</Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" className="h-12 rounded-2xl px-6 text-base active:scale-[0.97]" onClick={lupa}><Search className="size-5" aria-hidden />Lupa</Button>
          <Button variant="outline" className="h-12 rounded-2xl px-6 text-base active:scale-[0.97]" onClick={giveUp}>Me rindo</Button>
          <Button variant="outline" className="h-12 rounded-2xl px-6 text-base active:scale-[0.97]" onClick={() => setRound(null)}><ArrowLeft className="size-5" aria-hidden />Otra escena</Button>
          <Button variant="outline" className="h-12 rounded-2xl px-6 text-base active:scale-[0.97]" onClick={onExit}>Salir</Button>
        </div>
      )}
    </section>
  );
}
