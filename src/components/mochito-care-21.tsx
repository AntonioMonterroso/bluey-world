"use client";

import { useState, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, Package, Radio as RadioIcon, X } from "lucide-react";
import { finishLighthouse, finishMoving, finishPlush, finishRadio } from "@/lib/mochito-actions";
import {
  CRANKS, PLUSHIES, ROOMS, SHIPS_PER_NIGHT, SKIES, SMUDGES, SONGS, STEER_NAMES, TOOLS,
  boxWeights, fragileBoxes, loadOk, movingOf, patientsOf, safeSteer, shipsOf, showOf, thing,
  type Lighthouse, type Moving, type PlushHospital, type PlushId, type Radio, type RoomId, type SkyId, type SongId, type Steer, type ThingId, type ToolId,
} from "@/lib/mochito-extra-19";
import { sfx } from "@/lib/sfx";
import { cn } from "@/lib/utils";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
type Done = { after: number; before: number; medals: string[]; sticker: { name: string } | null } | null | undefined;
const btn = "min-h-11 rounded-2xl px-5 text-sm font-semibold active:scale-[0.97]";
const answerCls = (shown: boolean, right: boolean, picked: boolean) => cn("min-h-11 rounded-2xl border-2 px-4 py-2 text-left text-sm font-semibold active:scale-[0.97]", shown && right ? "border-[#2f7a3e] bg-[#a7d39a] text-[#1d3a1a]" : shown && picked ? "border-[#c4453d] bg-[#f3b2ac] text-[#5a1d18]" : "border-border bg-card");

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
const mark = (ok: boolean) => (ok ? <Check className="size-4 shrink-0 text-[#2f7a3e]" aria-label="Bien" /> : <X className="size-4 shrink-0 text-[#c4453d]" aria-label="Faltó" />);
const result = (t: string) => <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">{t}</p>;

// ── Visita al faro ──────────────────────────────────────────────────

function Sea({ lit, rocks, ship, steer }: { lit: boolean; rocks?: "izq" | "der" | "ninguna"; ship?: string; steer?: Steer | null }) {
  const reduce = useReducedMotion();
  const dx = steer === "izq" ? -70 : steer === "der" ? 70 : 0;
  return (
    <div className="relative h-40 overflow-hidden rounded-3xl bg-[#1d2b4a]" aria-hidden>
      <div className="absolute inset-x-0 bottom-0 h-20 bg-[#24477a]" />
      {lit && <div className="absolute left-4 top-6 h-10 w-[70%] origin-left bg-[linear-gradient(90deg,rgba(255,230,140,.75),rgba(255,230,140,0))] [clip-path:polygon(0_45%,100%_0,100%_100%,0_55%)]" />}
      <svg viewBox="0 0 40 120" className="absolute bottom-0 left-2 h-36 w-12">
        <path d="M12 120 L16 30 H24 L28 120z" fill="#f4f1ea" />
        <path d="M13.5 90 H26.5 L27 100 H13z M14.5 60 H25.5 L26 70 H14z" fill="#d6453d" />
        <rect x="14" y="18" width="12" height="12" fill={lit ? "#ffe68c" : "#6a7484"} />
        <path d="M12 18 L20 8 L28 18z" fill="#d6453d" />
      </svg>
      {rocks && rocks !== "ninguna" && <svg viewBox="0 0 60 30" className={cn("absolute bottom-10 h-10 w-20", rocks === "izq" ? "left-[30%]" : "right-[8%]")}><path d="M0 30 L10 10 L22 18 L32 4 L46 16 L60 30z" fill="#4a4a52" /></svg>}
      {ship && (
        <div className="absolute bottom-12 left-[55%] -translate-x-1/2" style={{ transform: `translateX(${dx}px)`, transition: reduce ? "none" : "transform 600ms cubic-bezier(0.23, 1, 0.32, 1)" }}>
          <svg viewBox="0 0 50 36" className="h-10 w-14"><path d="M4 22 H46 L40 32 H10z" fill="#b5562f" /><path d="M24 4 V22" stroke="#f4f1ea" strokeWidth="2" /><path d="M26 6 L40 20 H26z" fill="#f4f1ea" /></svg>
        </div>
      )}
    </div>
  );
}

