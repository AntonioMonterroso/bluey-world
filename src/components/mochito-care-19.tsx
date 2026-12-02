"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { finishBees, finishHike, finishLaundry, finishParade } from "@/lib/mochito-actions";
import {
  BEATS, BEAT_MS, CLOTHES, DECO_MAX, FLOAT_COLORS, FLOAT_DECOS, FLOAT_SHAPES, FRAMES, HONEYS, JAR_HIGH, JAR_LOW, JAR_MS, PACK_ITEMS, PACK_MAX, SUIT, TRACKS, TRAILS, WATER,
  basketOf, beatHit, honeyOf, isWhite, jarOk, packMissing, socksOf, sortErrors, trackOptions, tracksOf,
  type Bees, type ClothId, type Float, type FloatDeco, type Hike, type HoneyId, type Laundry, type PackId, type Parade, type SuitId, type TrackId, type TrailId,
} from "@/lib/mochito-extra-17";
import { sfx } from "@/lib/sfx";
import { cn } from "@/lib/utils";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
type Done = { after: number; before: number; medals: string[]; sticker: { name: string } | null } | null | undefined;
const btn = "min-h-11 rounded-2xl px-5 text-sm font-semibold active:scale-[0.97]";
const chip = (on: boolean) => cn("min-h-11 rounded-full border-2 px-4 text-sm font-semibold active:scale-[0.97]", on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card");
const answerCls = (shown: boolean, right: boolean, picked: boolean) => cn("min-h-11 rounded-full border-2 px-4 text-sm font-semibold active:scale-[0.97]", shown && right ? "border-[#2f7a3e] bg-[#a7d39a] text-[#1d3a1a]" : shown && picked ? "border-[#c4453d] bg-[#f3b2ac] text-[#5a1d18]" : "border-border bg-card");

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

// ── Caminata en la montaña ──────────────────────────────────────────

function TrackArt({ id }: { id: TrackId }) {
  const ink = "#5a3e2a";
  const one = (x: number, y: number) => {
    if (id === "venado") return <g key={`${x}${y}`} fill={ink}><path d={`M${x - 7} ${y + 10} q-3 -14 5 -20 q2 10 -1 20z`} /><path d={`M${x + 7} ${y + 10} q3 -14 -5 -20 q-2 10 1 20z`} /></g>;
    if (id === "conejo") return <g key={`${x}${y}`} fill={ink}><ellipse cx={x - 5} cy={y - 4} rx="3.5" ry="10" /><ellipse cx={x + 5} cy={y - 4} rx="3.5" ry="10" /><circle cx={x - 2} cy={y + 12} r="3" /><circle cx={x + 3} cy={y + 18} r="3" /></g>;
    if (id === "pajaro") return <g key={`${x}${y}`} stroke={ink} strokeWidth="3" strokeLinecap="round" fill="none"><path d={`M${x} ${y + 12} v-10 M${x} ${y + 2} l-8 -10 M${x} ${y + 2} v-14 M${x} ${y + 2} l8 -10`} /></g>;
    if (id === "mapache") return <g key={`${x}${y}`} fill={ink}><ellipse cx={x} cy={y + 6} rx="8" ry="7" />{[-8, -4, 0, 4, 8].map((d, i) => <ellipse key={d} cx={x + d} cy={y - 6 - (i === 2 ? 3 : i % 2 ? 2 : 0)} rx="1.8" ry="6" />)}</g>;
    return <g key={`${x}${y}`} fill={ink}><path d={`M${x - 8} ${y + 10} q0 -10 8 -10 q8 0 8 10 q-8 4 -16 0z`} />{[-9, -3, 3, 9].map((d, i) => <ellipse key={d} cx={x + d} cy={y - 6 - (i === 1 || i === 2 ? 4 : 0)} rx="3" ry="4" />)}</g>;
  };
  return (
    <svg viewBox="0 0 120 80" className="h-28 w-40" role="img" aria-label="Huellas en el lodo">
      <rect width="120" height="80" rx="12" fill="#d9c3a0" />
      {one(38, 50)}
      {one(80, 28)}
    </svg>
  );
}

const TRAIL_PTS = [[20, 108], [60, 99], [95, 85], [120, 70], [150, 48], [190, 14]] as const;
/** Cuánto se mueve la huellita sobre el camino, en % del dibujo (300 × 112). */
function trailAt(p: number) {
  const f = Math.max(0, Math.min(1, p)) * (TRAIL_PTS.length - 1);
  const i = Math.min(Math.floor(f), TRAIL_PTS.length - 2);
  const t = f - i;
  const x = TRAIL_PTS[i][0] + (TRAIL_PTS[i + 1][0] - TRAIL_PTS[i][0]) * t;
  const y = TRAIL_PTS[i][1] + (TRAIL_PTS[i + 1][1] - TRAIL_PTS[i][1]) * t;
  return [((x - 20) / 300) * 100, ((y - 108) / 112) * 100];
}

/** Caminata en la montaña: escoges sendero, empacas la mochila, adivinas huellas y llegas a la cumbre. Una al día. */
export function HikeScene({ day, hike, onLine, onClose }: { day: string; hike?: Hike; onLine: (s: string) => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [trail, setTrail] = useState<TrailId | null>(null);
  const [pack, setPack] = useState<PackId[]>([]);
  const [tracks] = useState(() => tracksOf(day));
  const [k, setK] = useState(0);
  const [pick, setPick] = useState<TrackId | null>(null);
  const [right, setRight] = useState(0);
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);
  const peaks = { ...hike?.peaks };

  if (hike?.last === day && step === 0) return <DoneToday text="Hoy ya subimos a la montaña. Me duelen las patitas, pero valió la pena." onClose={onClose}><Peaks peaks={peaks} /></DoneToday>;

  const t = trail ? TRAILS.find((x) => x.id === trail)! : null;
  const missing = trail ? packMissing(trail, pack) : [];
  const progress = step === 3 ? 1 : step === 2 ? 0.35 + (k / tracks.length) * 0.5 : step === 1 ? 0.15 : 0;
  const tr = tracks[Math.min(k, tracks.length - 1)];
  const opts = trackOptions(day, tr);
  const trackName = (id: TrackId) => TRACKS.find((x) => x.id === id)!.name;

  function answer(o: TrackId) { if (pick) return; setPick(o); if (o === tr) { setRight(right + 1); sfx("coin"); } else sfx("sad"); }
  function next() {
    if (k + 1 < tracks.length) { setK(k + 1); setPick(null); return; }
    if (sent.current || !trail) return;
    sent.current = true;
    setStep(3);
    const packed = 3 - missing.length;
    void finishHike(trail, packed, missing.length, right).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, missing.length ? "¡Llegamos! La próxima empaco mejor." : "¡Llegamos con todo lo necesario! Qué vista.")); });
  }
  if (step === 3 && trail) peaks[trail] = hike?.last === day ? peaks[trail] ?? 0 : (hike?.peaks?.[trail] ?? 0) + 1;

  return (
    <div className="flex flex-col gap-3">
      {steps(["Sendero", "Mochila", "Huellas", "Cumbre"], step)}
      <div className="relative h-28 overflow-hidden rounded-3xl bg-[#cfe6f2] dark:bg-[#2a3e4c]" aria-hidden>
        <svg viewBox="0 0 300 112" preserveAspectRatio="none" className="absolute inset-0 size-full">
          <path d="M0 112 L90 30 L130 60 L190 8 L300 112z" fill={t?.color ?? "#6a8a5a"} />
          <path d="M175 22 L190 8 L205 22 L196 18 L190 24 L184 18z" fill="#fff" opacity=".85" />
          {trail === "cascada" && <path d="M232 52 Q236 80 240 112 H252 Q246 80 244 52z" fill="#8fc6e8" />}
          {trail === "volcan" && <path d="M186 6 q-4 -6 2 -6 q6 -2 4 4" fill="none" stroke="#b9b0a8" strokeWidth="3" strokeLinecap="round" />}
          {trail === "bosque" && [40, 70, 230, 262].map((x) => <path key={x} d={`M${x} 104 l8 -18 l8 18z`} fill="#2f5f34" />)}
          <path d="M20 108 Q90 90 120 70 T190 14" fill="none" stroke="#f4ead8" strokeWidth="3" strokeDasharray="6 6" />
        </svg>
        <div className="absolute inset-0" style={{ transform: `translate(${trailAt(progress)[0]}%, ${trailAt(progress)[1]}%)`, transition: reduce ? "none" : "transform 700ms cubic-bezier(0.23, 1, 0.32, 1)" }}>
          <span className="absolute block size-6 -translate-x-1/2 translate-y-1/2 rounded-full border-2 border-white bg-[#c98a4a]" style={{ left: `${(20 / 300) * 100}%`, bottom: `${(4 / 112) * 100}%` }} />
        </div>
      </div>
      {step === 0 && (
        <>
          <p className="text-sm font-semibold">¿Por cuál sendero subimos hoy?</p>
          <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Sendero">
            {TRAILS.map((x) => <button key={x.id} type="button" role="radio" aria-checked={trail === x.id} onClick={() => { setTrail(x.id); sfx("click"); }} className={cn("flex min-h-14 flex-col items-start gap-1 rounded-2xl border-2 p-3 text-left text-sm active:scale-[0.97]", trail === x.id ? "border-primary bg-primary/10" : "border-border bg-card")}><span className="font-semibold">{x.name}</span><span className="text-xs text-muted-foreground">Hasta {x.peak.toLowerCase()}{(peaks[x.id] ?? 0) > 0 ? " · ya fuiste" : ""}</span></button>)}
          </div>
          <button type="button" disabled={!trail} onClick={() => { setStep(1); sfx("click"); }} className={cn(btn, "self-start bg-primary text-primary-foreground disabled:opacity-50")}>Este sendero</button>
        </>
      )}
      {step === 1 && t && (
        <>
          <p className="text-sm"><span className="font-semibold">Empaca {PACK_MAX} cosas.</span> Piensa cómo será {t.lo}: ¿hará sol, frío, estará oscuro, habrá muchos caminos?</p>
          <div className="flex flex-wrap gap-2">
            {PACK_ITEMS.map((x) => { const on = pack.includes(x.id); return <button key={x.id} type="button" aria-pressed={on} disabled={!on && pack.length >= PACK_MAX} onClick={() => { setPack(on ? pack.filter((p) => p !== x.id) : [...pack, x.id]); sfx("click"); }} className={cn(chip(on), "disabled:opacity-40")}>{x.name}</button>; })}
          </div>
          <p className="text-xs text-muted-foreground" aria-live="polite">Llevas {pack.length} de {PACK_MAX}.{pack.length >= PACK_MAX ? " Para cambiar, quita una." : ""}</p>
          <button type="button" disabled={pack.length < PACK_MAX} onClick={() => { setStep(2); sfx("click"); }} className={cn(btn, "self-start bg-primary text-primary-foreground disabled:opacity-50")}>¡A caminar!</button>
        </>
      )}
      {step === 2 && (
        <>
          <p className="text-sm font-semibold">Huella {k + 1} de {tracks.length}: ¿de quién son estas huellas?</p>
          <motion.div key={tr} initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "scale(0.95)" }} animate={{ opacity: 1, transform: "scale(1)" }} transition={{ duration: 0.3, ease: EASE_OUT }} className="self-center"><TrackArt id={tr} /></motion.div>
          <div className="flex flex-wrap gap-2">{opts.map((o) => <button key={o} type="button" disabled={!!pick} onClick={() => answer(o)} className={answerCls(!!pick, o === tr, pick === o)}>{trackName(o)}</button>)}</div>
          {pick && <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite"><span className="font-semibold">{pick === tr ? "¡Sí! " : `Son de ${trackName(tr).toLowerCase()}. `}</span>{TRACKS.find((x) => x.id === tr)!.hint}</p>}
          {pick && <button type="button" onClick={next} className={cn(btn, "self-start bg-primary text-primary-foreground")}>{k + 1 < tracks.length ? "Seguir subiendo" : "Llegar a la cumbre"}</button>}
        </>
      )}
      {step === 3 && t && (
        <>
          <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm"><span className="font-semibold">¡Llegamos hasta {t.peak.toLowerCase()}!</span> Adivinaste {right} de {tracks.length} huellas. Ganaste {coins} monedas.</p>
          {missing.length ? (
            <ul className="flex flex-col gap-1 text-sm">{missing.map((m) => <li key={m} className="rounded-xl bg-[#f6e3c4] px-3 py-1 text-[#5a3e1a]">Faltó {PACK_ITEMS.find((x) => x.id === m)!.name.toLowerCase()}: {(t.why as Partial<Record<PackId, string>>)[m]}</li>)}</ul>
          ) : <p className="text-sm">La mochila tenía justo lo que hacía falta.</p>}
          <Peaks peaks={peaks} />
        </>
      )}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{step === 3 ? "Volver" : "Salir"}</button>
    </div>
  );
}
function Peaks({ peaks }: { peaks: Partial<Record<TrailId, number>> }) {
  return (
    <section aria-labelledby="cumbres" className="flex flex-col gap-2">
      <h3 id="cumbres" className="text-sm font-semibold">Mis cumbres <span className="font-normal text-muted-foreground">({TRAILS.filter((t) => (peaks[t.id] ?? 0) > 0).length} de {TRAILS.length})</span></h3>
      <ul className="grid grid-cols-3 gap-2">
        {TRAILS.map((t) => { const n = peaks[t.id] ?? 0; return <li key={t.id} className={cn("flex flex-col items-center gap-1 rounded-2xl p-2 text-center text-xs font-semibold", n ? "bg-card" : "bg-secondary/60 text-muted-foreground")}><svg viewBox="0 0 40 28" className={cn("h-7 w-10", !n && "opacity-30 grayscale")} aria-hidden><path d="M0 28 L20 2 L40 28z" fill={t.color} /><path d="M15 9 L20 2 L25 9z" fill="#fff" /></svg>{n ? `${t.peak} · ${n} ${n === 1 ? "vez" : "veces"}` : "?"}</li>; })}
      </ul>
    </section>
  );
}

