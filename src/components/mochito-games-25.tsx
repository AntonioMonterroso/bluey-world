"use client";

import { useEffect, useState } from "react";
import {
  Apple, Banana, Bed, Bell, Bone, BookOpen, Bus, Cake, Car, Carrot, Cat, Cherry, Clock, Cloud, Cookie, Dog, Egg, Fish, Flower2, Gift, Grape,
  House, IceCreamCone, Key, Leaf, Milk, Moon, Pizza, Rabbit, Sailboat, Star, Sun, TrainFront, TreePine, Turtle, Umbrella, Undo2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEFAULT_PLAY, Result, rngFor, type Play } from "@/components/mini-games";
import { mochitoDo } from "@/lib/mochito-actions";
import {
  BONES_ROW, CHAIN_STEPS, CROSS_ROUNDS, GRAPH_KINDS, GRAPH_ROUNDS, GRAPH_COLS, GRAPH_ROWS, MEASURE_ROUNDS, MEASURE_THINGS, RULER_CM, SENTENCE_ROUNDS,
  chainKey, chainNext, chainStart, crossBank, crossCells, crossExtra, crossMake, graphMake, measureMake, sentenceMake, sentenceOk,
  type CrossIcon, type GraphRound, type MeasureRound,
} from "@/lib/mochito-extra-18";
import { sfx } from "@/lib/sfx";
import { cn } from "@/lib/utils";

const ICONS: Record<CrossIcon, { I: typeof Sun; c: string; name: string }> = {
  sol: { I: Sun, c: "#f6b93b", name: "sol" }, luna: { I: Moon, c: "#8a63c9", name: "luna" }, gato: { I: Cat, c: "#8a5a2e", name: "gato" }, perro: { I: Dog, c: "#a0703c", name: "perro" },
  casa: { I: House, c: "#c0563a", name: "casa" }, flor: { I: Flower2, c: "#e05a9a", name: "flor" }, hueso: { I: Bone, c: "#c9a27a", name: "hueso" }, pez: { I: Fish, c: "#f08a24", name: "pez" },
  manzana: { I: Apple, c: "#d6453d", name: "manzana" }, estrella: { I: Star, c: "#e2a91a", name: "estrella" }, llave: { I: Key, c: "#6b6a5a", name: "llave" }, carro: { I: Car, c: "#3f74c4", name: "carro" },
  barco: { I: Sailboat, c: "#2f7fa8", name: "barco" }, nube: { I: Cloud, c: "#6f8fae", name: "nube" }, pastel: { I: Cake, c: "#ef7fa6", name: "pastel" }, regalo: { I: Gift, c: "#4a9a5b", name: "regalo" },
  campana: { I: Bell, c: "#c99a1e", name: "campana" }, paraguas: { I: Umbrella, c: "#2f9c9a", name: "paraguas" }, libro: { I: BookOpen, c: "#7a4fb0", name: "libro" }, tren: { I: TrainFront, c: "#c4453d", name: "tren" },
  reloj: { I: Clock, c: "#5a6a7a", name: "reloj" }, helado: { I: IceCreamCone, c: "#e98fb0", name: "helado" }, conejo: { I: Rabbit, c: "#9a8a7a", name: "conejo" }, tortuga: { I: Turtle, c: "#4a9a5b", name: "tortuga" },
  huevo: { I: Egg, c: "#c9a27a", name: "huevo" }, uvas: { I: Grape, c: "#7a4fb0", name: "uvas" }, cereza: { I: Cherry, c: "#c4253d", name: "cereza" }, leche: { I: Milk, c: "#6f8fae", name: "leche" },
  cama: { I: Bed, c: "#3f74c4", name: "cama" }, pizza: { I: Pizza, c: "#e08a2a", name: "pizza" }, galleta: { I: Cookie, c: "#a0703c", name: "galleta" }, hoja: { I: Leaf, c: "#4a9a5b", name: "hoja" },
  pino: { I: TreePine, c: "#2f7a3e", name: "pino" }, bus: { I: Bus, c: "#e2a91a", name: "bus" },
};
const okCls = "border-[#2f7a3e] bg-[#a7d39a] text-[#1d3a1a]";
const badCls = "border-[#c4453d] bg-[#f3b2ac] text-[#5a1d18]";

// ---------- Crucigrama ----------

type Tile = { id: number; ch: string; used: boolean };

