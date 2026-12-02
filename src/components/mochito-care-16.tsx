"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Droplet, Star } from "lucide-react";
import { DressedImage } from "@/components/dressed-image";
import { TemplateArt } from "@/components/mochito-care-14";
import { finishGrand, finishPizza, finishPottery, finishYoga } from "@/lib/mochito-actions";
import {
  BAKE_BURNT, BAKE_GOLD, BREATHS, BREATH_MS, GLAZES, KILN_MS, PATTERNS_POT, PHOTO_COLORS, PIZZAS, POSES, POTTERY, SAUCES, SHAPE_MAX, SHAPE_MIN, TOPPINGS, YOGA_SEQ,
  bakeGrade, breathPhase, orderOk, ordersOf, photoDone, photoOf, photoShuffle, plantNeeds, potPath, potStars, recipeOfDay, yogaSeq,
  type Grand, type Pizza, type PoseId, type PotPattern, type PotPiece, type Pottery, type PotteryId, type Sauce, type Topping, type Yoga,
} from "@/lib/mochito-extra-14";
import { shuffle, rng } from "@/lib/game/engine";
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

const steps3 = (labels: string[], at: number) => (
  <ol className="flex flex-wrap gap-1 text-xs" aria-label="Pasos">
    {labels.map((l, i) => <li key={l} className={cn("rounded-full px-3 py-1 font-semibold", i === at ? "bg-primary text-primary-foreground" : i < at ? "bg-[#a7d39a] text-[#1d3a1a]" : "bg-secondary/60 text-muted-foreground")}>{i + 1}. {l}</li>)}
  </ol>
);

// ── Visita a los abuelos ────────────────────────────────────────────