// ── Lavandería ──────────────────────────────────────────────────────

function Cloth({ color, size = 44 }: { color: string; size?: number }) {
  return <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden><path d="M12 6 L4 12 L8 18 L12 16 V34 H28 V16 L32 18 L36 12 L28 6 Q20 12 12 6z" fill={color} stroke="rgba(0,0,0,.25)" strokeWidth="1.2" /></svg>;
}
function Sock({ color, stripe }: { color: string; stripe: boolean }) {
  return <svg viewBox="0 0 30 40" className="h-12 w-9" aria-hidden><path d="M8 2 H20 V24 Q20 30 14 34 L8 37 Q2 38 2 33 Q2 29 8 26z" fill={color} stroke="rgba(0,0,0,.25)" />{stripe && <rect x="8" y="7" width="12" height="4" fill="#fff" opacity=".85" />}</svg>;
}

/** Lavandería: separas blancos y de color, escoges el agua, tiendes y emparejas calcetines. Una carga al día. */
export function LaundryScene({ day, laundry, onLine, onClose }: { day: string; laundry?: Laundry; onLine: (s: string) => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [basket] = useState(() => basketOf(day));
  const [socks] = useState(() => socksOf(day));
  const [step, setStep] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [bins, setBins] = useState<Partial<Record<ClothId, "blancos" | "colores">>>({});
  const [water, setWater] = useState<string | null>(null);
  const [hung, setHung] = useState<ClothId[]>([]);
  const [open, setOpen] = useState<number[]>([]);
  const [paired, setPaired] = useState<number[]>([]);
  const [miss, setMiss] = useState(0);
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  if (laundry?.last === day && step === 0 && !Object.keys(bins).length) return <DoneToday text="Hoy ya lavamos la ropa. Sigue secándose al sol." onClose={onClose} />;

  const sorted = Object.keys(bins).length;
  const cur = basket[Math.min(sorted, basket.length - 1)];
  const errs = sortErrors(basket, bins);
  const pinkish = basket.some((id) => !isWhite(id) && bins[id] === "blancos");
  const colorOf = (id: ClothId) => (isWhite(id) && pinkish ? "#f4c6cf" : CLOTHES.find((c) => c.id === id)!.color);
  const name = (id: ClothId) => CLOTHES.find((c) => c.id === id)!.name;

  function sortTo(bin: "blancos" | "colores") { setBins((b) => (b[cur] ? b : { ...b, [cur]: bin })); sfx(bin === (isWhite(cur) ? "blancos" : "colores") ? "click" : "sad"); }
  function tapSock(i: number) {
    if (paired.includes(i) || open.includes(i) || open.length >= 2) return;
    const o = [...open, i];
    setOpen(o);
    sfx("click");
    if (o.length < 2) return;
    const [a, b] = o.map((x) => socks[x]);
    if (a.pair === b.pair) {
      const p = [...paired, ...o];
      setPaired(p); setOpen([]); sfx("coin");
      if (p.length === socks.length) finish(miss);
    } else { setMiss((m) => m + 1); timers.current.push(setTimeout(() => setOpen([]), 800)); }
  }
  function finish(misses: number) {
    if (sent.current) return;
    sent.current = true;
    const stars = (errs === 0 ? 1 : 0) + (water === "fria" ? 1 : 0) + (misses <= 2 ? 1 : 0);
    setStep(4);
    void finishLaundry(stars).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, stars === 3 ? "¡Ropa limpia y calcetines en pareja! Qué orden." : "¡Ropa limpia! Huele a sol.")); });
  }
  const stars = (errs === 0 ? 1 : 0) + (water === "fria" ? 1 : 0) + (miss <= 2 ? 1 : 0);

  return (
    <div className="flex flex-col gap-3">
      {steps(["Separar", "Lavar", "Tender", "Calcetines"], Math.min(step, 3))}
      {step === 0 && (
        sorted < basket.length ? (
          <>
            <p className="text-sm font-semibold" aria-live="polite">Prenda {sorted + 1} de {basket.length}: ¿a qué canasta va?</p>
            <motion.div key={cur} initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "scale(0.95)" }} animate={{ opacity: 1, transform: "scale(1)" }} transition={{ duration: 0.2, ease: EASE_OUT }} className="flex items-center gap-3 self-center rounded-3xl bg-secondary/60 px-6 py-3">
              <Cloth color={CLOTHES.find((c) => c.id === cur)!.color} size={72} /><span className="font-heading text-xl">{name(cur)}</span>
            </motion.div>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => sortTo("blancos")} className="min-h-14 rounded-2xl border-2 border-border bg-[#f6f4ee] text-base font-semibold text-[#2b2622] active:scale-[0.97]">Canasta de blancos</button>
              <button type="button" onClick={() => sortTo("colores")} className="min-h-14 rounded-2xl border-2 border-border bg-[linear-gradient(90deg,#f3b2ac,#b8cdea,#c9e3b8)] text-base font-semibold text-[#2b2622] active:scale-[0.97]">Canasta de color</button>
            </div>
            <p className="text-xs text-muted-foreground">Se lavan aparte para que los colores no pinten la ropa blanca.</p>
          </>
        ) : (
          <>
            <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">{errs === 0 ? "¡Todo bien separado!" : pinkish ? `Se fue ropa de color con los blancos: ${basket.filter((id) => !isWhite(id) && bins[id] === "blancos").map((id) => name(id).toLowerCase()).join(", ")}. ¡Los blancos van a salir rosados!` : `Pusiste ropa blanca con la de color (${errs}). No pasa nada grave, pero se ve menos blanca.`}</p>
            <button type="button" onClick={() => { setStep(1); sfx("click"); }} className={cn(btn, "self-start bg-primary text-primary-foreground")}>A la lavadora</button>
          </>
        )
      )}
      {step === 1 && (
        <>
          <p className="text-sm font-semibold">¿Con qué agua lavamos la ropa de color?</p>
          <div className="flex flex-wrap gap-2">{WATER.map((w) => <button key={w.id} type="button" disabled={!!water} onClick={() => { setWater(w.id); sfx(w.id === "fria" ? "coin" : "sad"); }} className={answerCls(!!water, w.id === "fria", water === w.id)}>{w.name}</button>)}</div>
          {water && <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">{WATER.find((w) => w.id === water)!.tip}</p>}
          {water && <button type="button" onClick={() => { setStep(2); sfx("click"); }} className={cn(btn, "self-start bg-primary text-primary-foreground")}>Sacar la ropa</button>}
        </>
      )}
      {step === 2 && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Toca cada prenda para colgarla ({hung.length} de {basket.length}).</p>
          <div className="relative rounded-3xl bg-[#d8eef8] px-2 pb-3 pt-4 dark:bg-[#2a3e4c]">
            <span className="absolute inset-x-2 top-4 h-0.5 bg-[#8a6a4a]" aria-hidden />
            <ul className="grid min-h-14 grid-cols-8 gap-0.5">{hung.map((id) => <motion.li key={id} initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(-8px)" }} animate={{ opacity: 1, transform: "translateY(0px)" }} transition={{ duration: 0.25, ease: EASE_OUT }} className="flex justify-center"><Cloth color={colorOf(id)} size={38} /></motion.li>)}</ul>
          </div>
          <div className="flex flex-wrap gap-2">{basket.filter((id) => !hung.includes(id)).map((id) => <button key={id} type="button" aria-label={`Colgar ${name(id).toLowerCase()}`} onClick={() => { setHung((h) => (h.includes(id) ? h : [...h, id])); sfx("click"); }} className="flex min-h-11 items-center gap-1 rounded-2xl border-2 border-border bg-card px-2 active:scale-[0.97]"><Cloth color={colorOf(id)} size={32} /><span className="text-xs font-semibold">{name(id)}</span></button>)}</div>
          {hung.length === basket.length && <button type="button" onClick={() => { setStep(3); sfx("click"); }} className={cn(btn, "self-start bg-primary text-primary-foreground")}>Ya se secó: a doblar</button>}
        </>
      )}
      {step === 3 && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Junta los calcetines en pareja: toca dos iguales ({paired.length / 2} de {socks.length / 2}).</p>
          <ul className="grid grid-cols-4 gap-2">
            {socks.map((s, i) => { const up = paired.includes(i) || open.includes(i); return (
              <li key={s.id}><button type="button" disabled={paired.includes(i)} aria-label={up ? "Calcetín volteado" : "Calcetín sin ver"} onClick={() => tapSock(i)} className={cn("flex h-16 w-full items-center justify-center rounded-2xl border-2 active:scale-[0.97]", paired.includes(i) ? "border-[#2f7a3e] bg-[#e4f2de]" : "border-border bg-card")}>{up ? <Sock color={s.color} stripe={s.stripe} /> : <span className="block size-6 rounded-full bg-secondary" aria-hidden />}</button></li>
            ); })}
          </ul>
          <p className="text-xs text-muted-foreground">Se voltean de dos en dos; fíjate en el color y en la raya.</p>
        </>
      )}
      {step === 4 && <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm"><span className="font-semibold">{stars === 3 ? "¡Carga perfecta! " : "¡Ropa limpia! "}</span>{stars} de 3 estrellas{miss ? `, con ${miss} ${miss === 1 ? "pareja equivocada" : "parejas equivocadas"}` : ""}. Ganaste {coins} monedas.</p>}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{step === 4 ? "Volver" : "Salir"}</button>
    </div>
  );
}