/** Crucigrama chico con dibujos de pista: escoges una palabra y la escribes con las letras de abajo. */
export function CrosswordGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const [r] = useState(() => rngFor(play, true));
  const [list, setList] = useState(() => Array.from({ length: CROSS_ROUNDS }, () => crossMake(r, play.level)));
  const [k, setK] = useState(0);
  const [filled, setFilled] = useState<Set<string>>(() => new Set());
  const [sel, setSel] = useState(0);
  const [bank, setBank] = useState<Tile[]>(() => bankOf(list[0], 0, new Set()));
  const [miss, setMiss] = useState(0);
  const [score, setScore] = useState(0);
  const over = k >= CROSS_ROUNDS;
  const m = list[Math.min(k, CROSS_ROUNDS - 1)];
  const cells = crossCells(m.words);
  const keyOf = (wi: number, i: number) => { const w = m.words[wi]; return `${w.r + (w.dir === "v" ? i : 0)},${w.c + (w.dir === "h" ? i : 0)}`; };
  const wordDone = (wi: number, f = filled) => [...m.words[wi].w].every((_, i) => f.has(keyOf(wi, i)));
  const allDone = m.words.every((_, wi) => wordDone(wi));

  useEffect(() => { if (over) void mochitoDo("game", { game: "Crucigrama" }); }, [over]);

  function bankOf(mm: typeof m, wi: number, f: Set<string>): Tile[] {
    const w = mm.words[wi];
    const missing = [...w.w].filter((_, i) => !f.has(`${w.r + (w.dir === "v" ? i : 0)},${w.c + (w.dir === "h" ? i : 0)}`));
    return crossBank(missing, r, crossExtra(play.level)).map((ch, id) => ({ id, ch, used: false }));
  }
  function choose(wi: number) { setSel(wi); setBank(bankOf(m, wi, filled)); sfx("click"); }
  function tap(t: Tile) {
    if (t.used) return;
    const w = m.words[sel];
    const i = [...w.w].findIndex((_, j) => !filled.has(keyOf(sel, j)));
    if (i < 0) return;
    if (w.w[i] !== t.ch) { setMiss((x) => x + 1); sfx("sad"); return; }
    const nf = new Set(filled); nf.add(keyOf(sel, i));
    setFilled(nf);
    setBank((b) => b.map((x) => (x.id === t.id ? { ...x, used: true } : x)));
    if (wordDone(sel, nf)) {
      sfx("coin");
      const nxt = m.words.findIndex((_, wi) => !wordDone(wi, nf));
      if (nxt >= 0) { setSel(nxt); setBank(bankOf(m, nxt, nf)); }
    } else sfx("click");
  }
  function next() {
    setScore(score + Math.max(0.3, 1 - miss * 0.08));
    const nk = k + 1;
    setK(nk); setFilled(new Set()); setSel(0); setMiss(0);
    if (nk < CROSS_ROUNDS) setBank(bankOf(list[nk], 0, new Set()));
  }
  function again() { const nl = Array.from({ length: CROSS_ROUNDS }, () => crossMake(rngFor(play, false), play.level)); setList(nl); setK(0); setFilled(new Set()); setSel(0); setMiss(0); setScore(0); setBank(bankOf(nl[0], 0, new Set())); }

  const selKeys = new Set([...m.words[sel].w].map((_, i) => keyOf(sel, i)));
  return (
    <section aria-labelledby="g-cruci" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-cruci" className="text-3xl">Crucigrama</h2>
      <p className="text-muted-foreground">Toca un dibujo para escoger su palabra y escríbela con las letras de abajo. Las palabras se cruzan: una letra sirve para dos.</p>
      {!over && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Crucigrama {k + 1} de {CROSS_ROUNDS} · Errores: {miss}</p>
          <div className="mx-auto grid w-full gap-1" style={{ gridTemplateColumns: `repeat(${m.cols}, minmax(0, 1fr))`, maxWidth: `${m.cols * 2.75}rem` }}>
            {Array.from({ length: m.rows * m.cols }, (_, idx) => {
              const rr = Math.floor(idx / m.cols), cc = idx % m.cols;
              const cell = cells.get(`${rr},${cc}`);
              if (!cell) return <div key={idx} aria-hidden />;
              const starts = m.words.map((w, wi) => (w.r === rr && w.c === cc ? wi : -1)).filter((x) => x >= 0);
              const on = filled.has(`${rr},${cc}`);
              return (
                <div key={idx} className={cn("relative grid aspect-square place-items-center rounded-md border-2 text-lg font-bold", selKeys.has(`${rr},${cc}`) ? "border-primary bg-primary/10" : "border-border bg-card")}>
                  {starts.length > 0 && <span className="absolute left-0.5 top-0 text-[9px] font-semibold text-muted-foreground">{starts.map((x) => x + 1).join(",")}</span>}
                  {on ? cell.ch : ""}
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Pistas">
            {m.words.map((w, wi) => {
              const ic = ICONS[w.icon];
              const done = wordDone(wi);
              return (
                <button key={wi} type="button" role="radio" aria-checked={sel === wi} onClick={() => choose(wi)} disabled={done} className={cn("flex min-h-12 items-center gap-2 rounded-2xl border-2 px-3 text-sm font-semibold active:scale-[0.97]", done ? okCls : sel === wi ? "border-primary bg-primary/10" : "border-border bg-card")}>
                  <span>{wi + 1}</span><ic.I className="size-7" style={{ color: ic.c }} aria-label={ic.name} /><span className="text-xs text-muted-foreground">{w.dir === "h" ? "→" : "↓"} {w.w.length} letras</span>
                </button>
              );
            })}
          </div>
          {allDone ? (
            <>
              <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">¡Crucigrama completo!</p>
              <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={next}>{k + 1 < CROSS_ROUNDS ? "Siguiente crucigrama" : "Ver resultado"}</Button>
            </>
          ) : (
            <div className="flex flex-wrap gap-2" aria-label="Letras">
              {bank.map((t) => <Button key={t.id} variant="secondary" className={cn("size-12 rounded-xl text-lg font-bold", t.used && "invisible")} onClick={() => tap(t)}>{t.ch}</Button>)}
            </div>
          )}
        </>
      )}
      {over ? <Result game="crucigrama" play={play} score={score / CROSS_ROUNDS} onAgain={again} onExit={onExit} detail={`Llenaste los ${CROSS_ROUNDS} crucigramas.`} /> : <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>}
    </section>
  );
}

// ---------- Arma la oración ----------

/** Ordena las palabras revueltas para que la oración tenga sentido. */
export function SentenceGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const make = (first: boolean) => { const r = rngFor(play, first); const used: string[] = []; return Array.from({ length: SENTENCE_ROUNDS }, () => { const s = sentenceMake(r, play.level, used); used.push(s.s); return s; }); };
  const [list, setList] = useState(() => make(true));
  const [k, setK] = useState(0);
  const [built, setBuilt] = useState<number[]>([]);
  const [wrong, setWrong] = useState(0);
  const [ok, setOk] = useState(false);
  const [score, setScore] = useState(0);
  const over = k >= SENTENCE_ROUNDS;
  const s = list[Math.min(k, SENTENCE_ROUNDS - 1)];
  const ic = ICONS[s.icon];
  const builtWords = built.map((id) => s.tiles.find((t) => t.id === id)!.w);

  useEffect(() => { if (over) void mochitoDo("game", { game: "Arma la oración" }); }, [over]);

  function add(id: number) { if (ok) return; setBuilt((b) => (b.includes(id) || b.length >= s.words.length ? b : [...b, id])); sfx("click"); }
  function remove(id: number) { if (ok) return; setBuilt((b) => b.filter((x) => x !== id)); }
  function check() {
    if (sentenceOk(s.words, builtWords)) { setOk(true); sfx("coin"); }
    else { setWrong((w) => w + 1); sfx("sad"); }
  }
  function next() { setScore(score + Math.max(0.3, 1 - wrong * 0.3)); setK(k + 1); setBuilt([]); setWrong(0); setOk(false); }
  function again() { setList(make(false)); setK(0); setBuilt([]); setWrong(0); setOk(false); setScore(0); }

  return (
    <section aria-labelledby="g-oracion" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-oracion" className="text-3xl">Arma la oración</h2>
      <p className="text-muted-foreground">Toca las palabras en orden para formar la oración. El dibujo te ayuda.{play.level === "dificil" ? " Ojo: una palabra sobra." : ""}</p>
      {!over && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Oración {k + 1} de {SENTENCE_ROUNDS}</p>
          <ic.I className="mx-auto size-16" style={{ color: ic.c }} aria-label={ic.name} />
          <div className={cn("flex min-h-14 flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed p-2", ok ? "border-[#2f7a3e]" : "border-border")} aria-label="Tu oración">
            {built.length ? built.map((id) => <button key={id} type="button" onClick={() => remove(id)} className={cn("min-h-11 rounded-xl border-2 px-3 text-base font-semibold active:scale-[0.97]", ok ? okCls : "border-primary bg-primary/10")}>{s.tiles.find((t) => t.id === id)!.w}</button>) : <span className="px-2 text-sm text-muted-foreground">Toca las palabras de abajo.</span>}
          </div>
          {ok ? (
            <>
              <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">¡Así se dice!</p>
              <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={next}>{k + 1 < SENTENCE_ROUNDS ? "Siguiente oración" : "Ver resultado"}</Button>
            </>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                {s.tiles.map((t) => <Button key={t.id} variant="secondary" className={cn("h-12 rounded-xl px-4 text-base", built.includes(t.id) && "invisible")} onClick={() => add(t.id)}>{t.w}</Button>)}
              </div>
              {wrong > 0 && <p className="text-sm" aria-live="polite">Mmm, así no suena bien. Toca una palabra de arriba para quitarla.</p>}
              <div className="flex flex-wrap gap-2">
                <Button className="h-12 rounded-2xl px-6 text-base" disabled={built.length !== s.words.length} onClick={check}>Revisar</Button>
                <Button variant="outline" className="h-12 rounded-2xl" disabled={!built.length} onClick={() => setBuilt((b) => b.slice(0, -1))}><Undo2 aria-hidden /> Quitar la última</Button>
              </div>
            </>
          )}
        </>
      )}
      {over ? <Result game="oracion" play={play} score={score / SENTENCE_ROUNDS} onAgain={again} onExit={onExit} detail={`Armaste las ${SENTENCE_ROUNDS} oraciones.`} /> : <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>}
    </section>
  );
}

