"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { DressedImage } from "@/components/dressed-image";
import { MochitoFigure } from "@/components/mochito-figure";
import { rng, shuffle } from "@/lib/game/engine";
import { finishBike, finishBirdhouse, finishDance, finishIceCream } from "@/lib/mochito-actions";
import {
  BEAT_MS, BIKE_ACTIONS, BIKE_SPOTS, BIKE_STOPS, BIRDS, BOARDS, BRANCHES, CONTAINERS, DANCES, FLAVORS, HOUSE_COLORS, ICE_ORDERS, ICE_TOPS, MELT_MS, MOVES,
  bikeRoute, birdsFor, danceOf, iceOk, iceOrdersOf,
  type Bike, type BikeAction, type BikeSpot, type BirdId, type Birdhouse, type Branch, type Container, type Dance, type Flavor, type HouseColor, type IceShop, type IceTop, type Move,
} from "@/lib/mochito-extra-15";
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

function useClock(on: boolean) {
  const [t, setT] = useState(0);
  const start = useRef(0);
  useEffect(() => {
    if (!on) return;
    start.current = performance.now();
    let id = 0;
    const tick = () => { setT(performance.now() - start.current); id = requestAnimationFrame(tick); };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [on]);
  return on ? t : 0;
}

const steps = (labels: string[], at: number) => (
  <ol className="flex flex-wrap gap-1 text-xs" aria-label="Pasos">
    {labels.map((l, i) => <li key={l} className={cn("rounded-full px-3 py-1 font-semibold", i === at ? "bg-primary text-primary-foreground" : i < at ? "bg-[#a7d39a] text-[#1d3a1a]" : "bg-secondary/60 text-muted-foreground")}>{i + 1}. {l}</li>)}
  </ol>
);
const listOf = (a: string[]) => (a.length <= 1 ? a.join("") : `${a.slice(0, -1).join(", ")} y ${a[a.length - 1]}`);

// ── Heladería ───────────────────────────────────────────────────────

function IceArt({ cup, scoops, top, melt }: { cup: Container | null; scoops: Flavor[]; top: IceTop | null; melt: number }) {
  const color = (f: Flavor) => FLAVORS.find((x) => x.id === f)!.color;
  const base = 118;
  const topY = base - 10 - scoops.length * 22;
  return (
    <svg viewBox="0 0 100 160" className="h-full w-full" aria-hidden>
      {scoops.map((f, i) => <circle key={i} cx="50" cy={base - 12 - i * 22} r="19" fill={color(f)} stroke="rgb(0 0 0 / 0.2)" strokeWidth="1" />)}
      {melt > 0 && scoops.length > 0 && <path d={`M34 ${base - 6} q2 ${8 + melt * 14} 5 0 M58 ${base - 6} q2 ${6 + melt * 18} 5 0`} stroke={color(scoops[0])} strokeWidth="4" strokeLinecap="round" fill="none" />}
      {top === "chispas" && scoops.length > 0 && [[-8, -4], [6, -8], [-2, 2], [10, 0], [-10, 6], [4, 6]].map(([x, y], i) => <rect key={i} x={50 + x} y={topY + 8 + y} width="5" height="2" rx="1" fill={["#d6453d", "#3f74c4", "#f6c744", "#4a9a5b", "#8a63c9", "#ef7fa6"][i]} transform={`rotate(${i * 37} ${52 + x} ${topY + 9 + y})`} />)}
      {top === "cereza" && scoops.length > 0 && <><circle cx="50" cy={topY - 2} r="6" fill="#c0263a" /><path d={`M50 ${topY - 8} q4 -8 10 -10`} stroke="#4a9a5b" strokeWidth="1.6" fill="none" /></>}
      {cup === "cono" && <path d={`M30 ${base - 6} L70 ${base - 6} L50 156 Z`} fill="#e0a84a" stroke="#a06a2a" strokeWidth="1.5" />}
      {cup === "cono" && <path d={`M36 ${base + 4} L64 ${base + 4} M40 ${base + 18} L60 ${base + 18} M44 ${base + 32} L56 ${base + 32}`} stroke="#a06a2a" strokeWidth="1" />}
      {cup === "vaso" && <path d={`M26 ${base - 6} H74 L68 150 H32 Z`} fill="#f4efe6" stroke="#8a8478" strokeWidth="1.5" />}
      {cup === "vaso" && <path d={`M30 ${base + 10} H70`} stroke="#ef7fa6" strokeWidth="4" />}
    </svg>
  );
}
const flavorName = (f: Flavor) => FLAVORS.find((x) => x.id === f)!.name.toLowerCase();
const topText = (t: IceTop) => (t === "nada" ? "sin nada encima" : t === "chispas" ? "con chispas" : "con una cereza");

/** Heladería: tres clientes, helado como lo pidieron (bolas en orden) antes de que se derrita. Un turno al día. */
export function IceCreamScene({ day, shop, onLine, onClose }: { day: string; shop?: IceShop; onLine: (s: string) => void; onClose: () => void }) {
  const [orders] = useState(() => iceOrdersOf(day));
  const [k, setK] = useState(0);
  const [cup, setCup] = useState<Container | null>(null);
  const [scoops, setScoops] = useState<Flavor[]>([]);
  const [top, setTop] = useState<IceTop | null>(null);
  const [served, setServed] = useState<{ ok: boolean; cold: boolean } | null>(null);
  const [right, setRight] = useState(0);
  const [cold, setCold] = useState(0);
  const [fin, setFin] = useState(false);
  const [coins, setCoins] = useState(0);
  const t = useClock(!served && !fin && shop?.last !== day);
  const tRef = useRef(0);
  useEffect(() => { tRef.current = t; }, [t]);
  const sent = useRef(false);

  if (shop?.last === day && k === 0 && !served && !fin) return <DoneToday text="Hoy ya atendimos la heladería. Me tocó lamer la cuchara de probar." onClose={onClose} />;

  const o = orders[k];
  const melt = Math.min(1, t / MELT_MS);
  const meltNow = served ? 0 : Math.max(0, (t - MELT_MS * 0.6) / (MELT_MS * 0.4));
  function serve() {
    const ok = iceOk(o, cup, scoops, top), c = tRef.current < MELT_MS;
    setServed({ ok, cold: c });
    if (ok) setRight((r) => r + 1);
    if (c) setCold((x) => x + 1);
    sfx(ok && c ? "coin" : "sad");
  }
  function next() {
    if (k + 1 < ICE_ORDERS) { setK(k + 1); setCup(null); setScoops([]); setTop(null); setServed(null); return; }
    if (sent.current) return;
    sent.current = true;
    setFin(true);
    void finishIceCream(right, cold).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, right === 3 && cold === 3 ? "¡Ni una gota se cayó! Somos los mejores heladeros." : "¡Qué fresquita estuvo la heladería!")); });
  }

  return (
    <div className="flex flex-col gap-3">
      {!fin ? (
        <>
          <div className="flex items-center gap-3">
            <span className="block h-20 shrink-0"><DressedImage char={o.who} className="h-full" alt="Cliente" /></span>
            <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm">
              Pedido {k + 1} de {ICE_ORDERS}: «Quiero un {o.cup} de {listOf(o.scoops.map(flavorName))}, {topText(o.top)}».{o.scoops.length > 1 ? " Las bolas van en ese orden, de abajo para arriba." : ""}
            </p>
          </div>
          <div className="flex items-end gap-3">
            <div className="h-44 w-28 shrink-0"><IceArt cup={cup} scoops={scoops} top={top} melt={meltNow} /></div>
            {!served && (
              <div className="flex flex-1 flex-col gap-1">
                <p className="text-xs font-semibold">Se derrite en…</p>
                <div className="h-3 overflow-hidden rounded-full bg-secondary" role="progressbar" aria-label="Cuánto falta para que se derrita" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(melt * 100)}>
                  <div className="h-full origin-left rounded-full" style={{ transform: `scaleX(${1 - melt})`, background: melt > 0.7 ? "#d6453d" : "#7cc6f2" }} />
                </div>
              </div>
            )}
          </div>
          {!served ? (
            <>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="¿Cono o vaso?">
                {CONTAINERS.map((c) => <button key={c.id} type="button" role="radio" aria-checked={cup === c.id} onClick={() => { setCup(c.id); sfx("click"); }} className={chip(cup === c.id)}>{c.name}</button>)}
              </div>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Sabores">
                {FLAVORS.map((f) => (
                  <button key={f.id} type="button" disabled={scoops.length >= 3} onClick={() => { setScoops((s) => (s.length >= 3 ? s : [...s, f.id])); sfx("click"); }} className="flex min-h-11 items-center gap-2 rounded-full border-2 border-border bg-card px-3 text-sm font-semibold active:scale-[0.97] disabled:opacity-50">
                    <span className="block size-4 rounded-full border border-black/20" style={{ background: f.color }} aria-hidden />{f.name}
                  </button>
                ))}
                {scoops.length > 0 && <button type="button" onClick={() => setScoops((s) => s.slice(0, -1))} className={cn(btn, "bg-secondary")}>Quitar la de arriba</button>}
              </div>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Encima">
                {ICE_TOPS.map((x) => <button key={x.id} type="button" role="radio" aria-checked={top === x.id} onClick={() => { setTop(x.id); sfx("click"); }} className={chip(top === x.id)}>{x.name}</button>)}
              </div>
              <button type="button" disabled={!cup || !scoops.length || !top} onClick={serve} className={cn(btn, "self-start bg-primary text-primary-foreground disabled:opacity-50")}>Entregar</button>
            </>
          ) : (
            <>
              <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">
                {served.ok ? "¡Justo como lo pidió! " : `No era así: quería un ${o.cup} de ${listOf(o.scoops.map(flavorName))}, ${topText(o.top)}. `}
                {served.cold ? "Y llegó bien fresquito." : "Se le derritió un poco en la mano."}
              </p>
              <button type="button" onClick={next} className={cn(btn, "self-start bg-primary text-primary-foreground")}>{k + 1 < ICE_ORDERS ? "Siguiente cliente" : "Cerrar la heladería"}</button>
            </>
          )}
        </>
      ) : (
        <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm">Turno terminado: {right} de {ICE_ORDERS} helados como los pidieron y {cold} sin derretirse. Ganaste {coins} monedas.</p>
      )}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{fin ? "Volver" : "Salir"}</button>
    </div>
  );
}

