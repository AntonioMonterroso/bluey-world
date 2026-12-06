"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { BookOpen, Car, Music, Palette, Puzzle, Rocket, Star, Volleyball, Wind, type LucideIcon } from "lucide-react";
import { KitBox, type BoxPhase } from "@/components/cumple-kit";
import { MochitoFigure } from "@/components/mochito-figure";
import { useMochitoReacts } from "@/components/mochito-reacts";
import { PuppyArt } from "@/components/puppy-art";
import {
  CHAIRS_MAX_PLAYERS, CHAIRS_TUNE, SLICES_MAX, chairsRound, cutVerdict, fractionName, friendGifts, friendTry, giftById, lineSeconds, musicFor, reactionOf, slicesFor, songOf, tailPlace, tailScore, type FriendGiftId,
} from "@/lib/cumple-juegos";
import type { Friend } from "@/lib/mochito-play";
import type { AmigoMove } from "@/lib/amigos-art";
import { playMelody, sfx } from "@/lib/sfx";
import { cn } from "@/lib/utils";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const btn = "min-h-11 rounded-2xl px-5 text-sm font-semibold active:scale-[0.97]";
const primary = cn(btn, "bg-primary text-primary-foreground disabled:opacity-50");
const ghost = cn(btn, "border-2 border-primary/40 bg-card disabled:opacity-50");

/** Quién está en la fiesta: tú, Mochito y tus invitados. */
export type Person = { id: string; name: string; friend?: Friend };
export type Look = { character: string; outfit?: Record<string, string> };