/** Visita al faro: limpias el vidrio, enciendes la luz y guías a los barcos lejos de las rocas. Una noche al día. */
export function LighthouseScene({ day, house, onLine, onClose }: { day: string; house?: Lighthouse; onLine: (s: string) => void; onClose: () => void }) {
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [clean, setClean] = useState<number[]>([]);
  const [cranks, setCranks] = useState(0);
  const [ships] = useState(() => shipsOf(day));
  const [k, setK] = useState(0);
  const [pick, setPick] = useState<Steer | null>(null);
  const [saved, setSaved] = useState(0);
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);

  if (house?.last === day && step === 0) return <DoneToday text={`Hoy ya cuidamos el faro. Llevamos ${house.saved ?? 0} barcos guiados a salvo.`} onClose={onClose} />;

  const ship = ships[Math.min(k, ships.length - 1)];
  const right = safeSteer(ship.rocks);
  function steer(s: Steer) { if (pick) return; setPick(s); if (s === right) { setSaved((n) => n + 1); sfx("coin"); } else sfx("sad"); }
  function next() {
    if (k + 1 < ships.length) { setK(k + 1); setPick(null); return; }
    if (sent.current) return;
    sent.current = true;
    setStep(3);
    void finishLighthouse(saved).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, saved === SHIPS_PER_NIGHT ? "¡Todos los barcos llegaron a salvo! El capitán nos saludó con la bocina." : "¡Qué noche! Los barcos ya están en el puerto.")); });
  }
  const why = ship.rocks === "ninguna" ? "No había rocas: lo mejor era seguir derecho." : `Las rocas estaban a la ${ship.rocks === "izq" ? "izquierda" : "derecha"}: había que girar al otro lado.`;

  return (
    <div className="flex flex-col gap-3">
      {steps(["Limpiar", "Encender", "Guiar"], Math.min(step, 2))}
      <Sea lit={step >= 2} rocks={step === 2 ? ship.rocks : undefined} ship={step === 2 ? ship.name : undefined} steer={pick} />
      {step === 0 && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">El vidrio de la lámpara está sucio. Toca cada mancha para limpiarla ({clean.length} de {SMUDGES}).</p>
          <div className="grid grid-cols-4 gap-2">{Array.from({ length: SMUDGES }, (_, i) => <button key={i} type="button" disabled={clean.includes(i)} aria-label={clean.includes(i) ? "Limpio" : `Mancha ${i + 1}`} onClick={() => { setClean((c) => (c.includes(i) ? c : [...c, i])); sfx("click"); }} className={cn("flex h-14 items-center justify-center rounded-2xl border-2 active:scale-[0.97]", clean.includes(i) ? "border-[#2f7a3e] bg-[#e4f2de]" : "border-border bg-[#c9c2b0]")}>{clean.includes(i) ? <Check className="size-5 text-[#2f7a3e]" aria-hidden /> : <span className="block size-6 rounded-full bg-[#7a6a50]/60" aria-hidden />}</button>)}</div>
          {clean.length === SMUDGES && <button type="button" onClick={() => { setStep(1); sfx("click"); }} className={cn(btn, "self-start bg-primary text-primary-foreground")}>Ya brilla</button>}
        </>
      )}
      {step === 1 && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Dale vuelta a la manivela para prender la luz ({cranks} de {CRANKS}).</p>
          <button type="button" onClick={() => { const n = cranks + 1; setCranks(n); sfx("click"); if (n >= CRANKS) { setStep(2); sfx("success"); } }} className="min-h-14 rounded-3xl bg-[#f0c040] text-lg font-semibold text-[#2b2622] active:scale-[0.97]">Girar la manivela</button>
        </>
      )}
      {step === 2 && (
        <>
          <p className="text-sm font-semibold">Barco {k + 1} de {ships.length}: «{ship.name}» viene hacia la costa. {ship.rocks === "ninguna" ? "No se ven rocas." : `Hay rocas a la ${ship.rocks === "izq" ? "izquierda" : "derecha"}.`} ¿Qué señal le das?</p>
          <div className="flex flex-col gap-2 sm:flex-row">{(["izq", "recto", "der"] as Steer[]).map((s) => <button key={s} type="button" disabled={!!pick} onClick={() => steer(s)} className={answerCls(!!pick, s === right, pick === s)}>{STEER_NAMES[s]}</button>)}</div>
          {pick && result(`${pick === right ? "¡A salvo! " : "¡Uy, casi! "}${why}`)}
          {pick && <button type="button" onClick={next} className={cn(btn, "self-start bg-primary text-primary-foreground")}>{k + 1 < ships.length ? "Siguiente barco" : "Terminar la noche"}</button>}
        </>
      )}
      {step === 3 && result(`Guiaste ${saved} de ${ships.length} barcos a salvo. Ganaste ${coins} monedas.`)}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{step === 3 ? "Volver" : "Salir"}</button>
    </div>
  );
}

