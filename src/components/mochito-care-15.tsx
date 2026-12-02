"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUp, Droplets } from "lucide-react";
import { DressedImage } from "@/components/dressed-image";
import { MochitoFigure } from "@/components/mochito-figure";
import { WEAR_ITEMS } from "@/lib/game/wardrobe";
import { finishBoat, finishButterflies, finishCostume, finishRain } from "@/lib/mochito-actions";
import {
  BUTTERFLIES, COSTUMES, COSTUME_SLOTS, FLOWER_COLORS, LAKE_ANIMALS, POTS, PUDDLES, RAIN_DRINKS, RAIN_GEAR, RIVER_ROWS, SPLASH_WINDOW, TRUNK, WATERS,
  butterfliesFor, closestCostume, costumeOf, gearReady, guestsOf, likesText, puddleTimes, riverOf, rowTo, splashAt,
  type Boat, type ButterflyGarden, type ButterflyId, type Costume, type CostumeId, type CostumeSlot, type FlowerColor, type GearId, type LakeAnimal, type Rain,
} from "@/lib/mochito-extra-13";
import { sfx } from "@/lib/sfx";
import { cn } from "@/lib/utils";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
type Done = { after: number; before: number; medals: string[]; sticker: { name: string } | null } | null | undefined;
const btn = "min-h-11 rounded-2xl px-5 text-sm font-semibold active:scale-[0.97]";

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

/** Un reloj que avanza mientras `on` está prendido. */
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

// ── Paseo en bote ───────────────────────────────────────────────────

const ANIMAL_A: Record<LakeAnimal, string> = { pato: "un pato", rana: "una rana", pez: "un pez", tortuga: "una tortuga", garza: "una garza", libelula: "una libélula", nutria: "una nutria", cisne: "un cisne" };

/** Los animales del lago, dibujados sencillo. */
export function LakeArt({ id }: { id: LakeAnimal }) {
  const ink = "#2b2622";
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden>
      {id === "pato" && <><ellipse cx="18" cy="26" rx="12" ry="8" fill="#f6c744" /><circle cx="27" cy="14" r="7" fill="#f6c744" /><path d="M33 14 l6 2 -6 2z" fill="#f08a24" /><circle cx="29" cy="12" r="1.4" fill={ink} /></>}
      {id === "rana" && <><ellipse cx="20" cy="26" rx="13" ry="9" fill="#4a9a5b" /><circle cx="13" cy="15" r="5" fill="#4a9a5b" /><circle cx="27" cy="15" r="5" fill="#4a9a5b" /><circle cx="13" cy="15" r="2" fill={ink} /><circle cx="27" cy="15" r="2" fill={ink} /><path d="M14 28 q6 4 12 0" stroke={ink} strokeWidth="1.4" fill="none" /></>}
      {id === "pez" && <><ellipse cx="18" cy="20" rx="13" ry="8" fill="#f08a24" /><path d="M30 20 l9 -7 v14z" fill="#f08a24" /><circle cx="11" cy="18" r="1.6" fill={ink} /></>}
      {id === "tortuga" && <><ellipse cx="34" cy="26" rx="4" ry="3.4" fill="#8bbf6a" /><path d="M6 28 a14 12 0 0 1 28 0z" fill="#5f8a3a" /><path d="M13 22 h14 M20 17 v11" stroke="#3d5a24" strokeWidth="1.4" /><circle cx="35" cy="25" r="0.9" fill={ink} /></>}
      {id === "garza" && <><ellipse cx="16" cy="26" rx="9" ry="6" fill="#e8e4dc" stroke="#9a948a" strokeWidth="0.8" /><path d="M22 23 q6 -6 2 -14" stroke="#e8e4dc" strokeWidth="3.4" fill="none" strokeLinecap="round" /><circle cx="25" cy="8" r="3.4" fill="#e8e4dc" stroke="#9a948a" strokeWidth="0.8" /><path d="M28 8 l9 1 -9 1.4z" fill="#e0a43a" /><path d="M14 32 v7 M18 32 v7" stroke="#9a948a" strokeWidth="1.2" /></>}
      {id === "libelula" && <><ellipse cx="13" cy="15" rx="9" ry="3.4" fill="#a9d6f2" opacity="0.9" /><ellipse cx="27" cy="15" rx="9" ry="3.4" fill="#a9d6f2" opacity="0.9" /><ellipse cx="13" cy="22" rx="7" ry="3" fill="#a9d6f2" opacity="0.9" /><ellipse cx="27" cy="22" rx="7" ry="3" fill="#a9d6f2" opacity="0.9" /><rect x="18.5" y="9" width="3" height="27" rx="1.5" fill="#3f74c4" /><circle cx="20" cy="9" r="2.6" fill="#3f74c4" /></>}
      {id === "nutria" && <><ellipse cx="20" cy="30" rx="14" ry="6" fill="#7cc6f2" opacity="0.5" /><circle cx="20" cy="20" r="10" fill="#8a5a2e" /><ellipse cx="20" cy="24" rx="5" ry="3.4" fill="#d9b48a" /><circle cx="16" cy="17" r="1.4" fill={ink} /><circle cx="24" cy="17" r="1.4" fill={ink} /><circle cx="20" cy="22" r="1.4" fill={ink} /><path d="M12 23 h-5 M28 23 h5" stroke={ink} strokeWidth="0.8" /></>}
      {id === "cisne" && <><ellipse cx="17" cy="28" rx="13" ry="7" fill="#ffffff" stroke="#9a948a" strokeWidth="0.8" /><path d="M27 26 q6 -6 0 -12 q-4 -4 2 -8" stroke="#ffffff" strokeWidth="4" fill="none" strokeLinecap="round" /><path d="M27 26 q6 -6 0 -12 q-4 -4 2 -8" stroke="#9a948a" strokeWidth="0.6" fill="none" /><path d="M30 6 l6 2 -6 1.6z" fill="#f08a24" /></>}
    </svg>
  );
}