/** Visita a los abuelos: riega el jardín del abuelo, arma una foto vieja y hornea con la abuela. Una al día. */
export function GrandScene({ day, grand, onLine, onClose }: { day: string; grand?: Grand; onLine: (s: string) => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [needs] = useState(() => plantNeeds(day));
  const [water, setWater] = useState<number[]>(() => needs.map(() => 0));
  const [wet, setWet] = useState(0);
  const [tpl] = useState(() => photoOf(day));
  const [tiles, setTiles] = useState(() => photoShuffle(day));
  const [pick, setPick] = useState<number | null>(null);
  const [recipe] = useState(() => recipeOfDay(day));
  const [opts] = useState(() => shuffle([...recipe.steps], rng(`orden:${day}`)));
  const [order, setOrder] = useState<string[]>([]);
  const [miss, setMiss] = useState(0);
  const [bad, setBad] = useState<string | null>(null);
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);

  if (grand?.last === day && step === 0) return <DoneToday text="Hoy ya visitamos a los abuelos. La abuela me mandó galletas para el camino." onClose={onClose} />;

  function waterPlant(i: number) {
    if (step !== 0) return;
    if (water[i] >= needs[i]) { setWet(wet + 1); sfx("sad"); onLine("¡Uy, demasiada agua! El abuelo dice que esa ya tenía suficiente."); return; }
    const w = water.map((x, j) => (j === i ? x + 1 : x));
    setWater(w); sfx("click");
    if (w.every((x, j) => x >= needs[j])) { sfx("success"); setStep(1); onLine("¡El jardín quedó regado! Ahora el abuelo saca una foto vieja… pero se desarmó."); }
  }
  function tapTile(i: number) {
    if (step !== 1) return;
    if (pick === null) { setPick(i); sfx("click"); return; }
    const t = [...tiles];
    [t[pick], t[i]] = [t[i], t[pick]];
    setTiles(t); setPick(null); sfx("click");
    if (photoDone(t)) { sfx("success"); setStep(2); onLine(`¡Es la foto de cuando los abuelos eran jóvenes! Ahora a la cocina: ${recipe.name.toLowerCase()} con la abuela.`); }
  }
  function choose(s: string) {
    if (step !== 2 || order.includes(s)) return;
    if (s !== recipe.steps[order.length]) { setMiss(miss + 1); setBad(s); sfx("sad"); return; }
    const o = [...order, s];
    setOrder(o); setBad(null); sfx("coin");
    if (o.length === recipe.steps.length && !sent.current) {
      sent.current = true;
      setStep(3);
      void finishGrand(recipe.id, wet === 0, miss === 0).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, "¡Qué rica visita! Los abuelos me dieron mil abrazos.")); });
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {steps3(["Regar con el abuelo", "La foto vieja", "Hornear con la abuela"], step)}
      {step === 0 && (
        <>
          <p className="text-sm">Cada planta necesita sus chorritos (mira las gotas). Si le echas de más, se encharca.</p>
          <div className="grid grid-cols-5 gap-2 rounded-3xl bg-[#cfe8b8] p-3 dark:bg-[#3a5230]">
            {needs.map((n, i) => (
              <button key={i} type="button" onClick={() => waterPlant(i)} aria-label={`Planta ${i + 1}: lleva ${water[i]} de ${n} chorritos`} className="flex flex-col items-center gap-1 rounded-2xl p-1 active:scale-[0.97]">
                <span className="flex gap-0.5" aria-hidden>{Array.from({ length: n }, (_, k) => <Droplet key={k} className={cn("size-3.5", k < water[i] ? "fill-[#3f74c4] text-[#3f74c4]" : "text-[#3f74c4]")} />)}</span>
                <svg viewBox="0 0 40 50" className="h-14 w-full" aria-hidden>
                  <path d="M8 36 H32 L29 50 H11 Z" fill="#b5653a" />
                  <path d={`M20 36 V${30 - water[i] * 5}`} stroke="#4a9a5b" strokeWidth="2.4" />
                  <ellipse cx="14" cy={32 - water[i] * 3} rx="6" ry="3" fill={water[i] >= n ? "#4a9a5b" : "#9ab86a"} />
                  <ellipse cx="26" cy={28 - water[i] * 4} rx="6" ry="3" fill={water[i] >= n ? "#4a9a5b" : "#9ab86a"} />
                </svg>
              </button>
            ))}
          </div>
        </>
      )}
      {step === 1 && (
        <>
          <p className="text-sm">Toca dos pedazos para cambiarlos de lugar hasta que la foto quede armada.</p>
          <div className="mx-auto grid w-full max-w-64 grid-cols-3 gap-0.5 rounded-xl bg-[#5a4526] p-1 sepia">
            {tiles.map((t, i) => (
              <button key={i} type="button" onClick={() => tapTile(i)} aria-label={`Pedazo ${i + 1}${pick === i ? ", escogido" : ""}`} className={cn("relative aspect-square overflow-hidden active:scale-[0.97]", pick === i && "ring-4 ring-primary")}>
                <span className="absolute left-0 top-0 block h-[300%] w-[300%]" style={{ transform: `translate(${-(t % 3) * 33.333}%, ${-Math.floor(t / 3) * 33.333}%)` }}><TemplateArt tpl={tpl} colors={PHOTO_COLORS[tpl]} /></span>
              </button>
            ))}
          </div>
        </>
      )}
      {step >= 2 && (
        <>
          <p className="text-sm">Receta de la abuela: <span className="font-semibold">{recipe.name}</span>. Toca los pasos en orden.</p>
          <ol className="flex flex-col gap-1">
            {recipe.steps.map((s, i) => <li key={s} className={cn("rounded-2xl px-3 py-2 text-sm", order[i] ? "bg-[#a7d39a] text-[#1d3a1a]" : "bg-secondary/60 text-muted-foreground")}>{i + 1}. {order[i] ?? "…"}</li>)}
          </ol>
          {step === 2 && (
            <div className="flex flex-wrap gap-2">
              {opts.filter((s) => !order.includes(s)).map((s) => (
                <motion.button key={s} type="button" onClick={() => choose(s)} animate={bad === s && !reduce ? { transform: ["translateX(0px)", "translateX(-5px)", "translateX(5px)", "translateX(0px)"] } : { transform: "translateX(0px)" }} transition={{ duration: 0.25, ease: EASE_OUT }}
                  className={cn("min-h-11 rounded-2xl border-2 px-3 text-left text-sm font-semibold", bad === s ? "border-[#c4453d] bg-[#f3b2ac] text-[#5a1d18]" : "border-border bg-card")}>{s}</motion.button>
              ))}
            </div>
          )}
          {step === 3 && <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm"><span className="font-semibold">{recipe.name}</span>, directo del horno. {wet === 0 && miss === 0 ? "Todo te salió perfecto. " : ""}Ganaste {coins} monedas.</p>}
        </>
      )}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{step === 3 ? "Volver" : "Salir"}</button>
    </div>
  );
}

