"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { BookOpen, Flashlight, Snowflake } from "lucide-react";
import { finishAquarium, finishLibrary, finishMuseum, finishSnow } from "@/lib/mochito-actions";
import {
  AQUA_GOALS, BOOKS, DINOS, FEED_MAX, FEED_OK, FISH, FORTS, HATS, MUSEUM_TODAY, RETURNS, SCARVES, SHELVES, SLOTS, SNOW_PARTS, SNOW_START,
  aquariumOf, dinoOf, feedPinch, feedState, fightOf, fishOf, libraryOf, museumOf, snowRoll, snowState,
  type Aquarium, type DinoId, type FishId, type HatId, type Library, type Museum, type ScarfId,
} from "@/lib/mochito-extra-10";
import { rng } from "@/lib/game/engine";
import { sfx } from "@/lib/sfx";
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

// ── Ir a la biblioteca ──────────────────────────────────────────────

const slotKey = (shelf: number, num: number) => `${shelf}:${num}`;

/** La biblioteca: busca el libro de tu tarjeta, léelo con Mochito y ayuda a regresar los libros del carrito. Una visita al día. */
export function LibraryScene({ day, library, onLine, onClose }: { day: string; library?: Library; onLine: (s: string) => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  const done = library?.last === day;
  const [info] = useState(() => libraryOf(day, Object.keys(library?.read ?? {})));
  const [step, setStep] = useState<"buscar" | "leer" | "carrito" | "fin">("buscar");
  const [page, setPage] = useState(0);
  const [cart, setCart] = useState(0);
  const [missed, setMissed] = useState(false);
  const [neat, setNeat] = useState(0);
  const [msg, setMsg] = useState("");
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);
  const read = { ...library?.read, ...(step === "fin" ? { [info.book.id]: 1 } : {}) };

  if (done && step === "buscar") return <DoneToday text="Hoy ya fuimos a la biblioteca. La bibliotecaria me dijo que regrese mañana por otro libro." onClose={onClose}><Bookcase read={read} /></DoneToday>;

  const { book } = info;
  const gaps = new Set(info.returns.slice(step === "carrito" ? cart : step === "fin" ? RETURNS : 0).map((r) => slotKey(r.shelf, r.num)));
  const want = info.returns[cart];

  function tap(shelf: number, num: number) {
    const name = `el estante ${SHELVES[shelf].name}, número ${num}`;
    if (step === "buscar") {
      if (shelf === book.shelf && num === book.num) { setMsg(""); setStep("leer"); setPage(0); sfx("coin"); onLine("¡Lo encontramos! Yo detengo la página, tú lees."); return; }
      setMsg(`Ese es ${name}. Tu tarjeta dice estante ${SHELVES[book.shelf].name}, número ${book.num}.`); sfx("sad");
      return;
    }
    if (step !== "carrito" || !want) return;
    if (shelf !== want.shelf || num !== want.num) { setMissed(true); setMsg(`Ahí no. Este libro va en el estante ${SHELVES[want.shelf].name}, en el hueco del ${want.num}.`); sfx("sad"); return; }
    const ok = !missed;
    if (ok) setNeat((x) => x + 1);
    setMissed(false); setMsg(ok ? "¡Justo en su lugar!" : "Ahí sí va."); sfx("coin");
    if (cart + 1 < RETURNS) { setCart(cart + 1); return; }
    setCart(RETURNS);
    if (sent.current) return;
    sent.current = true;
    const total = neat + (ok ? 1 : 0);
    setStep("fin");
    void finishLibrary(book.id, total).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, total === RETURNS ? "¡La bibliotecaria dijo que somos los mejores ayudantes!" : "¡Qué bonito libro! Ya quiero volver mañana.")); });
  }

  return (
    <div className="flex flex-col gap-3">
      {step === "buscar" && (
        <div className="flex items-center gap-3 rounded-3xl bg-secondary/60 p-3">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl text-lg font-bold text-white" style={{ background: SHELVES[book.shelf].color }} aria-hidden>{book.num}</span>
          <p className="text-sm"><span className="font-semibold">Tu tarjeta:</span> «{book.title}». Estante {SHELVES[book.shelf].name}, número {book.num}.</p>
        </div>
      )}
      {step === "carrito" && want && (
        <div className="flex items-center gap-3 rounded-3xl bg-secondary/60 p-3">
          <span className="grid h-14 w-10 shrink-0 place-items-center rounded-lg text-base font-bold text-white" style={{ background: SHELVES[want.shelf].color }} aria-hidden>{want.num}</span>
          <p className="text-sm">Libro {cart + 1} de {RETURNS} del carrito. Lleva la etiqueta {SHELVES[want.shelf].name} con el {want.num}. ¿Dónde va?</p>
        </div>
      )}
      {(step === "buscar" || step === "carrito") && (
        <>
          <p className="min-h-5 text-sm" aria-live="polite">{msg || (step === "buscar" ? "Busca tu libro en los estantes." : "Toca el hueco donde va.")}</p>
          <div className="flex flex-col gap-2 rounded-3xl bg-[#8a5a2e] p-2.5 dark:bg-[#5a3b1e]">
            {SHELVES.map((s, si) => (
              <div key={s.id} role="group" aria-label={`Estante ${s.name}`} className="grid grid-cols-6 gap-1.5 rounded-xl bg-[#6b4423] p-1.5" style={{ boxShadow: `inset 0 -4px 0 ${s.color}` }}>
                {Array.from({ length: SLOTS }, (_, k) => {
                  const num = k + 1;
                  const gap = gaps.has(slotKey(si, num));
                  return (
                    <button key={num} type="button" onClick={() => tap(si, num)} disabled={gap ? step !== "carrito" : step === "carrito"}
                      aria-label={`Estante ${s.name}, ${gap ? "hueco" : "libro"} ${num}`}
                      className={cn("grid h-14 place-items-center rounded-md text-sm font-bold active:scale-[0.97]", gap ? "border-2 border-dashed border-white/50 text-white/70" : "text-white disabled:opacity-90")}
                      style={gap ? undefined : { background: s.color, filter: `brightness(${0.85 + ((num * 37 + si * 11) % 5) * 0.06})` }}>
                      {num}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </>
      )}
      {step === "leer" && (
        <div className="flex flex-col gap-3 rounded-3xl bg-[#fbf3e2] p-4 text-[#3a3330] dark:bg-[#3a3330] dark:text-[#fbf3e2]">
          <p className="flex items-center gap-2 font-semibold"><BookOpen className="size-5" aria-hidden /> {book.title}</p>
          <motion.p key={page} initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateX(12px)" }} animate={{ opacity: 1, transform: "translateX(0px)" }} transition={{ duration: 0.25, ease: EASE_OUT }} className="text-base leading-relaxed" aria-live="polite">{book.pages[page]}</motion.p>
          <p className="text-xs opacity-70">Página {page + 1} de {book.pages.length}</p>
          <button type="button" onClick={() => { sfx("click"); if (page + 1 < book.pages.length) { setPage(page + 1); return; } setStep("carrito"); setMsg(""); onLine("¡Me encantó! ¿Ayudamos a regresar los libros del carrito?"); }} className={cn(btn, "self-start bg-primary text-primary-foreground")}>{page + 1 < book.pages.length ? "Siguiente página" : "Fin. ¡Ayudemos con el carrito!"}</button>
        </div>
      )}
      {step === "fin" && (
        <>
          <p className="text-sm">Leímos «{book.title}» y regresamos {neat === RETURNS ? "todos los libros al primer intento" : `${neat} de ${RETURNS} libros al primer intento`}. Ganaste {coins} monedas.</p>
          <Bookcase read={read} />
        </>
      )}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{step === "fin" ? "Volver" : "Salir"}</button>
    </div>
  );
}

function Bookcase({ read }: { read: Partial<Record<string, number>> }) {
  const n = BOOKS.filter((b) => (read[b.id] ?? 0) > 0).length;
  return (
    <section aria-labelledby="librero" className="flex flex-col gap-2">
      <h3 id="librero" className="text-sm font-semibold">El librero de Mochito <span className="font-normal text-muted-foreground">({n} de {BOOKS.length})</span></h3>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {BOOKS.map((b) => {
          const on = (read[b.id] ?? 0) > 0;
          return (
            <li key={b.id} className={cn("flex items-center gap-2 rounded-2xl p-2 text-[11px] font-semibold leading-tight", on ? "bg-card" : "bg-secondary/60 text-muted-foreground")}>
              <span className={cn("block h-9 w-2.5 shrink-0 rounded-sm", !on && "opacity-30")} style={{ background: SHELVES[b.shelf].color }} aria-hidden />
              {on ? b.title : "Sin leer"}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// ── Museo de dinosaurios ────────────────────────────────────────────

/** Un esqueleto armado con líneas de hueso: cada dinosaurio tiene sus rasgos (cuernos, placas, vela, cresta…). */
function DinoSkeleton({ id, className }: { id: DinoId; className?: string }) {
  const d = dinoOf(id);
  const biped = d.legs === 2;
  const long = d.extra === "cuello";
  const neckBase = biped ? [78, 28] : [80, 32];
  const head = long ? [104, 6] : biped ? [98, 18] : [98, 30];
  const tail = biped ? [8, 44] : [10, 40];
  const bone = "#f2e8d5";
  return (
    <svg viewBox="0 0 120 72" className={className} aria-hidden>
      <g stroke={bone} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={`M${tail[0]} ${tail[1]} Q 30 ${biped ? 30 : 30} 50 ${biped ? 30 : 32} T ${neckBase[0]} ${neckBase[1]} Q ${long ? 96 : head[0] - 8} ${long ? 20 : head[1] + 2} ${head[0] - 6} ${head[1]}`} />
        {[46, 53, 60, 67, 74].map((x) => <path key={x} d={`M${x} ${biped ? 31 : 32} q 1 8 -1 ${biped ? 12 : 11}`} strokeWidth="1.8" />)}
        {biped ? (
          <>
            <path d="M58 40 l -4 12 l 4 12 l -6 0" />
            <path d="M66 40 l 2 12 l -2 12 l 6 0" />
            {d.extra !== "dientes" && d.extra !== "vela" && <path d="M80 30 l 6 8 l 3 -2" strokeWidth="1.8" />}
          </>
        ) : (
          <>
            <path d="M50 40 l -1 24 M56 40 l 1 24" />
            <path d="M74 40 l -1 24 M80 38 l 1 26" />
          </>
        )}
        {d.extra === "garra" && <path d="M58 64 q 2 -5 -2 -7" strokeWidth="2" />}
        {d.extra === "placas" && [30, 40, 50, 60, 70].map((x, i) => <path key={x} d={`M${x - 4} ${33 - (i === 2 ? 1 : 0)} l 4 -${8 + (i % 2) * 3} l 4 ${8 + (i % 2) * 3}`} strokeWidth="1.8" />)}
        {d.extra === "placas" && <path d="M10 40 l -4 -4 M12 40 l -2 -6" strokeWidth="1.8" />}
        {d.extra === "vela" && <path d="M40 30 Q 56 2 76 26" />}
        {d.extra === "vela" && [46, 54, 62, 70].map((x) => <path key={x} d={`M${x} 30 l 0 -${x < 60 ? 14 : 10}`} strokeWidth="1.4" />)}
        {d.extra === "mazo" && <circle cx={tail[0] - 2} cy={tail[1]} r="4.5" fill={bone} />}
        {d.extra === "mazo" && [38, 48, 58, 68].map((x) => <path key={x} d={`M${x} 31 l 3 -4 l 3 4`} strokeWidth="1.6" />)}
      </g>
      <g fill={bone} stroke={bone} strokeLinejoin="round">
        <ellipse cx={head[0]} cy={head[1]} rx={d.extra === "dientes" ? 11 : d.extra === "cuernos" ? 9 : 7} ry={d.extra === "dientes" ? 6 : 5} />
        <circle cx={head[0] - 1} cy={head[1] - 1.5} r="1.6" fill="#3a3330" stroke="none" />
        {d.extra === "dientes" && <path d={`M${head[0] - 3} ${head[1] + 5} l 2 3 l 2 -3 l 2 3 l 2 -3 l 2 3`} fill="none" strokeWidth="1.4" />}
        {d.extra === "cuernos" && <><path d={`M${head[0] - 9} ${head[1] - 3} q 4 -10 12 -6 q -8 4 -12 6`} strokeWidth="1.2" /><path d={`M${head[0] + 2} ${head[1] - 4} l 6 -9 l 0 8z M${head[0] + 6} ${head[1] - 1} l 8 -4 l -3 6z`} /></>}
        {d.extra === "cresta" && <path d={`M${head[0] - 2} ${head[1] - 3} q -10 -8 -20 -6`} fill="none" strokeWidth="3" strokeLinecap="round" />}
      </g>
    </svg>
  );
}

const FOOD: Record<string, string> = { carne: "carne", plantas: "plantas", peces: "peces" };

/** El museo: lee la placa de cada esqueleto y descubre qué dinosaurio es. Una visita al día; cada uno va al álbum. */
export function MuseumScene({ day, museum, onLine, onClose }: { day: string; museum?: Museum; onLine: (s: string) => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  const done = museum?.last === day;
  const [list] = useState(() => museumOf(day, Object.keys(museum?.seen ?? {})));
  const [k, setK] = useState(0);
  const [solved, setSolved] = useState(false);
  const [missed, setMissed] = useState(false);
  const [first, setFirst] = useState(0);
  const [tried, setTried] = useState<DinoId[]>([]);
  const [msg, setMsg] = useState("");
  const [fin, setFin] = useState(false);
  const [coins, setCoins] = useState(0);
  const sent = useRef(false);
  const album = { ...museum?.seen, ...(fin ? Object.fromEntries(list.map((x) => [x.dino.id, 1])) : {}) };

  if (done && !fin) return <DoneToday text="Hoy ya fuimos al museo. Sigo pensando en el cuello del braquiosaurio. Mañana hay otros esqueletos." onClose={onClose}><DinoAlbum seen={album} /></DoneToday>;

  const cur = list[Math.min(k, list.length - 1)];
  const d = cur.dino;
  function guess(id: DinoId) {
    if (solved || fin) return;
    if (id !== d.id) {
      const w = dinoOf(id);
      setMissed(true); setTried((t) => [...t, id]);
      setMsg(`No es el ${w.name.toLowerCase()}: ese caminaba en ${w.legs === 2 ? "dos" : "cuatro"} patas, comía ${FOOD[w.food]} y medía ${w.size} metros. Vuelve a leer la placa.`); sfx("sad");
      return;
    }
    if (!missed) setFirst((x) => x + 1);
    setSolved(true); setMsg(`¡Es el ${d.name.toLowerCase()}! ${d.fact}`); sfx("coin");
  }
  function next() {
    if (k + 1 < list.length) { setK(k + 1); setSolved(false); setMissed(false); setTried([]); setMsg(""); sfx("click"); return; }
    if (sent.current) return;
    sent.current = true;
    setFin(true);
    void finishMuseum(list.map((x) => x.dino.id), first).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, first === MUSEUM_TODAY ? "¡Los adivinaste todos al primer intento! Serías un gran paleontólogo." : "¡Qué museo! Me dieron ganas de escarbar en el jardín.")); });
  }

  return (
    <div className="flex flex-col gap-3">
      {!fin ? (
        <>
          <p className="min-h-5 text-sm" aria-live="polite">Esqueleto {k + 1} de {MUSEUM_TODAY}. {msg || "Lee la placa: ¿qué dinosaurio es?"}</p>
          <div className="flex flex-col gap-2 rounded-3xl bg-[#3a3330] p-3 text-[#f2e8d5]">
            <motion.div key={d.id} initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(8px)" }} animate={{ opacity: 1, transform: "translateY(0px)" }} transition={{ duration: 0.3, ease: EASE_OUT }}>
              <DinoSkeleton id={d.id} className="mx-auto h-36 w-full max-w-sm" />
            </motion.div>
            <div className="rounded-2xl bg-[#c9a66b] px-3 py-2 text-sm text-[#2b2622]">
              <p className="font-semibold">Placa del museo</p>
              <p>{d.clue} Comía {FOOD[d.food]} y medía {d.size} metros de largo.</p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3" role="group" aria-label="¿Qué dinosaurio es?">
            {cur.options.map((id) => (
              <button key={id} type="button" disabled={solved || tried.includes(id)} onClick={() => guess(id)} className={cn("min-h-12 rounded-2xl border-2 px-3 text-sm font-semibold active:scale-[0.97] disabled:opacity-50", solved && id === d.id ? "border-primary bg-primary text-primary-foreground disabled:opacity-100" : "border-border bg-card")}>{dinoOf(id).name}</button>
            ))}
          </div>
          {solved && <button type="button" onClick={next} className={cn(btn, "self-start bg-primary text-primary-foreground")}>{k + 1 < list.length ? "Siguiente esqueleto" : "Terminar el recorrido"}</button>}
        </>
      ) : (
        <>
          <p className="text-sm">Reconociste {first} de {MUSEUM_TODAY} al primer intento. Ganaste {coins} monedas.</p>
          <DinoAlbum seen={album} />
        </>
      )}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{fin ? "Volver" : "Salir"}</button>
    </div>
  );
}

function DinoAlbum({ seen }: { seen: Partial<Record<string, number>> }) {
  const n = DINOS.filter((d) => (seen[d.id] ?? 0) > 0).length;
  return (
    <section aria-labelledby="album-dinos" className="flex flex-col gap-2">
      <h3 id="album-dinos" className="text-sm font-semibold">Álbum de dinosaurios <span className="font-normal text-muted-foreground">({n} de {DINOS.length})</span></h3>
      <ul className="grid grid-cols-4 gap-2">
        {DINOS.map((d) => {
          const on = (seen[d.id] ?? 0) > 0;
          return (
            <li key={d.id} className={cn("flex flex-col items-center gap-1 rounded-2xl p-1.5 text-center text-[11px] font-semibold", on ? "bg-[#3a3330] text-[#f2e8d5]" : "bg-[#3a3330]/45 text-[#f2e8d5]")}>
              <span className={cn("block h-9 w-full", !on && "opacity-25")}><DinoSkeleton id={d.id} className="h-full w-full" /></span>{on ? d.name : "?"}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// ── Ir al acuario ───────────────────────────────────────────────────

function FishArt({ id }: { id: FishId }) {
  const f = fishOf(id);
  const c = f.color;
  const eye = <circle cx="27" cy="17" r="1.8" fill="#2b2622" />;
  return (
    <svg viewBox="0 0 40 34" className="h-full w-full" aria-hidden>
      {f.kind === "pez" && <><path d="M6 17 l-5 -7 v14z" fill={c} /><ellipse cx="20" cy="17" rx="14" ry={id === "angel" ? 12 : 9} fill={c} />{id === "payaso" && <path d="M14 9 v16 M23 8.5 v17" stroke="#fffaf0" strokeWidth="2.5" />}{eye}</>}
      {f.kind === "globo" && <><circle cx="20" cy="17" r="12" fill={c} />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M20 3 l0 -2.5" stroke={c} strokeWidth="2" transform={`rotate(${a} 20 17)`} />)}{eye}</>}
      {f.kind === "pulpo" && <><ellipse cx="20" cy="12" rx="10" ry="9" fill={c} /><path d="M11 17 q-3 9 2 12 M16 19 q-1 9 2 12 M24 19 q1 9 -2 12 M29 17 q3 9 -2 12" stroke={c} strokeWidth="3" fill="none" strokeLinecap="round" /><circle cx="16" cy="12" r="1.6" fill="#2b2622" /><circle cx="24" cy="12" r="1.6" fill="#2b2622" /></>}
      {f.kind === "caballito" && <path d="M22 4 q6 0 6 5 l4 1 l-4 2 q2 6 -3 10 q-4 3 -2 6 q2 2 -1 3 q-5 -1 -3 -6 q2 -4 -1 -8 q-3 -5 1 -9 q1 -4 3 -4z" fill={c} />}
      {f.kind === "estrella" && <path d="M20 3 l4 9 l10 1 l-7 7 l2 10 l-9 -5 l-9 5 l2 -10 l-7 -7 l10 -1z" fill={c} />}
      {f.kind === "medusa" && <><path d="M8 16 q0 -12 12 -12 q12 0 12 12z" fill={c} opacity="0.85" /><path d="M12 16 q-2 6 1 12 M18 16 q-2 7 1 14 M24 16 q2 7 -1 14 M29 16 q2 6 -1 12" stroke={c} strokeWidth="1.6" fill="none" /></>}
      {f.kind === "raya" && <><path d="M20 6 q12 6 18 11 q-12 4 -18 9 q-6 -5 -18 -9 q6 -5 18 -11z" fill={c} /><path d="M20 26 q1 4 4 7" stroke={c} strokeWidth="1.6" fill="none" /></>}
      {f.kind === "tortuga" && <><ellipse cx="20" cy="18" rx="12" ry="9" fill={c} /><path d="M14 18 h12 M20 11 v14" stroke="rgb(0 0 0 / 0.25)" strokeWidth="1.4" /><circle cx="34" cy="16" r="3.5" fill="#7fa86a" /><path d="M10 10 l-4 -3 M10 26 l-4 3 M29 10 l3 -3 M29 26 l3 3" stroke="#7fa86a" strokeWidth="3" strokeLinecap="round" /></>}
      {f.kind === "cangrejo" && <><ellipse cx="20" cy="20" rx="11" ry="7" fill={c} /><path d="M10 16 q-6 -6 -2 -10 M30 16 q6 -6 2 -10 M11 24 l-5 4 M29 24 l5 4 M14 26 l-3 5 M26 26 l3 5" stroke={c} strokeWidth="2.4" fill="none" strokeLinecap="round" /><circle cx="17" cy="16" r="1.6" fill="#2b2622" /><circle cx="23" cy="16" r="1.6" fill="#2b2622" /></>}
      {f.kind === "tiburon" && <><path d="M4 17 l-3 -7 v14z" fill={c} /><path d="M6 17 q10 -10 30 -1 q-14 9 -30 1z" fill={c} /><path d="M18 11 l4 -6 l3 6z" fill={c} />{eye}</>}
    </svg>
  );
}

const toFish = (id: FishId) => theFish(id).replace(/^el /, "al ").replace(/^la /, "a la ");
const theFish = (id: FishId) => { const n = fishOf(id).name.toLowerCase(); return `${["medusa", "raya", "tortuga", "estrella"].some((x) => id.startsWith(x)) ? "la" : "el"} ${n}`; };

/** El acuario: alumbra las peceras con la linterna, encuentra a los que pide la guía y dales de comer sin pasarte. Una visita al día. */
export function AquariumScene({ day, aquarium, onLine, onClose }: { day: string; aquarium?: Aquarium; onLine: (s: string) => void; onClose: () => void }) {
  const done = aquarium?.last === day;
  const [info] = useState(() => aquariumOf(day, Object.keys(aquarium?.seen ?? {})));
  const [lit, setLit] = useState<number | null>(null);
  const [g, setG] = useState(0);
  const [step, setStep] = useState<"buscar" | "comida" | "fin">("buscar");
  const [food, setFood] = useState(0);
  const [msg, setMsg] = useState("");
  const [coins, setCoins] = useState(0);
  const pinch = useRef(rng(`acuario-comida:${day}`));
  const sent = useRef(false);
  const album = { ...aquarium?.seen, ...(step === "fin" ? Object.fromEntries(info.goals.map((id) => [id, 1])) : {}) };

  if (done && step === "buscar") return <DoneToday text="Hoy ya fuimos al acuario. El pulpo me guiñó un ojo… creo. Mañana la guía pide otros." onClose={onClose}><FishAlbum seen={album} /></DoneToday>;

  const goal = info.goals[g];
  function look(t: number) { if (step !== "buscar") return; setLit(t); sfx("click"); }
  function pick(id: FishId) {
    if (step !== "buscar") return;
    if (id !== goal) { const t = theFish(id); setMsg(`${t.startsWith("la ") ? "Esa" : "Ese"} es ${t}. No es el que buscamos.`); sfx("sad"); return; }
    setMsg(`¡Ahí está ${theFish(id)}! ${fishOf(id).fact}`); sfx("coin");
    if (g + 1 < info.goals.length) { setG(g + 1); return; }
    setStep("comida"); setLit(null); onLine("¡Los encontramos a todos! Ahora toca darles de comer, pero poquito.");
  }
  function finish(amount: number) {
    if (sent.current) return;
    sent.current = true;
    const well = feedState(amount) === "bien";
    setStep("fin");
    void finishAquarium(info.goals, well).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, well ? "¡Comieron justo lo necesario! Los peces nos hicieron burbujas de gracias." : "¡Qué paseo! La próxima les damos la comida exacta.")); });
  }
  function feed() {
    if (step !== "comida") return;
    const v = Math.min(FEED_MAX, food + feedPinch(pinch.current));
    setFood(v); sfx("click");
    if (feedState(v) === "mucho") { setMsg("¡Uy, fue demasiado! El agua se puso turbia."); finish(v); }
    else setMsg(feedState(v) === "bien" ? "¡Ya están contentos! Puedes parar aquí… o una pizca más, con cuidado." : "Siguen con hambre.");
  }

  const st = feedState(food);
  return (
    <div className="flex flex-col gap-3">
      {step === "buscar" && (
        <>
          <p className="min-h-5 text-sm" aria-live="polite">{msg ? `${msg} ` : ""}La guía pide ({g + 1} de {AQUA_GOALS}): busca {toFish(goal)}. Toca una pecera para alumbrarla.</p>
          <div className="grid grid-cols-2 gap-2">
            {info.tanks.map((tank, t) => {
              const on = lit === t;
              return (
                <div key={t} className={cn("relative flex min-h-32 flex-col rounded-3xl p-2 transition-colors duration-200", on ? "bg-[#4fa3c9]" : "bg-[#0d2233]")}>
                  {!on ? (
                    <button type="button" onClick={() => look(t)} className="flex flex-1 flex-col items-center justify-center gap-1 rounded-2xl text-xs font-semibold text-white/80 active:scale-[0.97]"><Flashlight className="size-6" aria-hidden />Alumbrar pecera {t + 1}</button>
                  ) : (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2, ease: EASE_OUT }} className="grid flex-1 grid-cols-3 items-center gap-1" role="group" aria-label={`Pecera ${t + 1}`}>
                      {tank.map((id, j) => (
                        <button key={id} type="button" onClick={() => pick(id)} aria-label={fishOf(id).name} className={cn("grid aspect-square min-h-11 place-items-center rounded-2xl bg-white/15 p-1 active:scale-[0.97]", j === 1 && "translate-y-1")}>
                          <FishArt id={id} />
                        </button>
                      ))}
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
      {step === "comida" && (
        <>
          <p className="min-h-5 text-sm" aria-live="polite">{msg || "Echa comida de pizca en pizca. Llénala hasta la parte verde y para ahí: si te pasas, el agua se ensucia."}</p>
          <div className="flex flex-col gap-2 rounded-3xl bg-[#4fa3c9] p-3">
            <div className="relative h-6 overflow-hidden rounded-full bg-white/40" role="meter" aria-valuemin={0} aria-valuemax={FEED_MAX} aria-valuenow={food} aria-label="Comida en la pecera">
              <span className="absolute inset-y-0 bg-[#4a9a5b]/60" style={{ left: `${(FEED_OK[0] / FEED_MAX) * 100}%`, width: `${((FEED_OK[1] - FEED_OK[0] + 1) / FEED_MAX) * 100}%` }} aria-hidden />
              <span className="absolute inset-y-0 left-0 bg-[#f6c744] transition-transform duration-200" style={{ width: "100%", transform: `translateX(${(food / FEED_MAX) * 100 - 100}%)` }} aria-hidden />
            </div>
            <p className="text-xs font-semibold text-[#0d2233]">{st === "poco" ? "Con hambre" : "¡Contentos!"}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={feed} className={cn(btn, "bg-primary text-primary-foreground")}>Echar una pizca</button>
            <button type="button" disabled={st !== "bien"} onClick={() => { setMsg(""); finish(food); }} className={cn(btn, "bg-card border-2 border-border disabled:opacity-50")}>Ya comieron</button>
          </div>
        </>
      )}
      {step === "fin" && (
        <>
          <p className="text-sm">{feedState(food) === "bien" ? "Encontraste a los tres y comieron justo lo necesario." : feedState(food) === "mucho" ? "Encontraste a los tres, pero se nos pasó la comida." : "Encontraste a los tres."} Ganaste {coins} monedas.</p>
          <FishAlbum seen={album} />
        </>
      )}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{step === "fin" ? "Volver" : "Salir"}</button>
    </div>
  );
}

function FishAlbum({ seen }: { seen: Partial<Record<string, number>> }) {
  const n = FISH.filter((f) => (seen[f.id] ?? 0) > 0).length;
  return (
    <section aria-labelledby="album-peces" className="flex flex-col gap-2">
      <h3 id="album-peces" className="text-sm font-semibold">Álbum del acuario <span className="font-normal text-muted-foreground">({n} de {FISH.length})</span></h3>
      <ul className="grid grid-cols-4 gap-2">
        {FISH.map((f) => {
          const on = (seen[f.id] ?? 0) > 0;
          return (
            <li key={f.id} className={cn("flex flex-col items-center gap-1 rounded-2xl p-1.5 text-center text-[11px] font-semibold leading-tight", on ? "bg-card" : "bg-secondary/60 text-muted-foreground")}>
              <span className={cn("block size-9", !on && "opacity-25 grayscale")}><FishArt id={f.id} /></span>{on ? f.name : "?"}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// ── Día de nieve ────────────────────────────────────────────────────

function Snowman({ sizes, hat, scarf, current }: { sizes: number[]; hat?: HatId; scarf?: ScarfId; current?: number }) {
  const r = sizes.map((s) => 4 + s * 0.26);
  const ys: number[] = [];
  let y = 118;
  r.forEach((rr, i) => { ys.push(y - rr); y = y - rr * 2 + (i === 0 ? 4 : 3); });
  const top = ys.length === 3 ? ys[2] - r[2] : null;
  const hc = HATS.find((h) => h.id === hat)?.color;
  const sc = SCARVES.find((s) => s.id === scarf);
  return (
    <svg viewBox="0 0 120 124" className="mx-auto h-48 w-full max-w-[14rem]" aria-hidden>
      <ellipse cx="60" cy="119" rx="46" ry="4" fill="rgb(0 0 0 / 0.08)" />
      {r.map((rr, i) => <circle key={i} cx="60" cy={ys[i]} r={rr} fill="#ffffff" stroke={current === i ? "#3f74c4" : "#cfdbe6"} strokeWidth={current === i ? 2 : 1.4} />)}
      {ys.length === 3 && (
        <>
          <circle cx="56" cy={ys[2] - 2} r="1.8" fill="#2b2622" /><circle cx="64" cy={ys[2] - 2} r="1.8" fill="#2b2622" />
          <path d={`M60 ${ys[2] + 1} l 11 2 l -11 2z`} fill="#f08a24" />
          {[0, 1, 2].map((k) => <circle key={k} cx="60" cy={ys[1] - r[1] * 0.45 + k * r[1] * 0.45} r="1.8" fill="#2b2622" />)}
          {sc && <path d={`M${60 - r[2] * 0.9} ${ys[2] + r[2] * 0.7} q ${r[2] * 0.9} 6 ${r[2] * 1.8} 0 v 4 q -${r[2] * 0.9} 6 -${r[2] * 1.8} 0z M${60 + r[2] * 0.4} ${ys[2] + r[2] * 0.9} l 3 14 l 5 -1 l -3 -13z`} fill={sc.color} stroke={scarf === "rayas" ? "#d6453d" : "none"} strokeDasharray="3 3" />}
          {hat === "gorro" && top !== null && <><path d={`M${60 - r[2]} ${top + 6} q ${r[2]} -16 ${r[2] * 2} 0z`} fill={hc} /><circle cx="60" cy={top - 4} r="3.5" fill="#fffaf0" /></>}
          {hat === "copa" && top !== null && <><rect x={60 - r[2] - 3} y={top + 2} width={r[2] * 2 + 6} height="4" rx="1" fill={hc} /><rect x={60 - r[2] * 0.7} y={top - 14} width={r[2] * 1.4} height="17" rx="1.5" fill={hc} /></>}
          {hat === "cubeta" && top !== null && <path d={`M${60 - r[2] * 0.9} ${top + 5} l 3 -15 h ${r[2] * 1.8 - 6} l 3 15z`} fill={hc} />}
          <path d={`M${60 - r[1]} ${ys[1] - 2} l -14 -10 M${60 + r[1]} ${ys[1] - 2} l 14 -10`} stroke="#8a5a2e" strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

const FRIEND_C = ["#d6453d", "#3f74c4", "#4a9a5b", "#e3893a", "#8a63c9"];

/** El día de nieve: rueda las tres bolas del tamaño justo, viste al muñeco y gana la guerrita de bolas. Uno al día. */
export function SnowScene({ day, done, onLine, onClose }: { day: string; done: boolean; onLine: (s: string) => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState<"rodar" | "vestir" | "guerra" | "fin">("rodar");
  const [sizes, setSizes] = useState<number[]>([SNOW_START]);
  const [hat, setHat] = useState<HatId | undefined>();
  const [scarf, setScarf] = useState<ScarfId | undefined>();
  const [msg, setMsg] = useState("");
  const [t, setT] = useState<number | null>(null);
  const [hitSet, setHitSet] = useState<number[]>([]);
  const [throws, setThrows] = useState(0);
  const [coins, setCoins] = useState(0);
  const roll = useRef(rng(`nieve-rodar:${day}`));
  const [pops] = useState(() => fightOf(day));
  const t0 = useRef(0);
  const sent = useRef(false);
  const end = pops[pops.length - 1].at + pops[pops.length - 1].up + 400;

  useEffect(() => {
    if (step !== "guerra" || t === null) return;
    if (t > end) {
      if (sent.current) return;
      sent.current = true;
      const hits = hitSet.length;
      const hatName = HATS.find((h) => h.id === hat)?.name ?? "Gorro de lana";
      setStep("fin");
      void finishSnow(hits, hatName).then((r) => { setCoins(r?.coins ?? 0); sfx("success"); onLine(doneLine(r, hits >= 8 ? "¡Qué puntería! Nadie se escapó de tus bolas de nieve." : "¡Qué día de nieve! Tengo las orejas congeladas.")); });
      return;
    }
    const id = setTimeout(() => setT(performance.now() - t0.current), 50);
    return () => clearTimeout(id);
  }, [step, t, end, hitSet, hat, onLine]);

  if (done && step === "rodar") return <DoneToday text="Hoy ya jugamos en la nieve. Todavía tengo nieve en las orejas. Mañana armamos otro muñeco." onClose={onClose} />;

  const part = sizes.length - 1;
  const size = sizes[part];
  const state = snowState(part, size);
  function rollIt() {
    const v = size + snowRoll(roll.current);
    if (snowState(part, v) === "grande") { setMsg(`¡Se hizo muy grande y se desmoronó! Hay que empezar ${SNOW_PARTS[part].name} otra vez.`); setSizes([...sizes.slice(0, part), SNOW_START]); sfx("sad"); return; }
    setSizes([...sizes.slice(0, part), v]); setMsg(snowState(part, v) === "lista" ? "¡Ya tiene buen tamaño! Puedes ponerla o rodar un poquito más." : ""); sfx("click");
  }
  function place() {
    if (state !== "lista") return;
    sfx("coin"); setMsg("");
    if (part + 1 < SNOW_PARTS.length) { setSizes([...sizes, SNOW_START]); return; }
    setStep("vestir"); onLine("¡Quedó parado! Ahora hay que vestirlo, que hace frío.");
  }
  function startFight() { t0.current = performance.now(); setT(0); setStep("guerra"); sfx("click"); onLine("¡Guerrita de bolas! Cuando un amigo se asome, ¡tírale!"); }
  const active = t === null ? -1 : pops.findIndex((p) => t >= p.at && t < p.at + p.up);
  function throwAt(f: number) {
    if (step !== "guerra") return;
    setThrows((x) => x + 1);
    if (active >= 0 && pops[active].fort === f && !hitSet.includes(active)) { setHitSet((h) => [...h, active]); sfx("coin"); return; }
    sfx("click");
  }

  const range = SNOW_PARTS[Math.min(part, SNOW_PARTS.length - 1)];
  return (
    <div className="flex flex-col gap-3">
      {step === "rodar" && (
        <>
          <p className="min-h-5 text-sm" aria-live="polite">{msg || `Rueda ${range.name} hasta que llegue a la parte azul. Si te pasas, se desmorona.`}</p>
          <div className="rounded-3xl bg-[#e4eef6] p-3 dark:bg-[#26384a]"><Snowman sizes={sizes} current={part} /></div>
          <div className="relative h-5 overflow-hidden rounded-full bg-secondary" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={size} aria-label={`Tamaño de ${range.name}`}>
            <span className="absolute inset-y-0 bg-[#3f74c4]/35" style={{ left: `${range.min}%`, width: `${range.max - range.min}%` }} aria-hidden />
            <span className="absolute inset-y-0 left-0 w-full bg-[#9fc3e0] transition-transform duration-200" style={{ transform: `translateX(${size - 100}%)` }} aria-hidden />
          </div>
          <p className="text-xs text-muted-foreground">Bola {part + 1} de {SNOW_PARTS.length} · {state === "lista" ? "¡lista!" : "todavía chica"}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={rollIt} className={cn(btn, "bg-primary text-primary-foreground")}><Snowflake className="mr-1.5 inline size-4" aria-hidden />Rodar la bola</button>
            <button type="button" disabled={state !== "lista"} onClick={place} className={cn(btn, "border-2 border-border bg-card disabled:opacity-50")}>{part + 1 < SNOW_PARTS.length ? "Esta ya quedó" : "Poner la cabeza"}</button>
          </div>
        </>
      )}
      {step === "vestir" && (
        <>
          <p className="text-sm">¿Qué se pone en la cabeza?</p>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Sombrero">
            {HATS.map((h) => <button key={h.id} type="button" role="radio" aria-checked={hat === h.id} onClick={() => { setHat(h.id); sfx("click"); }} className={cn(chip, hat === h.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}>{h.name}</button>)}
          </div>
          <p className="text-sm">¿Y la bufanda?</p>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Bufanda">
            {SCARVES.map((s) => <button key={s.id} type="button" role="radio" aria-checked={scarf === s.id} onClick={() => { setScarf(s.id); sfx("click"); }} className={cn(chip, scarf === s.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}>{s.name}</button>)}
          </div>
          <div className="rounded-3xl bg-[#e4eef6] p-3 dark:bg-[#26384a]"><Snowman sizes={sizes} hat={hat} scarf={scarf} /></div>
          <button type="button" disabled={!hat || !scarf} onClick={startFight} className={cn(btn, "self-start bg-primary text-primary-foreground disabled:opacity-50")}>¡Listo! A la guerrita de bolas</button>
        </>
      )}
      {step === "guerra" && (
        <>
          <p className="text-sm" aria-live="polite">Atinadas: {hitSet.length} de {pops.length}. Toca el muro donde se asome un amigo.</p>
          <div className="grid grid-cols-3 gap-2 rounded-3xl bg-[#e4eef6] p-3 dark:bg-[#26384a]">
            {Array.from({ length: FORTS }, (_, f) => {
              const up = active >= 0 && pops[active].fort === f;
              const hit = up && hitSet.includes(active);
              return (
                <button key={f} type="button" onClick={() => throwAt(f)} aria-label={`Muro ${f + 1}${up ? (hit ? ", le atinaste" : ", hay un amigo") : ""}`} className="relative flex h-32 flex-col justify-end overflow-hidden rounded-2xl active:scale-[0.97]">
                  <motion.span aria-hidden initial={false} animate={up ? { opacity: 1, transform: "translateY(0px)" } : { opacity: reduce ? 0 : 1, transform: reduce ? "translateY(0px)" : "translateY(48px)" }} transition={{ duration: up ? 0.18 : 0.14, ease: EASE_OUT }}
                    className="absolute bottom-12 left-1/2 -ml-6 block size-12 rounded-full border-2 border-black/10" style={{ background: hit ? "#ffffff" : FRIEND_C[(active < 0 ? 0 : active) % FRIEND_C.length] }}>
                    {!hit && <><span className="absolute left-3 top-4 block size-1.5 rounded-full bg-[#2b2622]" /><span className="absolute right-3 top-4 block size-1.5 rounded-full bg-[#2b2622]" /></>}
                  </motion.span>
                  <span className="relative block h-14 rounded-t-3xl bg-white shadow-[inset_0_-6px_0_#cfdbe6]" aria-hidden />
                </button>
              );
            })}
          </div>
          <p className="text-xs text-muted-foreground">Bolas tiradas: {throws}</p>
        </>
      )}
      {step === "fin" && (
        <>
          <p className="text-sm">Armaste el muñeco y atinaste {hitSet.length} de {pops.length} bolas de nieve. Ganaste {coins} monedas.</p>
          <div className="rounded-3xl bg-[#e4eef6] p-3 dark:bg-[#26384a]"><Snowman sizes={sizes} hat={hat} scarf={scarf} /></div>
        </>
      )}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>{step === "fin" ? "Volver" : "Salir"}</button>
    </div>
  );
}