function LakeAlbum({ seen }: { seen: Partial<Record<LakeAnimal, number>> }) {
  const n = LAKE_ANIMALS.filter((a) => (seen[a.id] ?? 0) > 0).length;
  return (
    <section aria-labelledby="album-lago" className="flex flex-col gap-2">
      <h3 id="album-lago" className="text-sm font-semibold">Animales del lago <span className="font-normal text-muted-foreground">({n} de {LAKE_ANIMALS.length})</span></h3>
      <ul className="grid grid-cols-4 gap-2">
        {LAKE_ANIMALS.map((a) => { const on = (seen[a.id] ?? 0) > 0; return (
          <li key={a.id} className={cn("flex flex-col items-center gap-1 rounded-2xl p-2 text-center text-xs font-semibold", on ? "bg-card" : "bg-secondary/60 text-muted-foreground")}>
            <span className={cn("block size-9", !on && "opacity-25 grayscale")}><LakeArt id={a.id} /></span>{on ? a.name : "?"}
          </li>
        ); })}
      </ul>
    </section>
  );
}

/** Paseo en bote: rema por el lago, esquiva los troncos y mira los animales de la orilla. Uno al día. */
export function BoatScene({ day, boat, onLine, onClose }: { day: string; boat?: Boat; onLine: (s: string) => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [river] = useState(() => riverOf(day));
  const [k, setK] = useState(0);
  const [lane, setLane] = useState(1);
  const [seen, setSeen] = useState<LakeAnimal[]>([]);
  const [bumps, setBumps] = useState(0);
  const [bump, setBump] = useState(false);
  const [msg, setMsg] = useState("Rema con las flechas. Los troncos se esquivan; los animales se saludan.");
  const [fin, setFin] = useState(false);
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);
  const doneToday = boat?.last === day;
  const album = { ...boat?.seen };
  if (fin) for (const a of seen) album[a] = (album[a] ?? 0) + 1;

  const move = useRef<(d: -1 | 0 | 1) => void>(() => {});
  useEffect(() => { move.current = (dir) => {
    if (fin || doneToday) return;
    const to = rowTo(lane, dir);
    const next = river[k + 1];
    setLane(to);
    setK(k + 1);
    let b = bumps, s = seen;
    if (next.log === to) { b = bumps + 1; setBumps(b); setBump(true); setMsg("¡Pum! Chocamos con un tronco. No pasa nada, seguimos."); sfx("sad"); }
    else if (next.animal && next.animal.lane === to) { s = [...seen, next.animal.id]; setSeen(s); setBump(false); setMsg(`¡Mira, ${ANIMAL_A[next.animal.id]}! Mochito le mueve la cola.`); sfx("coin"); }
    else { setBump(false); setMsg(next.animal ? `Allá pasó ${ANIMAL_A[next.animal.id]}, por otro carril.` : "Remamos tranquilos…"); sfx("click"); }
    if (k + 1 >= RIVER_ROWS - 1 && !sent.current) {
      sent.current = true;
      setFin(true);
      void finishBoat(s, b).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, s.length ? "¡Qué paseo! Vimos un montón de animales." : "¡Qué rico se siente el viento del lago!")); });
    }
  }; });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); move.current(-1); }
      if (e.key === "ArrowRight") { e.preventDefault(); move.current(1); }
      if (e.key === "ArrowUp") { e.preventDefault(); move.current(0); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (doneToday && !fin) return <DoneToday text="Hoy ya paseamos en bote. Todavía tengo las orejas despeinadas del viento." onClose={onClose}><LakeAlbum seen={album} /></DoneToday>;

  const ahead = [1, 2, 3, 4].map((i) => river[k + i]).filter(Boolean);
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-semibold" aria-live="polite">Tramo {Math.min(k + 1, RIVER_ROWS - 1)} de {RIVER_ROWS - 1} · Animales: {seen.length} · Choques: {bumps}</p>
      <div className="relative mx-auto aspect-[3/4] w-full max-w-72 overflow-hidden rounded-3xl bg-[#7cc6f2] dark:bg-[#2c5f86]" role="img" aria-label={`Lago con tres carriles. Vas en el carril ${["izquierdo", "del centro", "derecho"][lane]}.`}>
        <div className="absolute inset-y-0 left-0 w-2 bg-[#6aa84f]" /><div className="absolute inset-y-0 right-0 w-2 bg-[#6aa84f]" />
        {!fin && ahead.map((row, i) => (
          <motion.div key={`${k}-${i}`} initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(-24px)" }} animate={{ opacity: 1, transform: "translateY(0px)" }} transition={{ duration: 0.3, ease: EASE_OUT }}
            className="absolute inset-x-2 grid grid-cols-3" style={{ bottom: `${22 + i * 19}%`, height: "17%" }}>
            {[0, 1, 2].map((l) => (
              <div key={l} className="grid place-items-center p-1">
                {row.log === l && <span className="block h-1/2 w-4/5 rounded-full border-2 border-[#5a3a1e] bg-[#8a5a2e]" />}
                {row.animal?.lane === l && <span className="block h-full aspect-square"><LakeArt id={row.animal.id} /></span>}
              </div>
            ))}
          </motion.div>
        ))}
        <motion.div className="absolute bottom-[3%] left-2 grid h-[17%] w-[calc((100%-1rem)/3)] place-items-center" initial={false} animate={{ transform: `translateX(${lane * 100}%)` }} transition={{ duration: reduce ? 0 : 0.22, ease: EASE_OUT }}>
          <motion.svg key={bumps} viewBox="0 0 60 60" className="h-full" aria-hidden initial={false} animate={{ transform: bump && !reduce ? ["rotate(0deg)", "rotate(-8deg)", "rotate(6deg)", "rotate(0deg)"] : "rotate(0deg)" }} transition={{ duration: 0.3, ease: EASE_OUT }}>
            <path d="M10 30 Q30 64 50 30 Z" fill="#c0563a" stroke="#7a2f1e" strokeWidth="2" />
            <circle cx="30" cy="22" r="10" fill="#f4e3c3" stroke="#8a5a2e" strokeWidth="1.5" />
            <path d="M21 18 q-6 2 -4 10 M39 18 q6 2 4 10" stroke="#8a5a2e" strokeWidth="3" fill="none" strokeLinecap="round" />
            <circle cx="26" cy="21" r="1.6" fill="#2b2622" /><circle cx="34" cy="21" r="1.6" fill="#2b2622" /><ellipse cx="30" cy="26" rx="2.4" ry="1.6" fill="#2b2622" />
            <path d="M4 40 L56 20" stroke="#8a5a2e" strokeWidth="2.4" strokeLinecap="round" />
          </motion.svg>
        </motion.div>
      </div>
      <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">{fin ? `¡Llegamos al muelle! Vimos ${seen.length} ${seen.length === 1 ? "animal" : "animales"}${bumps ? "" : " y no chocamos ni una vez"}. Ganaste ${coins} monedas.` : msg}</p>
      {!fin ? (
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Remar">
          <button type="button" onClick={() => move.current(-1)} className={cn(btn, "flex items-center justify-center gap-1 bg-card")}><ArrowLeft className="size-5" aria-hidden />Izquierda</button>
          <button type="button" onClick={() => move.current(0)} className={cn(btn, "flex items-center justify-center gap-1 bg-primary text-primary-foreground")}><ArrowUp className="size-5" aria-hidden />Recto</button>
          <button type="button" onClick={() => move.current(1)} className={cn(btn, "flex items-center justify-center gap-1 bg-card")}>Derecha<ArrowRight className="size-5" aria-hidden /></button>
        </div>
      ) : <LakeAlbum seen={album} />}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{fin ? "Volver" : "Salir"}</button>
    </div>
  );
}