// ── Hospital de peluches ────────────────────────────────────────────

export function PlushArt({ id, sick = false, size = 72 }: { id: PlushId; sick?: boolean; size?: number }) {
  const p = PLUSHIES.find((x) => x.id === id)!;
  const c = p.color;
  return (
    <svg viewBox="0 0 80 80" width={size} height={size} aria-hidden>
      {id === "conejo" && <><ellipse cx="30" cy="14" rx="6" ry="16" fill={c} /><ellipse cx="50" cy="14" rx="6" ry="16" fill={c} /></>}
      {id === "jirafa" && <><rect x="34" y="4" width="12" height="24" fill={c} /><circle cx="33" cy="6" r="3" fill="#8a5a2e" /><circle cx="47" cy="6" r="3" fill="#8a5a2e" /></>}
      {id === "oso" && <><circle cx="24" cy="22" r="8" fill={c} /><circle cx="56" cy="22" r="8" fill={c} /></>}
      {id === "elefante" && <><ellipse cx="18" cy="36" rx="12" ry="14" fill={c} /><ellipse cx="62" cy="36" rx="12" ry="14" fill={c} /></>}
      {id === "dragon" && <path d="M28 18 l4 -10 l4 10 M44 18 l4 -10 l4 10" fill={c} stroke={c} strokeWidth="3" />}
      <circle cx="40" cy="38" r="20" fill={c} />
      <ellipse cx="40" cy="66" rx="18" ry="12" fill={c} />
      {id === "pato" && <ellipse cx="40" cy="44" rx="8" ry="4" fill="#e8843a" />}
      {id === "elefante" && <path d="M40 44 q2 14 -6 18" stroke={c} strokeWidth="7" fill="none" strokeLinecap="round" />}
      <circle cx="33" cy="34" r="3" fill="#2b2622" />
      <circle cx="47" cy="34" r="3" fill="#2b2622" />
      {id !== "pato" && id !== "elefante" && <circle cx="40" cy="42" r="2.5" fill="#5a3e2a" />}
      {sick && <path d="M24 56 l6 4 l-6 4 l6 4" stroke="#fff" strokeWidth="2" fill="none" />}
    </svg>
  );
}

