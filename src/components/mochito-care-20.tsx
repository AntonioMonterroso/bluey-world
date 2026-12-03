"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Cat, Check, Rabbit, Squirrel, Turtle } from "lucide-react";
import { finishCarpentry, finishMarsh, finishTortilla } from "@/lib/mochito-actions";
import {
  BOARD_CM, COMAL_SLOTS, CRACKS, DONENESS, HITS_PER_NAIL, MARSH_FRIENDS, PATS, PROJECTS,
  doneName, doneOf, marshOrdersOf, planOf, snap5, tortillaOrdersOf, tortillaPhase,
  type Carpentry, type CrackId, type DoneId, type Marsh, type MarshFriend, type ProjectId, type Tortilla, type TortillaPhase,
} from "@/lib/mochito-extra-18";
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

// ── Carpintería ─────────────────────────────────────────────────────

function Furniture({ id, className }: { id: ProjectId; className?: string }) {
  const wood = "#c98a4b", dark = "#8a5a2e";
  return (
    <svg viewBox="0 0 120 80" className={className} aria-hidden>
      {id === "banca" && <><rect x="10" y="30" width="100" height="10" rx="3" fill={wood} stroke={dark} strokeWidth="2" /><rect x="20" y="40" width="10" height="34" fill={wood} stroke={dark} strokeWidth="2" /><rect x="90" y="40" width="10" height="34" fill={wood} stroke={dark} strokeWidth="2" /></>}
      {id === "caja" && <><rect x="20" y="24" width="80" height="50" rx="3" fill={wood} stroke={dark} strokeWidth="2" /><path d="M20 40 H100 M20 57 H100" stroke={dark} strokeWidth="1.5" /><rect x="50" y="30" width="20" height="6" rx="3" fill={dark} /></>}
      {id === "repisa" && <><rect x="8" y="10" width="104" height="4" fill="#d9cdb8" /><rect x="10" y="40" width="100" height="9" rx="2" fill={wood} stroke={dark} strokeWidth="2" /><path d="M22 49 L22 64 L36 49 Z M98 49 L98 64 L84 49 Z" fill={wood} stroke={dark} strokeWidth="2" /><circle cx="40" cy="34" r="6" fill="#ef7fa6" /><rect x="70" y="26" width="14" height="14" rx="2" fill="#3f74c4" /></>}
    </svg>
  );
}