// ── Día de lluvia ───────────────────────────────────────────────────

const LOOK_X = 22;
const SPEED = 0.045;

/** Día de lluvia: ponte lo de lluvia, salta los charcos al ritmo y termina con arcoíris y algo calientito. Uno al día. */
export function RainScene({ day, rain, onLine, onClose }: { day: string; rain?: Rain; onLine: (s: string) => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [times] = useState(() => puddleTimes(day));
  const [step, setStep] = useState<"vestir" | "charcos" | "arcoiris" | "fin">("vestir");
  const [gear, setGear] = useState<GearId[]>([]);
  const [msg, setMsg] = useState("¡Está lloviendo! ¿Qué nos ponemos para salir?");
  const [on, setOn] = useState(false);
  const t = useClock(on);
  const [used, setUsed] = useState<boolean[]>(() => times.map(() => false));
  const [jumpAt, setJumpAt] = useState(-9999);
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const tRef = useRef(0);
  useEffect(() => { tRef.current = t; }, [t]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const splashes = used.filter(Boolean).length;

  const jump = useRef<() => void>(() => {});
  useEffect(() => { jump.current = () => {
    if (step !== "charcos" || !on) return;
    const now = tRef.current;
    setJumpAt(now);
    const i = splashAt(times, now, used);
    if (i >= 0) { setUsed((u) => u.map((x, j) => (j === i ? true : x))); sfx("coin"); setMsg("¡Splash! ¡Qué buen chapuzón!"); }
    else { sfx("click"); setMsg("Ese salto fue en seco. Espera a que el charco llegue a tus patas."); }
  }; });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === " " || e.key === "ArrowUp") { e.preventDefault(); jump.current(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (rain?.last === day && step === "vestir") return <DoneToday text="Hoy ya saltamos charcos. Mis botitas siguen secándose en la puerta." onClose={onClose} />;

  function toggle(id: GearId) { setGear((g) => (g.includes(id) ? g.filter((x) => x !== id) : [...g, id])); sfx("click"); }
  function go() {
    if (!gearReady(gear)) {
      const wrong = RAIN_GEAR.find((g) => !g.ok && gear.includes(g.id));
      setMsg(wrong ? `Con ${wrong.name.toLowerCase()} no… ¡está lloviendo!` : "Nos falta algo para no mojarnos.");
      sfx("sad");
      return;
    }
    setStep("charcos"); setMsg("Toca «¡Salta!» justo cuando el charco llegue a las patas de Mochito."); setOn(true); sfx("success");
    timers.current.push(setTimeout(() => { setOn(false); setStep("arcoiris"); }, times[times.length - 1] + 900));
  }
  function drink(id: string) {
    if (sent.current) return;
    sent.current = true;
    setStep("fin");
    void finishRain(splashes, splashes === PUDDLES, id).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, splashes === PUDDLES ? "¡Saltamos todos los charcos! Y ahora, algo calientito." : "¡Qué rico es jugar bajo la lluvia!")); });
  }

  const outfit: Record<string, string> = {};
  if (gear.includes("botas")) outfit.feet = "wear:m-botitas";
  if (gear.includes("lentes")) outfit.face = "wear:sol";
  const airborne = t - jumpAt < 420;

  return (
    <div className="flex flex-col gap-3">
      {step === "vestir" && (
        <>
          <div className="flex items-end gap-3">
            <span className="block h-28 shrink-0"><MochitoFigure outfit={outfit} /></span>
            <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">{msg}</p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label="Qué ponerse">
            {RAIN_GEAR.map((g) => <button key={g.id} type="button" aria-pressed={gear.includes(g.id)} onClick={() => toggle(g.id)} className={cn("min-h-11 rounded-2xl border-2 px-3 text-sm font-semibold active:scale-[0.97]", gear.includes(g.id) ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}>{g.name}</button>)}
          </div>
          <button type="button" onClick={go} className={cn(btn, "self-start bg-primary text-primary-foreground")}>¡A la lluvia!</button>
        </>
      )}
      {step === "charcos" && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Chapuzones: {splashes} de {PUDDLES}</p>
          <div className="relative h-40 overflow-hidden rounded-3xl bg-[#9fb3c4] dark:bg-[#3a4a5a]" role="img" aria-label="Camino con charcos que se acercan">
            {!reduce && Array.from({ length: 18 }, (_, i) => <span key={i} className="absolute h-3 w-px bg-white/70" style={{ left: `${(i * 37) % 100}%`, top: `${((t / 6 + i * 23) % 120) - 10}%` }} />)}
            <div className="absolute inset-x-0 bottom-0 h-1/4 bg-[#6b7d4a] dark:bg-[#4a5a34]" />
            {times.map((at, i) => {
              const x = LOOK_X + (at - t) * SPEED;
              if (x < -15 || x > 115) return null;
              return <span key={i} className={cn("absolute bottom-[14%] h-4 w-16 -translate-x-1/2 rounded-[50%]", used[i] ? "bg-[#7cc6f2]" : t > at + SPLASH_WINDOW ? "bg-[#5a6a74]" : "bg-[#4a7fa8]")} style={{ left: `${x}%` }} />;
            })}
            <span className="absolute bottom-[16%] block h-20 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]" style={{ left: `${LOOK_X}%`, transform: `translateX(-50%) translateY(${airborne ? -34 : 0}px)` }}>
              <MochitoFigure outfit={{ feet: "wear:m-botitas" }} />
            </span>
          </div>
          <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">{msg}</p>
          <button type="button" onClick={() => jump.current()} className="min-h-16 rounded-3xl bg-primary px-6 text-xl font-bold text-primary-foreground active:scale-[0.97]"><Droplets className="mr-2 inline size-6" aria-hidden />¡Salta!</button>
        </>
      )}
      {(step === "arcoiris" || step === "fin") && (
        <>
          <motion.svg viewBox="0 0 200 100" className="w-full max-w-sm self-center" initial={{ opacity: 0, clipPath: "inset(0 100% 0 0)" }} animate={{ opacity: 1, clipPath: "inset(0 0% 0 0)" }} transition={{ duration: reduce ? 0.2 : 0.8, ease: EASE_OUT }} aria-hidden>
            {["#d6453d", "#f08a24", "#f6c744", "#4a9a5b", "#3f74c4", "#8a63c9"].map((c, i) => <path key={c} d={`M${20 + i * 8} 100 A${80 - i * 8} ${80 - i * 8} 0 0 1 ${180 - i * 8} 100`} stroke={c} strokeWidth="8" fill="none" />)}
          </motion.svg>
          {step === "arcoiris" ? (
            <>
              <p className="text-sm">¡Paró de llover y salió el arcoíris! Saltaste {splashes} de {PUDDLES} charcos. ¿Qué tomamos para calentarnos?</p>
              <div className="flex flex-wrap gap-2">
                {RAIN_DRINKS.map((d) => <button key={d.id} type="button" onClick={() => drink(d.id)} className={cn(btn, "bg-card")}>{d.name}</button>)}
              </div>
            </>
          ) : <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm">¡Qué día tan mojado y tan divertido! Ganaste {coins} monedas.</p>}
        </>
      )}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{step === "fin" ? "Volver" : "Salir"}</button>
    </div>
  );
}