/** Hospital de peluches: revisas qué tiene cada uno y lo curas con la herramienta correcta. Un turno al día. */
export function PlushScene({ day, hospital, onLine, onClose }: { day: string; hospital?: PlushHospital; onLine: (s: string) => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [list] = useState(() => patientsOf(day));
  const [k, setK] = useState(0);
  const [seen, setSeen] = useState(false);
  const [pick, setPick] = useState<ToolId | null>(null);
  const [cured, setCured] = useState(0);
  const [fin, setFin] = useState(false);
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);
  const healed = { ...hospital?.healed };
  if (fin && hospital?.last !== day) for (const p of list) healed[p.plush] = (healed[p.plush] ?? 0) + 1;

  if (hospital?.last === day && k === 0 && !fin) return <DoneToday text="Hoy ya atendimos el hospital de peluches. Todos se fueron contentos." onClose={onClose}><Ward healed={healed} /></DoneToday>;

  const p = list[Math.min(k, list.length - 1)];
  const name = PLUSHIES.find((x) => x.id === p.plush)!.name;
  function use(t: ToolId) { if (pick) return; setPick(t); if (t === p.ailment.tool) { setCured((n) => n + 1); sfx("coin"); } else sfx("sad"); }
  function next() {
    if (k + 1 < list.length) { setK(k + 1); setSeen(false); setPick(null); return; }
    if (sent.current) return;
    sent.current = true;
    setFin(true);
    void finishPlush(list.map((x) => x.plush), cured).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, cured === list.length ? "¡Todos los peluches quedaron como nuevos!" : "¡Hospital cerrado por hoy! Los peluches se fueron abrazados.")); });
  }
  const toolName = (t: ToolId) => TOOLS.find((x) => x.id === t)!.name;

  return (
    <div className="flex flex-col gap-3">
      {!fin ? (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Paciente {k + 1} de {list.length}: {name}</p>
          <motion.div key={p.plush} initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "scale(0.95)" }} animate={{ opacity: 1, transform: "scale(1)" }} transition={{ duration: 0.3, ease: EASE_OUT }} className="flex items-center gap-3 self-start rounded-3xl bg-[#e8f2f6] px-4 py-3 dark:bg-[#2a3e4c]">
            <PlushArt id={p.plush} sick={!pick || pick !== p.ailment.tool} />
            {seen ? <p className="max-w-56 text-sm">{p.ailment.text}</p> : <p className="text-sm text-muted-foreground">Primero hay que revisarlo.</p>}
          </motion.div>
          {!seen ? (
            <button type="button" onClick={() => { setSeen(true); sfx("click"); }} className={cn(btn, "self-start bg-primary text-primary-foreground")}>Revisar al paciente</button>
          ) : (
            <>
              <p className="text-sm">¿Con qué lo curamos?</p>
              <div className="grid grid-cols-2 gap-2">{TOOLS.map((t) => <button key={t.id} type="button" disabled={!!pick} onClick={() => use(t.id)} className={answerCls(!!pick, t.id === p.ailment.tool, pick === t.id)}>{t.name}</button>)}</div>
              {pick && result(pick === p.ailment.tool ? `¡Listo! ${cap(PLUSHIES.find((x) => x.id === p.plush)!.al)} ya no le duele nada.` : `Con eso no se arregla. Necesitaba: ${toolName(p.ailment.tool).toLowerCase()}. Ya se lo pusimos.`)}
              {pick && <button type="button" onClick={next} className={cn(btn, "self-start bg-primary text-primary-foreground")}>{k + 1 < list.length ? "Siguiente paciente" : "Dar de alta"}</button>}
            </>
          )}
        </>
      ) : (
        <>
          {result(`Curaste a ${cured} de ${list.length} a la primera. Ganaste ${coins} monedas.`)}
          <Ward healed={healed} />
        </>
      )}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{fin ? "Volver" : "Salir"}</button>
    </div>
  );
}
function Ward({ healed }: { healed: Partial<Record<PlushId, number>> }) {
  return (
    <section aria-labelledby="pacientes" className="flex flex-col gap-2">
      <h3 id="pacientes" className="text-sm font-semibold">Peluches que curaste <span className="font-normal text-muted-foreground">({PLUSHIES.filter((p) => (healed[p.id] ?? 0) > 0).length} de {PLUSHIES.length})</span></h3>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {PLUSHIES.map((p) => { const n = healed[p.id] ?? 0; return <li key={p.id} className={cn("flex flex-col items-center gap-1 rounded-2xl p-1 text-center text-[11px] font-semibold", n ? "bg-card" : "bg-secondary/60 text-muted-foreground")}><span className={cn(!n && "opacity-25 grayscale")}><PlushArt id={p.id} size={44} /></span>{n ? p.name : "?"}</li>; })}
      </ul>
    </section>
  );
}

