"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Flashlight, ShoppingBag, Ticket } from "lucide-react";
import { DressedImage } from "@/components/dressed-image";
import { finishFort, finishMusic, finishShop, finishTrain } from "@/lib/mochito-actions";
import {
  CARS, CUSHION_NAMES, FORT_H, MOCHITO_SIZE, NOTES, SEATS, SIZES, SONGS, STATIONS, STORE, STORY_WHAT, STORY_WHERE, STORY_WHO, WALLET,
  fortDone, fortPlace, fortQueue, fortStory, payChange, songOf, stationOf, storeOf, trainOf,
  type Music, type Shop, type SizeId, type StationId, type StoreItem, type Train,
} from "@/lib/mochito-extra-11";
import { encodeWear } from "@/lib/game/outfit";
import { wearById } from "@/lib/game/wardrobe";
import { sfx, xylo } from "@/lib/sfx";
import { cn } from "@/lib/utils";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
type Done = { after: number; before: number; medals: string[]; sticker: { name: string } | null } | null | undefined;
const btn = "min-h-11 rounded-2xl px-5 text-sm font-semibold active:scale-[0.97]";
const chip = "min-h-11 rounded-full border-2 px-4 text-sm font-semibold active:scale-[0.97]";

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

// ── Tienda de ropa ──────────────────────────────────────────────────

const outfitFor = (id: StoreItem, size: SizeId) => {
  const slot = wearById(id)?.slot ?? "body";
  return { [slot]: encodeWear(id, { s: SIZES.find((x) => x.id === size)!.s }) };
};