// ── Jardín de mariposas ─────────────────────────────────────────────

function FlowerArt({ color, grown }: { color: string; grown: number }) {
  const h = 18 + grown * 14;
  return (
    <svg viewBox="0 0 40 70" className="h-full w-full" aria-hidden>
      <path d="M6 54 H34 L30 70 H10 Z" fill="#b5653a" stroke="#7a3f1e" strokeWidth="1.2" />
      {grown > 0 && <path d={`M20 54 V${54 - h}`} stroke="#4a9a5b" strokeWidth="2.4" />}
      {grown > 0 && <ellipse cx="25" cy={54 - h / 2} rx="5" ry="2.4" fill="#4a9a5b" transform={`rotate(-30 25 ${54 - h / 2})`} />}
      {grown >= WATERS && [0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="20" cy={54 - h - 6} rx="4.4" ry="6.4" fill={color} stroke="rgb(0 0 0 / 0.25)" strokeWidth="0.6" transform={`rotate(${a} 20 ${54 - h})`} />)}
      {grown >= WATERS && <circle cx="20" cy={54 - h} r="3.4" fill="#f6c744" stroke="#a08a1e" strokeWidth="0.6" />}
      {grown > 0 && grown < WATERS && <circle cx="20" cy={54 - h} r="3.4" fill="#6aa84f" />}
    </svg>
  );
}