// ── Desfile de carnaval ─────────────────────────────────────────────

export function FloatArt({ f }: { f: Float }) {
  const c = FLOAT_COLORS[f.color];
  return (
    <svg viewBox="0 0 120 80" className="size-full" aria-hidden>
      {f.decos.includes("globos") && [20, 100].map((x, i) => <g key={x}><path d={`M${x} 40 V18`} stroke="#555" /><ellipse cx={x} cy="14" rx="6" ry="8" fill={["#f0c040", "#3f74c4"][i]} /></g>)}
      {f.shape === "barco" && <g><path d="M24 54 H96 L86 66 H34z" fill={c} /><path d="M60 22 V54" stroke="#6a4a2a" strokeWidth="3" /><path d="M62 24 L84 50 H62z" fill="#fff" /></g>}
      {f.shape === "dragon" && <g fill={c}><path d="M20 62 Q26 30 44 48 Q54 24 68 48 Q80 28 92 52 L98 62z" /><path d="M38 34 l4 -8 l4 8z M60 30 l4 -8 l4 8z M82 34 l4 -8 l4 8z" /><circle cx="98" cy="44" r="12" /><circle cx="102" cy="40" r="3" fill="#fff" /><circle cx="103" cy="40" r="1.5" fill="#2b2622" /><path d="M108 48 h6" stroke="#2b2622" strokeWidth="2" /><path d="M22 60 L6 48 L14 62z" /></g>}
      {f.shape === "castillo" && <g fill={c}><rect x="30" y="34" width="60" height="28" />{[30, 52, 74].map((x) => <rect key={x} x={x} y="24" width="16" height="16" />)}<rect x="54" y="46" width="12" height="16" rx="6" fill="#6a4a2a" /></g>}
      {f.shape === "pastel" && <g><rect x="28" y="48" width="64" height="14" rx="3" fill={c} /><rect x="38" y="36" width="44" height="14" rx="3" fill={c} opacity=".85" /><rect x="48" y="26" width="24" height="12" rx="3" fill={c} opacity=".7" /><path d="M60 18 V26" stroke="#f0c040" strokeWidth="3" /></g>}
      {f.decos.includes("banderines") && <g><path d="M14 16 Q60 26 106 16" stroke="#555" fill="none" />{[22, 38, 54, 70, 86, 100].map((x, i) => <path key={x} d={`M${x - 5} ${17 + (x > 60 ? (106 - x) / 9 : (x - 14) / 9)} l5 8 l5 -8z`} fill={FLOAT_COLORS[(i + 1) % FLOAT_COLORS.length]} />)}</g>}
      {f.decos.includes("flores") && [32, 50, 70, 88].map((x) => <circle key={x} cx={x} cy="62" r="3.5" fill="#f3b2ac" stroke="#fff" />)}
      {f.decos.includes("estrellas") && [[40, 30], [82, 26], [60, 12]].map(([x, y]) => <path key={x} d={`M${x} ${y - 5} l1.5 3.5 l4 .3 l-3 2.6 l1 3.9 l-3.5 -2 l-3.5 2 l1 -3.9 l-3 -2.6 l4 -.3z`} fill="#f0c040" />)}
      <rect x="18" y="62" width="84" height="6" rx="2" fill="#5a4a3e" />
      {[30, 90].map((x) => <circle key={x} cx={x} cy="72" r="6" fill="#2b2622" />)}
    </svg>
  );
}