// ---------- ¿Cuánto mide? ----------

function MeasurePic({ q }: { q: MeasureRound }) {
  const t = MEASURE_THINGS[q.thing];
  const units = q.unit === "huesitos" ? BONES_ROW : RULER_CM;
  const u = 280 / units;
  const x0 = 10 + q.start * u, w = q.len * u;
  return (
    <svg viewBox="0 0 300 80" className="w-full max-w-lg" role="img" aria-label={`${t.name} junto a ${q.unit === "huesitos" ? "una fila de huesitos" : "una regla"}`}>
      <rect x={x0} y="10" width={w} height="16" rx="8" fill={t.color} stroke="#00000030" />
      {t.id === "lapiz" && <path d={`M${x0 + w} 10 l10 8 l-10 8 Z`} fill="#e8c890" />}
      {q.unit === "huesitos" ? (
        Array.from({ length: BONES_ROW }, (_, i) => (
          <g key={i} transform={`translate(${10 + i * u + 3} 38)`}>
            <rect x="4" y="5" width={u - 14} height="6" rx="3" fill="#e9dcc4" stroke="#b99a6a" />
            <circle cx="4" cy="5" r="4" fill="#e9dcc4" stroke="#b99a6a" /><circle cx="4" cy="11" r="4" fill="#e9dcc4" stroke="#b99a6a" />
            <circle cx={u - 10} cy="5" r="4" fill="#e9dcc4" stroke="#b99a6a" /><circle cx={u - 10} cy="11" r="4" fill="#e9dcc4" stroke="#b99a6a" />
          </g>
        ))
      ) : (
        <>
          <rect x="10" y="34" width="280" height="30" rx="3" fill="#f6e3a1" stroke="#c99a1e" />
          {Array.from({ length: RULER_CM + 1 }, (_, i) => (
            <g key={i}>
              <line x1={10 + i * u} x2={10 + i * u} y1="34" y2="46" stroke="#6b5a2a" strokeWidth="1" />
              <text x={10 + i * u} y="58" fontSize="9" textAnchor="middle" fill="#4a3a10">{i}</text>
            </g>
          ))}
          <line x1={x0} x2={x0} y1="26" y2="34" stroke="#00000050" strokeDasharray="2 2" />
          <line x1={x0 + w} x2={x0 + w} y1="26" y2="34" stroke="#00000050" strokeDasharray="2 2" />
        </>
      )}
    </svg>
  );
}