// ── Paseo en bicicleta ──────────────────────────────────────────────

function SpotArt({ id }: { id: BikeSpot }) {
  return (
    <svg viewBox="0 0 120 80" className="h-full w-full" aria-hidden>
      <rect x="0" y="50" width="120" height="30" fill="#8a8478" />
      <path d="M0 65 H120" stroke="#f4efe6" strokeWidth="2" strokeDasharray="8 6" />
      {id === "alto" && <><rect x="88" y="20" width="3" height="32" fill="#5a4526" /><path d="M82 8 h14 l8 8 v14 l-8 8 h-14 l-8 -8 v-14 z" fill="#d6453d" stroke="#fff" strokeWidth="1.5" /><text x="89.5" y="26" fontSize="7" fontWeight="700" fill="#fff" textAnchor="middle">ALTO</text></>}
      {(id === "rojo" || id === "verde") && <><rect x="90" y="30" width="3" height="22" fill="#2b2622" /><rect x="84" y="2" width="15" height="30" rx="3" fill="#2b2622" /><circle cx="91.5" cy="10" r="4.5" fill={id === "rojo" ? "#e0453d" : "#5a3a34"} /><circle cx="91.5" cy="23" r="4.5" fill={id === "verde" ? "#4ac06a" : "#2f4a34"} /></>}
      {id === "cebra" && <>{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={74 + i * 9} y="51" width="5" height="28" fill="#fff" />)}<circle cx="92" cy="38" r="5" fill="#f4e3c3" /><rect x="88" y="43" width="8" height="12" rx="3" fill="#3f74c4" /></>}
      {id === "bache" && <ellipse cx="90" cy="62" rx="14" ry="5" fill="#3a3530" />}
      {id === "pelota" && <circle cx="92" cy="56" r="7" fill="#d6453d" stroke="#fff" strokeWidth="1.5" />}
      {id === "charco" && <ellipse cx="90" cy="63" rx="18" ry="6" fill="#7cc6f2" />}
      {id === "libre" && <path d="M70 30 q10 -10 20 0 q10 -10 20 0" stroke="#4a9a5b" strokeWidth="3" fill="none" />}
      <g transform="translate(14 36)">
        <circle cx="8" cy="22" r="8" fill="none" stroke="#2b2622" strokeWidth="2.4" /><circle cx="34" cy="22" r="8" fill="none" stroke="#2b2622" strokeWidth="2.4" />
        <path d="M8 22 L18 10 L30 10 L34 22 M18 10 L22 22 L8 22" stroke="#3f74c4" strokeWidth="2.4" fill="none" strokeLinejoin="round" />
        <circle cx="22" cy="0" r="6" fill="#f4e3c3" stroke="#8a5a2e" strokeWidth="1.2" /><path d="M22 6 L20 12" stroke="#8a5a2e" strokeWidth="3" />
      </g>
    </svg>
  );
}