/** Desfile de carnaval: armas la carroza y saludas al ritmo de la banda. Uno al día. */
export function ParadeScene({ day, parade, onLine, onClose }: { day: string; parade?: Parade; onLine: (s: string) => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [f, setF] = useState<Float>({ shape: "barco", decos: [], color: 0 });
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [beat, setBeat] = useState(-1);
  const [hits, setHits] = useState<number[]>([]);
  const [miss, setMiss] = useState(0);
  const [running, setRunning] = useState(false);
  const [flash, setFlash] = useState(false);
  const [coins, setCoins] = useState(0);
  const start = useRef(0);
  const hitsRef = useRef<number[]>([]);
  const sent = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const shelf = parade?.floats ?? [];

  if (parade?.last === day && step === 0) return <DoneToday text="Hoy ya salimos en el desfile. Todavía me sé la canción." onClose={onClose}><FloatShelf list={shelf} /></DoneToday>;

  function go() {
    start.current = performance.now();
    hitsRef.current = [];
    setRunning(true); setHits([]); setMiss(0); setBeat(-1);
    for (let i = 0; i < BEATS; i++) {
      timers.current.push(setTimeout(() => { setBeat(i); setFlash(true); sfx("click"); }, BEAT_MS * (i + 1)));
      timers.current.push(setTimeout(() => setFlash(false), BEAT_MS * (i + 1) + 260));
    }
    timers.current.push(setTimeout(() => {
      setRunning(false);
      if (sent.current) return;
      sent.current = true;
      const n = hitsRef.current.length;
      setStep(2);
      void finishParade(f, n).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, n === BEATS ? "¡Saludamos justo con la música! El público aplaudía." : "¡Qué desfile! Me encantó saludar a todos.")); });
    }, BEAT_MS * (BEATS + 1) + 300));
  }
  function wave() {
    if (!running) return;
    const k = beatHit(performance.now() - start.current);
    if (k < 0) { setMiss((m) => m + 1); return; }
    if (hitsRef.current.includes(k)) return;
    hitsRef.current = [...hitsRef.current, k];
    setHits(hitsRef.current);
    sfx("coin");
  }

  return (
    <div className="flex flex-col gap-3">
      {steps(["Carroza", "Desfile"], Math.min(step, 1))}
      <div className="relative h-36 overflow-hidden rounded-3xl bg-[#fde9c8] dark:bg-[#4a3a2a]">
        <div className="absolute inset-x-0 bottom-0 h-6 bg-[#b9a48a]" aria-hidden />
        <div className="absolute bottom-0 h-32 w-48" style={{ left: "50%", transform: step >= 1 && running && !reduce ? "translateX(-10%)" : "translateX(-50%)", transition: reduce ? "none" : `transform ${BEAT_MS * BEATS}ms linear` }}><FloatArt f={f} /></div>
        {step >= 1 && <div className="absolute right-2 top-2 flex gap-1" aria-hidden>{Array.from({ length: BEATS }, (_, i) => <span key={i} className={cn("block size-3 rounded-full", hits.includes(i) ? "bg-[#2f7a3e]" : i === beat ? "bg-primary" : i < beat ? "bg-[#c9b9a0]" : "bg-white/70")} />)}</div>}
      </div>
      {step === 0 && (
        <>
          <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Forma">
            <span className="w-full text-xs font-semibold sm:w-20">Forma</span>
            {FLOAT_SHAPES.map((s) => <button key={s.id} type="button" role="radio" aria-checked={f.shape === s.id} onClick={() => { setF({ ...f, shape: s.id }); sfx("click"); }} className={chip(f.shape === s.id)}>{s.name}</button>)}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-full text-xs font-semibold sm:w-20">Adornos ({f.decos.length} de {DECO_MAX})</span>
            {FLOAT_DECOS.map((d) => { const on = f.decos.includes(d.id); return <button key={d.id} type="button" aria-pressed={on} disabled={!on && f.decos.length >= DECO_MAX} onClick={() => { setF({ ...f, decos: on ? f.decos.filter((x) => x !== d.id) : [...f.decos, d.id as FloatDeco] }); sfx("click"); }} className={cn(chip(on), "disabled:opacity-40")}>{d.name}</button>; })}
          </div>
          <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Color">
            <span className="w-full text-xs font-semibold sm:w-20">Color</span>
            {FLOAT_COLORS.map((c, i) => <button key={c} type="button" role="radio" aria-checked={f.color === i} aria-label={`Color ${i + 1}`} onClick={() => setF({ ...f, color: i })} className={cn("size-11 rounded-full border-4 active:scale-[0.97]", f.color === i ? "border-primary" : "border-border")} style={{ background: c }} />)}
          </div>
          <button type="button" onClick={() => { setStep(1); sfx("click"); }} className={cn(btn, "self-start bg-primary text-primary-foreground")}>¡A desfilar!</button>
        </>
      )}
      {step === 1 && (
        <>
          <p className="text-sm">La banda toca {BEATS} tiempos. <span className="font-semibold">Toca «¡Saluda!» cada vez que se prende la luz del tambor.</span></p>
          <div className="flex items-center gap-3">
            <span className={cn("block size-14 shrink-0 rounded-full border-4 border-[#8a5a2e] transition-colors duration-100", running && flash ? "bg-primary" : "bg-[#efe6da]")} aria-hidden />
            <button type="button" onClick={running ? wave : go} className={cn("min-h-16 flex-1 rounded-3xl text-xl font-semibold active:scale-[0.97]", running ? "bg-[#f0c040] text-[#2b2622]" : "bg-primary text-primary-foreground")}>{running ? "¡Saluda!" : "Empezar la música"}</button>
          </div>
          {running && <p className="text-xs text-muted-foreground" aria-live="polite">A tiempo: {hits.length} de {BEATS}{miss ? ` · fuera de tiempo: ${miss}` : ""}</p>}
        </>
      )}
      {step === 2 && (
        <>
          <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm"><span className="font-semibold">{hits.length === BEATS ? "¡Al compás! " : "¡Qué desfile! "}</span>Saludaste a tiempo en {hits.length} de {BEATS}. Ganaste {coins} monedas.</p>
          <FloatShelf list={parade?.last === day ? shelf : [...shelf, f].slice(-6)} />
        </>
      )}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{step === 2 ? "Volver" : "Salir"}</button>
    </div>
  );
}
function FloatShelf({ list }: { list: Float[] }) {
  return (
    <section aria-labelledby="carrozas" className="flex flex-col gap-2">
      <h3 id="carrozas" className="text-sm font-semibold">Mis carrozas <span className="font-normal text-muted-foreground">({list.length})</span></h3>
      {list.length ? <ul className="grid grid-cols-3 gap-1 rounded-2xl bg-[#fde9c8] p-2 sm:grid-cols-6 dark:bg-[#4a3a2a]">{list.map((x, i) => <li key={i} className="aspect-[3/2]"><FloatArt f={x} /></li>)}</ul> : <p className="text-sm text-muted-foreground">Todavía no hay carrozas.</p>}
    </section>
  );
}