/** La tienda: escoge una prenda del aparador, pruébatela en la talla justa y págala con monedas. Una compra al día. */
export function ShopScene({ day, shop, onLine, onClose }: { day: string; shop?: Shop; onLine: (s: string) => void; onClose: () => void }) {
  const done = shop?.last === day;
  const [items] = useState(() => storeOf(day, Object.keys(shop?.bought ?? {})));
  const [step, setStep] = useState<"aparador" | "probador" | "caja" | "fin">("aparador");
  const [item, setItem] = useState<StoreItem | null>(null);
  const [size, setSize] = useState<SizeId | null>(null);
  const [paid, setPaid] = useState<number[]>([]);
  const [msg, setMsg] = useState("");
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);
  const bag = { ...shop?.bought, ...(step === "fin" && item ? { [item]: 1 } : {}) };

  if (done && step === "aparador") return <DoneToday text="Hoy ya fuimos de compras. Todavía traigo la etiqueta puesta… creo." onClose={onClose}><Closet bought={bag} /></DoneToday>;

  const it = STORE.find((x) => x.id === item);
  const total = paid.reduce((a, b) => WALLET[b] + a, 0);
  function trySize(s: SizeId) {
    setSize(s); sfx("click");
    if (s === MOCHITO_SIZE) { setMsg("¡Me queda perfecta! Esta sí."); onLine("¡Me veo elegante! ¿Verdad que sí?"); return; }
    setMsg(s === "ch" ? "Uy, me queda muy apretada. Prueba otra talla." : "Me queda enorme, casi me pierdo adentro. Prueba otra talla.");
  }
  function toggleCoin(i: number) { setPaid((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i])); sfx("click"); }
  function pay() {
    if (!it || total < it.price || sent.current) return;
    const change = payChange(paid.map((i) => WALLET[i]), it.price);
    sent.current = true;
    setStep("fin");
    sfx("cash");
    void finishShop(it.id, change === 0).then((r) => { setCoins(r?.coins ?? 0); onLine(doneLine(r, change === 0 ? "¡Pagamos exacto! La cajera nos dio una calcomanía." : `Nos dieron ${change} de cambio. ¡Qué bonita bolsa!`)); });
  }

  return (
    <div className="flex flex-col gap-3">
      {step === "aparador" && (
        <>
          <p className="text-sm">¿Qué nos probamos hoy? Toca una prenda del aparador.</p>
          <div className="grid grid-cols-2 gap-2">
            {items.map((x) => (
              <button key={x.id} type="button" onClick={() => { setItem(x.id); setSize(null); setMsg(""); setStep("probador"); sfx("click"); }} className="flex flex-col items-center gap-1 rounded-3xl border-2 border-border bg-card p-2 text-sm font-semibold active:scale-[0.97]">
                <span className="block h-28"><DressedImage char="mochito" outfit={outfitFor(x.id, "m")} className="h-28" alt="" /></span>
                {x.name}<span className="text-xs font-normal text-muted-foreground">{x.price} monedas</span>
              </button>
            ))}
          </div>
        </>
      )}
      {step === "probador" && it && (
        <>
          <p className="min-h-5 text-sm" aria-live="polite">{msg || `En el probador: ¿en qué talla le queda ${it.name.toLowerCase()} a Mochito?`}</p>
          <div className="flex justify-center rounded-3xl bg-[#f4e6d8] p-3 dark:bg-[#4a3a2c]">
            <DressedImage char="mochito" outfit={size ? outfitFor(it.id, size) : undefined} className="h-48" alt={`Mochito en el probador${size ? ` con ${it.name.toLowerCase()} talla ${SIZES.find((s) => s.id === size)!.name.toLowerCase()}` : ""}`} />
          </div>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Talla">
            {SIZES.map((s) => <button key={s.id} type="button" role="radio" aria-checked={size === s.id} onClick={() => trySize(s.id)} className={cn(chip, size === s.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}>{s.name}</button>)}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={size !== MOCHITO_SIZE} onClick={() => { setStep("caja"); setMsg(""); sfx("click"); }} className={cn(btn, "bg-primary text-primary-foreground disabled:opacity-50")}>Llevar a la caja</button>
            <button type="button" onClick={() => { setStep("aparador"); setItem(null); }} className={cn(btn, "border-2 border-border bg-card")}>Ver otra prenda</button>
          </div>
        </>
      )}
      {step === "caja" && it && (
        <>
          <p className="text-sm" aria-live="polite">{it.name}: cuesta {it.price}. Toca las monedas para pagar. Llevas {total}{total > it.price ? `: te darán ${total - it.price} de cambio.` : total === it.price ? ": ¡justo!" : "."}</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Monedas de la cartera">
            {WALLET.map((v, i) => (
              <button key={i} type="button" aria-pressed={paid.includes(i)} onClick={() => toggleCoin(i)} aria-label={`Moneda de ${v}`}
                className={cn("grid size-14 place-items-center rounded-full border-4 text-lg font-bold active:scale-[0.97]", paid.includes(i) ? "border-primary bg-[#f6c744] text-[#5a4526]" : "border-[#c99a1e] bg-[#fbe7a1] text-[#5a4526] opacity-80")}>{v}</button>
            ))}
          </div>
          <button type="button" disabled={total < it.price} onClick={pay} className={cn(btn, "self-start bg-primary text-primary-foreground disabled:opacity-50")}><ShoppingBag className="mr-1.5 inline size-4" aria-hidden />Pagar</button>
        </>
      )}
      {step === "fin" && it && (
        <>
          <p className="text-sm">¡Compraste {it.name.toLowerCase()}! Ganaste {coins} monedas.</p>
          <div className="flex justify-center rounded-3xl bg-[#f4e6d8] p-3 dark:bg-[#4a3a2c]"><DressedImage char="mochito" outfit={outfitFor(it.id, "m")} className="h-40" alt={`Mochito con su ${it.name.toLowerCase()} nueva`} /></div>
          <Closet bought={bag} />
        </>
      )}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{step === "fin" ? "Volver" : "Salir"}</button>
    </div>
  );
}

function Closet({ bought }: { bought: Partial<Record<string, number>> }) {
  const n = STORE.filter((x) => (bought[x.id] ?? 0) > 0).length;
  return (
    <section aria-labelledby="closet-tienda" className="flex flex-col gap-2">
      <h3 id="closet-tienda" className="text-sm font-semibold">Bolsas de la tienda <span className="font-normal text-muted-foreground">({n} de {STORE.length})</span></h3>
      <ul className="grid grid-cols-4 gap-2">
        {STORE.map((x) => {
          const on = (bought[x.id] ?? 0) > 0;
          return <li key={x.id} className={cn("flex min-h-12 items-center justify-center rounded-2xl p-1.5 text-center text-[11px] font-semibold leading-tight", on ? "bg-card" : "bg-secondary/60 text-muted-foreground")}>{on ? x.name : "?"}</li>;
        })}
      </ul>
    </section>
  );
}

// ── Viaje en tren ───────────────────────────────────────────────────