/** Paseo en bicicleta: ocho paradas por el pueblo; en cada una, seguir, frenar o esquivar. Uno al día. */
export function BikeScene({ day, bike, onLine, onClose }: { day: string; bike?: Bike; onLine: (s: string) => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [route] = useState(() => bikeRoute(day));
  const [k, setK] = useState(0);
  const [pick, setPick] = useState<BikeAction | null>(null);
  const [right, setRight] = useState(0);
  const [fin, setFin] = useState(false);
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);

  if (bike?.last === day && k === 0 && !pick) return <DoneToday text="Hoy ya paseamos en bicicleta. Todavía siento el viento en las orejas." onClose={onClose} />;

  const spot = BIKE_SPOTS.find((x) => x.id === route[Math.min(k, BIKE_STOPS - 1)])!;
  function choose(a: BikeAction) {
    if (pick) return;
    setPick(a);
    if (a === spot.ok) { setRight((r) => r + 1); sfx("coin"); } else sfx("sad");
  }
  function next() {
    if (k + 1 < BIKE_STOPS) { setK(k + 1); setPick(null); return; }
    if (sent.current) return;
    sent.current = true;
    setFin(true);
    void finishBike(right).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, right === BIKE_STOPS ? "¡Pedaleamos como profesionales! Ni una falta." : "¡Qué rico pasear en bici por el pueblo!")); });
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="h-2 overflow-hidden rounded-full bg-secondary" aria-hidden><div className="h-full origin-left rounded-full bg-primary transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]" style={{ transform: `scaleX(${(k + (pick ? 1 : 0)) / BIKE_STOPS})` }} /></div>
      {!fin ? (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Parada {k + 1} de {BIKE_STOPS}: {spot.name}. ¿Qué hacemos?</p>
          <motion.div key={k} initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateX(24px)" }} animate={{ opacity: 1, transform: "translateX(0px)" }} transition={{ duration: 0.3, ease: EASE_OUT }} className="h-36 overflow-hidden rounded-3xl bg-[#cfe8b8] dark:bg-[#3a5230]">
            <SpotArt id={spot.id} />
          </motion.div>
          {!pick ? (
            <div className="grid grid-cols-3 gap-2" role="group" aria-label="¿Qué hacemos?">
              {BIKE_ACTIONS.map((a) => <button key={a.id} type="button" onClick={() => choose(a.id)} className={cn(btn, "bg-card")}>{a.name}</button>)}
            </div>
          ) : (
            <>
              <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite"><span className="font-semibold">{pick === spot.ok ? "¡Bien hecho! " : `Mejor ${BIKE_ACTIONS.find((a) => a.id === spot.ok)!.name.toLowerCase()}. `}</span>{spot.why}</p>
              <button type="button" onClick={next} className={cn(btn, "self-start bg-primary text-primary-foreground")}>{k + 1 < BIKE_STOPS ? "Seguir pedaleando" : "Llegar a casa"}</button>
            </>
          )}
        </>
      ) : (
        <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm">¡Llegamos a casa! Hiciste bien {right} de {BIKE_STOPS} paradas. Ganaste {coins} monedas.</p>
      )}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{fin ? "Volver" : "Salir"}</button>
    </div>
  );
}

