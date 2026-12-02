"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Star } from "lucide-react";
import { finishFishing, finishMagic, finishPlanet, finishRobot } from "@/lib/mochito-actions";
import { rng, shuffle } from "@/lib/game/engine";
import {
  BAITS, CARD_SUITS, CASTS, CUPS, FISHES, FISH_SPOTS, MAGIC_WORDS, PLANETS, PULL_MS, ROBOT_COLORS, ROBOT_PARTS, ROBOT_TASKS,
  biteOf, canDo, cardName, cardsOf, coinAfter, cupSwaps, deal, fishSpotsFor, gather, missionOf, planetsToday,
  type Bait, type FishId, type FishSpot, type Fishing, type Magic, type PlanetId, type Planetarium, type Robot, type RobotPart, type RobotShop, type TaskId,
} from "@/lib/mochito-extra-16";
import { sfx } from "@/lib/sfx";
import { cn } from "@/lib/utils";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
type Done = { after: number; before: number; medals: string[]; sticker: { name: string } | null } | null | undefined;
const btn = "min-h-11 rounded-2xl px-5 text-sm font-semibold active:scale-[0.97]";
const chip = (on: boolean) => cn("min-h-11 rounded-full border-2 px-4 text-sm font-semibold active:scale-[0.97]", on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card");

function doneLine(r: Done, base: string) {
  if (!r) return base;
  if (r.after > r.before) return `${base} ¡Y subí al nivel ${r.after}!`;
  if (r.medals.length) return `${base} ¡Y gané la medalla «${r.medals[0]}»!`;
  if (r.sticker) return `${base} Me gané la pegatina «${r.sticker.name}».`;
  return base;
}
function DoneToday({ text, onClose, children }: { text: string; onClose: () => void; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-3xl bg-secondary/60 px-4 py-3 text-sm">{text}</p>
      {children}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>Volver</button>
    </div>
  );
}
const steps = (labels: string[], at: number) => (
  <ol className="flex flex-wrap gap-1 text-xs" aria-label="Pasos">
    {labels.map((l, i) => <li key={l} className={cn("rounded-full px-3 py-1 font-semibold", i === at ? "bg-primary text-primary-foreground" : i < at ? "bg-[#a7d39a] text-[#1d3a1a]" : "bg-secondary/60 text-muted-foreground")}>{i + 1}. {l}</li>)}
  </ol>
);

// ── Clase de magia ──────────────────────────────────────────────────

const SWAPS = 5;
const SWAP_MS = 650;

/** Clase de magia: sigue la moneda en los cubiletes, el truco de la carta adivinada y las palabras mágicas para sacar al conejo. Un show al día. */
export function MagicScene({ day, magic, onLine, onClose }: { day: string; magic?: Magic; onLine: (s: string) => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [stars, setStars] = useState(0);
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const [swaps] = useState(() => cupSwaps(day, SWAPS));
  const [start] = useState(() => Math.floor(rng(`moneda:${day}`)() * CUPS) % CUPS);
  const [slots, setSlots] = useState([0, 1, 2]);
  const [cupPhase, setCupPhase] = useState<"ver" | "revolviendo" | "elige" | "listo">("ver");
  const [picked, setPicked] = useState<number | null>(null);

  const [deck, setDeck] = useState(() => cardsOf(day));
  const [round, setRound] = useState(0);
  const [cardOk, setCardOk] = useState<boolean | null>(null);

  const [syll] = useState(() => shuffle(MAGIC_WORDS.map((s, i) => ({ s, i })), rng(`palabras:${day}`)));
  const [said, setSaid] = useState<number[]>([]);
  const [miss, setMiss] = useState(0);

  if (magic?.last === day && step === 0 && cupPhase === "ver") return <DoneToday text="Hoy ya hicimos el show de magia. El conejo se quedó dormido en el sombrero." onClose={onClose} />;

  function shuffleCups() {
    setCupPhase("revolviendo"); sfx("click");
    let cur = [0, 1, 2];
    swaps.forEach(([a, b], i) => timers.current.push(setTimeout(() => {
      const nx = [...cur]; [nx[a], nx[b]] = [nx[b], nx[a]]; cur = nx;
      setSlots(nx);
      sfx("click");
    }, (i + 1) * SWAP_MS)));
    timers.current.push(setTimeout(() => setCupPhase("elige"), (swaps.length + 1) * SWAP_MS));
  }
  function pickCup(pos: number) {
    if (cupPhase !== "elige") return;
    setPicked(pos); setCupPhase("listo");
    const ok = slots[pos] === start && coinAfter(start, swaps) === pos;
    if (ok) { setStars((s) => s + 1); sfx("coin"); } else sfx("sad");
  }
  function pickColumn(c: number) {
    const cols = deal(deck);
    const nx = gather(cols, c);
    setDeck(nx); setRound(round + 1); sfx("click");
  }
  function cardAnswer(yes: boolean) { setCardOk(yes); if (yes) { setStars((s) => s + 1); sfx("coin"); } else sfx("sad"); }
  function say(k: number) {
    if (said.includes(k)) return;
    const want = MAGIC_WORDS[said.length];
    if (syll[k].s !== want) { setMiss(miss + 1); setSaid([]); sfx("sad"); return; }
    const nx = [...said, k];
    setSaid(nx); sfx("click");
    if (nx.length === MAGIC_WORDS.length && !sent.current) {
      sent.current = true;
      const total = stars + (miss === 0 ? 1 : 0);
      setStars(total); setStep(3); sfx("success");
      void finishMagic(total).then((r) => { setCoins(r?.coins ?? 0); onLine(doneLine(r, total === 3 ? "¡Show perfecto! Me aplaudieron de pie." : "¡Qué buen show de magia!")); });
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {steps(["Cubiletes", "La carta", "El conejo"], step)}
      {step === 0 && (
        <>
          <p className="text-sm">{cupPhase === "ver" ? "La moneda está debajo de este vaso. ¡Fíjate bien!" : cupPhase === "revolviendo" ? "Revolviendo…" : cupPhase === "elige" ? "¿Debajo de cuál quedó la moneda?" : slots[picked!] === start ? "¡La encontraste! Una estrella." : "¡Ups! Estaba en otro vaso."}</p>
          <div className="relative mx-auto h-32 w-full max-w-xs">
            {[0, 1, 2].map((cup) => {
              const pos = slots.indexOf(cup);
              const showCoin = (cupPhase === "ver" || cupPhase === "listo") && cup === start;
              return (
                <motion.button key={cup} type="button" disabled={cupPhase !== "elige"} onClick={() => pickCup(pos)} aria-label={`Vaso ${pos + 1}`}
                  className="absolute bottom-0 flex h-28 w-1/3 flex-col items-center justify-end" initial={false} animate={{ transform: `translateX(${pos * 100}%)` }} transition={{ duration: reduce ? 0 : 0.45, ease: EASE_OUT }} style={{ left: 0 }}>
                  <motion.svg viewBox="0 0 60 70" className="h-24" initial={false} animate={{ transform: showCoin ? "translateY(-18px)" : "translateY(0px)" }} transition={{ duration: 0.3, ease: EASE_OUT }} aria-hidden>
                    <path d="M8 66 L14 6 H46 L52 66 Z" fill="#c0563a" stroke="#7a2f1e" strokeWidth="2" />
                    <rect x="12" y="20" width="36" height="6" fill="#f6c744" />
                  </motion.svg>
                  {showCoin && <span className="absolute bottom-0 block size-5 rounded-full border-2 border-[#c99a1e] bg-[#f6c744]" aria-label="Moneda" />}
                </motion.button>
              );
            })}
          </div>
          {cupPhase === "ver" && <button type="button" onClick={shuffleCups} className={cn(btn, "self-start bg-primary text-primary-foreground")}>¡Revolver!</button>}
          {cupPhase === "listo" && <button type="button" onClick={() => { setStep(1); onLine("Ahora el truco de la carta: escoge una en secreto."); }} className={cn(btn, "self-start bg-primary text-primary-foreground")}>Siguiente truco</button>}
        </>
      )}
      {step === 1 && (
        <>
          <p className="text-sm">{round < 2 ? (round === 0 ? "Escoge una carta en secreto y no me digas cuál. Solo toca la columna donde está." : "Las revolví. ¿En qué columna quedó tu carta ahora?") : cardOk === null ? "Abracadabra… ¡tu carta es esta!" : cardOk ? "¡Lo sabía! Una estrella." : "Mmm, el truco falló. ¡Pasa en las mejores familias!"}</p>
          {round < 2 ? (
            <div className="grid grid-cols-3 gap-2">
              {deal(deck).map((col, c) => (
                <button key={c} type="button" onClick={() => pickColumn(c)} className="flex flex-col items-center gap-1 rounded-2xl bg-secondary/60 p-2 active:scale-[0.97]" aria-label={`Columna ${c + 1}: ${col.map(cardName).join(", ")}`}>
                  {col.map((n) => <span key={n} className="grid h-12 w-10 place-items-center rounded-lg border bg-card text-lg font-bold" style={{ color: CARD_SUITS[n % 2] }}>{cardName(n)}</span>)}
                </button>
              ))}
            </div>
          ) : (
            <>
              <motion.span initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "scale(0.95) rotate(-6deg)" }} animate={{ opacity: 1, transform: "scale(1) rotate(0deg)" }} transition={{ duration: 0.4, ease: EASE_OUT }} className="mx-auto grid h-28 w-20 place-items-center rounded-xl border-2 bg-card text-4xl font-bold" style={{ color: CARD_SUITS[deck[4] % 2] }}>{cardName(deck[4])}</motion.span>
              {cardOk === null ? (
                <div className="flex gap-2"><button type="button" onClick={() => cardAnswer(true)} className={cn(btn, "bg-primary text-primary-foreground")}>¡Sí, es esa!</button><button type="button" onClick={() => cardAnswer(false)} className={cn(btn, "bg-secondary")}>No era</button></div>
              ) : <button type="button" onClick={() => { setStep(2); onLine("Último truco: di las palabras mágicas para sacar al conejo."); }} className={cn(btn, "self-start bg-primary text-primary-foreground")}>Siguiente truco</button>}
            </>
          )}
        </>
      )}
      {step >= 2 && (
        <>
          <p className="text-sm">{step === 2 ? "Toca las sílabas en orden para decir la palabra mágica: «A·BRA·CA·DA·BRA»." : `¡Salió el conejo! Ganaste ${stars} de 3 estrellas y ${coins} monedas.`}</p>
          <div className="relative mx-auto h-28 w-32">
            {step === 3 && <motion.svg viewBox="0 0 60 60" className="absolute left-1/2 top-0 h-16 -translate-x-1/2" initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(30px)" }} animate={{ opacity: 1, transform: "translateY(0px)" }} transition={{ duration: 0.5, ease: EASE_OUT }} aria-label="Conejo">
              <ellipse cx="22" cy="14" rx="5" ry="13" fill="#fff" stroke="#9a948a" /><ellipse cx="38" cy="14" rx="5" ry="13" fill="#fff" stroke="#9a948a" />
              <circle cx="30" cy="38" r="16" fill="#fff" stroke="#9a948a" /><circle cx="24" cy="35" r="2" fill="#2b2622" /><circle cx="36" cy="35" r="2" fill="#2b2622" /><circle cx="30" cy="42" r="2" fill="#ef7fa6" />
            </motion.svg>}
            <svg viewBox="0 0 80 50" className="absolute bottom-0 left-1/2 h-16 -translate-x-1/2" aria-hidden><rect x="16" y="8" width="48" height="38" rx="3" fill="#2b2b3a" /><ellipse cx="40" cy="8" rx="34" ry="6" fill="#2b2b3a" /><rect x="16" y="30" width="48" height="6" fill="#d6453d" /></svg>
          </div>
          {step === 2 && (
            <>
              <p className="text-center font-heading text-2xl tracking-widest" aria-live="polite">{said.map((k) => syll[k].s).join("·") || "…"}</p>
              <div className="flex flex-wrap justify-center gap-2">
                {syll.map((x, k) => <button key={k} type="button" disabled={said.includes(k)} onClick={() => say(k)} className={cn(chip(false), "min-w-16 text-lg disabled:opacity-40")}>{x.s}</button>)}
              </div>
              {miss > 0 && <p className="text-center text-xs text-muted-foreground">Se equivocó el orden y empezamos otra vez ({miss}).</p>}
            </>
          )}
        </>
      )}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{step === 3 ? "Volver" : "Salir"}</button>
    </div>
  );
}

// ── Taller de robots ────────────────────────────────────────────────

export function RobotArt({ r, wave }: { r: Robot; wave?: boolean }) {
  const c = ROBOT_COLORS[r.color];
  const ink = "#3a3a44";
  return (
    <svg viewBox="0 0 100 120" className="h-full w-full" aria-hidden>
      {r.cabeza === "antena" && <><path d="M50 14 V4" stroke={ink} strokeWidth="2" /><circle cx="50" cy="4" r="4" fill="#f6c744" /></>}
      {r.cabeza === "redonda" ? <circle cx="50" cy="30" r="17" fill={c} stroke={ink} strokeWidth="2" /> : <rect x="33" y="14" width="34" height="32" rx="4" fill={c} stroke={ink} strokeWidth="2" />}
      <circle cx="43" cy="29" r="4" fill="#fff" /><circle cx="57" cy="29" r="4" fill="#fff" /><circle cx="43" cy="29" r="2" fill={ink} /><circle cx="57" cy="29" r="2" fill={ink} />
      <rect x="44" y="37" width="12" height="3" rx="1.5" fill={ink} />
      <rect x="30" y="48" width="40" height="36" rx="5" fill={c} stroke={ink} strokeWidth="2" />
      <rect x="40" y="56" width="20" height="12" rx="2" fill="#dfe6ec" /><circle cx="45" cy="62" r="2" fill="#d6453d" /><circle cx="55" cy="62" r="2" fill="#4a9a5b" />
      {r.brazos === "resortes" ? <><path d="M30 56 l-4 3 l6 3 l-6 3 l6 3 l-6 3 l4 3" stroke={ink} strokeWidth="2" fill="none" /><path d="M70 56 l4 3 l-6 3 l6 3 l-6 3 l6 3 l-4 3" stroke={ink} strokeWidth="2" fill="none" /></>
        : <><path d="M30 56 L20 72" stroke={ink} strokeWidth="4" strokeLinecap="round" /><path d={wave ? "M70 56 L82 42" : "M70 56 L80 72"} stroke={ink} strokeWidth="4" strokeLinecap="round" /></>}
      {r.brazos === "pinzas" && <><path d="M16 76 l4 -4 l4 4 M76 76 l4 -4 l4 4" stroke={ink} strokeWidth="2.5" fill="none" /></>}
      {r.brazos === "manos" && <><circle cx="20" cy="74" r="4" fill="#f4e3c3" stroke={ink} /><circle cx={wave ? 83 : 80} cy={wave ? 40 : 74} r="4" fill="#f4e3c3" stroke={ink} /></>}
      {r.pies === "ruedas" && <><circle cx="38" cy="96" r="9" fill={ink} /><circle cx="62" cy="96" r="9" fill={ink} /><circle cx="38" cy="96" r="3" fill="#9aa7b4" /><circle cx="62" cy="96" r="3" fill="#9aa7b4" /></>}
      {r.pies === "orugas" && <><rect x="26" y="88" width="48" height="16" rx="8" fill={ink} />{[32, 41, 50, 59, 68].map((x) => <circle key={x} cx={x} cy="96" r="2.5" fill="#9aa7b4" />)}</>}
      {r.pies === "patas" && <><rect x="36" y="84" width="7" height="20" fill={ink} /><rect x="57" y="84" width="7" height="20" fill={ink} /><rect x="31" y="102" width="14" height="5" rx="2" fill={ink} /><rect x="55" y="102" width="14" height="5" rx="2" fill={ink} /></>}
    </svg>
  );
}

/** Taller de robots: arma un robot con las piezas que necesita la misión, pon las tareas en orden y enciéndelo. Uno al día. */
export function RobotScene({ day, shop, onLine, onClose }: { day: string; shop?: RobotShop; onLine: (s: string) => void; onClose: () => void }) {
  const [mission] = useState(() => missionOf(day));
  const [robot, setRobot] = useState<Robot>({ cabeza: "cuadrada", brazos: "manos", pies: "ruedas", color: 0 });
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [prog, setProg] = useState<TaskId[]>([]);
  const [opts] = useState(() => shuffle([...mission], rng(`orden-robot:${day}`)));
  const [run, setRun] = useState<{ i: number; ok: boolean[] } | null>(null);
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const shelf = shop?.shelf ?? [];

  if (shop?.last === day && step === 0) return <DoneToday text="Hoy ya armamos un robot. Sigue dando vueltas por la casa." onClose={onClose}><RobotShelf list={shelf} /></DoneToday>;

  const task = (id: TaskId) => ROBOT_TASKS.find((t) => t.id === id)!;
  function power() {
    const ok = prog.map((t, i) => t === mission[i] && canDo(robot, t));
    setStep(2); setRun({ i: -1, ok }); sfx("click");
    ok.forEach((g, i) => timers.current.push(setTimeout(() => { setRun({ i, ok }); sfx(g ? "coin" : "sad"); }, (i + 1) * 900)));
    timers.current.push(setTimeout(() => {
      if (sent.current) return;
      sent.current = true;
      const n = ok.filter(Boolean).length;
      void finishRobot(robot, n).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, n === 3 ? "¡Misión cumplida! Mi robot es un campeón." : "¡Bip bop! Algo hizo, algo no. ¡Así se aprende!")); });
    }, (ok.length + 1) * 900));
  }
  const done = run && run.i >= mission.length - 1;

  return (
    <div className="flex flex-col gap-3">
      {steps(["Armar", "Programar", "Encender"], step)}
      <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm"><span className="font-semibold">Misión de hoy:</span> {mission.map((t, i) => `${i + 1}) ${task(t).name.toLowerCase()}`).join(", ")}.</p>
      <div className="flex items-center gap-3">
        <span className="block size-32 shrink-0 rounded-3xl bg-[#e6ecf0] p-2 dark:bg-[#3a4450]"><RobotArt r={robot} wave={!!run && run.i >= 0 && prog[run.i] === "saludar" && run.ok[run.i]} /></span>
        {step === 2 && run && (
          <ol className="flex flex-col gap-1 text-sm" aria-live="polite">
            {prog.map((t, i) => <li key={t} className={cn("rounded-xl px-2 py-1", i > run.i ? "text-muted-foreground" : run.ok[i] ? "bg-[#a7d39a] text-[#1d3a1a]" : "bg-[#f3b2ac] text-[#5a1d18]")}>{i + 1}. {task(t).name}{i <= run.i && !run.ok[i] ? ` — ${t !== mission[i] ? "no era su turno" : task(t).why}` : ""}</li>)}
          </ol>
        )}
      </div>
      {step === 0 && (
        <>
          {(Object.keys(ROBOT_PARTS) as RobotPart[]).map((part) => (
            <div key={part} className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label={part}>
              <span className="w-16 text-xs font-semibold capitalize">{part}</span>
              {ROBOT_PARTS[part].map((o) => <button key={o.id} type="button" role="radio" aria-checked={robot[part] === o.id} onClick={() => { setRobot({ ...robot, [part]: o.id }); sfx("click"); }} className={chip(robot[part] === o.id)}>{o.name}</button>)}
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Color">
            <span className="w-16 text-xs font-semibold">Color</span>
            {ROBOT_COLORS.map((c, i) => <button key={c} type="button" role="radio" aria-checked={robot.color === i} aria-label={`Color ${i + 1}`} onClick={() => setRobot({ ...robot, color: i })} className={cn("size-11 rounded-full border-4 active:scale-[0.97]", robot.color === i ? "border-primary" : "border-border")} style={{ background: c }} />)}
          </div>
          <p className="text-xs text-muted-foreground">Piensa qué piezas necesita para cada tarea de la misión.</p>
          <button type="button" onClick={() => { setStep(1); sfx("click"); }} className={cn(btn, "self-start bg-primary text-primary-foreground")}>Ya está armado</button>
        </>
      )}
      {step === 1 && (
        <>
          <p className="text-sm">Toca las órdenes en el orden de la misión.</p>
          <ol className="flex flex-col gap-1">{[0, 1, 2].map((i) => <li key={i} className={cn("rounded-2xl px-3 py-2 text-sm", prog[i] ? "bg-card font-semibold" : "bg-secondary/60 text-muted-foreground")}>{i + 1}. {prog[i] ? task(prog[i]).name : "…"}</li>)}</ol>
          <div className="flex flex-wrap gap-2">{opts.filter((t) => !prog.includes(t)).map((t) => <button key={t} type="button" onClick={() => { setProg([...prog, t]); sfx("click"); }} className={chip(false)}>{task(t).name}</button>)}</div>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={!prog.length} onClick={() => setProg([])} className={cn(btn, "bg-secondary disabled:opacity-50")}>Borrar</button>
            <button type="button" disabled={prog.length < 3} onClick={power} className={cn(btn, "bg-primary text-primary-foreground disabled:opacity-50")}>¡Encender!</button>
          </div>
        </>
      )}
      {done && <><p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm">Cumplió {run!.ok.filter(Boolean).length} de 3 tareas. Ganaste {coins} monedas.</p><RobotShelf list={shop?.last === day ? shelf : [...shelf, robot].slice(-6)} /></>}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{done ? "Volver" : "Salir"}</button>
    </div>
  );
}
function RobotShelf({ list }: { list: Robot[] }) {
  return (
    <section aria-labelledby="robots" className="flex flex-col gap-2">
      <h3 id="robots" className="text-sm font-semibold">Mis robots <span className="font-normal text-muted-foreground">({list.length})</span></h3>
      {list.length ? <ul className="grid grid-cols-6 gap-1 rounded-2xl border-b-8 border-[#8a5a2e] bg-[#efe6da] p-2 dark:bg-[#5a4a3e]">{list.map((r, i) => <li key={i} className="aspect-[5/6]"><RobotArt r={r} /></li>)}</ul> : <p className="text-sm text-muted-foreground">Todavía no hay robots.</p>}
    </section>
  );
}

// ── Día de pesca ────────────────────────────────────────────────────

function FishArt({ id }: { id: FishId }) {
  const f = FISHES.find((x) => x.id === id)!;
  return (
    <svg viewBox="0 0 60 30" className="h-full w-full" aria-hidden>
      <path d="M44 15 L58 5 V25 Z" fill={f.color} stroke="#3a3a44" strokeWidth="1" />
      <ellipse cx="26" cy="15" rx="22" ry="11" fill={f.color} stroke="#3a3a44" strokeWidth="1" />
      {id === "bagre" && <path d="M6 16 q-5 4 -4 9 M6 14 q-5 -4 -4 -9" stroke="#3a3a44" fill="none" />}
      {id === "trucha" && [14, 22, 30].map((x) => <circle key={x} cx={x} cy={12} r="1.4" fill="#3a3a44" />)}
      <circle cx="12" cy="12" r="2.2" fill="#2b2622" /><path d="M22 6 q4 9 0 18" stroke="rgba(0,0,0,.25)" fill="none" />
    </svg>
  );
}
function FishBook({ best }: { best: Partial<Record<FishId, number>> }) {
  const n = FISHES.filter((f) => (best[f.id] ?? 0) > 0).length;
  return (
    <section aria-labelledby="libreta" className="flex flex-col gap-2">
      <h3 id="libreta" className="text-sm font-semibold">Libreta de peces <span className="font-normal text-muted-foreground">({n} de {FISHES.length})</span></h3>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {FISHES.map((f) => { const b = best[f.id] ?? 0; return (
          <li key={f.id} className={cn("flex items-center gap-2 rounded-2xl p-2 text-xs", b ? "bg-card" : "bg-secondary/60 text-muted-foreground")}>
            <span className={cn("block h-6 w-12 shrink-0", !b && "opacity-30 grayscale")}><FishArt id={f.id} /></span>
            <span><span className="block font-semibold">{b ? f.name : "¿?"}</span>{b ? `Récord: ${b} cm` : `Se pesca en: ${fishSpotsFor(f.id).join(" o ").toLowerCase()}`}</span>
          </li>
        ); })}
      </ul>
    </section>
  );
}

/** Día de pesca: escoge lugar y carnada, espera que pique y jala a tiempo. Tres lanzadas al día. */
export function FishingScene({ day, fishing, onLine, onClose }: { day: string; fishing?: Fishing; onLine: (s: string) => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [spot, setSpot] = useState<FishSpot>("muelle");
  const [bait, setBait] = useState<Bait>("lombriz");
  const [cast, setCast] = useState(0);
  const [phase, setPhase] = useState<"listo" | "espera" | "pico" | "fin">("listo");
  const [caught, setCaught] = useState<{ id: FishId; size: number }[]>([]);
  const [msg, setMsg] = useState("Escoge dónde pescar y qué carnada usar.");
  const [coins, setCoins] = useState(0);
  const [over, setOver] = useState(false);
  const sent = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const bite = useRef<ReturnType<typeof biteOf> | null>(null);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const best = { ...fishing?.best };
  if (over && fishing?.last !== day) for (const c of caught) best[c.id] = Math.max(best[c.id] ?? 0, c.size);

  if (fishing?.last === day && cast === 0 && !over) return <DoneToday text="Hoy ya fuimos de pesca. La cubeta huele a lago." onClose={onClose}><FishBook best={best} /></DoneToday>;

  function finish(list: typeof caught) {
    if (sent.current) return;
    sent.current = true;
    setOver(true);
    void finishFishing(list).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, list.length ? "¡Qué buena pesca! Los regresamos al agua para que crezcan." : "Hoy no picó nada, pero qué rico se estuvo.")); });
  }
  function next(list: typeof caught) {
    const n = cast + 1;
    setCast(n);
    if (n >= CASTS) { setPhase("fin"); finish(list); } else setPhase("listo");
  }
  function throwLine() {
    timers.current.forEach(clearTimeout);
    const b = biteOf(day, cast, spot, bait);
    bite.current = b;
    setPhase("espera"); setMsg("Shhh… a esperar que pique."); sfx("click");
    timers.current.push(setTimeout(() => { setPhase("pico"); setMsg("¡Picó! ¡Jala ya!"); sfx("door"); }, b.wait));
    timers.current.push(setTimeout(() => { setMsg("¡Se escapó! Había que jalar más rápido."); sfx("sad"); next(caught); }, b.wait + PULL_MS));
  }
  function pull() {
    timers.current.forEach(clearTimeout);
    if (phase === "espera") { setMsg("¡Muy pronto! El pez se asustó."); sfx("sad"); next(caught); return; }
    if (phase !== "pico" || !bite.current) return;
    const c = { id: bite.current.id as FishId, size: bite.current.size };
    const list = [...caught, c];
    setCaught(list);
    const f = FISHES.find((x) => x.id === c.id)!;
    setMsg(`¡Sacaste un${f.name === "Mojarra" || f.name === "Tilapia" || f.name === "Carpa" || f.name === "Trucha" ? "a" : ""} ${f.name.toLowerCase()} de ${c.size} cm!`); sfx("coin");
    next(list);
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-semibold" aria-live="polite">Lanzada {Math.min(cast + 1, CASTS)} de {CASTS} · Peces: {caught.length}</p>
      <div className="relative h-36 overflow-hidden rounded-3xl bg-[#7cc6f2] dark:bg-[#2c5f86]">
        <div className="absolute inset-x-0 top-0 h-1/3 bg-[#bfe3f6] dark:bg-[#3c6f96]" />
        {(phase === "espera" || phase === "pico") && (
          <motion.span className="absolute left-1/2 top-[38%] block size-5 rounded-full border-2 border-white bg-[#d6453d]" animate={phase === "pico" && !reduce ? { transform: ["translateY(0px)", "translateY(10px)", "translateY(0px)"] } : { transform: "translateY(0px)" }} transition={{ duration: 0.3, repeat: phase === "pico" ? Infinity : 0, ease: EASE_OUT }} aria-label="Corcho" />
        )}
        {caught.length > 0 && <span className="absolute bottom-2 right-3 flex gap-1">{caught.map((c, i) => <span key={i} className="block h-6 w-12"><FishArt id={c.id} /></span>)}</span>}
      </div>
      <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">{over ? `${msg} Terminó el día: ${caught.length} ${caught.length === 1 ? "pez" : "peces"}. Ganaste ${coins} monedas.` : msg}</p>
      {phase === "listo" && (
        <>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Dónde pescar">{FISH_SPOTS.map((s) => <button key={s.id} type="button" role="radio" aria-checked={spot === s.id} onClick={() => setSpot(s.id)} className={chip(spot === s.id)}>{s.name}</button>)}</div>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Carnada">{BAITS.map((b) => <button key={b.id} type="button" role="radio" aria-checked={bait === b.id} onClick={() => setBait(b.id)} className={chip(bait === b.id)}>{b.name}</button>)}</div>
          <button type="button" onClick={throwLine} className={cn(btn, "self-start bg-primary text-primary-foreground")}>Lanzar el anzuelo</button>
        </>
      )}
      {(phase === "espera" || phase === "pico") && <button type="button" onClick={pull} className="min-h-14 rounded-3xl bg-primary px-6 text-lg font-bold text-primary-foreground active:scale-[0.97]">¡Jala!</button>}
      {over && <FishBook best={best} />}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{over ? "Volver" : "Salir"}</button>
    </div>
  );
}