/** Lo que se ve por la ventana en cada estación. */
function StationView({ id }: { id: StationId }) {
  const sky = id === "volcan" ? "#f3c9a8" : id === "montana" ? "#cfe4f3" : "#bfe3f5";
  return (
    <svg viewBox="0 0 160 90" className="h-full w-full" aria-hidden>
      <rect width="160" height="90" fill={sky} />
      {id === "playa" && <><rect y="55" width="160" height="35" fill="#3f8fc4" /><rect y="68" width="160" height="22" fill="#f2d79a" /><circle cx="130" cy="20" r="10" fill="#f6c744" /><path d="M40 68 q2 -24 0 -34" stroke="#8a5a2e" strokeWidth="3" fill="none" /><path d="M40 34 q-14 -4 -20 6 M40 34 q14 -4 20 6 M40 34 q-6 -10 -16 -10 M40 34 q6 -10 16 -10" stroke="#4a9a5b" strokeWidth="3" fill="none" strokeLinecap="round" /></>}
      {id === "montana" && <><path d="M0 90 L40 25 L70 70 L100 15 L160 90 Z" fill="#7a8a9a" /><path d="M32 38 L40 25 L48 38 Z M92 28 L100 15 L108 28 Z" fill="#fff" /><rect y="80" width="160" height="10" fill="#6aa84f" /></>}
      {id === "granja" && <><rect y="62" width="160" height="28" fill="#8cc068" /><path d="M60 62 V38 L80 24 L100 38 V62 Z" fill="#c4453d" /><rect x="73" y="46" width="14" height="16" fill="#fff" /><ellipse cx="125" cy="70" rx="12" ry="7" fill="#fff" /><circle cx="122" cy="69" r="2.5" fill="#2b2622" /><circle cx="130" cy="72" r="2" fill="#2b2622" /></>}
      {id === "ciudad" && <><rect y="78" width="160" height="12" fill="#8a8a8a" />{[[10, 30], [32, 45], [58, 20], [84, 38], [110, 26], [134, 42]].map(([x, h], i) => <g key={i}><rect x={x} y={78 - h - 20} width="20" height={h + 20} fill={["#9aa8b8", "#c9b8a8", "#8a9ab0"][i % 3]} />{Array.from({ length: 3 }, (_, k) => <rect key={k} x={x + 4} y={78 - h - 14 + k * 12} width="12" height="5" fill="#f6e7a1" />)}</g>)}</>}
      {id === "bosque" && <><rect y="72" width="160" height="18" fill="#6aa84f" />{[12, 36, 60, 84, 108, 132, 150].map((x, i) => <g key={x}><rect x={x - 2} y="62" width="4" height="12" fill="#8a5a2e" /><path d={`M${x} ${20 + (i % 3) * 6} L${x - 13} 64 L${x + 13} 64 Z`} fill={i % 2 ? "#2f6b3a" : "#3f8a4a"} /></g>)}</>}
      {id === "lago" && <><rect y="50" width="160" height="40" fill="#6aa84f" /><ellipse cx="80" cy="68" rx="62" ry="16" fill="#3f8fc4" /><ellipse cx="88" cy="64" rx="7" ry="4" fill="#fff" /><circle cx="94" cy="60" r="3" fill="#fff" /><path d="M96 60 l4 1 l-4 1z" fill="#f08a24" /></>}
      {id === "volcan" && <><path d="M20 90 L65 30 L95 30 L140 90 Z" fill="#7a5a4a" /><path d="M65 30 L72 40 L80 32 L88 40 L95 30 Z" fill="#d6453d" /><circle cx="80" cy="20" r="8" fill="#bbb" /><circle cx="90" cy="12" r="6" fill="#ccc" /><circle cx="98" cy="5" r="5" fill="#ddd" /></>}
      {id === "puerto" && <><rect y="58" width="160" height="32" fill="#3f74c4" /><rect x="120" y="22" width="10" height="38" fill="#fff" /><rect x="120" y="30" width="10" height="6" fill="#d6453d" /><rect x="118" y="16" width="14" height="7" fill="#f6c744" /><path d="M20 62 h40 l-6 10 h-28 z" fill="#8a5a2e" /><path d="M40 62 V36 L56 58 Z" fill="#fff" /><path d="M70 66 h26 l-4 7 h-18 z" fill="#c4453d" /></>}
    </svg>
  );
}