// ── Taller de cerámica ──────────────────────────────────────────────

export function PotArt({ kind, w, glaze, pattern, ghost }: { kind: PotteryId; w: readonly number[]; glaze?: number; pattern?: PotPattern; ghost?: boolean }) {
  const p = POTTERY.find((x) => x.id === kind)!;
  const d = potPath(w, p.h);
  const id = `pot-${kind}-${w.join("-")}-${glaze ?? "x"}-${pattern ?? "x"}`;
  const fill = glaze === undefined ? "#c98a5e" : GLAZES[glaze];
  const ink = glaze === 5 ? "#8a5a2e" : "#ffffff";
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
      <defs><clipPath id={id}><path d={d} /></clipPath></defs>
      {ghost ? <path d={potPath(p.target, p.h)} fill="none" stroke="#5a4526" strokeWidth="1.2" strokeDasharray="3 3" /> : null}
      <path d={d} fill={fill} stroke="#5a3a1e" strokeWidth="1.4" />
      <g clipPath={`url(#${id})`} opacity="0.85">
        {pattern === "rayas" && [0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x="0" y={30 + i * 11} width="100" height="4" fill={ink} />)}
        {pattern === "puntos" && Array.from({ length: 30 }, (_, i) => <circle key={i} cx={10 + (i % 6) * 16 + (Math.floor(i / 6) % 2) * 8} cy={30 + Math.floor(i / 6) * 13} r="2.6" fill={ink} />)}
        {pattern === "olas" && [0, 1, 2, 3].map((i) => <path key={i} d={`M0 ${40 + i * 14} q8 -6 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0`} stroke={ink} strokeWidth="2.4" fill="none" />)}
      </g>
      {kind === "taza" && <path d={`M${50 + w[1] / 2 + 2} ${92 - p.h * 0.75} q14 4 0 ${p.h * 0.4}`} stroke={fill} strokeWidth="5" fill="none" />}
    </svg>
  );
}