// ── Planetario ──────────────────────────────────────────────────────

function PlanetArt({ id, size = 64 }: { id: PlanetId; size?: number }) {
  const p = PLANETS.find((x) => x.id === id)!;
  const r = 10 + p.r;
  return (
    <svg viewBox="0 0 80 80" width={size} height={size} aria-hidden>
      {id === "saturno" && <ellipse cx="40" cy="40" rx={r + 14} ry="6" fill="none" stroke="#c9b06a" strokeWidth="3" />}
      <circle cx="40" cy="40" r={r} fill={p.color} />
      {id === "tierra" && <path d="M30 32 q6 -6 12 0 q4 4 0 8 q-6 2 -10 -2z M44 48 q6 -2 8 4 q-4 4 -8 0z" fill="#4a9a5b" />}
      {id === "jupiter" && [-8, 0, 8].map((d) => <rect key={d} x={40 - r} y={38 + d} width={2 * r} height="3" fill="rgba(140,80,40,.4)" />)}
      {id === "marte" && <circle cx="34" cy="36" r="3" fill="rgba(120,40,20,.4)" />}
      <circle cx={40 - r * 0.35} cy={40 - r * 0.35} r={r * 0.25} fill="rgba(255,255,255,.25)" />
    </svg>
  );
}

/** Planetario: tres planetas por visita, con un dato y una pregunta cada uno. Una visita al día. */
export function PlanetScene({ day, planet, onLine, onClose }: { day: string; planet?: Planetarium; onLine: (s: string) => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [list] = useState(() => planetsToday(day, planet?.seen));
  const [k, setK] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const [fin, setFin] = useState(false);
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);
  const seen = { ...planet?.seen };
  if (fin && planet?.last !== day) for (const p of list) seen[p.id] = (seen[p.id] ?? 0) + 1;

  if (planet?.last === day && k === 0 && !fin) return <DoneToday text="Hoy ya fuimos al planetario. Todavía veo estrellitas." onClose={onClose}><Orbit seen={seen} /></DoneToday>;

  const p = list[k];
  const options = shuffle([...p.a], rng(`resp:${day}:${p.id}`));
  function answer(o: string) { if (pick) return; setPick(o); if (o === p.a[0]) { setRight(right + 1); sfx("coin"); } else sfx("sad"); }
  function next() {
    if (k + 1 < list.length) { setK(k + 1); setPick(null); return; }
    if (sent.current) return;
    sent.current = true;
    setFin(true);
    void finishPlanet(list.map((x) => x.id), right).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, "¡Qué viaje! El espacio es enorme.")); });
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="relative flex min-h-40 flex-col items-center justify-center gap-2 overflow-hidden rounded-3xl bg-[#141a3a] p-4 text-white">
        {Array.from({ length: 24 }, (_, i) => <span key={i} className="absolute block size-0.5 rounded-full bg-white" style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%`, opacity: 0.4 + ((i * 7) % 6) / 10 }} aria-hidden />)}
        {!fin ? (
          <motion.div key={p.id} initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "scale(0.95)" }} animate={{ opacity: 1, transform: "scale(1)" }} transition={{ duration: 0.5, ease: EASE_OUT }} className="relative flex flex-col items-center gap-1">
            <PlanetArt id={p.id} size={96} />
            <p className="font-heading text-xl">{p.name}</p>
            <p className="max-w-xs text-center text-sm opacity-90">{p.fact}</p>
          </motion.div>
        ) : <p className="relative text-center">¡Fin del recorrido! Acertaste {right} de {list.length}. Ganaste {coins} monedas.</p>}
      </div>
      {!fin && (
        <>
          <p className="text-sm font-semibold">Planeta {k + 1} de {list.length}: {p.q}</p>
          <div className="flex flex-wrap gap-2">{options.map((o) => <button key={o} type="button" disabled={!!pick} onClick={() => answer(o)} className={cn("min-h-11 rounded-full border-2 px-4 text-sm font-semibold active:scale-[0.97]", pick && o === p.a[0] ? "border-[#2f7a3e] bg-[#a7d39a] text-[#1d3a1a]" : pick === o ? "border-[#c4453d] bg-[#f3b2ac] text-[#5a1d18]" : "border-border bg-card")}>{o}</button>)}</div>
          {pick && <button type="button" onClick={next} className={cn(btn, "self-start bg-primary text-primary-foreground")}>{k + 1 < list.length ? "Siguiente planeta" : "Terminar el viaje"}</button>}
        </>
      )}
      {fin && <Orbit seen={seen} />}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{fin ? "Volver" : "Salir"}</button>
    </div>
  );
}
function Orbit({ seen }: { seen: Partial<Record<PlanetId, number>> }) {
  const n = PLANETS.filter((p) => (seen[p.id] ?? 0) > 0).length;
  return (
    <section aria-labelledby="sistema" className="flex flex-col gap-2">
      <h3 id="sistema" className="flex items-center gap-1 text-sm font-semibold"><Star className="size-4 text-primary" aria-hidden /> Mi sistema solar <span className="font-normal text-muted-foreground">({n} de {PLANETS.length})</span></h3>
      <ul className="grid grid-cols-4 gap-2 sm:grid-cols-8">
        {PLANETS.map((p) => { const on = (seen[p.id] ?? 0) > 0; return <li key={p.id} className={cn("flex flex-col items-center gap-1 rounded-2xl p-1 text-center text-[11px] font-semibold", on ? "bg-card" : "bg-secondary/60 text-muted-foreground")}><span className={cn(!on && "opacity-25 grayscale")}><PlanetArt id={p.id} size={40} /></span>{on ? p.name : "?"}</li>; })}
      </ul>
    </section>
  );
}