// ── Clase de baile ──────────────────────────────────────────────────

const MOVE_T: Record<Move, string> = { izq: "translateX(-22px)", der: "translateX(22px)", giro: "rotate(360deg)", salto: "translateY(-22px)" };

/** Clase de baile: mira los seis pasos al ritmo y repítelos en orden. Sin errores, el baile queda aprendido. */
export function DanceScene({ day, dance, onLine, onClose }: { day: string; dance?: Dance; onLine: (s: string) => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [d] = useState(() => danceOf(day, dance?.learned));
  const [step, setStep] = useState<"mirar" | "repetir" | "fin">("mirar");
  const [show, setShow] = useState<number | null>(null);
  const [watched, setWatched] = useState(false);
  const [pos, setPos] = useState(0);
  const [hits, setHits] = useState(0);
  const [last, setLast] = useState<{ m: Move; ok: boolean; n: number } | null>(null);
  const [coins, setCoins] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const sent = useRef(false);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const learned = { ...dance?.learned };

  if (dance?.last === day && step === "mirar" && show === null && !watched) return <DoneToday text="Hoy ya fuimos a la clase de baile. Me duelen las patitas de tanto bailar." onClose={onClose}><DanceList learned={learned} /></DoneToday>;

  function watch() {
    timers.current.forEach(clearTimeout);
    d.moves.forEach((_, i) => timers.current.push(setTimeout(() => { setShow(i); sfx("click"); }, 300 + i * BEAT_MS)));
    timers.current.push(setTimeout(() => { setShow(null); setWatched(true); }, 300 + d.moves.length * BEAT_MS));
  }
  function move(m: Move) {
    if (step !== "repetir" || pos >= d.moves.length) return;
    const ok = m === d.moves[pos];
    const h = hits + (ok ? 1 : 0);
    setHits(h); setLast({ m, ok, n: pos }); sfx(ok ? "coin" : "sad");
    if (pos + 1 < d.moves.length) { setPos(pos + 1); return; }
    setPos(pos + 1);
    if (sent.current) return;
    sent.current = true;
    const perfect = h === d.moves.length;
    timers.current.push(setTimeout(() => setStep("fin"), 500));
    void finishDance(d.id, h, perfect).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, perfect ? `¡Me aprendí «${d.name}»! ¿Me viste girar?` : "¡Qué divertido bailar! Mañana me sale mejor.")); });
  }
  const shown = step === "mirar" ? (show !== null ? d.moves[show] : null) : last?.m ?? null;
  const key = step === "mirar" ? `m${show}` : `r${last?.n ?? -1}`;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm">Hoy aprendemos: <span className="font-semibold">{d.name}</span>.</p>
      <div className="relative mx-auto grid h-40 w-full max-w-xs place-items-center overflow-hidden rounded-3xl bg-[#3a2f5a]">
        {!reduce && show !== null && <span className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgb(255_230_150/0.45),transparent_60%)]" aria-hidden />}
        <motion.span key={key} className="block h-28" initial={{ transform: "translateX(0px) translateY(0px) rotate(0deg)" }}
          animate={shown && !reduce ? { transform: [MOVE_T[shown].includes("rotate") ? "rotate(0deg)" : "translateX(0px) translateY(0px)", MOVE_T[shown], MOVE_T[shown].includes("rotate") ? "rotate(360deg)" : "translateX(0px) translateY(0px)"] } : { transform: "translateX(0px) translateY(0px) rotate(0deg)" }}
          transition={{ duration: BEAT_MS / 1000 - 0.1, ease: EASE_OUT }}>
          <MochitoFigure />
        </motion.span>
        {shown && <span className="absolute bottom-2 rounded-full bg-white/90 px-3 py-0.5 text-xs font-bold text-[#3a2f5a]">{step === "mirar" && show !== null ? `${show + 1}. ` : ""}{MOVES.find((x) => x.id === shown)!.name}</span>}
      </div>
      {step === "mirar" && (
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={show !== null} onClick={watch} className={cn(btn, "bg-secondary disabled:opacity-50")}>{watched ? "Ver otra vez" : "Ver los pasos"}</button>
          {watched && show === null && <button type="button" onClick={() => { setStep("repetir"); sfx("click"); }} className={cn(btn, "bg-primary text-primary-foreground")}>¡Ya me lo sé!</button>}
        </div>
      )}
      {step === "repetir" && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Paso {Math.min(pos + 1, d.moves.length)} de {d.moves.length}{last ? (last.ok ? " · ¡Bien!" : " · Ese no era") : ""}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {MOVES.map((m) => <button key={m.id} type="button" onClick={() => move(m.id)} className="min-h-14 rounded-2xl bg-card px-3 text-base font-semibold active:scale-[0.97]">{m.name}</button>)}
          </div>
        </>
      )}
      {step === "fin" && (
        <>
          <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm">{hits === d.moves.length ? `¡Aprendiste «${d.name}» sin equivocarte!` : `Hiciste ${hits} de ${d.moves.length} pasos bien. Para aprenderlo hay que hacerlo sin errores.`} Ganaste {coins} monedas.</p>
          <DanceList learned={hits === d.moves.length ? { ...learned, [d.id]: (learned[d.id] ?? 0) + 1 } : learned} />
        </>
      )}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{step === "fin" ? "Volver" : "Salir"}</button>
    </div>
  );
}