export function ButterflyArt({ id }: { id: ButterflyId }) {
  const b = BUTTERFLIES.find((x) => x.id === id)!;
  return (
    <svg viewBox="0 0 40 32" className="h-full w-full" aria-hidden>
      <path d="M20 16 C8 0 0 6 4 14 C6 18 12 18 20 16 Z M20 16 C32 0 40 6 36 14 C34 18 28 18 20 16 Z" fill={b.wing} stroke={b.edge} strokeWidth="1.4" opacity={id === "cristal" ? 0.75 : 1} />
      <path d="M20 16 C10 18 6 26 10 29 C14 31 18 24 20 16 Z M20 16 C30 18 34 26 30 29 C26 31 22 24 20 16 Z" fill={b.wing} stroke={b.edge} strokeWidth="1.4" opacity={id === "cristal" ? 0.75 : 1} />
      {id === "pavoreal" && <><circle cx="10" cy="10" r="3" fill="#3f74c4" stroke="#f6c744" strokeWidth="1" /><circle cx="30" cy="10" r="3" fill="#3f74c4" stroke="#f6c744" strokeWidth="1" /></>}
      {id === "cebra" && <path d="M8 6 L14 15 M13 4 L18 14 M32 6 L26 15 M27 4 L22 14" stroke={b.edge} strokeWidth="1.4" />}
      {id === "monarca" && <path d="M6 9 L18 15 M34 9 L22 15" stroke={b.edge} strokeWidth="1" />}
      <rect x="19" y="8" width="2" height="18" rx="1" fill="#2b2622" />
      <path d="M20 8 q-3 -5 -5 -6 M20 8 q3 -5 5 -6" stroke="#2b2622" strokeWidth="0.8" fill="none" />
    </svg>
  );
}