/** El dibujo de cada quien, del alto de su caja. */
/** Tú, en los juegos de la fiesta: una ficha con tu inicial y gorrito de fiesta. */
function YouToken({ name }: { name: string }) {
  const ini = (name.trim()[0] ?? "T").toUpperCase();
  return (
    <svg viewBox="0 0 80 120" className="h-full w-auto overflow-visible" aria-hidden>
      <path d="M40 4 L56 40 H24 Z" fill="#f6c445" stroke="#a8641e" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M31 22 L49 22 M28 30 L52 30" stroke="#e8554e" strokeWidth="3" strokeLinecap="round" />
      <circle cx="40" cy="5" r="5" fill="#e8554e" />
      <path d="M14 116 Q14 80 40 80 Q66 80 66 116 Z" fill="#a32b5e" />
      <circle cx="40" cy="62" r="24" fill="#ffe0c2" stroke="#a8641e" strokeWidth="2.5" />
      <text x="40" y="70" textAnchor="middle" fontSize="24" fontWeight="800" fill="#a32b5e" fontFamily="system-ui, sans-serif">{ini}</text>
      <path d="M18 96 Q40 108 62 96" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

function PartyMochito({ happy, walk, sad, run }: { happy?: boolean; walk?: boolean; sad?: boolean; run?: number }) {
  const r = useMochitoReacts("feliz");
  const [steps, setSteps] = useState(0);
  const mood = sad ? "triste" : walk ? "entusiasmado" : happy ? "muy_feliz" : r.mood;
  const action = sad ? null : walk ? "caminar" : happy ? "alegria" : r.action;
  const key = walk ? `w${steps}` : happy ? `h${run}` : `r${r.key}`;
  return <MochitoFigure festive="cumple" mood={mood} action={action} actionKey={key} onActionEnd={() => { if (walk) setSteps((n) => n + 1); }} className="h-full w-auto" />;
}

function PersonArt({ p, move, run, loop, happy, walk, sad }: { p: Person; look?: Look; move?: AmigoMove; run?: number; loop?: boolean; happy?: boolean; walk?: boolean; sad?: boolean }) {
  if (p.id === "tu") return <YouToken name={p.name} />;
  if (p.id === "mochito") return <PartyMochito happy={happy} walk={walk} sad={sad} run={run} />;
  return p.friend ? <PuppyArt friend={p.friend} move={move} run={run} loop={loop} /> : null;
}
const boxOf = (p: Person) => (p.id === "tu" ? "h-24 w-16" : p.id === "mochito" ? "h-20 w-16" : p.friend?.art ? "h-20 w-14" : "size-14");

// ── Todos cantan ────────────────────────────────────────────────────

/** Una canción propia de cumpleaños: la letra se va iluminando y todos cantan y bailan. */
export function SingAlong({ name, people, look, onDone }: { name?: string; people: Person[]; look: Look; onDone: () => void }) {
  const reduce = useReducedMotion();
  const song = useMemo(() => songOf(name), [name]);
  const [cur, setCur] = useState(-1);
  const [done, setDone] = useState(false);
  const stop = useRef<(() => void)[]>([]);
  useEffect(() => () => stop.current.forEach((f) => f()), []);

  function sing() {
    stop.current.forEach((f) => f());
    stop.current = [];
    setDone(false);
    let t = 0;
    song.forEach((l, i) => {
      const id = window.setTimeout(() => { setCur(i); stop.current.push(playMelody(l.notes).stop); }, t * 1000);
      stop.current.push(() => window.clearTimeout(id));
      t += lineSeconds(l.notes) + 0.15;
    });
    const end = window.setTimeout(() => { setCur(-1); setDone(true); sfx("success"); }, t * 1000 + 200);
    stop.current.push(() => window.clearTimeout(end));
  }
  const singing = cur >= 0;

  return (
    <div className="relative flex flex-col gap-3">
      <p className="text-sm">{singing ? "¡Todos cantan contigo!" : done ? "¡Qué bonito cantaron todos!" : "Antes del pastel, todos te cantan tu canción de cumpleaños."}</p>
      <div className="relative flex flex-wrap items-end justify-center gap-2 pt-6">
        {singing && !reduce && [0, 1, 2, 3].map((k) => (
          <motion.span key={`${cur}-${k}`} className="pointer-events-none absolute text-primary" style={{ left: `${15 + k * 22}%`, top: 0 }}
            initial={{ opacity: 0, transform: "translateY(16px) rotate(-10deg)" }} animate={{ opacity: [0, 1, 0], transform: ["translateY(16px) rotate(-10deg)", "translateY(-8px) rotate(8deg)", "translateY(-24px) rotate(-4deg)"] }}
            transition={{ duration: 1.6, delay: k * 0.25, ease: EASE_OUT }} aria-hidden><Music className="size-5" /></motion.span>
        ))}
        {people.map((p, i) => (
          <motion.span key={p.id} className={cn("block shrink-0", boxOf(p))} style={{ transformOrigin: "50% 100%" }}
            animate={singing && !reduce ? { transform: ["translateY(0px) rotate(0deg)", `translateY(-6px) rotate(${i % 2 ? 3 : -3}deg)`, "translateY(0px) rotate(0deg)"] } : { transform: "translateY(0px) rotate(0deg)" }}
            transition={singing && !reduce ? { duration: 0.52, repeat: Infinity, delay: i * 0.06, ease: [0.37, 0, 0.63, 1] } : { duration: 0.2 }}>
            <PersonArt p={p} look={look} move={singing ? "celebrar" : undefined} loop={singing} run={cur} happy={singing} />
          </motion.span>
        ))}
      </div>
      <ol className="flex flex-col gap-1 rounded-2xl bg-card/80 p-3 text-center" aria-live="polite">
        {song.map((l, i) => (
          <li key={i} className={cn("text-sm transition-[color,opacity] duration-200", i === cur ? "font-bold text-primary" : singing ? "opacity-50" : "")}>{l.text}</li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-2">
        {!singing && <button type="button" onClick={sing} className={done ? ghost : primary}>{done ? "Cantar otra vez" : "¡Todos a cantar!"}</button>}
        {done && <button type="button" onClick={onDone} className={primary}>Sacar el pastel</button>}
        {!done && !singing && <button type="button" onClick={onDone} className="min-h-11 px-3 text-xs text-muted-foreground underline-offset-4 hover:underline">Seguir sin cantar</button>}
      </div>
    </div>
  );
}

// ── Repartir el pastel ──────────────────────────────────────────────

function wedge(i: number, n: number, r = 84) {
  const a0 = ((i / n) * 360 - 90) * (Math.PI / 180), a1 = (((i + 1) / n) * 360 - 90) * (Math.PI / 180);
  const large = n === 1 ? 1 : 0;
  return `M100 100 L${100 + r * Math.cos(a0)} ${100 + r * Math.sin(a0)} A${r} ${r} 0 ${large} 1 ${100 + r * Math.cos(a1)} ${100 + r * Math.sin(a1)} Z`;
}
/** El pastel visto desde arriba, con las rebanadas marcadas. */
function CakeTop({ n, cut, given, frosting, sponge }: { n: number; cut: boolean; given: number; frosting: string; sponge: string }) {
  const dots = useMemo(() => Array.from({ length: 26 }, (_, k) => { const a = k * 2.39996, r = 18 + ((k * 37) % 58); return { x: 100 + r * Math.cos(a), y: 100 + r * Math.sin(a), c: ["#e8554e", "#f6c445", "#5bb4e5", "#7cc36b", "#c47ad6"][k % 5] }; }), []);
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full" role="img" aria-label={cut ? `Pastel cortado en ${n} rebanadas; quedan ${n - given}` : `Pastel con ${n} cortes marcados`}>
      <circle cx="100" cy="104" r="92" fill="#d9c4a6" />
      <circle cx="100" cy="100" r="92" fill="#fff" stroke="#e7d7c2" strokeWidth="2" />
      <circle cx="100" cy="100" r="86" fill={sponge} />
      {cut && given >= n && <circle cx="100" cy="100" r="86" fill="#fbf6ee" />}
      {Array.from({ length: n }, (_, i) => (
        <path key={i} d={wedge(i, n)} fill={cut && i < given ? "#fbf6ee" : frosting} stroke={cut ? (i < given ? "#e7d7c2" : "#fff") : "none"} strokeWidth="3" style={{ transition: "fill 260ms cubic-bezier(0.23,1,0.32,1)" }} />
      ))}
      {dots.map((d, k) => <circle key={k} cx={d.x} cy={d.y} r="2.2" fill={d.c} style={{ opacity: cut && Math.floor(((Math.atan2(d.y - 100, d.x - 100) * 180) / Math.PI + 450) % 360 / (360 / n)) < given ? 0.1 : 1 }} />)}
      {!cut && n > 1 && Array.from({ length: n }, (_, i) => { const a = ((i / n) * 360 - 90) * (Math.PI / 180); return <line key={i} x1="100" y1="100" x2={100 + 86 * Math.cos(a)} y2={100 + 86 * Math.sin(a)} stroke="#5a3b2a" strokeWidth="2" strokeDasharray="5 5" opacity="0.65" />; })}
    </svg>
  );
}

/** Cortas el pastel en una rebanada para cada quien y lo repartes. Practica fracciones. */
export function ShareCake({ people, look, frosting, sponge, onDone }: { people: Person[]; look: Look; frosting: string; sponge: string; onDone: () => void }) {
  const need = slicesFor(people.length);
  const [n, setN] = useState(2);
  const [cut, setCut] = useState(false);
  const [msg, setMsg] = useState("");
  const [got, setGot] = useState<string[]>([]);
  const all = got.length >= people.length;

  function tryCut() {
    const v = cutVerdict(n, people.length);
    if (v === "bien") { setCut(true); setMsg(`¡Perfecto! ${n} rebanadas iguales. Ahora toca a cada quien para darle la suya.`); sfx("success"); }
    else { setMsg(v === "faltan" ? "Faltan rebanadas: alguien se quedaría sin pastel. Cuenta a todos los de la fiesta." : "Sobran rebanadas. Cuenta otra vez a los de la fiesta."); sfx("sad"); }
  }
  function give(p: Person) {
    if (!cut || got.includes(p.id)) return;
    const g = [...got, p.id];
    setGot(g); sfx(g.length >= people.length ? "success" : "serve");
    if (g.length >= people.length) setMsg(`Cada quien recibió ${fractionName(need)} del pastel: 1/${need}. ¡Todos iguales!`);
  }

  return (
    <div className="relative flex flex-col gap-3">
      <p className="text-sm">{cut ? "Toca a cada quien para darle su rebanada." : "Corta el pastel para que a todos les toque una rebanada igual. ¿Cuántas rebanadas necesitas?"}</p>
      <div className="grid items-center gap-3 sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)]">
        <div className="mx-auto aspect-square w-44 sm:w-52"><CakeTop n={cut ? need : n} cut={cut} given={got.length} frosting={frosting} sponge={sponge} /></div>
        <div className="flex flex-col gap-3">
          {!cut && (
            <div className="flex items-center gap-3">
              <button type="button" aria-label="Una rebanada menos" onClick={() => { setN(Math.max(2, n - 1)); setMsg(""); sfx("click"); }} className="grid size-12 place-items-center rounded-2xl bg-card text-2xl font-bold active:scale-[0.97]">−</button>
              <span className="min-w-12 text-center text-4xl font-bold" aria-live="polite">{n}</span>
              <button type="button" aria-label="Una rebanada más" onClick={() => { setN(Math.min(SLICES_MAX, n + 1)); setMsg(""); sfx("click"); }} className="grid size-12 place-items-center rounded-2xl bg-card text-2xl font-bold active:scale-[0.97]">+</button>
              <button type="button" onClick={tryCut} className={primary}>Cortar</button>
            </div>
          )}
          {msg && <p className="rounded-2xl bg-card/80 px-3 py-2 text-sm" aria-live="polite">{msg}</p>}
          {all && <button type="button" onClick={onDone} className={cn(primary, "self-start")}>¡A la piñata!</button>}
        </div>
      </div>
      <div className="flex flex-wrap items-end justify-center gap-2">
        {people.map((p) => {
          const has = got.includes(p.id);
          return (
            <button key={p.id} type="button" onClick={() => give(p)} disabled={!cut || has} aria-label={has ? `${p.name} ya tiene su rebanada` : `Darle una rebanada a ${p.name}`}
              className={cn("relative flex flex-col items-center gap-1 rounded-2xl border-2 p-1.5 text-[11px] font-semibold active:scale-[0.97] disabled:active:scale-100", has ? "border-primary bg-primary/10" : cut ? "border-dashed border-primary/60 bg-card" : "border-transparent bg-card/60")}>
              <span className={cn("block", boxOf(p))}><PersonArt p={p} look={look} happy={has} run={has ? 1 : 0} move={has ? "saltar" : undefined} /></span>
              {p.name}
              {has && <span className="absolute -right-1 -top-1 rounded-full bg-primary px-1.5 text-[10px] text-primary-foreground">1/{need}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ── Juego de las sillas ─────────────────────────────────────────────

function Chair({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 80" className={className} aria-hidden>
      <rect x="10" y="4" width="40" height="34" rx="8" fill="#e8a33d" stroke="#8a5a1c" strokeWidth="2.5" />
      <rect x="16" y="10" width="28" height="22" rx="5" fill="#f6c76b" />
      <rect x="6" y="38" width="48" height="10" rx="4" fill="#d48a2a" stroke="#8a5a1c" strokeWidth="2.5" />
      <path d="M12 48 L10 78 M48 48 L50 78" stroke="#8a5a1c" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

type ChairsPhase = "listo" | "musica" | "alto" | "ronda" | "fin";
/** Suena la música, todos dan vueltas y cuando se calla hay que sentarse rápido. */
export function Chairs({ people, look, seed, onDone }: { people: Person[]; look: Look; seed: string; onDone: () => void }) {
  const reduce = useReducedMotion();
  const players = useMemo(() => people.slice(0, CHAIRS_MAX_PLAYERS), [people]);
  const [alive, setAlive] = useState(() => players.map((p) => p.id));
  const [round, setRound] = useState(1);
  const [phase, setPhase] = useState<ChairsPhase>("listo");
  const [seated, setSeated] = useState<string[]>([]);
  const [out, setOut] = useState<string | null>(null);
  const [youOutAt, setYouOutAt] = useState<number | null>(null);
  const [warn, setWarn] = useState("");
  const [sittingNow, setSittingNow] = useState<string[]>([]);
  const music = useRef<{ stop: () => void } | null>(null);
  const timers = useRef<number[]>([]);
  const stopAt = useRef(0);
  const nameOf = (id: string) => players.find((p) => p.id === id)?.name ?? id;
  const clear = () => { timers.current.forEach((t) => window.clearTimeout(t)); timers.current = []; music.current?.stop(); music.current = null; };
  useEffect(() => clear, []);

  function resolve(you: number) {
    if (phase !== "alto") return;
    clear();
    const r = chairsRound(alive, you, round, seed);
    setSeated(r.seated); setOut(r.out); setPhase(r.seated.length <= 1 ? "fin" : "ronda");
    if (r.out === "tu") { setYouOutAt(alive.length); sfx("sad"); } else sfx(r.seated.length <= 1 && r.seated[0] === "tu" ? "success" : "coin");
  }
  function start() {
    clear(); setWarn(""); setOut(null); setSeated([]); setSittingNow([]);
    setPhase("musica");
    music.current = playMelody(CHAIRS_TUNE, 0.2, true);
    timers.current.push(window.setTimeout(() => {
      music.current?.stop(); music.current = null;
      stopAt.current = performance.now();
      setPhase("alto");
      for (const id of alive) if (id !== "tu") timers.current.push(window.setTimeout(() => setSittingNow((s) => (s.includes(id) ? s : [...s, id])), reactionOf(id, round, seed)));
      if (!alive.includes("tu")) {
        timers.current.push(window.setTimeout(() => resolveAuto(), 900));
      } else {
        timers.current.push(window.setTimeout(() => resolveRef.current(Infinity), 2400));
      }
    }, musicFor(round, seed)));
  }
  const resolveRef = useRef(resolve);
  useEffect(() => { resolveRef.current = resolve; });
  function resolveAuto() { resolveRef.current(Infinity); }
  function sit() {
    if (phase === "musica") { setWarn("¡Todavía suena la música! Espera a que se calle."); sfx("click"); return; }
    if (phase === "alto") resolve(performance.now() - stopAt.current);
  }
  function next() {
    if (!out) return;
    const left = alive.filter((id) => id !== out);
    setAlive(left); setRound(round + 1); setOut(null); setSeated([]); setSittingNow([]);
    setPhase("listo");
  }
  function finishFast() {
    let left = alive.filter((id) => id !== out);
    let r = round + 1;
    while (left.length > 1) { const res = chairsRound(left, Infinity, r, seed); left = res.seated; r++; }
    setAlive(left); setSeated(left); setOut(null); setPhase("fin"); sfx("success");
  }

  const chairs = Math.max(1, alive.length - 1);
  const youIn = alive.includes("tu") && out !== "tu";
  const winner = phase === "fin" ? (seated[0] ?? alive[0]) : null;
  const walking = phase === "musica";

  return (
    <div className="relative flex flex-col gap-3">
      <p className="text-sm" aria-live="polite">
        {phase === "listo" && (youIn ? `Ronda ${round}: hay ${chairs} ${chairs === 1 ? "silla" : "sillas"} para ${alive.length}. Cuando se calle la música, toca «¡Siéntate!» rápido.` : `Ronda ${round}: tú ya miras desde afuera.`)}
        {phase === "musica" && "♪ Suena la música… todos dan vueltas."}
        {phase === "alto" && "¡Se calló la música! ¡Siéntate!"}
        {phase === "ronda" && out && (out === "tu" ? `Te quedaste sin silla. Quedaste en el lugar ${youOutAt}.` : `${nameOf(out)} se quedó sin silla.`)}
        {phase === "fin" && winner && (winner === "tu" ? "¡Ganaste el juego de las sillas!" : `¡Ganó ${nameOf(winner)}!${youOutAt ? ` Tú quedaste en el lugar ${youOutAt}.` : ""}`)}
      </p>
      <div className="flex min-h-24 flex-wrap items-end justify-center gap-2" aria-hidden>
        {players.filter((p) => alive.includes(p.id) && !seated.includes(p.id) && !(phase === "alto" && sittingNow.slice(0, chairs).includes(p.id))).map((p, i) => (
          <motion.span key={p.id} className={cn("block shrink-0", boxOf(p), out === p.id && "opacity-60 grayscale")} style={{ transformOrigin: "50% 100%" }}
            animate={walking && !reduce ? { transform: ["translateX(-10px) translateY(0px)", "translateX(0px) translateY(-5px)", "translateX(10px) translateY(0px)", "translateX(0px) translateY(-5px)", "translateX(-10px) translateY(0px)"] } : { transform: "translateX(0px) translateY(0px)" }}
            transition={walking && !reduce ? { duration: 1.3, repeat: Infinity, delay: i * 0.12, ease: "linear" } : { duration: 0.2, ease: EASE_OUT }}>
            <PersonArt p={p} look={look} move={walking ? "saltar" : undefined} run={walking ? round : 0} loop={walking} walk={walking} sad={out === p.id} />
          </motion.span>
        ))}
      </div>
      <div className="flex flex-wrap items-end justify-center gap-3">
        {Array.from({ length: chairs }, (_, i) => {
          const who = phase === "ronda" || phase === "fin" ? seated[i] : phase === "alto" ? sittingNow[i] : undefined;
          const p = players.find((x) => x.id === who);
          return (
            <span key={i} className="relative grid h-24 w-16 place-items-end">
              <Chair className="absolute bottom-0 h-16 w-12 justify-self-center" />
              {p && <motion.span initial={{ opacity: 0, transform: "translateY(-12px)" }} animate={{ opacity: 1, transform: "translateY(0px)" }} transition={{ duration: 0.25, ease: EASE_OUT }} className={cn("relative mb-6 block justify-self-center", p.friend && !p.friend.art ? "size-12" : "h-16 w-12")}><PersonArt p={p} look={look} happy={winner === p.id} run={winner === p.id ? 2 : 0} move={winner === p.id ? "celebrar" : undefined} loop={winner === p.id} /></motion.span>}
            </span>
          );
        })}
      </div>
      {warn && phase === "musica" && <p className="text-xs text-muted-foreground" aria-live="polite">{warn}</p>}
      <div className="flex flex-wrap gap-2">
        {phase === "listo" && <button type="button" onClick={start} className={primary}>{round === 1 ? "¡Que suene la música!" : "Otra ronda"}</button>}
        {youIn && (phase === "musica" || phase === "alto") && <button type="button" onClick={sit} className={cn(btn, "min-h-14 bg-primary px-8 text-base text-primary-foreground")}>¡Siéntate!</button>}
        {phase === "ronda" && out !== "tu" && <button type="button" onClick={next} className={primary}>Quitar una silla</button>}
        {phase === "ronda" && out === "tu" && <button type="button" onClick={finishFast} className={primary}>Ver quién gana</button>}
        {phase === "fin" && <button type="button" onClick={onDone} className={primary}>Seguir con la fiesta</button>}
      </div>
    </div>
  );
}

// ── Ponle la cola al burro ──────────────────────────────────────────

function Donkey() {
  return (
    <svg viewBox="0 0 300 200" className="h-full w-full" aria-hidden>
      <rect x="0" y="0" width="300" height="200" rx="14" fill="#fff8e8" />
      <path d="M0 176 H300 V200 H0 Z" fill="#cfe7b4" />
      <g stroke="#5b4a63" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <rect x="76" y="128" width="16" height="50" rx="7" fill="#9aa3b5" />
        <rect x="98" y="132" width="16" height="46" rx="7" fill="#8a93a6" />
        <rect x="162" y="132" width="16" height="46" rx="7" fill="#8a93a6" />
        <rect x="184" y="128" width="16" height="50" rx="7" fill="#9aa3b5" />
        <ellipse cx="138" cy="104" rx="82" ry="44" fill="#a9b2c4" />
        <ellipse cx="140" cy="118" rx="46" ry="20" fill="#d6dbe6" stroke="none" />
        <path d="M196 86 Q214 52 226 46 L246 62 Q232 86 214 112 Z" fill="#a9b2c4" />
        <path d="M238 20 Q232 0 244 4 Q252 14 250 34 Z" fill="#a9b2c4" />
        <path d="M256 22 Q258 2 268 8 Q272 20 262 38 Z" fill="#a9b2c4" />
        <ellipse cx="252" cy="58" rx="30" ry="24" fill="#a9b2c4" />
        <ellipse cx="270" cy="70" rx="17" ry="13" fill="#d6dbe6" />
        <path d="M206 64 Q214 44 230 34 M200 74 Q208 56 222 46" fill="none" stroke="#5b4a63" />
      </g>
      <circle cx="248" cy="50" r="4.5" fill="#2a2230" />
      <circle cx="249.5" cy="48.5" r="1.4" fill="#fff" />
      <circle cx="268" cy="68" r="2" fill="#5b4a63" />
      <circle cx="276" cy="68" r="2" fill="#5b4a63" />
      <path d="M262 78 Q270 83 278 77" fill="none" stroke="#5b4a63" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
function Tail({ x, y, color = "#5b4a63", label }: { x: number; y: number; color?: string; label?: string }) {
  return (
    <span className="pointer-events-none absolute" style={{ left: `${x * 100}%`, top: `${y * 100}%`, transform: "translate(-50%, -12%)" }}>
      <svg viewBox="0 0 40 60" className="h-10 w-7 overflow-visible" aria-hidden>
        <circle cx="20" cy="4" r="3.5" fill="#e8554e" />
        <path d="M20 4 Q12 20 16 36" fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" />
        <path d="M16 34 Q6 46 10 58 Q16 50 18 58 Q22 50 26 56 Q26 44 16 34 Z" fill={color} />
      </svg>
      {label && <span className="absolute left-1/2 top-full -translate-x-1/2 whitespace-nowrap rounded-full bg-card px-1.5 text-[10px] font-semibold shadow">{label}</span>}
    </span>
  );
}

type TailPhase = "listo" | "vueltas" | "tapado" | "ver";
/** Con los ojos tapados y mareado, tocas donde crees que va la cola. Gana el que quede más cerca. */
export function PinTail({ people, seed, onDone }: { people: Person[]; seed: string; onDone: () => void }) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<TailPhase>("listo");
  const [mine, setMine] = useState<{ x: number; y: number } | null>(null);
  const poster = useRef<HTMLButtonElement>(null);
  const others = useMemo(() => people.filter((p) => p.id !== "tu").slice(0, 4).map((p) => ({ p, ...friendTry(p.id, seed) })), [people, seed]);

  function spin() {
    setPhase("vueltas"); sfx("click");
    window.setTimeout(() => setPhase("tapado"), reduce ? 200 : 1300);
  }
  function pin(e: React.PointerEvent<HTMLButtonElement>) {
    if (phase !== "tapado" || !poster.current) return;
    const r = poster.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    setMine({ x, y }); setPhase("ver");
    sfx(tailScore(x, y).stars >= 2 ? "success" : "click");
  }
  function pinKeyboard() {
    if (phase !== "tapado") return;
    const t = friendTry("tu", `${seed}:teclado`);
    setMine(t); setPhase("ver"); sfx(tailScore(t.x, t.y).stars >= 2 ? "success" : "click");
  }

  const ranking = mine ? [{ id: "tu", name: "Tú", ...mine }, ...others.map((o) => ({ id: o.p.id, name: o.p.name, x: o.x, y: o.y }))].sort((a, b) => tailScore(a.x, a.y).d - tailScore(b.x, b.y).d) : [];
  const score = mine ? tailScore(mine.x, mine.y) : null;

  return (
    <div className="relative flex flex-col gap-3">
      <p className="text-sm" aria-live="polite">
        {phase === "listo" && "Mira bien dónde le falta la cola al burro. Luego te tapamos los ojos y das vueltas."}
        {phase === "vueltas" && "¡Una, dos, tres vueltas!"}
        {phase === "tapado" && "Con los ojos tapados: toca donde crees que va la cola."}
        {phase === "ver" && mine && (tailScore(mine.x, mine.y).stars === 3 ? "¡Le pusiste la cola justo donde va!" : `Le pusiste la cola ${tailPlace(mine.x, mine.y)}.`)}
      </p>
      <motion.div className="mx-auto w-full max-w-md" animate={phase === "vueltas" && !reduce ? { transform: "rotate(1080deg)" } : { transform: "rotate(0deg)" }} transition={phase === "vueltas" ? { duration: 1.2, ease: EASE_OUT } : { duration: 0 }}>
        <motion.div animate={phase === "tapado" && !reduce ? { transform: ["translate(0px,0px)", "translate(14px,-8px)", "translate(-10px,10px)", "translate(8px,6px)", "translate(0px,0px)"] } : { transform: "translate(0px,0px)" }} transition={phase === "tapado" && !reduce ? { duration: 3.2, repeat: Infinity, ease: [0.37, 0, 0.63, 1] } : { duration: 0.2 }}>
          <button ref={poster} type="button" onPointerUp={pin} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pinKeyboard(); } }} disabled={phase !== "tapado"}
            aria-label={phase === "tapado" ? "Poner la cola aquí" : "Cartel del burro sin cola"}
            className="relative block aspect-[3/2] w-full touch-none overflow-hidden rounded-2xl border-4 border-[#c79a5b] bg-card disabled:cursor-default">
            <span className="block h-full w-full transition-[filter] duration-300" style={{ filter: phase === "tapado" ? "blur(9px) saturate(0.6)" : "none" }}><Donkey /></span>
            {phase === "ver" && others.map((o) => <Tail key={o.p.id} x={o.x} y={o.y} color="#9b8aa6" label={o.p.name} />)}
            {phase === "ver" && mine && <Tail x={mine.x} y={mine.y} label="Tú" />}
          </button>
        </motion.div>
      </motion.div>
      {phase === "ver" && score && (
        <div className="flex flex-col gap-2 rounded-2xl bg-card/80 p-3">
          <p className="flex items-center gap-1 text-sm font-semibold">{[0, 1, 2].map((k) => <Star key={k} className={cn("size-5", k < score.stars ? "fill-[#f6c445] text-[#c99a1a]" : "text-muted-foreground/40")} aria-hidden />)}<span className="sr-only">{score.stars} de 3 estrellas</span></p>
          {ranking.length > 1 && <p className="text-sm">{ranking[0].id === "tu" ? "¡Quedaste más cerca que todos!" : `Quedó más cerca ${ranking[0].name}.`} {ranking.map((r, i) => `${i + 1}. ${r.name}`).join(" · ")}</p>}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {phase === "listo" && <button type="button" onClick={spin} className={primary}>Taparme los ojos y dar vueltas</button>}
        {phase === "ver" && <button type="button" onClick={() => { setMine(null); setPhase("listo"); }} className={ghost}>Otra vez</button>}
        {phase === "ver" && <button type="button" onClick={onDone} className={primary}>Seguir con la fiesta</button>}
      </div>
    </div>
  );
}

// ── Regalos de tus amigos ───────────────────────────────────────────

const GIFT_ICON: Record<FriendGiftId, LucideIcon> = { pelota: Volleyball, libro: BookOpen, colores: Palette, rompecabezas: Puzzle, carrito: Car, cohete: Rocket, maracas: Music, cometa: Wind };

/** Cada invitado te da una cajita: lees su pista, adivinas qué es y la abres. */
export function FriendGifts({ guests, year, onDone }: { guests: Person[]; year: number; onDone: (got: string[]) => void }) {
  const list = useMemo(() => friendGifts(guests.map((g) => g.id), year), [guests, year]);
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<FriendGiftId | null>(null);
  const [phase, setPhase] = useState<BoxPhase>("closed");
  const [right, setRight] = useState(0);
  const cur = list[i];
  const who = guests[i];
  if (!cur || !who) return null;
  const g = giftById(cur.gift);
  const Icon = GIFT_ICON[cur.gift];

  function choose(id: FriendGiftId) {
    if (pick) return;
    setPick(id);
    if (id === cur.gift) { setRight((r) => r + 1); sfx("success"); } else sfx("click");
    setPhase("shake");
    window.setTimeout(() => setPhase("pull"), 500);
    window.setTimeout(() => setPhase("lift"), 1000);
  }
  function next() {
    if (i + 1 >= list.length) { onDone(list.map((x) => giftById(x.gift).name)); return; }
    setI(i + 1); setPick(null); setPhase("closed");
  }

  return (
    <div className="relative flex flex-col gap-3">
      <p className="text-xs font-semibold text-muted-foreground">Regalo {i + 1} de {list.length}</p>
      <div className="grid items-center gap-3 sm:grid-cols-2">
        <div className="flex items-end justify-center gap-2">
          <span className={cn("block shrink-0", who.friend?.art ? "h-28 w-20" : "size-20")}>{who.friend && <PuppyArt friend={who.friend} move={pick ? "celebrar" : "saludar"} run={i * 2 + (pick ? 1 : 0)} />}</span>
          <span className="relative block size-32">
            {phase !== "lift" && phase !== "gone" ? <KitBox day={(i % 6) + 1} phase={phase} /> : (
              <motion.span className="absolute inset-0 grid place-items-center rounded-full bg-[radial-gradient(circle,#fff6c9_0%,transparent_70%)]" initial={{ opacity: 0, transform: "scale(0.95) translateY(10px)" }} animate={{ opacity: 1, transform: "scale(1) translateY(0px)" }} transition={{ duration: 0.4, ease: EASE_OUT }}>
                <Icon className="size-16 text-primary" aria-label={g.name} />
              </motion.span>
            )}
          </span>
        </div>
        <div className="flex flex-col gap-2">
          <p className="rounded-2xl bg-card/80 px-3 py-2 text-sm"><span className="font-semibold">{who.name}:</span> «¡Te traje algo! {g.hint}»</p>
          {!pick ? (
            <>
              <p className="text-sm font-semibold">¿Qué será?</p>
              <div className="flex flex-wrap gap-2">
                {cur.options.map((id) => { const O = GIFT_ICON[id]; return <button key={id} type="button" onClick={() => choose(id)} className={cn(ghost, "flex items-center gap-2")}><O className="size-5 text-primary" aria-hidden />{giftById(id).name}</button>; })}
              </div>
            </>
          ) : (
            <>
              <p className="text-sm font-semibold" aria-live="polite">{pick === cur.gift ? `¡Adivinaste! Es ${g.name}.` : `¡Casi! Era ${g.name}.`}</p>
              <button type="button" onClick={next} disabled={phase !== "lift"} className={cn(primary, "self-start")}>{i + 1 >= list.length ? `Listo (${right} de ${list.length} adivinados)` : "Siguiente regalo"}</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