function DanceList({ learned }: { learned: Partial<Record<string, number>> }) {
  const n = DANCES.filter((x) => (learned[x.id] ?? 0) > 0).length;
  return (
    <section aria-labelledby="bailes" className="flex flex-col gap-2">
      <h3 id="bailes" className="text-sm font-semibold">Bailes aprendidos <span className="font-normal text-muted-foreground">({n} de {DANCES.length})</span></h3>
      <ul className="grid grid-cols-2 gap-2">
        {DANCES.map((x) => { const on = (learned[x.id] ?? 0) > 0; return <li key={x.id} className={cn("rounded-2xl px-3 py-2 text-xs font-semibold", on ? "bg-card" : "bg-secondary/60 text-muted-foreground")}>{on ? x.name : "?"}</li>; })}
      </ul>
    </section>
  );
}

// ── Casita para pájaros ─────────────────────────────────────────────

export function BirdArt({ id }: { id: BirdId }) {
  const b = BIRDS.find((x) => x.id === id)!;
  return (
    <svg viewBox="0 0 44 36" className="h-full w-full" aria-hidden>
      {id === "quetzal" && <path d="M8 22 Q-2 30 2 36 M10 22 Q2 32 8 36" stroke={b.body} strokeWidth="2.4" fill="none" />}
      <ellipse cx="20" cy="20" rx="12" ry="9" fill={b.body} />
      <path d="M12 18 Q20 10 28 20 Q20 24 12 18 Z" fill={b.wing} />
      <circle cx="31" cy="13" r="7" fill={b.body} />
      {id === "carpintero" && <path d="M27 7 Q31 3 36 7 Z" fill="#d6453d" />}
      {id === "torogoz" && <path d="M10 24 L2 30 L4 32 Z" fill={b.wing} />}
      <circle cx="33" cy="12" r="1.6" fill="#2b2622" />
      <path d={id === "colibri" ? "M37 13 L44 12 L37 14 Z" : "M37 12 L42 14 L37 16 Z"} fill="#e0a43a" />
      <path d="M18 28 v5 M22 28 v5" stroke="#8a5a2e" strokeWidth="1.2" />
    </svg>
  );
}
const BRANCH_Y: Record<Branch, number> = { alta: 22, media: 46, baja: 70 };