/** El tren: busca tu vagón y tu asiento, y en cada parada adivina la estación por lo que se ve en la ventana. Un viaje al día. */
export function TrainScene({ day, train, onLine, onClose }: { day: string; train?: Train; onLine: (s: string) => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  const done = train?.last === day;
  const [info] = useState(() => trainOf(day, Object.keys(train?.seen ?? {})));
  const [step, setStep] = useState<"vagon" | "asiento" | "viaje" | "fin">("vagon");
  const [k, setK] = useState(0);
  const [solved, setSolved] = useState(false);
  const [missed, setMissed] = useState(false);
  const [right, setRight] = useState(0);
  const [tried, setTried] = useState<StationId[]>([]);
  const [msg, setMsg] = useState("");
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);
  const album = { ...train?.seen, ...(step === "fin" ? Object.fromEntries(info.stops.map((s) => [s.station.id, 1])) : {}) };

  if (done && step === "vagon") return <DoneToday text="Hoy ya viajamos en tren. Todavía oigo el chu-chu en las orejas." onClose={onClose}><StationAlbum seen={album} /></DoneToday>;

  const ticket = `Vagón ${info.car}, asiento ${info.seat}`;
  const stop = info.stops[Math.min(k, info.stops.length - 1)];
  function car(n: number) {
    if (n !== info.car) { setMsg(`Ese es el vagón ${n}. Tu boleto dice vagón ${info.car}, asiento ${info.seat}.`); sfx("sad"); return; }
    setMsg(""); setStep("asiento"); sfx("click");
  }
  function seat(s: string) {
    if (s !== info.seat) { setMsg(`Ese es el asiento ${s}. Busca el ${info.seat}.`); sfx("sad"); return; }
    setMsg(""); setStep("viaje"); sfx("coin"); onLine("¡Chu-chuuu! Ya arrancamos. Yo me pongo en la ventana.");
  }
  function guess(id: StationId) {
    if (solved) return;
    if (id !== stop.station.id) { setMissed(true); setTried((t) => [...t, id]); setMsg(`No es ${stationOf(id).name}: ahí hay ${stationOf(id).hint}. Mira bien la ventana.`); sfx("sad"); return; }
    if (!missed) setRight((x) => x + 1);
    setSolved(true); setMsg(`¡Sí! Llegamos a ${stop.station.name}.`); sfx("coin");
  }
  function next() {
    if (k + 1 < info.stops.length) { setK(k + 1); setSolved(false); setMissed(false); setTried([]); setMsg(""); sfx("click"); return; }
    if (sent.current) return;
    sent.current = true;
    setStep("fin");
    void finishTrain(info.stops.map((s) => s.station.id), right).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, "¡Qué viaje! Saqué la cabeza por la ventana todo el camino.")); });
  }

  return (
    <div className="flex flex-col gap-3">
      {(step === "vagon" || step === "asiento") && (
        <>
          <div className="flex items-center gap-3 rounded-3xl bg-secondary/60 p-3">
            <Ticket className="size-8 shrink-0 text-primary" aria-hidden />
            <p className="text-sm"><span className="font-semibold">Tu boleto:</span> {ticket}.</p>
          </div>
          <p className="min-h-5 text-sm" aria-live="polite">{msg || (step === "vagon" ? "¿Cuál es tu vagón?" : "Ya subimos. ¿Dónde está tu asiento?")}</p>
          {step === "vagon" ? (
            <div className="grid grid-cols-4 gap-2" role="group" aria-label="Vagones">
              {Array.from({ length: CARS }, (_, i) => (
                <button key={i} type="button" onClick={() => car(i + 1)} className="flex h-20 flex-col items-center justify-center gap-1 rounded-2xl border-2 border-[#8a3a2e] bg-[#c4453d] text-sm font-bold text-white active:scale-[0.97]">
                  <span className="flex gap-1" aria-hidden><span className="block size-3 rounded-sm bg-[#bfe3f5]" /><span className="block size-3 rounded-sm bg-[#bfe3f5]" /></span>Vagón {i + 1}
                </button>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 rounded-3xl bg-[#f4e6d8] p-3 dark:bg-[#4a3a2c]" role="group" aria-label="Asientos">
              {SEATS.map((s) => <button key={s} type="button" onClick={() => seat(s)} className="h-14 rounded-2xl bg-[#3f74c4] text-base font-bold text-white active:scale-[0.97]">Asiento {s}</button>)}
            </div>
          )}
        </>
      )}
      {step === "viaje" && (
        <>
          <p className="min-h-5 text-sm" aria-live="polite">Parada {k + 1} de {info.stops.length}. {msg || "¿En qué estación estamos? Mira por la ventana."}</p>
          <div className="rounded-3xl bg-[#c4453d] p-3">
            <motion.div key={stop.station.id} initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateX(24px)" }} animate={{ opacity: 1, transform: "translateX(0px)" }} transition={{ duration: 0.4, ease: EASE_OUT }} className="aspect-[16/9] overflow-hidden rounded-2xl border-4 border-[#8a3a2e]">
              <StationView id={stop.station.id} />
            </motion.div>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3" role="group" aria-label="¿Qué estación es?">
            {stop.options.map((id) => <button key={id} type="button" disabled={solved || tried.includes(id)} onClick={() => guess(id)} className={cn("min-h-12 rounded-2xl border-2 px-3 text-sm font-semibold active:scale-[0.97] disabled:opacity-50", solved && id === stop.station.id ? "border-primary bg-primary text-primary-foreground disabled:opacity-100" : "border-border bg-card")}>{stationOf(id).name}</button>)}
          </div>
          {solved && <button type="button" onClick={next} className={cn(btn, "self-start bg-primary text-primary-foreground")}>{k + 1 < info.stops.length ? "Siguiente parada" : "Bajar del tren"}</button>}
        </>
      )}
      {step === "fin" && (
        <>
          <p className="text-sm">Adivinaste {right} de {info.stops.length} estaciones al primer intento. Ganaste {coins} monedas.</p>
          <StationAlbum seen={album} />
        </>
      )}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{step === "fin" ? "Volver" : "Salir"}</button>
    </div>
  );
}

function StationAlbum({ seen }: { seen: Partial<Record<string, number>> }) {
  const n = STATIONS.filter((s) => (seen[s.id] ?? 0) > 0).length;
  return (
    <section aria-labelledby="album-tren" className="flex flex-col gap-2">
      <h3 id="album-tren" className="text-sm font-semibold">Estaciones visitadas <span className="font-normal text-muted-foreground">({n} de {STATIONS.length})</span></h3>
      <ul className="grid grid-cols-4 gap-2">
        {STATIONS.map((s) => {
          const on = (seen[s.id] ?? 0) > 0;
          return (
            <li key={s.id} className={cn("flex flex-col items-center gap-1 rounded-2xl p-1.5 text-center text-[11px] font-semibold leading-tight", on ? "bg-card" : "bg-secondary/60 text-muted-foreground")}>
              <span className={cn("block aspect-[16/9] w-full overflow-hidden rounded-lg", !on && "opacity-25 grayscale")}><StationView id={s.id} /></span>{on ? s.name : "?"}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// ── Clase de música ─────────────────────────────────────────────────

function Xylophone({ lit, onPlay, disabled, guide }: { lit: number | null; onPlay: (i: number) => void; disabled: boolean; guide?: number | null }) {
  return (
    <div className="flex items-end justify-center gap-1 rounded-3xl bg-[#8a5a2e] px-2 py-3" role="group" aria-label="Xilófono">
      {NOTES.map((nt, i) => (
        <button key={nt.name} type="button" disabled={disabled} onClick={() => onPlay(i)} aria-label={nt.name}
          className={cn("relative flex flex-1 items-end justify-center rounded-xl pb-1 text-[11px] font-bold text-white transition-transform duration-100 active:scale-[0.97] disabled:cursor-default", lit === i && "ring-4 ring-white", guide === i && "ring-4 ring-[#fffaf0]/80")}
          style={{ background: nt.color, height: `${9 - i * 0.45}rem`, transform: lit === i ? "translateY(3px)" : "translateY(0px)" }}>
          <span className="absolute left-1/2 top-2 block size-1.5 -translate-x-1/2 rounded-full bg-white/70" aria-hidden />
          {nt.name === "do agudo" ? "do" : nt.name}
        </button>
      ))}
    </div>
  );
}

/** La clase de música: la maestra toca una frase y tú la repites en el xilófono; al final tocas la canción completa. Una clase al día. */
export function MusicScene({ day, music, onLine, onClose }: { day: string; music?: Music; onLine: (s: string) => void; onClose: () => void }) {
  const done = music?.last === day;
  const [song] = useState(() => songOf(day, Object.keys(music?.learned ?? {})));
  const [step, setStep] = useState<"clase" | "concierto" | "fin">("clase");
  const [phrase, setPhrase] = useState(0);
  const [pos, setPos] = useState(0);
  const [listening, setListening] = useState(false);
  const [lit, setLit] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState("");
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const all = song.phrases.flat();
  const learned = { ...music?.learned, ...(step === "fin" ? { [song.id]: 1 } : {}) };

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  if (done && step === "clase" && !listening && phrase === 0 && pos === 0) return <DoneToday text="Hoy ya tuvimos clase de música. Sigo tarareando la canción." onClose={onClose}><Songbook learned={learned} /></DoneToday>;

  const cur = song.phrases[phrase];
  function listen() {
    timers.current.forEach(clearTimeout);
    setListening(true); setPos(0); setMsg("Escucha a la maestra…");
    cur.forEach((nt, i) => {
      timers.current.push(setTimeout(() => { setLit(nt); xylo(NOTES[nt].f); }, 200 + i * 480));
      timers.current.push(setTimeout(() => setLit(null), 200 + i * 480 + 300));
    });
    timers.current.push(setTimeout(() => { setListening(false); setMsg("¡Tu turno! Repite la frase."); }, 300 + cur.length * 480));
  }
  function flash(i: number) { setLit(i); xylo(NOTES[i].f); timers.current.push(setTimeout(() => setLit((l) => (l === i ? null : l)), 220)); }
  function play(i: number) {
    if (listening) return;
    flash(i);
    if (step === "concierto") {
      if (i !== all[pos]) { setMsg(`Casi: la que sigue es ${NOTES[all[pos]].name}. Busca la que brilla.`); return; }
      if (pos + 1 < all.length) { setPos(pos + 1); setMsg(""); return; }
      if (sent.current) return;
      sent.current = true;
      setStep("fin");
      timers.current.push(setTimeout(() => sfx("success"), 400));
      void finishMusic(song.id, mistakes === 0).then((r) => { setCoins(r?.coins ?? 0); onLine(doneLine(r, mistakes === 0 ? "¡Sin un solo error! Mis amigos aplaudieron con las patas." : "¡Bravo! Mis amigos aplaudieron con las patas.")); });
      return;
    }
    if (!cur) return;
    if (i !== cur[pos]) { setMistakes((m) => m + 1); setPos(0); setMsg(`Casi: tocaste ${NOTES[i].name} y era ${NOTES[cur[pos]].name}. Vuelve a empezar la frase (o escúchala otra vez).`); sfx("sad"); return; }
    if (pos + 1 < cur.length) { setPos(pos + 1); setMsg(""); return; }
    if (phrase + 1 < song.phrases.length) { setPhrase(phrase + 1); setPos(0); setMsg("¡Muy bien! Ahora la siguiente frase. Toca «Escuchar»."); sfx("coin"); return; }
    setStep("concierto"); setPos(0); setMsg(""); sfx("coin"); onLine("¡Ya te la sabes! Ahora tócala completa para mis amigos.");
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-semibold">Canción de hoy: «{song.name}»</p>
      {step === "clase" && (
        <>
          <p className="min-h-5 text-sm" aria-live="polite">Frase {phrase + 1} de {song.phrases.length} · nota {pos + 1} de {cur.length}. {msg || "Toca «Escuchar» y luego repítela."}</p>
          <button type="button" onClick={listen} disabled={listening} className={cn(btn, "self-start bg-primary text-primary-foreground disabled:opacity-50")}>Escuchar la frase</button>
          <Xylophone lit={lit} onPlay={play} disabled={listening} />
        </>
      )}
      {step === "concierto" && (
        <>
          <p className="min-h-5 text-sm" aria-live="polite">Concierto: nota {pos + 1} de {all.length}. {msg || "Toca la barra que brilla."}</p>
          <Xylophone lit={lit} onPlay={play} disabled={false} guide={all[pos]} />
        </>
      )}
      {step === "fin" && (
        <>
          <p className="text-sm">¡Tocaste «{song.name}» completa{mistakes === 0 ? " y sin errores en la clase" : ""}! Ganaste {coins} monedas.</p>
          <Songbook learned={learned} />
        </>
      )}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{step === "fin" ? "Volver" : "Salir"}</button>
    </div>
  );
}

function Songbook({ learned }: { learned: Partial<Record<string, number>> }) {
  const n = SONGS.filter((s) => (learned[s.id] ?? 0) > 0).length;
  return (
    <section aria-labelledby="cancionero" className="flex flex-col gap-2">
      <h3 id="cancionero" className="text-sm font-semibold">Cancionero <span className="font-normal text-muted-foreground">({n} de {SONGS.length})</span></h3>
      <ul className="flex flex-wrap gap-2">
        {SONGS.map((s) => <li key={s.id} className={cn("rounded-full px-3 py-1.5 text-xs font-semibold", (learned[s.id] ?? 0) > 0 ? "bg-card" : "bg-secondary/60 text-muted-foreground")}>{(learned[s.id] ?? 0) > 0 ? s.name : "?"}</li>)}
      </ul>
    </section>
  );
}

// ── Fuerte de cojines ───────────────────────────────────────────────

const CUSHION_C = ["", "#8a63c9", "#3fb6b0", "#f08a24"];
const SHEETS = [{ id: "azul", name: "Azul con estrellas", color: "#3f74c4" }, { id: "rosa", name: "Rosa", color: "#ef7fa6" }, { id: "verde", name: "Verde a cuadros", color: "#4a9a5b" }] as const;

function Cushion({ size }: { size: number }) {
  return <span className="block h-7 rounded-xl border-2 border-black/15 shadow-[inset_0_-4px_0_rgb(0_0_0/0.12)]" style={{ width: `${34 + size * 20}%`, background: CUSHION_C[size] }} aria-hidden />;
}

/** El fuerte: apila cojines (nunca uno grande sobre uno chico), ponle la sábana y adentro inventen un cuento. Uno al día. */
export function FortScene({ day, done, onLine, onClose }: { day: string; done: boolean; onLine: (s: string) => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [queue, setQueue] = useState(() => fortQueue(day));
  const [towers, setTowers] = useState<number[][]>([[], []]);
  const [falls, setFalls] = useState(0);
  const [step, setStep] = useState<"armar" | "sabana" | "cuento" | "fin">("armar");
  const [sheet, setSheet] = useState<(typeof SHEETS)[number]["id"] | null>(null);
  const [pick, setPick] = useState<[number | null, number | null, number | null]>([null, null, null]);
  const [msg, setMsg] = useState("");
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);

  if (done && step === "armar" && falls === 0 && queue.length === 6) return <DoneToday text="Hoy ya armamos el fuerte. Todavía huele a cuento adentro." onClose={onClose} />;

  const next = queue[0];
  function place(side: number) {
    if (next === undefined) return;
    const r = fortPlace(towers, side, next);
    const name = side ? "derecha" : "izquierda";
    if (r.full) { setMsg(`La torre ${name} ya está completa.`); sfx("sad"); return; }
    if (r.fell) { setFalls(falls + 1); setQueue([...queue.slice(1), next]); setMsg(`¡Pum! El cojín ${CUSHION_NAMES[next]} no se sostiene encima de uno más chico. Se cayó y volvió a la pila.`); sfx("sad"); return; }
    setTowers(r.towers); setQueue(queue.slice(1)); sfx("click");
    if (fortDone(r.towers)) { setMsg(""); setStep("sabana"); onLine("¡Las dos torres están listas! Falta la sábana para el techo."); return; }
    setMsg("");
  }
  function aside() { if (queue.length < 2) return; setQueue([...queue.slice(1), queue[0]]); setMsg(`Dejaste el cojín ${CUSHION_NAMES[next]} para después.`); sfx("click"); }
  function takeTop(side: number) {
    const t = towers[side];
    if (!t.length) return;
    setTowers(towers.map((x, i) => (i === side ? x.slice(0, -1) : x))); setQueue([...queue, t[t.length - 1]]); setMsg("Quitaste el cojín de arriba y volvió a la pila."); sfx("click");
  }
  const story = pick.every((x) => x !== null) ? fortStory(pick[0]!, pick[1]!, pick[2]!) : null;
  function tell() {
    if (!story || sent.current) return;
    sent.current = true;
    setStep("fin");
    void finishFort(STORY_WHO[pick[0]!], falls === 0).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, falls === 0 ? "¡Ni un cojín se cayó! El mejor fuerte del mundo." : "¡Qué buen cuento! Me dio sueñito aquí adentro.")); });
  }
  const sheetC = SHEETS.find((s) => s.id === sheet)?.color;

  return (
    <div className="flex flex-col gap-3">
      {step === "armar" && (
        <>
          <p className="min-h-5 text-sm" aria-live="polite">{msg || "Arma dos torres de 3 cojines. Uno grande nunca va encima de uno más chico."}</p>
          <div className="flex items-center gap-3 rounded-3xl bg-secondary/60 p-3">
            <span className="text-sm font-semibold">Sigue:</span>
            <span className="flex flex-1 justify-center"><Cushion size={next} /></span>
            <span className="text-xs text-muted-foreground">cojín {CUSHION_NAMES[next]} · quedan {queue.length}</span>
          </div>
          <div className="grid grid-cols-2 gap-2 rounded-3xl bg-[#f4e6d8] p-3 dark:bg-[#4a3a2c]">
            {towers.map((t, side) => (
              <div key={side} className="flex flex-col gap-2">
                <div className="flex h-32 flex-col-reverse items-center gap-1 rounded-2xl bg-[#e2cfa9] p-2 dark:bg-[#5a4526]" aria-label={`Torre ${side ? "derecha" : "izquierda"}: ${t.length ? t.map((x) => CUSHION_NAMES[x]).join(", ") : "vacía"}`} role="img">
                  {t.map((s, j) => <motion.span key={j} initial={reduce ? false : { opacity: 0, transform: "translateY(-12px)" }} animate={{ opacity: 1, transform: "translateY(0px)" }} transition={{ duration: 0.2, ease: EASE_OUT }} className="flex w-full justify-center"><Cushion size={s} /></motion.span>)}
                </div>
                <button type="button" onClick={() => place(side)} disabled={t.length >= FORT_H} className={cn(btn, "bg-primary px-2 text-primary-foreground disabled:opacity-50")}>Poner aquí</button>
                <button type="button" onClick={() => takeTop(side)} disabled={!t.length} className={cn(btn, "border-2 border-border bg-card px-2 disabled:opacity-50")}>Quitar el de arriba</button>
              </div>
            ))}
          </div>
          <button type="button" onClick={aside} disabled={queue.length < 2} className={cn(btn, "self-start border-2 border-border bg-card disabled:opacity-50")}>Dejarlo para después</button>
        </>
      )}
      {step === "sabana" && (
        <>
          <p className="text-sm">¿Qué sábana ponemos de techo?</p>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Sábana">
            {SHEETS.map((s) => <button key={s.id} type="button" role="radio" aria-checked={sheet === s.id} onClick={() => { setSheet(s.id); sfx("click"); }} className={cn(chip, sheet === s.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}>{s.name}</button>)}
          </div>
          <FortArt towers={towers} sheet={sheetC} />
          <button type="button" disabled={!sheet} onClick={() => { setStep("cuento"); onLine("Prende la linterna. ¿Inventamos un cuento?"); sfx("click"); }} className={cn(btn, "self-start bg-primary text-primary-foreground disabled:opacity-50")}>Entrar al fuerte</button>
        </>
      )}
      {step === "cuento" && (
        <>
          <p className="flex items-center gap-2 text-sm"><Flashlight className="size-4" aria-hidden /> Escoge las piezas del cuento.</p>
          {([["¿Quién?", STORY_WHO], ["¿Dónde?", STORY_WHERE], ["¿Qué pasó?", STORY_WHAT]] as const).map(([label, opts], g) => (
            <div key={label} className="flex flex-col gap-1.5">
              <p className="text-sm font-semibold">{label}</p>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
                {opts.map((o, i) => <button key={o} type="button" role="radio" aria-checked={pick[g] === i} onClick={() => { setPick((p) => p.map((x, k) => (k === g ? i : x)) as typeof pick); sfx("click"); }} className={cn(chip, "text-left", pick[g] === i ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}>{o}</button>)}
              </div>
            </div>
          ))}
          <button type="button" disabled={!story} onClick={tell} className={cn(btn, "self-start bg-primary text-primary-foreground disabled:opacity-50")}>Contar el cuento</button>
        </>
      )}
      {step === "fin" && story && (
        <>
          <div className="flex flex-col gap-2 rounded-3xl bg-[#1d2433] p-4 text-[#fbf3e2]">
            {story.map((l, i) => <motion.p key={i} initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(6px)" }} animate={{ opacity: 1, transform: "translateY(0px)" }} transition={{ duration: 0.4, delay: i * 0.5, ease: EASE_OUT }} className="text-base leading-relaxed">{l}</motion.p>)}
          </div>
          <p className="text-sm">{falls === 0 ? "Ningún cojín se cayó." : `Se cayeron ${falls} ${falls === 1 ? "cojín" : "cojines"}, pero el fuerte quedó firme.`} Ganaste {coins} monedas.</p>
        </>
      )}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{step === "fin" ? "Volver" : "Salir"}</button>
    </div>
  );
}

function FortArt({ towers, sheet }: { towers: number[][]; sheet?: string }) {
  return (
    <svg viewBox="0 0 160 90" className="h-40 w-full rounded-3xl bg-[#f4e6d8] dark:bg-[#4a3a2c]" aria-hidden>
      {towers.map((t, side) => t.map((s, j) => <rect key={`${side}-${j}`} x={(side ? 112 : 18) + (3 - s) * 4} y={78 - (j + 1) * 14} width={30 - (3 - s) * 8} height="12" rx="4" fill={CUSHION_C[s]} stroke="rgba(0,0,0,.15)" />))}
      {sheet && <path d="M10 38 Q80 18 150 38 L146 46 Q80 30 14 46 Z" fill={sheet} opacity={0.95} />}
      {sheet && <path d="M14 46 L14 78 M146 46 L146 78" stroke={sheet} strokeWidth="3" opacity={0.6} />}
    </svg>
  );
}