/** Taller de cerámica: escoge la pieza, dale forma en el torno, píntala y sácala del horno. Una al día. */
export function PotteryScene({ day, pottery, onLine, onClose }: { day: string; pottery?: Pottery; onLine: (s: string) => void; onClose: () => void }) {
  const [kind, setKind] = useState<PotteryId | null>(null);
  const [w, setW] = useState<number[]>([40, 40, 40]);
  const [glaze, setGlaze] = useState(0);
  const [pattern, setPattern] = useState<PotPattern>("liso");
  const [step, setStep] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [kiln, setKiln] = useState(false);
  const t = useClock(kiln);
  const [ready, setReady] = useState(false);
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const shelf = pottery?.shelf ?? [];

  if (pottery?.last === day && step === 0) return <DoneToday text="Hoy ya hicimos una pieza. Todavía tengo barro entre los dedos." onClose={onClose}><Shelf pieces={shelf} /></DoneToday>;

  const p = POTTERY.find((x) => x.id === kind);
  const stars = p ? potStars(w, p.target) : 1;
  const labels = ["Base", "Panza", "Boca"];
  function bake() {
    setStep(3); setKiln(true); sfx("bake");
    timer.current = setTimeout(() => { setReady(true); sfx("success"); }, KILN_MS);
  }
  function takeOut() {
    if (!ready || sent.current || !kind) return;
    sent.current = true;
    setKiln(false); setStep(4);
    const piece: PotPiece = { kind, w, glaze, pattern, stars };
    void finishPottery(piece).then((r) => { setCoins(r?.coins ?? 0); onLine(doneLine(r, stars === 3 ? "¡Quedó igualita a la del maestro!" : "¡Mi primera obra de arte! Bueno, una de muchas.")); });
  }

  return (
    <div className="flex flex-col gap-3">
      {steps3(["Pieza", "Torno", "Pintar", "Horno"], Math.min(step, 4))}
      {step === 0 && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="¿Qué hacemos?">
          {POTTERY.map((x) => (
            <button key={x.id} type="button" role="radio" aria-checked={kind === x.id} onClick={() => { setKind(x.id); setW([40, 40, 40]); setStep(1); sfx("click"); onLine(`¡Una ${x.name.toLowerCase()}! A darle forma en el torno.`); }} className="flex flex-col items-center gap-1 rounded-2xl bg-card p-2 text-sm font-semibold active:scale-[0.97]">
              <span className="block size-16"><PotArt kind={x.id} w={x.target} /></span>{x.name}
            </button>
          ))}
        </div>
      )}
      {step >= 1 && kind && (
        <div className="mx-auto size-44 rounded-3xl bg-[#efe6da] dark:bg-[#5a4a3e]">
          <motion.div className="size-full" animate={step === 1 ? { transform: ["scaleX(1)", "scaleX(0.97)", "scaleX(1)"] } : { transform: "scaleX(1)" }} transition={step === 1 ? { duration: 0.6, repeat: Infinity, ease: [0.45, 0, 0.55, 1] } : { duration: 0.2 }}>
            <PotArt kind={kind} w={w} glaze={step >= 2 ? glaze : undefined} pattern={step >= 2 ? pattern : undefined} ghost={step === 1} />
          </motion.div>
        </div>
      )}
      {step === 1 && p && (
        <>
          <p className="text-sm">Mueve las barras para que la pieza quede como la línea punteada.</p>
          {labels.map((l, i) => (
            <label key={l} className="flex items-center gap-3 text-sm font-semibold">
              <span className="w-12">{l}</span>
              <input type="range" min={SHAPE_MIN} max={SHAPE_MAX} step={2} value={w[i]} onChange={(e) => setW(w.map((x, j) => (j === i ? +e.target.value : x)))} className="h-11 flex-1 accent-primary" />
            </label>
          ))}
          <p className="flex items-center gap-2 text-sm" aria-live="polite">Así va: {[0, 1, 2].map((i) => <Star key={i} className={cn("size-5", i < stars ? "fill-[#f6c744] text-[#c99a1e]" : "text-muted-foreground")} aria-hidden />)}<span className="sr-only">{stars} de 3 estrellas</span></p>
          <button type="button" onClick={() => { setStep(2); sfx("click"); }} className={cn(btn, "self-start bg-primary text-primary-foreground")}>Ya tiene forma</button>
        </>
      )}
      {step === 2 && (
        <>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Color del esmalte">
            {GLAZES.map((g, i) => <button key={g} type="button" role="radio" aria-checked={glaze === i} aria-label={`Esmalte ${i + 1}`} onClick={() => { setGlaze(i); sfx("click"); }} className={cn("size-11 rounded-full border-4 active:scale-[0.97]", glaze === i ? "border-primary" : "border-border")} style={{ background: g }} />)}
          </div>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Dibujo">
            {PATTERNS_POT.map((x) => <button key={x.id} type="button" role="radio" aria-checked={pattern === x.id} onClick={() => { setPattern(x.id); sfx("click"); }} className={cn("min-h-11 rounded-full border-2 px-4 text-sm font-semibold active:scale-[0.97]", pattern === x.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}>{x.name}</button>)}
          </div>
          <button type="button" onClick={bake} className={cn(btn, "self-start bg-primary text-primary-foreground")}>Al horno</button>
        </>
      )}
      {step === 3 && (
        <>
          <div className="h-4 overflow-hidden rounded-full bg-secondary" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(Math.min(1, t / KILN_MS) * 100)} aria-label="Horno">
            <div className="h-full origin-left rounded-full bg-[#e0743a]" style={{ transform: `scaleX(${Math.min(1, t / KILN_MS)})` }} />
          </div>
          <button type="button" disabled={!ready} onClick={takeOut} className={cn(btn, "self-start bg-primary text-primary-foreground disabled:opacity-50")}>{ready ? "Sacar del horno" : "Horneando…"}</button>
        </>
      )}
      {step === 4 && (
        <>
          <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm">¡Salió del horno! Le diste forma con {stars} de 3 estrellas. Ganaste {coins} monedas.</p>
          <Shelf pieces={pottery?.last === day ? shelf : [...shelf, { kind: kind!, w, glaze, pattern, stars }].slice(-8)} />
        </>
      )}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{step === 4 ? "Volver" : "Salir"}</button>
    </div>
  );
}