/** Mide cosas con huesitos o con la regla y escoge cuánto miden. */
export function MeasureGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const make = (first: boolean) => { const r = rngFor(play, first); return Array.from({ length: MEASURE_ROUNDS }, () => measureMake(r, play.level)); };
  const [list, setList] = useState(() => make(true));
  const [k, setK] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const over = k >= MEASURE_ROUNDS;
  const q = list[Math.min(k, MEASURE_ROUNDS - 1)];
  const t = MEASURE_THINGS[q.thing];
  const unit = (n: number) => (q.unit === "huesitos" ? `${n} ${n === 1 ? "huesito" : "huesitos"}` : `${n} cm`);

  useEffect(() => { if (over) void mochitoDo("game", { game: "¿Cuánto mide?" }); }, [over]);

  function answer(n: number) { if (pick !== null) return; setPick(n); if (n === q.answer) { setRight((x) => x + 1); sfx("coin"); } else sfx("sad"); }
  function again() { setList(make(false)); setK(0); setPick(null); setRight(0); }

  return (
    <section aria-labelledby="g-mide" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-mide" className="text-3xl">¿Cuánto mide?</h2>
      <p className="text-muted-foreground">{play.level === "facil" ? "Cuenta cuántos huesitos ocupa." : play.level === "normal" ? "Mira en qué número de la regla termina." : "Cuidado: no siempre empieza en el cero."}</p>
      {!over && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Pregunta {k + 1} de {MEASURE_ROUNDS} · Aciertos: {right}</p>
          <MeasurePic q={q} />
          <p className="text-lg font-semibold">¿Cuánto mide {t.name}?</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {q.options.map((n) => <button key={n} type="button" onClick={() => answer(n)} disabled={pick !== null} className={cn("min-h-12 rounded-2xl border-2 px-3 text-base font-semibold active:scale-[0.97]", pick !== null && n === q.answer ? okCls : pick === n ? badCls : "border-border bg-card")}>{unit(n)}</button>)}
          </div>
          {pick !== null && (
            <>
              <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">{pick === q.answer ? "¡Exacto!" : q.start > 0 && pick === q.start + q.len ? `Termina en el ${q.start + q.len}, pero empieza en el ${q.start}: mide ${q.len} cm.` : `Mide ${unit(q.answer)}.`}</p>
              <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={() => { setK(k + 1); setPick(null); }}>{k + 1 < MEASURE_ROUNDS ? "Siguiente" : "Ver resultado"}</Button>
            </>
          )}
        </>
      )}
      {over ? <Result game="mide" play={play} score={right / MEASURE_ROUNDS} onAgain={again} onExit={onExit} detail={`Acertaste ${right} de ${MEASURE_ROUNDS}.`} /> : <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>}
    </section>
  );
}