// ── Visita al apicultor ─────────────────────────────────────────────

function Hive({ calm, agitated }: { calm: boolean; agitated: boolean }) {
  const reduce = useReducedMotion();
  return (
    <div className="relative flex h-28 w-36 items-end justify-center" aria-hidden>
      <span className="block h-20 w-28 rounded-xl border-4 border-[#8a5a2e] bg-[repeating-linear-gradient(0deg,#e8b04a_0_10px,#d99a30_10px_12px)]" />
      {calm && <span className="absolute -left-2 top-0 h-10 w-14 rounded-full bg-[#d8d8d8] opacity-70 blur-sm" />}
      {Array.from({ length: 6 }, (_, i) => (
        <motion.span key={i} className="absolute block size-2.5 rounded-full border border-[#2b2622] bg-[#f0c040]" style={{ left: `${10 + i * 15}%`, top: `${8 + (i % 3) * 12}%` }}
          animate={reduce || !agitated ? { transform: "translate(0px, 0px)" } : { transform: ["translate(0px, 0px)", `translate(${i % 2 ? 6 : -6}px, -5px)`, "translate(0px, 0px)"] }}
          transition={agitated && !reduce ? { duration: 0.3, repeat: Infinity, ease: "linear" } : { duration: 0.2, ease: EASE_OUT }} />
      ))}
    </div>
  );
}
function Jar({ level, color, label }: { level: number; color: string; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative h-24 w-16 overflow-hidden rounded-b-2xl rounded-t-md border-4 border-[#c9d3da] bg-white/60 dark:bg-white/10">
        <span className="absolute inset-x-0 bottom-0 block h-full origin-bottom" style={{ background: color, transform: `scaleY(${Math.min(level, 100) / 100})` }} />
        <span className="absolute inset-x-0 border-t-2 border-dashed border-[#2b2622]/60" style={{ bottom: `${JAR_LOW}%` }} />
        <span className="absolute inset-x-0 border-t-2 border-dashed border-[#2b2622]/60" style={{ bottom: `${JAR_HIGH}%` }} />
      </div>
      <span className="text-xs font-semibold">{label}</span>
    </div>
  );
}

/** Visita al apicultor: traje completo, humo antes de sacar cada panal y llenar frascos hasta la raya. Una al día. */
export function BeesScene({ day, bees, onLine, onClose }: { day: string; bees?: Bees; onLine: (s: string) => void; onClose: () => void }) {
  const [honey] = useState(() => honeyOf(day));
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [suit, setSuit] = useState<SuitId[]>([]);
  const [frame, setFrame] = useState(0);
  const [smoked, setSmoked] = useState(false);
  const [buzz, setBuzz] = useState(false);
  const [calm, setCalm] = useState(0);
  const [note, setNote] = useState("");
  const [jars, setJars] = useState<number[]>([]);
  const [fill, setFill] = useState<{ at: number } | null>(null);
  const [shown, setShown] = useState(0);
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);
  const raf = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => { timers.current.forEach(clearTimeout); cancelAnimationFrame(raf.current); }, []);
  const pantry = { ...bees?.jars };

  useEffect(() => {
    if (!fill) return;
    const tick = () => {
      const lv = ((performance.now() - fill.at) / JAR_MS) * 100;
      setShown(Math.min(lv, 100));
      if (lv >= 100) { setFill(null); setJars((j) => [...j, 100]); sfx("sad"); return; }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [fill]);

  if (bees?.last === day && step === 0) return <DoneToday text="Hoy ya fuimos con el apicultor. Todavía tengo miel en los bigotes." onClose={onClose}><Pantry jars={pantry} /></DoneToday>;

  const missingSuit = SUIT.filter((s) => !suit.includes(s.id));
  const okJars = jars.filter(jarOk).length;
  function smoke() { if (smoked) return; setSmoked(true); setBuzz(false); setNote("Echaste humo suave: las abejas se calmaron."); sfx("click"); }
  function take() {
    if (!smoked) { setBuzz(true); setNote("¡Bzzz! Se alborotaron. Antes de sacar el panal va el humo suave."); sfx("sad"); }
    else { setCalm((c) => c + 1); sfx("coin"); setNote(""); }
    timers.current.push(setTimeout(() => setBuzz(false), 1200));
    if (frame + 1 >= FRAMES) { timers.current.push(setTimeout(() => setStep(2), smoked ? 300 : 1200)); }
    setFrame((f) => f + 1); setSmoked(false);
  }
  function stopFill() {
    if (!fill) return;
    const lv = Math.min(100, ((performance.now() - fill.at) / JAR_MS) * 100);
    cancelAnimationFrame(raf.current);
    setFill(null); setShown(lv); setJars((j) => [...j, lv]);
    sfx(jarOk(lv) ? "coin" : "sad");
  }
  function finish() {
    if (sent.current) return;
    sent.current = true;
    setStep(3);
    void finishBees(honey.id, calm, okJars).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, okJars === 3 ? "¡Tres frascos perfectos! Sin derramar ni una gota." : "¡Qué rica la miel! Algo se derramó, pero nada que una lengüita no limpie.")); });
  }
  if (step === 3 && bees?.last !== day && okJars) pantry[honey.id as HoneyId] = (bees?.jars?.[honey.id as HoneyId] ?? 0) + okJars;

  return (
    <div className="flex flex-col gap-3">
      {steps(["Traje", "Panales", "Frascos"], Math.min(step, 2))}
      <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm">Hoy las abejas visitaron {honey.flower}: sale <span className="font-semibold">{honey.name.toLowerCase()}</span>.</p>
      {step === 0 && (
        <>
          <p className="text-sm font-semibold">Primero, el traje de apicultor. Toca cada pieza para ponértela.</p>
          <div className="flex flex-wrap gap-2">{SUIT.map((s) => { const on = suit.includes(s.id); return <button key={s.id} type="button" aria-pressed={on} onClick={() => { setSuit(on ? suit.filter((x) => x !== s.id) : [...suit, s.id]); sfx("click"); }} className={chip(on)}>{on && <Check className="mr-1 inline size-4" aria-hidden />}{s.name}</button>; })}</div>
          <p className="text-xs text-muted-foreground" aria-live="polite">{missingSuit.length ? `Falta: ${missingSuit.map((s) => s.name.toLowerCase()).join(", ")}. Sin el traje completo, las abejas pueden picar.` : "¡Listo! Con el traje completo, las abejas no pican."}</p>
          <button type="button" disabled={missingSuit.length > 0} onClick={() => { setStep(1); sfx("click"); }} className={cn(btn, "self-start bg-primary text-primary-foreground disabled:opacity-50")}>Ir a la colmena</button>
        </>
      )}
      {step === 1 && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Panal {Math.min(frame + 1, FRAMES)} de {FRAMES}</p>
          <div className="flex items-center gap-3">
            <Hive calm={smoked} agitated={buzz} />
            <div className="flex flex-col gap-2">
              <button type="button" disabled={smoked || frame >= FRAMES} onClick={smoke} className={cn(btn, "bg-secondary disabled:opacity-50")}>Echar humo suave</button>
              <button type="button" disabled={frame >= FRAMES} onClick={take} className={cn(btn, "bg-primary text-primary-foreground disabled:opacity-50")}>Sacar el panal</button>
            </div>
          </div>
          {note && <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">{note}</p>}
        </>
      )}
      {step >= 2 && (
        <>
          {step === 2 && <p className="text-sm"><span className="font-semibold">Llena {FRAMES} frascos.</span> La miel sube sola: toca «¡Para!» cuando esté entre las dos rayitas.</p>}
          <div className="flex justify-center gap-4">
            {Array.from({ length: FRAMES }, (_, i) => <Jar key={i} color={honey.color} level={i < jars.length ? jars[i] : i === jars.length && fill ? shown : 0} label={i < jars.length ? (jars[i] >= 100 ? "Se derramó" : jarOk(jars[i]) ? "¡Justo!" : jars[i] > JAR_HIGH ? "Muy lleno" : "Le faltó") : `Frasco ${i + 1}`} />)}
          </div>
          {step === 2 && jars.length < FRAMES && <button type="button" onClick={fill ? stopFill : () => { setShown(0); setFill({ at: performance.now() }); sfx("click"); }} className={cn("min-h-14 rounded-3xl text-lg font-semibold active:scale-[0.97]", fill ? "bg-[#f0c040] text-[#2b2622]" : "bg-primary text-primary-foreground")}>{fill ? "¡Para!" : `Llenar el frasco ${jars.length + 1}`}</button>}
          {step === 2 && jars.length >= FRAMES && <button type="button" onClick={finish} className={cn(btn, "self-start bg-primary text-primary-foreground")}>Guardar los frascos</button>}
        </>
      )}
      {step === 3 && (
        <>
          <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm">Sacaste {calm} de {FRAMES} panales con las abejas tranquilas, y {okJars} de {FRAMES} frascos {okJars === 1 ? "quedó" : "quedaron"} justo en la raya. Ganaste {coins} monedas.</p>
          <Pantry jars={pantry} />
        </>
      )}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{step === 3 ? "Volver" : "Salir"}</button>
    </div>
  );
}
function Pantry({ jars }: { jars: Partial<Record<HoneyId, number>> }) {
  return (
    <section aria-labelledby="despensa-miel" className="flex flex-col gap-2">
      <h3 id="despensa-miel" className="text-sm font-semibold">Mi despensa de miel <span className="font-normal text-muted-foreground">({HONEYS.filter((h) => (jars[h.id] ?? 0) > 0).length} de {HONEYS.length})</span></h3>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {HONEYS.map((h) => { const n = jars[h.id] ?? 0; return <li key={h.id} className={cn("flex items-center gap-2 rounded-2xl p-2 text-xs font-semibold", n ? "bg-card" : "bg-secondary/60 text-muted-foreground")}><span className={cn("block h-8 w-6 rounded-b-lg rounded-t-sm border-2 border-[#c9d3da]", !n && "opacity-30")} style={{ background: h.color }} aria-hidden />{n ? `${h.name} · ${n}` : "?"}</li>; })}
      </ul>
    </section>
  );
}