function Shelf({ pieces }: { pieces: PotPiece[] }) {
  return (
    <section aria-labelledby="estante" className="flex flex-col gap-2">
      <h3 id="estante" className="text-sm font-semibold">Mi estante <span className="font-normal text-muted-foreground">({pieces.length} {pieces.length === 1 ? "pieza" : "piezas"})</span></h3>
      {pieces.length ? (
        <ul className="grid grid-cols-4 gap-1 rounded-2xl border-b-8 border-[#8a5a2e] bg-[#efe6da] p-2 dark:bg-[#5a4a3e]">
          {pieces.map((x, i) => <li key={i} className="aspect-square"><PotArt kind={x.kind} w={x.w} glaze={x.glaze} pattern={x.pattern} /></li>)}
        </ul>
      ) : <p className="text-sm text-muted-foreground">Todavía está vacío.</p>}
    </section>
  );
}

// ── Pizzería ────────────────────────────────────────────────────────

const TOP_SPOTS = [[-14, -10], [12, -14], [-4, 10], [16, 8], [-16, 12], [2, -2], [8, 18], [-8, -20]];
function PizzaArt({ sauce, tops, bake }: { sauce: Sauce | null; tops: Topping[]; bake: number }) {
  const crust = bake < BAKE_GOLD[0] ? "#f3dcae" : bake <= BAKE_GOLD[1] ? "#e0a84a" : bake < BAKE_BURNT ? "#b5703a" : "#5a3a24";
  return (
    <svg viewBox="-50 -50 100 100" className="h-full w-full" aria-hidden>
      <circle r="46" fill={crust} stroke="#8a5a2e" strokeWidth="1.5" />
      {sauce && <circle r="38" fill={SAUCES.find((s) => s.id === sauce)!.color} opacity={bake >= BAKE_BURNT ? 0.6 : 1} />}
      {tops.map((t, k) => {
        const c = TOPPINGS.find((x) => x.id === t)!.color;
        return <g key={t}>{TOP_SPOTS.map(([x, y], i) => { const a = (k * 47) % 360; const rx = x * Math.cos(a) - y * Math.sin(a), ry = x * Math.sin(a) + y * Math.cos(a); return t === "queso" ? <rect key={i} x={rx - 5} y={ry - 2} width="10" height="4" rx="2" fill={c} /> : <circle key={i} cx={rx} cy={ry} r={t === "aceitunas" ? 2.6 : 4} fill={c} stroke="rgb(0 0 0 / 0.2)" strokeWidth="0.5" />; })}</g>;
      })}
    </svg>
  );
}
const orderText = (sauce: Sauce, tops: readonly Topping[]) => {
  const names = tops.map((t) => TOPPINGS.find((x) => x.id === t)!.name.toLowerCase());
  return `${SAUCES.find((s) => s.id === sauce)!.name.toLowerCase()} con ${names.length > 1 ? `${names.slice(0, -1).join(", ")} y ${names[names.length - 1]}` : names[0]}`;
};