// ---------- Encadena palabras ----------

const Word = ({ w, hi }: { w: string[]; hi?: boolean }) => (
  <span className="inline-flex gap-0.5">{w.map((s, i) => <span key={i} className={cn("rounded-md px-1.5 py-0.5", hi && i === w.length - 1 ? "bg-primary text-primary-foreground" : "bg-secondary/60")}>{s}</span>)}</span>
);

/** Cada palabra empieza con la última sílaba de la anterior. */
export function ChainGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const make = (first: boolean) => { const r = rngFor(play, first); const start = chainStart(r); return { r, chain: [start], step: chainNext(start, r, play.level, [chainKey(start)]) }; };
  const [g, setG] = useState(() => make(true));
  const [bad, setBad] = useState<string[]>([]);
  const [miss, setMiss] = useState(0);
  const over = g.chain.length > CHAIN_STEPS;
  const cur = g.chain[g.chain.length - 1];

  useEffect(() => { if (over) void mochitoDo("game", { game: "Encadena palabras" }); }, [over]);

  function choose(w: string[]) {
    if (chainKey(w) === chainKey(g.step.answer)) {
      sfx("coin");
      const chain = [...g.chain, w];
      setG({ ...g, chain, step: chainNext(w, g.r, play.level, chain.map(chainKey)) });
      setBad([]);
    } else { setBad((b) => [...b, chainKey(w)]); setMiss((m) => m + 1); sfx("sad"); }
  }
  function again() { setG(make(false)); setBad([]); setMiss(0); }

  return (
    <section aria-labelledby="g-cadena" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-cadena" className="text-3xl">Encadena palabras</h2>
      <p className="text-muted-foreground">La palabra que sigue empieza con la última sílaba de la anterior. CA-SA → SA-LA → LA-TA…</p>
      {!over && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Eslabón {g.chain.length} de {CHAIN_STEPS} · Errores: {miss}</p>
          <ol className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground" aria-label="Cadena">
            {g.chain.slice(0, -1).map((w, i) => <li key={i}>{w.join("")} →</li>)}
          </ol>
          <p className="text-2xl font-bold"><Word w={cur} hi /></p>
          <p className="text-sm">¿Cuál empieza con <b>{cur[cur.length - 1]}</b>?</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {g.step.options.map((w) => { const no = bad.includes(chainKey(w)); return <button key={chainKey(w)} type="button" disabled={no} onClick={() => choose(w)} className={cn("min-h-12 rounded-2xl border-2 px-3 text-lg font-semibold active:scale-[0.97]", no ? badCls : "border-border bg-card")}><Word w={w} /></button>; })}
          </div>
        </>
      )}
      {over ? <Result game="encadena" play={play} score={Math.max(0, 1 - miss / (CHAIN_STEPS * 1.5))} onAgain={again} onExit={onExit} detail={`Armaste una cadena de ${CHAIN_STEPS + 1} palabras: ${g.chain.map((w) => w.join("")).join(", ")}.`} /> : <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>}
    </section>
  );
}