// ── Día de mudanza ──────────────────────────────────────────────────

/** Día de mudanza: cada cosa a la caja de su cuarto, «frágil» en las cajas delicadas y el camión cargado de pesado a liviano. Una al día. */
export function MovingScene({ day, moving, onLine, onClose }: { day: string; moving?: Moving; onLine: (s: string) => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [items] = useState(() => movingOf(day));
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [packed, setPacked] = useState<Partial<Record<ThingId, RoomId>>>({});
  const [marked, setMarked] = useState<RoomId[]>([]);
  const [order, setOrder] = useState<RoomId[]>([]);
  const [coins, setCoins] = useState(0);
  const [stars, setStars] = useState(0);
  const sent = useRef(false);

  if (moving?.last === day && step === 0 && !Object.keys(packed).length) return <DoneToday text="Hoy ya ayudamos con la mudanza. Me quedé dormido en una caja vacía." onClose={onClose} />;

  const n = Object.keys(packed).length;
  const cur = items[Math.min(n, items.length - 1)];
  const packErr = items.filter((id) => packed[id] && packed[id] !== thing(id).room).length;
  const w = boxWeights(packed);
  const fragile = fragileBoxes(packed);
  const fragileOk = fragile.every((r) => marked.includes(r)) && marked.every((r) => fragile.includes(r));
  const roomName = (r: RoomId) => ROOMS.find((x) => x.id === r)!.name;
  const weightWord = (v: number) => (v >= 5 ? "muy pesada" : v >= 3 ? "pesada" : v >= 2 ? "mediana" : "liviana");

  function finish(o: RoomId[]) {
    if (sent.current) return;
    sent.current = true;
    const s = (packErr === 0 ? 1 : 0) + (fragileOk ? 1 : 0) + (loadOk(o, w) ? 1 : 0);
    setStars(s);
    setStep(3);
    void finishMoving(s).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, s === 3 ? "¡Mudanza perfecta! No se rompió ni un plato." : "¡Ya está todo en la casa nueva! Ahora a desempacar.")); });
  }
  function load(r: RoomId) {
    if (order.includes(r)) return;
    const o = [...order, r];
    setOrder(o); sfx("click");
    if (o.length === ROOMS.length) finish(o);
  }

  return (
    <div className="flex flex-col gap-3">
      {steps(["Empacar", "Frágil", "Camión"], Math.min(step, 2))}
      {step === 0 && (
        n < items.length ? (
          <>
            <p className="text-sm font-semibold" aria-live="polite">Cosa {n + 1} de {items.length}: ¿en la caja de qué cuarto va?</p>
            <motion.p key={cur} initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "scale(0.95)" }} animate={{ opacity: 1, transform: "scale(1)" }} transition={{ duration: 0.2, ease: EASE_OUT }} className="self-center rounded-3xl bg-secondary/60 px-6 py-4 font-heading text-2xl">{thing(cur).name}</motion.p>
            <div className="grid grid-cols-2 gap-2">{ROOMS.map((r) => <button key={r.id} type="button" onClick={() => { setPacked((p) => (p[cur] ? p : { ...p, [cur]: r.id })); sfx(r.id === thing(cur).room ? "click" : "sad"); }} className="flex min-h-14 items-center justify-center gap-2 rounded-2xl border-2 border-[#b08a5a] bg-[#e8d3b0] font-semibold text-[#3a2a1a] active:scale-[0.97]"><Package className="size-5" aria-hidden /> {r.name}</button>)}</div>
          </>
        ) : (
          <>
            {result(packErr === 0 ? "¡Cada cosa quedó en la caja de su cuarto!" : `Se fueron ${packErr} ${packErr === 1 ? "cosa" : "cosas"} a otra caja: ${items.filter((id) => packed[id] !== thing(id).room).map((id) => `${thing(id).name.toLowerCase()} (es de ${roomName(thing(id).room).toLowerCase()})`).join(", ")}.`)}
            <button type="button" onClick={() => { setStep(1); sfx("click"); }} className={cn(btn, "self-start bg-primary text-primary-foreground")}>Cerrar las cajas</button>
          </>
        )
      )}
      {step === 1 && (
        <>
          <p className="text-sm"><span className="font-semibold">Pon la etiqueta «Frágil» en las cajas que llevan algo que se puede romper.</span> Toca una caja para ponerla o quitarla.</p>
          <ul className="grid grid-cols-2 gap-2">
            {ROOMS.map((r) => { const on = marked.includes(r.id); const inside = items.filter((id) => packed[id] === r.id); return (
              <li key={r.id}><button type="button" aria-pressed={on} onClick={() => { setMarked((m) => (m.includes(r.id) ? m.filter((x) => x !== r.id) : [...m, r.id])); sfx("click"); }} className={cn("flex min-h-20 w-full flex-col items-start gap-1 rounded-2xl border-2 p-2 text-left active:scale-[0.97]", on ? "border-[#c4453d] bg-[#fbe3df]" : "border-[#b08a5a] bg-[#e8d3b0]")}>
                <span className="flex w-full items-center justify-between text-sm font-semibold text-[#3a2a1a]">{r.name}{on && <span className="rounded bg-[#c4453d] px-1.5 text-[10px] uppercase text-white">Frágil</span>}</span>
                <span className="text-xs text-[#5a4a3a]">{inside.length ? inside.map((id) => thing(id).name).join(", ") : "Vacía"}</span>
              </button></li>
            ); })}
          </ul>
          <button type="button" onClick={() => { setStep(2); sfx("click"); }} className={cn(btn, "self-start bg-primary text-primary-foreground")}>Llamar al camión</button>
        </>
      )}
      {step === 2 && (
        <>
          <p className="text-sm"><span className="font-semibold">Sube las cajas al camión:</span> primero la más pesada, que va abajo, y al final la más liviana.</p>
          <div className="flex flex-wrap gap-2">{ROOMS.filter((r) => !order.includes(r.id)).map((r) => <button key={r.id} type="button" onClick={() => load(r.id)} className="flex min-h-14 flex-col items-center justify-center rounded-2xl border-2 border-[#b08a5a] bg-[#e8d3b0] px-3 text-[#3a2a1a] active:scale-[0.97]"><span className="text-sm font-semibold">{r.name}</span><span className="text-xs">{weightWord(w[r.id])}</span></button>)}</div>
          <ol className="flex flex-col-reverse gap-1 rounded-2xl border-4 border-[#3f74c4] p-2" aria-label="Camión">{order.map((r, i) => <li key={r} className="rounded-xl bg-[#e8d3b0] px-3 py-1 text-sm text-[#3a2a1a]">{i + 1}. {roomName(r)} · {weightWord(w[r])}</li>)}{!order.length && <li className="text-sm text-muted-foreground">El camión está vacío.</li>}</ol>
        </>
      )}
      {step === 3 && (
        <>
          {result(`${stars} de 3 estrellas. Ganaste ${coins} monedas.`)}
          <ul className="flex flex-col gap-1 text-sm">
            <li className="flex gap-1">{mark(packErr === 0)} Cada cosa en la caja de su cuarto.</li>
            <li className="flex gap-1">{mark(fragileOk)} «Frágil» justo en las cajas con cosas delicadas{fragileOk ? "" : ` (${fragile.length ? fragile.map(roomName).join(", ") : "ninguna"})`}.</li>
            <li className="flex gap-1">{mark(loadOk(order, w))} Lo pesado abajo y lo liviano arriba.</li>
          </ul>
        </>
      )}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{step === 3 ? "Volver" : "Salir"}</button>
    </div>
  );
}