function Tree({ color, branch, birds }: { color: HouseColor | null; branch: Branch | null; birds: BirdId[] }) {
  const reduce = useReducedMotion();
  const fill = HOUSE_COLORS.find((x) => x.id === color)?.color ?? "#c9a27a";
  return (
    <div className="relative mx-auto h-52 w-full max-w-xs overflow-hidden rounded-3xl bg-[#cfe8f5] dark:bg-[#2c4a5e]">
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden>
        <rect x="44" y="10" width="10" height="90" fill="#8a5a2e" />
        {(["alta", "media", "baja"] as Branch[]).map((b) => <path key={b} d={`M50 ${BRANCH_Y[b] + 8} L82 ${BRANCH_Y[b] + 4} M48 ${BRANCH_Y[b] + 10} L12 ${BRANCH_Y[b] + 6}`} stroke="#8a5a2e" strokeWidth="3" />)}
        <circle cx="48" cy="18" r="22" fill="#4a9a5b" opacity="0.85" />
      </svg>
      {branch && (
        <div className="absolute left-[64%] w-12" style={{ top: `${BRANCH_Y[branch] - 10}%` }}>
          <svg viewBox="0 0 40 44" className="w-full" aria-hidden>
            <path d="M4 18 L20 4 L36 18 Z" fill="#8a5a2e" /><rect x="8" y="16" width="24" height="24" fill={fill} stroke="#5a3a1e" strokeWidth="1.2" />
            <circle cx="20" cy="26" r="4.5" fill="#2b2622" /><path d="M20 34 v6" stroke="#5a3a1e" strokeWidth="2" />
          </svg>
        </div>
      )}
      {birds.map((b, i) => (
        <motion.span key={b} className="absolute block h-8 w-10" style={{ left: `${10 + i * 12}%`, top: `${(branch ? BRANCH_Y[branch] : 50) - 10 + i * 1.2}%` }}
          initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translate(-60px,-50px) scale(0.95)" }} animate={{ opacity: 1, transform: "translate(0px,0px) scale(1)" }} transition={{ duration: 0.7, delay: 0.2 + i * 0.3, ease: EASE_OUT }}>
          <BirdArt id={b} />
        </motion.span>
      ))}
    </div>
  );
}