// ---------- Haz la gráfica ----------

const KIND_ICON = [
  { I: Apple, c: "#d6453d" }, { I: Banana, c: "#e2a91a" }, { I: Cherry, c: "#c4253d" }, { I: Grape, c: "#7a4fb0" }, { I: Carrot, c: "#e0742a" }, { I: Egg, c: "#b99a6a" },
];

/** Cuenta lo que hay regado, sube las barras de la gráfica y contesta con ella. */
export function GraphGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const make = (first: boolean) => { const r = rngFor(play, first); return Array.from({ length: GRAPH_ROUNDS }, () => graphMake(r, play.level)); };
  const [list, setList] = useState<GraphRound[]>(() => make(true));
  const [k, setK] = useState(0);
  const [bars, setBars] = useState<number[]>(() => list[0].kinds.map(() => 0));
  const [checked, setChecked] = useState(false);
  const [errs, setErrs] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const over = k >= GRAPH_ROUNDS;
  const g = list[Math.min(k, GRAPH_ROUNDS - 1)];
  const graphOk = bars.every((b, i) => b === g.counts[i]);
  const nameOf = (i: number) => GRAPH_KINDS[g.kinds[i]].name;

  useEffect(() => { if (over) void mochitoDo("game", { game: "Haz la gráfica" }); }, [over]);

  function setBar(i: number, v: number) { if (checked && graphOk) return; setBars((b) => b.map((x, j) => (j === i ? (x === v ? v - 1 : v) : x))); setChecked(false); sfx("click"); }
  function check() { setChecked(true); if (bars.every((b, i) => b === g.counts[i])) sfx("coin"); else { setErrs((e) => e + 1); sfx("sad"); } }
  function answer(n: number) { if (pick !== null) return; setPick(n); sfx(n === g.answer ? "coin" : "sad"); }
  function next() {
    setScore(score + Math.max(0, 1 - errs * 0.25 - (pick === g.answer ? 0 : 0.5)));
    const nk = k + 1;
    setK(nk); setChecked(false); setErrs(0); setPick(null);
    if (nk < GRAPH_ROUNDS) setBars(list[nk].kinds.map(() => 0));
  }
  function again() { const nl = make(false); setList(nl); setK(0); setBars(nl[0].kinds.map(() => 0)); setChecked(false); setErrs(0); setPick(null); setScore(0); }

  const question = g.q.type === "mas" ? "¿De cuál hay más?" : g.q.type === "menos" ? "¿De cuál hay menos?" : `Hay más ${nameOf(g.q.a)} que ${nameOf(g.q.b)}. ¿Cuál es la diferencia?`;
  return (
    <section aria-labelledby="g-grafica" className="flex max-w-2xl flex-col gap-4">
      <h2 id="g-grafica" className="text-3xl">Haz la gráfica</h2>
      <p className="text-muted-foreground">Cuenta cada cosa y toca la barra hasta su número. Luego contesta mirando tu gráfica.</p>
      {!over && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Gráfica {k + 1} de {GRAPH_ROUNDS}</p>
          <div className="grid gap-0.5 rounded-3xl bg-[#e8f1d8] p-2 dark:bg-[#2e3a26]" style={{ gridTemplateColumns: `repeat(${GRAPH_COLS}, minmax(0, 1fr))` }} role="img" aria-label={g.kinds.map((_, i) => `${g.counts[i]} ${nameOf(i)}`).join(", ")}>
            {Array.from({ length: GRAPH_COLS * GRAPH_ROWS }, (_, cell) => { const s = g.spots.find((x) => x.cell === cell); if (!s) return <span key={cell} className="aspect-square" />; const K = KIND_ICON[g.kinds[s.kind]]; return <span key={cell} className="grid aspect-square place-items-center"><K.I className="size-3/4" style={{ color: K.c }} aria-hidden /></span>; })}
          </div>
          <div className="flex items-end justify-center gap-3 rounded-2xl border-2 border-border bg-card p-3">
            <div className="flex flex-col-reverse gap-0.5 pb-9 text-[10px] text-muted-foreground" aria-hidden>{Array.from({ length: g.top }, (_, v) => <span key={v} className="grid h-6 place-items-center">{v + 1}</span>)}</div>
            {g.kinds.map((kind, i) => {
              const K = KIND_ICON[kind];
              const wrong = checked && bars[i] !== g.counts[i];
              return (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div className="flex flex-col-reverse gap-0.5" role="group" aria-label={`Barra de ${nameOf(i)}: ${bars[i]}`}>
                    {Array.from({ length: g.top }, (_, v) => (
                      <button key={v} type="button" onClick={() => setBar(i, v + 1)} aria-label={`${nameOf(i)}: ${v + 1}`} className={cn("h-6 w-11 rounded-md border active:scale-[0.97]", v < bars[i] ? (wrong ? "border-[#c4453d] bg-[#f3b2ac]" : "border-transparent") : "border-dashed border-border bg-transparent")} style={v < bars[i] && !wrong ? { background: K.c } : undefined} />
                    ))}
                  </div>
                  <K.I className="size-7" style={{ color: K.c }} aria-label={nameOf(i)} />
                </div>
              );
            })}
          </div>
          {!(checked && graphOk) ? (
            <>
              {checked && <p className="text-sm" aria-live="polite">Las barras en rojo no cuadran. ¡Vuelve a contar!</p>}
              <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={check}>Revisar la gráfica</Button>
            </>
          ) : (
            <>
              <p className="text-lg font-semibold">{question}</p>
              <div className="flex flex-wrap gap-2">
                {g.q.type === "diferencia"
                  ? g.options.map((n) => <button key={n} type="button" disabled={pick !== null} onClick={() => answer(n)} className={cn("min-h-12 min-w-16 rounded-2xl border-2 px-3 text-lg font-semibold active:scale-[0.97]", pick !== null && n === g.answer ? okCls : pick === n ? badCls : "border-border bg-card")}>{n}</button>)
                  : g.options.map((i) => { const K = KIND_ICON[g.kinds[i]]; return <button key={i} type="button" disabled={pick !== null} onClick={() => answer(i)} aria-label={nameOf(i)} className={cn("grid size-14 place-items-center rounded-2xl border-2 active:scale-[0.97]", pick !== null && i === g.answer ? okCls : pick === i ? badCls : "border-border bg-card")}><K.I className="size-8" style={{ color: K.c }} aria-hidden /></button>; })}
              </div>
              {pick !== null && (
                <>
                  <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">{pick === g.answer ? "¡Bien leída la gráfica!" : g.q.type === "diferencia" ? `Hay ${g.counts[g.q.a]} y ${g.counts[g.q.b]}: la diferencia es ${g.answer}.` : `Eran ${nameOf(g.answer)}: mira la barra más ${g.q.type === "mas" ? "alta" : "baja"}.`}</p>
                  <Button className="h-12 w-fit rounded-2xl px-6 text-base" onClick={next}>{k + 1 < GRAPH_ROUNDS ? "Siguiente gráfica" : "Ver resultado"}</Button>
                </>
              )}
            </>
          )}
        </>
      )}
      {over ? <Result game="grafica" play={play} score={score / GRAPH_ROUNDS} onAgain={again} onExit={onExit} detail={`Hiciste las ${GRAPH_ROUNDS} gráficas.`} /> : <Button variant="outline" className="h-12 w-fit rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>}
    </section>
  );
}