// ── Estudio de radio ────────────────────────────────────────────────

function Window({ sky }: { sky: SkyId }) {
  return (
    <svg viewBox="0 0 120 80" className="h-24 w-36" role="img" aria-label="La ventana del estudio">
      <rect width="120" height="80" rx="8" fill={sky === "sol" ? "#9fd3f0" : sky === "lluvia" ? "#7a8a9a" : sky === "nublado" ? "#b9c4cc" : "#a9cfe4"} />
      {sky === "sol" && <circle cx="90" cy="22" r="12" fill="#f6c744" />}
      {(sky === "nublado" || sky === "lluvia") && <><ellipse cx="40" cy="26" rx="22" ry="10" fill="#eef0f2" /><ellipse cx="80" cy="34" rx="20" ry="9" fill="#dfe4e8" /></>}
      {sky === "lluvia" && [20, 35, 50, 65, 80, 95].map((x) => <path key={x} d={`M${x} 44 l-4 10`} stroke="#d8eef8" strokeWidth="2" />)}
      {sky === "viento" && <><path d="M10 30 q20 -8 40 0 t40 0" stroke="#fff" strokeWidth="2.5" fill="none" /><path d="M20 48 q20 -8 40 0 t40 0" stroke="#fff" strokeWidth="2.5" fill="none" /><path d="M96 14 l10 8 l-12 4z" fill="#d6453d" /></>}
      <path d="M60 0 V80 M0 40 H120" stroke="#f4f1ea" strokeWidth="4" />
    </svg>
  );
}