/** Pizzería: tres clientes, cada pizza como la pidieron y sacada del horno a tiempo. Un turno al día. */
export function PizzaScene({ day, pizza, onLine, onClose }: { day: string; pizza?: Pizza; onLine: (s: string) => void; onClose: () => void }) {
  const [orders] = useState(() => ordersOf(day));
  const [k, setK] = useState(0);
  const [sauce, setSauce] = useState<Sauce | null>(null);
  const [tops, setTops] = useState<Topping[]>([]);
  const [oven, setOven] = useState(false);
  const t = useClock(oven);
  const [baked, setBaked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const [golden, setGolden] = useState(0);
  const [fin, setFin] = useState(false);
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);
  const tRef = useRef(0);
  useEffect(() => { tRef.current = t; }, [t]);

  if (pizza?.last === day && k === 0 && !oven && baked === null) return <DoneToday text="Hoy ya trabajamos en la pizzería. Huelo a queso derretido." onClose={onClose} />;

  const o = orders[k];
  function toggle(id: Topping) { if (oven || baked !== null) return; setTops(tops.includes(id) ? tops.filter((x) => x !== id) : [...tops, id]); sfx("click"); }
  function takeOut() {
    const ms = tRef.current;
    setOven(false); setBaked(ms);
    const ok = orderOk(o, sauce, tops), g = bakeGrade(ms) === "dorada";
    if (ok) setRight((r) => r + 1);
    if (g) setGolden((x) => x + 1);
    sfx(ok && g ? "coin" : "sad");
  }
  function next() {
    if (k + 1 < PIZZAS) { setK(k + 1); setSauce(null); setTops([]); setBaked(null); return; }
    if (sent.current) return;
    sent.current = true;
    setFin(true);
    void finishPizza(right, golden).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, right === 3 && golden === 3 ? "¡Turno perfecto! Todos se chuparon los dedos." : "¡Qué rico huele la pizzería!")); });
  }
  const grade = baked !== null ? bakeGrade(baked) : null;
  const ok = baked !== null && orderOk(o, sauce, tops);

  return (
    <div className="flex flex-col gap-3">
      {!fin ? (
        <>
          <div className="flex items-center gap-3">
            <span className="block h-20 shrink-0"><DressedImage char={o.who} className="h-full" alt="Cliente" /></span>
            <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm">Pedido {k + 1} de {PIZZAS}: «Quiero una pizza con <span className="font-semibold">{orderText(o.sauce, o.toppings)}</span>, por favor».</p>
          </div>
          <div className="mx-auto size-48"><PizzaArt sauce={sauce} tops={tops} bake={oven ? t : baked ?? 0} /></div>
          {baked === null && !oven && (
            <>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Salsa">
                {SAUCES.map((s) => <button key={s.id} type="button" role="radio" aria-checked={sauce === s.id} onClick={() => { setSauce(s.id); sfx("click"); }} className={cn("min-h-11 rounded-full border-2 px-4 text-sm font-semibold active:scale-[0.97]", sauce === s.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}>{s.name}</button>)}
              </div>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Ingredientes">
                {TOPPINGS.map((x) => <button key={x.id} type="button" aria-pressed={tops.includes(x.id)} onClick={() => toggle(x.id)} className={cn("flex min-h-11 items-center gap-2 rounded-full border-2 px-3 text-sm font-semibold active:scale-[0.97]", tops.includes(x.id) ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}><span className="block size-3 rounded-full border border-black/20" style={{ background: x.color }} aria-hidden />{x.name}</button>)}
              </div>
              <button type="button" disabled={!sauce} onClick={() => { setOven(true); sfx("bake"); }} className={cn(btn, "self-start bg-primary text-primary-foreground disabled:opacity-50")}>Al horno</button>
            </>
          )}
          {oven && (
            <>
              <p className="text-sm" aria-live="polite">Mira la orilla: sácala cuando esté doradita, ni cruda ni quemada.</p>
              <button type="button" onClick={takeOut} className="min-h-14 rounded-3xl bg-primary px-6 text-lg font-bold text-primary-foreground active:scale-[0.97]">¡Sácala!</button>
            </>
          )}
          {baked !== null && (
            <>
              <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm" aria-live="polite">
                {ok ? "¡Justo como la pidió! " : "Mmm… no era así el pedido. "}
                {grade === "dorada" ? "Y quedó doradita." : grade === "cruda" ? "La sacaste un poco cruda." : grade === "tostada" ? "Quedó un poquito tostada." : "¡Se quemó! La próxima, más rápido."}
              </p>
              <button type="button" onClick={next} className={cn(btn, "self-start bg-primary text-primary-foreground")}>{k + 1 < PIZZAS ? "Siguiente cliente" : "Cerrar la pizzería"}</button>
            </>
          )}
        </>
      ) : (
        <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm">Turno terminado: {right} de {PIZZAS} pedidos bien y {golden} {golden === 1 ? "pizza doradita" : "pizzas doraditas"}. Ganaste {coins} monedas.</p>
      )}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{fin ? "Volver" : "Salir"}</button>
    </div>
  );
}

// ── Clase de yoga ───────────────────────────────────────────────────

export function PoseArt({ id }: { id: PoseId }) {
  const s = { stroke: "#8a5a2e", strokeWidth: 6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  const head = (x: number, y: number) => <><circle cx={x} cy={y} r="8" fill="#f4e3c3" stroke="#8a5a2e" strokeWidth="2" /><circle cx={x + 2} cy={y - 1} r="1.4" fill="#2b2622" /></>;
  return (
    <svg viewBox="0 0 100 80" className="h-full w-full" aria-hidden>
      <line x1="4" y1="74" x2="96" y2="74" stroke="#c9a27a" strokeWidth="3" />
      {id === "gato" && <><path d="M26 72 V56 Q50 26 74 56 V72" {...s} />{head(82, 58)}</>}
      {id === "perro" && <><path d="M24 72 L50 30 L78 72" {...s} />{head(70, 58)}</>}
      {id === "arbol" && <><path d="M50 72 V30 M50 52 L62 44 L50 40 M50 30 L40 12 M50 30 L60 12" {...s} />{head(50, 22)}</>}
      {id === "cobra" && <><path d="M18 72 H56 Q66 70 68 52" {...s} />{head(70, 42)}</>}
      {id === "mariposa" && <><path d="M50 56 V30 M50 56 L32 66 L50 70 L68 66 L50 56" {...s} />{head(50, 22)}</>}
      {id === "montana" && <><path d="M44 72 L50 44 L56 72 M50 44 V30 M50 32 L44 10 M50 32 L56 10" {...s} />{head(50, 22)}</>}
    </svg>
  );
}

/** Clase de yoga: mira las posturas, repítelas en orden y respira con el globito. Una clase al día. */
export function YogaScene({ day, yoga, onLine, onClose }: { day: string; yoga?: Yoga; onLine: (s: string) => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [seq] = useState(() => yogaSeq(day));
  const [step, setStep] = useState<"mirar" | "repetir" | "respirar" | "fin">("mirar");
  const [show, setShow] = useState<number | null>(null);
  const [watched, setWatched] = useState(false);
  const [pos, setPos] = useState(0);
  const [hits, setHits] = useState(0);
  const [breathOn, setBreathOn] = useState(false);
  const bt = useClock(breathOn);
  const [presses, setPresses] = useState(0);
  const [good, setGood] = useState(0);
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const btRef = useRef(0);
  useEffect(() => { btRef.current = bt; }, [bt]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  if (yoga?.last === day && step === "mirar" && show === null && !watched) return <DoneToday text="Hoy ya hicimos yoga. Estoy tan relajado que casi me duermo." onClose={onClose} />;

  function watch() {
    timers.current.forEach(clearTimeout);
    seq.forEach((_, i) => timers.current.push(setTimeout(() => { setShow(i); sfx("click"); }, i * 1500)));
    timers.current.push(setTimeout(() => { setShow(null); setWatched(true); }, seq.length * 1500));
  }
  function pose(id: PoseId) {
    if (step !== "repetir") return;
    const ok = id === seq[pos];
    if (ok) setHits((h) => h + 1);
    sfx(ok ? "coin" : "sad");
    if (pos + 1 < YOGA_SEQ) { setPos(pos + 1); return; }
    setStep("respirar"); setBreathOn(true);
    onLine("Ahora a respirar con el globito: inhala cuando crece y exhala cuando se achica.");
  }
  function breathe(kindOf: "inhala" | "exhala") {
    if (!breathOn) return;
    const ok = breathPhase(btRef.current) === kindOf;
    const g = good + (ok ? 1 : 0), n = presses + 1;
    setGood(g); setPresses(n); sfx(ok ? "coin" : "click");
    if (n >= BREATHS * 2 && !sent.current) {
      sent.current = true;
      setBreathOn(false); setStep("fin");
      const calm = hits === YOGA_SEQ && g === BREATHS * 2;
      void finishYoga(hits, g, calm).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, calm ? "Namasté. Me siento como nube." : "¡Qué rico estirarse!")); });
    }
  }
  const phaseT = (bt % BREATH_MS) / (BREATH_MS / 2);
  const scale = breathPhase(bt) === "inhala" ? 0.6 + 0.4 * phaseT : 1 - 0.4 * (phaseT - 1);

  return (
    <div className="flex flex-col gap-3">
      {steps3(["Mira", "Repite", "Respira"], step === "mirar" ? 0 : step === "repetir" ? 1 : step === "respirar" ? 2 : 3)}
      {step === "mirar" && (
        <>
          <div className="mx-auto flex h-40 w-full max-w-xs flex-col items-center justify-center rounded-3xl bg-[#e7f0e0] p-2 dark:bg-[#34442c]">
            {show !== null ? (
              <motion.div key={show} initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "scale(0.95)" }} animate={{ opacity: 1, transform: "scale(1)" }} transition={{ duration: 0.3, ease: EASE_OUT }} className="flex h-full w-full flex-col items-center">
                <span className="block h-28 w-40"><PoseArt id={seq[show]} /></span>
                <p className="text-sm font-semibold">{show + 1}. {POSES.find((x) => x.id === seq[show])!.name}</p>
              </motion.div>
            ) : <p className="px-4 text-center text-sm">{watched ? "¿Te acuerdas del orden? ¡Ahora tú!" : "La maestra va a mostrar 4 posturas. Fíjate bien en el orden."}</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={show !== null} onClick={watch} className={cn(btn, "bg-secondary disabled:opacity-50")}>{watched ? "Ver otra vez" : "Ver las posturas"}</button>
            {watched && show === null && <button type="button" onClick={() => { setStep("repetir"); sfx("click"); }} className={cn(btn, "bg-primary text-primary-foreground")}>¡Ya me acuerdo!</button>}
          </div>
        </>
      )}
      {step === "repetir" && (
        <>
          <p className="text-sm font-semibold" aria-live="polite">Postura {pos + 1} de {YOGA_SEQ}: ¿cuál seguía?</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {POSES.map((x) => (
              <button key={x.id} type="button" onClick={() => pose(x.id)} className="flex flex-col items-center gap-1 rounded-2xl bg-card p-2 text-xs font-semibold active:scale-[0.97]">
                <span className="block h-16 w-24"><PoseArt id={x.id} /></span>{x.name}
              </button>
            ))}
          </div>
        </>
      )}
      {step === "respirar" && (
        <>
          <p className="text-sm" aria-live="polite">Respiraciones: {Math.floor(presses / 2)} de {BREATHS}. Acertaste {hits} de {YOGA_SEQ} posturas.</p>
          <div className="mx-auto grid size-40 place-items-center">
            <span className="block size-36 rounded-full bg-[#a9d6f2] dark:bg-[#3f74c4]" style={{ transform: `scale(${reduce ? 1 : scale})`, opacity: reduce ? 0.5 + 0.5 * (scale - 0.6) / 0.4 : 1 }} aria-hidden />
          </div>
          <p className="text-center text-sm font-semibold">{breathPhase(bt) === "inhala" ? "Crece…" : "Se achica…"}</p>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => breathe("inhala")} className={cn(btn, "bg-card")}>Inhala</button>
            <button type="button" onClick={() => breathe("exhala")} className={cn(btn, "bg-card")}>Exhala</button>
          </div>
        </>
      )}
      {step === "fin" && <p className="rounded-2xl bg-secondary/60 px-3 py-2 text-sm">¡Clase terminada! {hits} de {YOGA_SEQ} posturas en orden y {good} de {BREATHS * 2} respiraciones a tiempo. Ganaste {coins} monedas.</p>}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{step === "fin" ? "Volver" : "Salir"}</button>
    </div>
  );
}