function BirdAlbum({ seen }: { seen: Partial<Record<BirdId, number>> }) {
  const n = BIRDS.filter((b) => (seen[b.id] ?? 0) > 0).length;
  const where: Record<string, string> = { baja: "las ramas bajas", media: "las ramas del medio", alta: "las ramas altas" };
  return (
    <section aria-labelledby="aves" className="flex flex-col gap-2">
      <h3 id="aves" className="text-sm font-semibold">Álbum de pájaros <span className="font-normal text-muted-foreground">({n} de {BIRDS.length})</span></h3>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {BIRDS.map((b) => { const on = (seen[b.id] ?? 0) > 0; return (
          <li key={b.id} className={cn("flex items-center gap-2 rounded-2xl p-2 text-xs", on ? "bg-card" : "bg-secondary/60 text-muted-foreground")}>
            <span className={cn("block h-7 w-9 shrink-0", !on && "opacity-30 grayscale")}><BirdArt id={b.id} /></span>
            <span><span className="block font-semibold">{on ? b.name : "¿?"}</span>{b.id === "colibri" ? "Le encanta el rojo." : `Vive en ${where[b.at]}.`}</span>
          </li>
        ); })}
      </ul>
    </section>
  );
}

/** Casita para pájaros: ármala tabla por tabla, píntala, cuélgala en una rama y mira quién llega. Una al día. */
export function BirdhouseScene({ day, house, onLine, onClose }: { day: string; house?: Birdhouse; onLine: (s: string) => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [opts] = useState(() => shuffle(BOARDS.map((b) => b.id), rng(`tablas:${day}`)));
  const [built, setBuilt] = useState<string[]>([]);
  const [miss, setMiss] = useState(0);
  const [bad, setBad] = useState<string | null>(null);
  const [color, setColor] = useState<HouseColor | null>(null);
  const [branch, setBranch] = useState<Branch | null>(null);
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [birds, setBirds] = useState<BirdId[]>([]);
  const [coins, setCoins] = useState(0);
  const [fresh, setFresh] = useState(0);
  const sent = useRef(false);
  const seen = { ...house?.seen };
  if (step === 3 && house?.last !== day) for (const b of birds) seen[b] = (seen[b] ?? 0) + 1;

  if (house?.last === day && step === 0) return <DoneToday text="Hoy ya armamos una casita. Los pájaros están estrenándola." onClose={onClose}><BirdAlbum seen={seen} /></DoneToday>;

  function board(id: string) {
    if (step !== 0 || built.includes(id)) return;
    if (id !== BOARDS[built.length].id) { setMiss((m) => m + 1); setBad(id); sfx("sad"); onLine(`Primero va ${BOARDS[built.length].name.toLowerCase()}.`); return; }
    const b = [...built, id];
    setBuilt(b); setBad(null); sfx("coin");
    if (b.length === BOARDS.length) { setStep(1); onLine("¡Quedó armada! ¿De qué color la pintamos?"); }
  }
  function hang(b: Branch) {
    if (sent.current || !color) return;
    sent.current = true;
    setBranch(b); sfx("click");
    const list = birdsFor(day, b, color);
    setBirds(list); setStep(3);
    void finishBirdhouse(list, color, miss === 0).then((r) => { setCoins(r?.coins ?? 0); setFresh(r?.fresh ?? 0); sfx("success"); onLine(doneLine(r, "¡Ya tenemos vecinos con plumas!")); });
  }
  const names = birds.map((b) => BIRDS.find((x) => x.id === b)!.name);

  return (
    <div className="flex flex-col gap-3">
      {steps(["Armar", "Pintar", "Colgar"], step)}
      {step === 0 && (
        <>
          <p className="text-sm">Toca las tablas en el orden en que se arma una casita.</p>
          <ol className="grid grid-cols-4 gap-1" aria-label="Lo que ya armaste">
            {BOARDS.map((b, i) => <li key={b.id} className={cn("rounded-xl px-2 py-2 text-center text-xs font-semibold", built[i] ? "bg-[#a7d39a] text-[#1d3a1a]" : "bg-secondary/60 text-muted-foreground")}>{built[i] ? b.name : `${i + 1}`}</li>)}
          </ol>
          <div className="flex flex-wrap gap-2">
            {opts.filter((id) => !built.includes(id)).map((id) => (
              <motion.button key={id} type="button" onClick={() => board(id)} animate={bad === id && !reduce ? { transform: ["translateX(0px)", "translateX(-5px)", "translateX(5px)", "translateX(0px)"] } : { transform: "translateX(0px)" }} transition={{ duration: 0.25, ease: EASE_OUT }}
                className={cn("min-h-11 rounded-2xl border-2 px-4 text-sm font-semibold", bad === id ? "border-[#c4453d] bg-[#f3b2ac] text-[#5a1d18]" : "border-border bg-card")}>{BOARDS.find((b) => b.id === id)!.name}</motion.button>
            ))}
          </div>
        </>
      )}
      {step >= 1 && <Tree color={color} branch={branch} birds={step === 3 ? birds : []} />}
      {step === 1 && (
        <>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Color de la casita">
            {HOUSE_COLORS.map((c) => <button key={c.id} type="button" role="radio" aria-checked={color === c.id} aria-label={c.id} onClick={() => { setColor(c.id); sfx("click"); }} className={cn("size-11 rounded-full border-4 active:scale-[0.97]", color === c.id ? "border-primary" : "border-border")} style={{ background: c.color }} />)}
          </div>
          <button type="button" disabled={!color} onClick={() => { setStep(2); sfx("click"); onLine("¿En qué rama la colgamos? Cada pájaro vive a su altura."); }} className={cn(btn, "self-start bg-primary text-primary-foreground disabled:opacity-50")}>Ya está pintada</button>
        </>
      )}
      {step === 2 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="¿En qué rama?">
          {BRANCHES.map((b) => <button key={b.id} type="button" onClick={() => hang(b.id)} className={cn(btn, "bg-card")}>{b.name}</button>)}
        </div>
      )}
      {step === 3 && (
        <>
          <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">Llegaron {listOf(names.map((x) => x.toLowerCase()))}.{fresh ? ` ¡${fresh === 1 ? "Uno es nuevo" : `${fresh} son nuevos`} en tu álbum!` : ""} Ganaste {coins} monedas.</p>
          <BirdAlbum seen={seen} />
        </>
      )}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{step === 3 ? "Volver" : "Salir"}</button>
    </div>
  );
}