/** Carpintería: escoges el mueble, mides y cortas cada pieza con la regla y clavas. Un mueble al día. */
export function CarpentryScene({ day, shop, onLine, onClose }: { day: string; shop?: Carpentry; onLine: (s: string) => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [project, setProject] = useState<ProjectId>("banca");
  const plan = planOf(project, day);
  const [piece, setPiece] = useState(0);
  const [mark, setMark] = useState(50);
  const [cut, setCut] = useState<number | null>(null);
  const [exact, setExact] = useState(0);
  const [hits, setHits] = useState<number[]>([]);
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);
  const p = PROJECTS.find((x) => x.id === project)!;

  function tapRuler(e: React.MouseEvent<SVGSVGElement>) {
    if (cut !== null) return;
    const b = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - b.left) / b.width) * 220 - 10;
    setMark(snap5((x / 200) * BOARD_CM)); sfx("click");
  }
  function doCut() {
    const want = plan[piece].cm;
    setCut(mark);
    if (mark === want) { setExact((n) => n + 1); sfx("coin"); onLine("¡Corte exacto! Ni un centímetro de más."); }
    else { sfx("sad"); onLine(mark > want ? `Quedó ${mark - want} cm más larga. La lijamos y seguimos.` : `Quedó ${want - mark} cm más corta. Ni modo, la usamos así.`); }
  }
  function nextPiece() {
    if (piece + 1 < plan.length) { setPiece(piece + 1); setMark(50); setCut(null); return; }
    setStep(2); setHits(Array(p.nails).fill(0)); onLine("¡Ahora a clavar! Dale tres martillazos a cada clavo. Yo detengo la tabla.");
  }
  function hammer(i: number) {
    if (hits[i] >= HITS_PER_NAIL) return;
    sfx(hits[i] + 1 === HITS_PER_NAIL ? "coin" : "click");
    setHits((hs) => hs.map((h, k) => (k === i ? Math.min(HITS_PER_NAIL, h + 1) : h)));
  }
  const nailed = step === 2 && hits.length > 0 && hits.every((h) => h >= HITS_PER_NAIL);
  useEffect(() => {
    if (!nailed || sent.current) return;
    sent.current = true;
    sfx("success");
    const all = exact === plan.length;
    void finishCarpentry(project, exact, plan.length).then((r) => { setCoins(r?.coins ?? 0); onLine(doneLine(r, all ? `¡Quedó perfecta ${p.lo.replace(/^una /, "la ")}!` : "¡Ya está! Un poco chueca, pero es nuestra.")); });
  }, [nailed, exact, plan.length, project, p.lo, onLine]);

  if (shop?.last === day && step === 0 && !nailed) {
    return (
      <DoneToday text="Hoy ya armamos un mueble. El taller huele a madera nueva." onClose={onClose}>
        <p className="text-sm">Muebles armados: {PROJECTS.map((x) => `${x.name} ${shop.built?.[x.id] ?? 0}`).join(" · ")}</p>
      </DoneToday>
    );
  }

  const want = plan[piece]?.cm ?? 0;
  const view = nailed ? 3 : step;
  const markX = 10 + (mark / BOARD_CM) * 200;

  return (
    <div className="flex flex-col gap-3">
      {steps(["Plano", "Medir y cortar", "Clavar"], view)}
      {view === 0 && (
        <>
          <p className="text-sm">¿Qué armamos hoy?</p>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Mueble">
            {PROJECTS.map((x) => <button key={x.id} type="button" role="radio" aria-checked={project === x.id} onClick={() => { setProject(x.id); sfx("click"); }} className={chip(project === x.id)}>{x.name}</button>)}
          </div>
          <div className="flex flex-wrap items-center gap-4 rounded-3xl bg-[#f3e7d3] p-3 text-[#4a3220] dark:bg-[#3a2c20] dark:text-[#f3e7d3]">
            <Furniture id={project} className="h-20" />
            <div className="text-sm">
              <p className="font-semibold">Plano de {p.lo}</p>
              <ul>{plan.map((pc, i) => <li key={i}>{pc.name}: {pc.cm} cm</li>)}</ul>
              <p>Clavos: {p.nails}</p>
            </div>
          </div>
          <button type="button" onClick={() => { setStep(1); sfx("click"); onLine("Primero medimos. Mueve la marca hasta la medida del plano."); }} className={cn(btn, "self-start bg-primary text-primary-foreground")}>Empezar</button>
        </>
      )}
      {view === 1 && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Pieza {piece + 1} de {plan.length}: {plan[piece].name} de {want} cm</p>
          <svg viewBox="0 0 220 80" className="w-full max-w-md cursor-pointer touch-manipulation" onClick={tapRuler} role="img" aria-label={`Tabla de ${BOARD_CM} cm con la marca en ${mark} cm`}>
            <rect x="10" y="8" width={cut === null ? 200 : (cut / BOARD_CM) * 200} height="26" rx="3" fill="#c98a4b" stroke="#8a5a2e" strokeWidth="1.5" />
            {cut !== null && <motion.rect x={10 + (cut / BOARD_CM) * 200 + 4} y="8" width={200 - (cut / BOARD_CM) * 200 - 4} height="26" rx="3" fill="#d9b48a" stroke="#8a5a2e" strokeWidth="1.5" initial={{ opacity: 1, transform: "translateY(0px)" }} animate={{ opacity: 0.45, transform: reduce ? "translateY(0px)" : "translateY(6px)" }} transition={{ duration: 0.3, ease: EASE_OUT }} />}
            <rect x="10" y="44" width="200" height="22" rx="2" fill="#f6e3a1" stroke="#c99a1e" />
            {Array.from({ length: BOARD_CM / 5 + 1 }, (_, i) => i * 5).map((cm) => (
              <g key={cm}>
                <line x1={10 + cm * 2} x2={10 + cm * 2} y1="44" y2={cm % 10 === 0 ? 54 : 50} stroke="#6b5a2a" strokeWidth="0.8" />
                {cm % 10 === 0 && <text x={10 + cm * 2} y="63" fontSize="6.5" textAnchor="middle" fill="#4a3a10">{cm}</text>}
              </g>
            ))}
            <line x1={markX} x2={markX} y1="2" y2="56" stroke="#c4453d" strokeWidth="2" strokeDasharray={cut === null ? "3 2" : undefined} />
            <text x={markX} y="78" fontSize="7" textAnchor="middle" fill="#c4453d" fontWeight="bold">{mark} cm</text>
          </svg>
          {cut === null ? (
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setMark((m) => snap5(m - 5))} className={cn(btn, "bg-secondary")} aria-label="Menos 5 centímetros">− 5</button>
              <button type="button" onClick={() => setMark((m) => snap5(m + 5))} className={cn(btn, "bg-secondary")} aria-label="Más 5 centímetros">+ 5</button>
              <button type="button" onClick={doCut} className={cn(btn, "bg-primary text-primary-foreground")}>Cortar en {mark} cm</button>
            </div>
          ) : (
            <>
              <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">{cut === want ? "¡Exacto!" : `Pedía ${want} cm y cortaste en ${cut} cm.`}</p>
              <button type="button" onClick={nextPiece} className={cn(btn, "self-start bg-primary text-primary-foreground")}>{piece + 1 < plan.length ? "Siguiente pieza" : "A clavar"}</button>
            </>
          )}
        </>
      )}
      {view === 2 && (
        <>
          <p className="text-sm">Toca cada clavo tres veces. Faltan {hits.filter((h) => h < HITS_PER_NAIL).length}.</p>
          <div className="relative mx-auto w-full max-w-xs">
            <Furniture id={project} className="w-full opacity-70" />
            <div className="absolute inset-0 flex flex-wrap content-center items-center justify-center gap-2 p-4">
              {hits.map((h, i) => (
                <button key={i} type="button" onClick={() => hammer(i)} aria-label={`Clavo ${i + 1}: ${h} de ${HITS_PER_NAIL} martillazos`} className="grid size-12 place-items-center rounded-full bg-card/80 active:scale-[0.97]">
                  <motion.svg viewBox="0 0 20 30" className="h-8" initial={false} animate={{ transform: `translateY(${(h / HITS_PER_NAIL) * 10}px)` }} transition={{ duration: 0.12, ease: EASE_OUT }} aria-hidden>
                    <rect x="3" y="2" width="14" height="4" rx="1.5" fill="#6b6a5a" />
                    <rect x="8.5" y="6" width="3" height={20 - (h / HITS_PER_NAIL) * 12} fill="#9aa7b4" />
                  </motion.svg>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
      {view === 3 && (
        <>
          <Furniture id={project} className="mx-auto h-28" />
          <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm">{exact === plan.length ? "Todos los cortes salieron exactos." : `${exact} de ${plan.length} cortes salieron exactos.`} {coins ? `Ganaste ${coins} monedas.` : ""}</p>
          <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>Volver</button>
        </>
      )}
    </div>
  );
}

// ── Malvaviscos en el volcán ────────────────────────────────────────

const FRIEND_ICON: Record<MarshFriend, typeof Cat> = { conejo: Rabbit, gatita: Cat, tortuga: Turtle, ardilla: Squirrel };
const DONE_LABEL: Record<DoneId, string> = { crudo: "crudo", dorado: "doradito", tostado: "bien tostado", quemado: "quemado" };
function marshColor(d: number) {
  const stops: [number, [number, number, number]][] = [[0, [255, 248, 236]], [0.45, [233, 186, 98]], [0.72, [168, 104, 50]], [0.95, [50, 38, 30]]];
  const t = Math.min(d, 0.95);
  let i = 0;
  while (i < stops.length - 2 && t > stops[i + 1][0]) i++;
  const [a, ca] = stops[i], [b, cb] = stops[i + 1];
  const k = (t - a) / (b - a);
  return `rgb(${ca.map((v, j) => Math.round(v + (cb[j] - v) * k)).join(",")})`;
}

/** Malvaviscos en el volcán: cada amigo lo quiere a su punto. Escoges la grieta, lo metes y lo sacas a tiempo. Una tarde al día. */
export function MarshScene({ day, marsh, onLine, onClose }: { day: string; marsh?: Marsh; onLine: (s: string) => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [orders] = useState(() => marshOrdersOf(day));
  const [k, setK] = useState(0);
  const [crack, setCrack] = useState<CrackId>("mediana");
  const [startAt, setStartAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [got, setGot] = useState<DoneId[]>([]);
  const [shown, setShown] = useState<DoneId | null>(null);
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);
  const fin = got.length === orders.length && shown === null;

  useEffect(() => {
    if (startAt === null) return;
    let id = 0;
    const loop = () => { setNow(Date.now()); id = requestAnimationFrame(loop); };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [startAt]);

  if (marsh?.last === day && k === 0 && !got.length) return <DoneToday text="Hoy ya asamos malvaviscos. Todavía tengo los bigotes pegajosos." onClose={onClose} />;

  const d = startAt === null ? (shown ? { crudo: 0.15, dorado: 0.45, tostado: 0.7, quemado: 1 }[shown] : 0) : doneOf(now - startAt, crack);
  const o = orders[Math.min(k, orders.length - 1)];
  const F = FRIEND_ICON[o.friend];
  const fname = MARSH_FRIENDS.find((f) => f.id === o.friend)!.name;

  function put() { const t = Date.now(); setNow(t); setStartAt(t); sfx("click"); onLine("¡Ya se está calentando! No le quites el ojo."); }
  function take() {
    if (startAt === null) return;
    const res = doneName(doneOf(Date.now() - startAt, crack));
    setStartAt(null); setShown(res);
    const ok = res === o.want;
    sfx(ok ? "coin" : "sad");
    onLine(ok ? `¡A ${fname} le encantó!` : res === "quemado" ? "¡Uy, se quemó! Lo raspamos y otra vez será." : `${fname} lo quería ${DONE_LABEL[o.want]}, salió ${DONE_LABEL[res]}.`);
  }
  function next() {
    const all = [...got, shown!];
    setGot(all); setShown(null);
    if (k + 1 < orders.length) { setK(k + 1); return; }
    if (sent.current) return;
    sent.current = true;
    const right = all.filter((g, i) => g === orders[i].want).length;
    const burnt = all.filter((g) => g === "quemado").length;
    sfx("success");
    void finishMarsh(right, burnt).then((r) => { setCoins(r?.coins ?? 0); onLine(doneLine(r, right === 4 ? "¡Todos en su punto! Somos expertos del volcán." : "¡Qué rica tarde en el volcán!")); });
  }

  if (fin) {
    const right = got.filter((g, i) => g === orders[i].want).length;
    return (
      <div className="flex flex-col gap-3">
        <ul className="grid grid-cols-2 gap-2 text-sm">
          {orders.map((x, i) => { const I = FRIEND_ICON[x.friend]; const ok = got[i] === x.want; return <li key={x.friend} className="flex items-center gap-2 rounded-2xl bg-secondary/60 px-3 py-2"><I className="size-5" aria-hidden />{MARSH_FRIENDS.find((f) => f.id === x.friend)!.name}: {DONE_LABEL[got[i]]} {ok && <Check className="size-4 text-[#2f7a3e]" aria-label="Como lo pidió" />}</li>; })}
        </ul>
        <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm">{right} de 4 como los pidieron. {coins ? `Ganaste ${coins} monedas.` : ""}</p>
        <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>Volver</button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="flex items-center gap-2 text-sm font-semibold" aria-live="polite"><F className="size-6" aria-hidden /> {fname} lo quiere {DONE_LABEL[o.want]} · Amigo {k + 1} de {orders.length}</p>
      <div className="relative mx-auto h-44 w-full max-w-sm overflow-hidden rounded-3xl bg-[#f7d9b5] dark:bg-[#3a2a22]">
        <svg viewBox="0 0 200 110" className="absolute inset-0 size-full" aria-hidden>
          <path d="M0 110 L70 30 H130 L200 110 Z" fill="#6b4a3a" />
          <path d="M70 30 Q100 22 130 30 L122 38 Q100 30 78 38 Z" fill="#e05a2a" />
          {CRACKS.map((c, i) => <path key={c.id} d={`M${70 + i * 30} ${100 - i * 6} q6 -${6 + i * 3} 12 0`} stroke={crack === c.id ? "#ffb02e" : "#c4453d"} strokeWidth={3 + i * 2} fill="none" strokeLinecap="round" />)}
        </svg>
        <motion.div className="absolute left-1/2 top-3 h-8 w-16 -translate-x-1/2 rounded-full bg-[#ffb02e]/50 blur-md" animate={reduce ? { opacity: 0.6 } : { opacity: [0.35, 0.8, 0.35] }} transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }} aria-hidden />
        <div className="absolute bottom-[14%] flex items-center gap-1" style={{ left: `calc(${(76 + CRACKS.findIndex((c) => c.id === crack) * 30) / 2}% - 7.375rem)` }}>
          <span className="h-1.5 w-24 rounded-full bg-[#8a5a2e]" aria-hidden />
          <span className="block h-7 w-9 rounded-xl border border-black/10" style={{ background: marshColor(d) }} aria-label={`Malvavisco ${DONE_LABEL[doneName(d)]}`} />
        </div>
      </div>
      <p className="text-sm" aria-live="polite">{startAt !== null ? `Va ${DONE_LABEL[doneName(d)]}…` : shown ? `Salió ${DONE_LABEL[shown]}.` : "Escoge la grieta: la chica cocina despacio y la grande muy rápido."}</p>
      {shown ? (
        <button type="button" onClick={next} className={cn(btn, "self-start bg-primary text-primary-foreground")}>{k + 1 < orders.length ? "Siguiente amigo" : "Terminar"}</button>
      ) : startAt === null ? (
        <>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Grieta">
            {CRACKS.map((c) => <button key={c.id} type="button" role="radio" aria-checked={crack === c.id} onClick={() => setCrack(c.id)} className={chip(crack === c.id)}>{c.name}</button>)}
          </div>
          <button type="button" onClick={put} className={cn(btn, "self-start bg-primary text-primary-foreground")}>Meterlo a la grieta</button>
        </>
      ) : (
        <button type="button" onClick={take} className={cn(btn, "self-start bg-primary text-primary-foreground")}>¡Sacarlo!</button>
      )}
      <p className="text-xs text-muted-foreground">{DONENESS.map((x) => x.name).join(" → ")}</p>
    </div>
  );
}

// ── Tortillería ─────────────────────────────────────────────────────

const PHASE: Record<TortillaPhase, { fill: string; text: string }> = {
  cruda: { fill: "#f3e3b8", text: "Cocinando" },
  voltear: { fill: "#e6c27e", text: "¡Voltéala!" },
  cocinando: { fill: "#ead08f", text: "Del otro lado" },
  lista: { fill: "#d6a95a", text: "¡Lista!" },
  quemada: { fill: "#4a3a2a", text: "Se quemó" },
};
type Slot = { placedAt: number; flippedAt: number | null } | null;

/** Tortillería: haces la bolita, la palmeas, la pones en el comal, la volteas a tiempo y entregas los pedidos. Una vez al día. */
export function TortillaScene({ day, shop, onLine, onClose }: { day: string; shop?: Tortilla; onLine: (s: string) => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [orders] = useState(() => tortillaOrdersOf(day));
  const [started, setStarted] = useState(false);
  const [now, setNow] = useState(0);
  const [ball, setBall] = useState<number | null>(null);
  const [slots, setSlots] = useState<Slot[]>(() => Array(COMAL_SLOTS).fill(null));
  const [basket, setBasket] = useState(0);
  const [good, setGood] = useState(0);
  const [burnt, setBurnt] = useState(0);
  const [served, setServed] = useState(0);
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);
  const fin = served >= orders.length;

  useEffect(() => {
    if (!started || fin) return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [started, fin]);

  if (shop?.last === day && !started) return <DoneToday text={`Hoy ya atendimos la tortillería. En total llevamos ${shop.made ?? 0} tortillas.`} onClose={onClose} />;

  if (!started) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm">Pedidos de hoy:</p>
        <ul className="flex flex-wrap gap-2 text-sm">{orders.map((o) => <li key={o.name} className="rounded-full bg-secondary/60 px-3 py-1">{o.name}: {o.count}</li>)}</ul>
        <p className="text-sm">Haz la bolita, palméala {PATS} veces y ponla en el comal. Cuando diga «¡Voltéala!», tócala. Cuando diga «¡Lista!», sácala al canasto.</p>
        <button type="button" onClick={() => { setNow(Date.now()); setStarted(true); sfx("click"); onLine("¡Abrimos la tortillería! El comal ya está caliente."); }} className={cn(btn, "self-start bg-primary text-primary-foreground")}>Abrir la tortillería</button>
      </div>
    );
  }

  const order = orders[Math.min(served, orders.length - 1)];
  const free = slots.findIndex((s) => s === null);

  function pat() {
    sfx("click");
    setBall((b) => (b === null ? 0 : Math.min(PATS, b + 1)));
  }
  function toComal() {
    if (ball !== PATS || free < 0) return;
    const t = Date.now();
    setSlots((ss) => ss.map((s, i) => (i === free ? { placedAt: t, flippedAt: null } : s)));
    setBall(null); setNow(t); sfx("click");
  }
  function tapSlot(e: React.MouseEvent<HTMLButtonElement>) {
    const i = Number(e.currentTarget.dataset.slot);
    const s = slots[i];
    if (!s) return;
    const t = Date.now();
    const ph = tortillaPhase(s.placedAt, s.flippedAt, t);
    if (ph === "voltear") { setSlots((ss) => ss.map((x, j) => (j === i ? { ...s, flippedAt: t } : x))); sfx("click"); }
    else if (ph === "lista") { setSlots((ss) => ss.map((x, j) => (j === i ? null : x))); setBasket((b) => b + 1); setGood((g) => g + 1); sfx("coin"); }
    else if (ph === "quemada") { setSlots((ss) => ss.map((x, j) => (j === i ? null : x))); setBurnt((b) => b + 1); sfx("sad"); onLine("¡Ay, se quemó! A la otra la volteamos antes."); }
    else onLine("Todavía no, espérala un poquito.");
  }
  function deliver() {
    if (basket < order.count) return;
    setBasket(basket - order.count);
    const nx = served + 1;
    setServed(nx); sfx("coin");
    if (nx < orders.length) { onLine(`¡Gracias, ${order.name}! Que le aprovechen.`); return; }
    if (sent.current) return;
    sent.current = true;
    sfx("success");
    void finishTortilla(good, burnt).then((r) => { setCoins(r?.coins ?? 0); onLine(doneLine(r, burnt === 0 ? "¡Ni una quemada! Somos tortilleros de verdad." : "¡Cerramos la tortillería! Qué rico huele.")); });
  }

  if (fin) {
    return (
      <div className="flex flex-col gap-3">
        <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm">Entregaste los {orders.length} pedidos. Salieron {good} tortillas{burnt ? ` y se quemaron ${burnt}` : " y ninguna se quemó"}. {coins ? `Ganaste ${coins} monedas.` : ""}</p>
        <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>Volver</button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-semibold" aria-live="polite">{order.name} pide {order.count} · En el canasto: {basket} · Pedido {served + 1} de {orders.length}</p>
      <div className="mx-auto grid w-full max-w-sm grid-cols-3 gap-2 rounded-[2rem] bg-[#3d3631] p-3">
        {slots.map((s, i) => {
          const ph = s ? tortillaPhase(s.placedAt, s.flippedAt, Math.max(now, s.placedAt)) : null;
          return (
            <button key={i} type="button" data-slot={i} onClick={tapSlot} disabled={!s} aria-label={s && ph ? `Tortilla ${i + 1}: ${PHASE[ph].text}` : `Lugar ${i + 1} libre`} className="flex aspect-square flex-col items-center justify-center gap-1 rounded-full bg-[#55493f] active:scale-[0.97] disabled:active:scale-100">
              {s && ph && (
                <>
                  <motion.span className={cn("block size-3/5 rounded-full border border-black/10", (ph === "voltear" || ph === "lista") && "ring-4 ring-[#f6c744]")} style={{ background: PHASE[ph].fill }} initial={{ opacity: 0, transform: "scale(0.95)" }} animate={{ opacity: 1, transform: "scale(1)" }} transition={{ duration: reduce ? 0 : 0.2, ease: EASE_OUT }} />
                  <span className="text-[10px] font-semibold text-white">{PHASE[ph].text}</span>
                </>
              )}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={pat} className="grid size-20 place-items-center rounded-full bg-[#f3e3b8] text-xs font-semibold text-[#4a3220] active:scale-[0.97]" aria-label={ball === null ? "Hacer bolita de masa" : `Palmear: ${ball} de ${PATS}`}>
          {ball === null ? "Hacer bolita" : (
            <motion.span className="block rounded-full bg-[#ecd59a]" initial={false} animate={{ transform: `scale(${0.5 + (ball / PATS) * 0.5})` }} transition={{ duration: 0.12, ease: EASE_OUT }} style={{ width: 56, height: 56 }} />
          )}
        </button>
        <p className="text-sm">{ball === null ? "Toca para hacer la bolita." : ball < PATS ? `Palmea: ${ball} de ${PATS}` : "¡Lista para el comal!"}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={toComal} disabled={ball !== PATS || free < 0} className={cn(btn, "bg-primary text-primary-foreground disabled:opacity-50")}>{free < 0 && ball === PATS ? "El comal está lleno" : "Al comal"}</button>
        <button type="button" onClick={deliver} disabled={basket < order.count} className={cn(btn, "bg-secondary disabled:opacity-50")}>Entregar {order.count} a {order.name}</button>
      </div>
      <p className="text-xs text-muted-foreground">Buenas: {good} · Quemadas: {burnt}</p>
    </div>
  );
}