function ButterflyGuide({ seen }: { seen: Partial<Record<ButterflyId, number>> }) {
  const n = BUTTERFLIES.filter((b) => (seen[b.id] ?? 0) > 0).length;
  return (
    <section aria-labelledby="guia-mariposas" className="flex flex-col gap-2">
      <h3 id="guia-mariposas" className="text-sm font-semibold">Guía de mariposas <span className="font-normal text-muted-foreground">({n} de {BUTTERFLIES.length})</span></h3>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {BUTTERFLIES.map((b) => { const on = (seen[b.id] ?? 0) > 0; return (
          <li key={b.id} className={cn("flex items-center gap-2 rounded-2xl p-2 text-xs", on ? "bg-card" : "bg-secondary/60 text-muted-foreground")}>
            <span className={cn("block h-7 w-9 shrink-0", !on && "opacity-30 grayscale")}><ButterflyArt id={b.id} /></span>
            <span><span className="block font-semibold">{on ? b.name : "¿?"}</span>Le gustan las {likesText(b.likes)}.</span>
          </li>
        ); })}
      </ul>
    </section>
  );
}

/** Jardín de mariposas: siembra tres flores, riégalas y mira qué mariposas llegan según los colores. Una vez al día. */
export function ButterflyScene({ day, garden, onLine, onClose }: { day: string; garden?: ButterflyGarden; onLine: (s: string) => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [pots, setPots] = useState<(FlowerColor | null)[]>(() => Array(POTS).fill(null));
  const [water, setWater] = useState<number[]>(() => Array(POTS).fill(0));
  const [step, setStep] = useState<"sembrar" | "regar" | "llegan">("sembrar");
  const [came, setCame] = useState<ButterflyId[]>([]);
  const [coins, setCoins] = useState(0);
  const [fresh, setFresh] = useState(0);
  const sent = useRef(false);
  const seen = { ...garden?.seen };
  if (step === "llegan") for (const b of came) seen[b] = (seen[b] ?? 0) + 1;

  if (garden?.last === day && step === "sembrar") return <DoneToday text="Hoy ya sembramos flores. Las mariposas siguen revoloteando por el jardín." onClose={onClose}><ButterflyGuide seen={seen} /></DoneToday>;

  const color = (c: FlowerColor | null) => FLOWER_COLORS.find((f) => f.id === c)?.color ?? "#ccc";
  function waterPot(i: number) {
    if (step !== "regar" || water[i] >= WATERS) return;
    const w = water.map((x, j) => (j === i ? x + 1 : x));
    setWater(w); sfx("click");
    if (w.every((x) => x >= WATERS) && !sent.current) {
      sent.current = true;
      const list = butterfliesFor(pots as FlowerColor[]).map((b) => b.id);
      setCame(list);
      setTimeout(() => {
        setStep("llegan");
        void finishButterflies(list).then((r) => { setCoins(r?.coins ?? 0); setFresh(r?.fresh ?? 0); sfx("success"); onLine(doneLine(r, list.length ? "¡Mira cuántas mariposas! Yo no las persigo… bueno, un poquito." : "Hoy no vino ninguna. Probemos otros colores la próxima vez.")); });
      }, 500);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="relative grid grid-cols-3 gap-2 rounded-3xl bg-[#cfe8b8] p-3 dark:bg-[#3a5230]">
        {pots.map((c, i) => (
          <button key={i} type="button" onClick={() => waterPot(i)} disabled={step !== "regar" || water[i] >= WATERS} aria-label={step === "regar" ? `Regar la maceta ${i + 1}` : `Maceta ${i + 1}`} className="h-32 rounded-2xl active:scale-[0.97] disabled:active:scale-100">
            <FlowerArt color={color(c)} grown={step === "sembrar" ? 0 : step === "llegan" ? WATERS : water[i]} />
          </button>
        ))}
        {step === "llegan" && came.map((b, i) => (
          <motion.span key={b} className="pointer-events-none absolute block h-10 w-12" style={{ left: `${8 + ((i * 29) % 76)}%`, top: `${4 + ((i * 17) % 40)}%` }}
            initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translate(60px,-40px) scale(0.95)" }} animate={{ opacity: 1, transform: "translate(0px,0px) scale(1)" }} transition={{ duration: 0.7, delay: i * 0.25, ease: EASE_OUT }}>
            <ButterflyArt id={b} />
          </motion.span>
        ))}
      </div>
      {step === "sembrar" && (
        <>
          <p className="text-sm">Escoge el color de cada flor. Cada mariposa busca sus flores favoritas.</p>
          {pots.map((c, i) => (
            <div key={i} className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label={`Flor de la maceta ${i + 1}`}>
              <span className="w-20 text-xs font-semibold">Maceta {i + 1}</span>
              {FLOWER_COLORS.map((f) => <button key={f.id} type="button" role="radio" aria-checked={c === f.id} aria-label={f.name} onClick={() => { setPots(pots.map((x, j) => (j === i ? f.id : x))); sfx("click"); }} className={cn("size-11 rounded-full border-4 active:scale-[0.97]", c === f.id ? "border-primary" : "border-border")} style={{ background: f.color }} />)}
            </div>
          ))}
          <button type="button" disabled={pots.some((p) => !p)} onClick={() => { setStep("regar"); sfx("success"); onLine("¡Ahora a regar! Dos chorritos para cada flor."); }} className={cn(btn, "self-start bg-primary text-primary-foreground disabled:opacity-50")}>Sembrar</button>
          <ButterflyGuide seen={seen} />
        </>
      )}
      {step === "regar" && <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">Toca cada maceta para regarla ({water.reduce((a, b) => a + Math.min(b, WATERS), 0)} de {POTS * WATERS} chorritos).</p>}
      {step === "llegan" && (
        <>
          <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">
            {came.length ? `Llegaron ${came.length} ${came.length === 1 ? "mariposa" : "mariposas"}: ${came.map((b) => BUTTERFLIES.find((x) => x.id === b)!.name).join(", ")}.${fresh ? ` ¡${fresh === 1 ? "Una es nueva" : `${fresh} son nuevas`} en tu guía!` : ""}` : "Hoy no llegó ninguna mariposa. Mira la guía y prueba otros colores."} Ganaste {coins} monedas.
          </p>
          <ButterflyGuide seen={seen} />
        </>
      )}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{step === "llegan" ? "Volver" : "Salir"}</button>
    </div>
  );
}

// ── Fiesta de disfraces ─────────────────────────────────────────────

const wearName = (id: string) => WEAR_ITEMS.find((w) => w.id === id)?.name ?? id;

function CostumeShelf({ worn }: { worn: Partial<Record<CostumeId, number>> }) {
  const n = COSTUMES.filter((c) => (worn[c.id] ?? 0) > 0).length;
  return (
    <section aria-labelledby="baul" className="flex flex-col gap-2">
      <h3 id="baul" className="text-sm font-semibold">Disfraces completos <span className="font-normal text-muted-foreground">({n} de {COSTUMES.length})</span></h3>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {COSTUMES.map((c) => { const on = (worn[c.id] ?? 0) > 0; return (
          <li key={c.id} className={cn("flex flex-col items-center gap-1 rounded-2xl p-2 text-center text-xs font-semibold", on ? "bg-card" : "bg-secondary/60 text-muted-foreground")}>
            <span className={cn("block h-14", !on && "opacity-30 grayscale")}><MochitoFigure outfit={c.parts} /></span>{on ? c.name : "?"}
          </li>
        ); })}
      </ul>
    </section>
  );
}

/** Fiesta de disfraces: arma tu disfraz con el baúl, mira si los invitados lo adivinan y adivina los suyos. Una al día. */
export function CostumeScene({ day, costume, onLine, onClose }: { day: string; costume?: Costume; onLine: (s: string) => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [guests] = useState(() => guestsOf(day));
  const [outfit, setOutfit] = useState<Partial<Record<CostumeSlot, string>>>({});
  const [step, setStep] = useState<"vestir" | "adivinar" | "fin">("vestir");
  const [g, setG] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);
  const mine = costumeOf(outfit);
  const worn = { ...costume?.worn };
  if (step === "fin" && mine) worn[mine.id] = (worn[mine.id] ?? 0) + 1;

  if (costume?.last === day && step === "vestir") return <DoneToday text="Hoy ya fuimos a la fiesta de disfraces. Todavía tengo confeti en las orejas." onClose={onClose}><CostumeShelf worn={worn} /></DoneToday>;

  const close = closestCostume(outfit);
  const verdict = mine ? `Todos gritan: «¡Es ${mine.a}!». Lo adivinaron a la primera.` : close.costume && close.parts === 2 ? `Los invitados dudan: «¿Será ${close.costume.a}?». Casi: le falta una prenda.` : "Nadie sabe qué eres… ¡un disfraz único, inventado por ti!";
  function wear(slot: CostumeSlot, id: string) { setOutfit((o) => ({ ...o, [slot]: o[slot] === id ? undefined : id })); sfx("click"); }
  function choose(c: string) {
    if (picked) return;
    setPicked(c);
    const ok = c === guests[g].costume;
    if (ok) { setRight(right + 1); sfx("coin"); } else sfx("sad");
  }
  function next() {
    if (g + 1 < guests.length) { setG(g + 1); setPicked(null); return; }
    if (sent.current) return;
    sent.current = true;
    setStep("fin");
    void finishCostume(mine?.id ?? null, right).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, mine ? `¡Fui ${mine.a}! Mejor fiesta del año.` : "¡Qué fiesta! Mi disfraz inventado fue el más original.")); });
  }
  const dressed = Object.fromEntries(Object.entries(outfit).filter(([, v]) => v)) as Record<string, string>;

  return (
    <div className="flex flex-col gap-3">
      {step === "vestir" && (
        <>
          <div className="flex items-end gap-3">
            <span className="block h-32 shrink-0"><MochitoFigure outfit={dressed} /></span>
            <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm">Abre el baúl y arma tu disfraz. Si te pones las tres prendas de un disfraz, los invitados lo adivinan enseguida.</p>
          </div>
          {COSTUME_SLOTS.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center gap-2" role="group" aria-label={s.name}>
              <span className="w-16 text-xs font-semibold">{s.name}</span>
              {TRUNK[s.id].map((id) => <button key={id} type="button" aria-pressed={outfit[s.id] === id} onClick={() => wear(s.id, id)} className={cn("min-h-11 rounded-full border-2 px-3 text-xs font-semibold active:scale-[0.97]", outfit[s.id] === id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}>{wearName(id)}</button>)}
            </div>
          ))}
          <button type="button" disabled={!Object.keys(dressed).length} onClick={() => { setStep("adivinar"); sfx("success"); onLine(verdict); }} className={cn(btn, "self-start bg-primary text-primary-foreground disabled:opacity-50")}>¡A la fiesta!</button>
        </>
      )}
      {step === "adivinar" && (
        <>
          <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm">{verdict}</p>
          <p className="text-sm font-semibold" aria-live="polite">Invitado {g + 1} de {guests.length}: ¿de qué viene disfrazado?</p>
          <motion.div key={g} initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateX(16px)" }} animate={{ opacity: 1, transform: "translateX(0px)" }} transition={{ duration: 0.25, ease: EASE_OUT }} className="mx-auto h-44">
            <DressedImage char={guests[g].char} outfit={COSTUMES.find((c) => c.id === guests[g].costume)!.parts} className="h-full" alt={`Invitado ${g + 1} disfrazado`} />
          </motion.div>
          <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="¿Qué disfraz es?">
            {guests[g].options.map((o) => {
              const c = COSTUMES.find((x) => x.id === o)!;
              return <button key={o} type="button" disabled={!!picked} onClick={() => choose(o)} className={cn("min-h-11 rounded-full border-2 px-4 text-sm font-semibold active:scale-[0.97]", picked && o === guests[g].costume ? "border-[#2f7a3e] bg-[#a7d39a] text-[#1d3a1a]" : picked === o ? "border-[#c4453d] bg-[#f3b2ac] text-[#5a1d18]" : "border-border bg-card")}>{c.name}</button>;
            })}
          </div>
          {picked && (
            <>
              <p className="text-sm" aria-live="polite">{picked === guests[g].costume ? "¡Adivinaste!" : `Era ${COSTUMES.find((c) => c.id === guests[g].costume)!.a}.`} Mira: {Object.values(COSTUMES.find((c) => c.id === guests[g].costume)!.parts).map(wearName).map((x) => x.toLowerCase()).join(", ")}.</p>
              <button type="button" onClick={next} className={cn(btn, "self-start bg-primary text-primary-foreground")}>{g + 1 < guests.length ? "Siguiente invitado" : "Terminar la fiesta"}</button>
            </>
          )}
        </>
      )}
      {step === "fin" && (
        <>
          <div className="flex items-end gap-3">
            <span className="block h-28 shrink-0"><MochitoFigure outfit={dressed} /></span>
            <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm">{mine ? `Fuiste ${mine.a}` : "Fuiste con un disfraz inventado"} y adivinaste {right} de {guests.length} disfraces. Ganaste {coins} monedas.</p>
          </div>
          <CostumeShelf worn={worn} />
        </>
      )}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{step === "fin" ? "Volver" : "Salir"}</button>
    </div>
  );
}