/** Estudio de radio: pones la canción que piden, das el clima mirando por la ventana y contestas dos llamadas. Un programa al día. */
export function RadioScene({ day, radio, onLine, onClose }: { day: string; radio?: Radio; onLine: (s: string) => void; onClose: () => void }) {
  const [show] = useState(() => showOf(day));
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [song, setSong] = useState<SongId | null>(null);
  const [sky, setSky] = useState<SkyId | null>(null);
  const [call, setCall] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);
  const [good, setGood] = useState(0);
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);
  const played = { ...radio?.played };

  if (radio?.last === day && step === 0) return <DoneToday text="Hoy ya hicimos el programa de radio. ¡Nos escucharon en todo el barrio!" onClose={onClose}><Records played={played} /></DoneToday>;

  const songOk = !!song && SONGS.find((s) => s.id === song)!.mood === show.request.mood;
  const skyOk = sky === show.sky;
  const c = show.calls[Math.min(call, show.calls.length - 1)];
  function finish(g: number) {
    if (sent.current || !song) return;
    sent.current = true;
    setStep(3);
    const total = (songOk ? 1 : 0) + (skyOk ? 1 : 0) + g;
    void finishRadio(song, total).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, total === 4 ? "¡Programa perfecto! Los oyentes llamaron para felicitarnos." : "¡Y eso fue todo por hoy en radio Mochito! Guau guau.")); });
  }
  if (step === 3 && song && radio?.last !== day) played[song] = (radio?.played?.[song] ?? 0) + 1;

  return (
    <div className="flex flex-col gap-3">
      {steps(["Canción", "Clima", "Llamadas"], Math.min(step, 2))}
      <div className="flex items-center gap-2 rounded-2xl bg-[#2b2622] px-3 py-2 text-sm text-white"><RadioIcon className="size-5 text-[#f0c040]" aria-hidden /><span className="font-semibold">Radio Mochito</span><span className={cn("ml-auto rounded-full px-2 text-xs font-semibold", step < 3 ? "bg-[#d6453d]" : "bg-white/20")}>{step < 3 ? "AL AIRE" : "FUERA DEL AIRE"}</span></div>
      {step === 0 && (
        <>
          <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm"><span className="font-semibold">Mensaje de un oyente:</span> «{show.request.text}»</p>
          <p className="text-sm font-semibold">¿Qué canción pones?</p>
          <div className="grid gap-2 sm:grid-cols-2">{SONGS.map((s) => <button key={s.id} type="button" disabled={!!song} onClick={() => { setSong(s.id); sfx(s.mood === show.request.mood ? "coin" : "sad"); }} className={answerCls(!!song, s.mood === show.request.mood, song === s.id)}>{s.name}</button>)}</div>
          {song && result(songOk ? "¡Justo lo que pidieron!" : "Esa no le queda al pedido, pero la sonamos igual. En verde quedaron las que servían.")}
          {song && <button type="button" onClick={() => { setStep(1); sfx("click"); }} className={cn(btn, "self-start bg-primary text-primary-foreground")}>Ahora, el clima</button>}
        </>
      )}
      {step === 1 && (
        <>
          <p className="text-sm font-semibold">Mira por la ventana del estudio. ¿Qué clima anuncias?</p>
          <div className="self-center"><Window sky={show.sky} /></div>
          <div className="flex flex-col gap-2">{SKIES.map((s) => <button key={s.id} type="button" disabled={!!sky} onClick={() => { setSky(s.id); sfx(s.id === show.sky ? "coin" : "sad"); }} className={answerCls(!!sky, s.id === show.sky, sky === s.id)}>{s.name}: «{s.line}»</button>)}</div>
          {sky && <button type="button" onClick={() => { setStep(2); sfx("click"); }} className={cn(btn, "self-start bg-primary text-primary-foreground")}>Abrir las llamadas</button>}
        </>
      )}
      {step === 2 && (
        <>
          <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm"><span className="font-semibold">Llamada {call + 1} de {show.calls.length}:</span> «{c.q}»</p>
          <p className="text-sm font-semibold">¿Qué le aconsejas?</p>
          <div className="flex flex-col gap-2">{c.options.map((o) => <button key={o} type="button" disabled={!!answer} onClick={() => { setAnswer(o); if (o === c.good) { setGood((g) => g + 1); sfx("coin"); } else sfx("sad"); }} className={answerCls(!!answer, o === c.good, answer === o)}>{o}</button>)}</div>
          {answer && <button type="button" onClick={() => { if (call + 1 < show.calls.length) { setCall(call + 1); setAnswer(null); } else finish(good); }} className={cn(btn, "self-start bg-primary text-primary-foreground")}>{call + 1 < show.calls.length ? "Siguiente llamada" : "Cerrar el programa"}</button>}
        </>
      )}
      {step === 3 && (
        <>
          {result(`Canción ${songOk ? "justa" : "cambiada"}, clima ${skyOk ? "bien dado" : "equivocado"} y ${good} de ${show.calls.length} buenos consejos. Ganaste ${coins} monedas.`)}
          <Records played={played} />
        </>
      )}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{step === 3 ? "Volver" : "Salir"}</button>
    </div>
  );
}
function Records({ played }: { played: Partial<Record<SongId, number>> }) {
  return (
    <section aria-labelledby="discos" className="flex flex-col gap-2">
      <h3 id="discos" className="text-sm font-semibold">Canciones que sonaron <span className="font-normal text-muted-foreground">({SONGS.filter((s) => (played[s.id] ?? 0) > 0).length} de {SONGS.length})</span></h3>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {SONGS.map((s) => { const n = played[s.id] ?? 0; return <li key={s.id} className={cn("flex items-center gap-2 rounded-2xl p-2 text-xs font-semibold", n ? "bg-card" : "bg-secondary/60 text-muted-foreground")}><span className={cn("block size-6 shrink-0 rounded-full border-4 border-[#2b2622] bg-[#d6453d]", !n && "opacity-25")} aria-hidden />{n ? s.name : "?"}</li>; })}
      </ul>
    </section>
  );
}
