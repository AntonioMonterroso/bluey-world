"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { MochitoFigure } from "@/components/mochito-figure";
import { useProfile } from "@/lib/db/profile";
import type { RigAction, RigMood } from "@/lib/mochito-rig";
import { cn } from "@/lib/utils";

/** Avisos que mandan los juegos: cada acierto, error o final de partida. */
export const GAME_SFX = "juego:sfx";
export const GAME_END = "juego:fin";

type Reaction = { mood: RigMood; action: RigAction | null; key: number; say: string };
const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)];
const CHEER = ["¡Eso!", "¡Bien!", "¡Muy bien!", "¡Así se hace!", "¡Guau!", "¡Sigue así!"];
const OOPS = ["¡Uy! Casi.", "No pasa nada, otra vez.", "¡Tú puedes!", "Mmm… intenta otra."];
const BIG = ["¡Lo lograste!", "¡Qué bárbaro!", "¡Eres lo máximo!"];

/**
 * Mochito escucha los avisos de los juegos y reacciona: festeja los aciertos, se apena
 * con los errores y al final se pone orgulloso, feliz o triste según cómo te fue.
 */
export function useMochitoReacts(idle: RigMood = "feliz") {
  const [r, setR] = useState<Reaction>({ mood: idle, action: null, key: 0, say: "" });
  const last = useRef(0);
  const back = useRef(0);
  useEffect(() => {
    const calm = (ms: number) => { window.clearTimeout(back.current); back.current = window.setTimeout(() => setR((x) => ({ ...x, mood: idle, action: null, say: "" })), ms); };
    const react = (mood: RigMood, action: RigAction | null, say: string, ms = 2600, force = false) => {
      const now = performance.now();
      if (!force && now - last.current < 700) { setR((x) => ({ ...x, mood })); calm(ms); return; }
      last.current = now;
      setR((x) => ({ mood, action, key: x.key + 1, say }));
      calm(ms);
    };
    const onSfx = (e: Event) => {
      const n = (e as CustomEvent<string>).detail;
      if (n === "coin") react("muy_feliz", "alegria", pick(CHEER));
      else if (n === "success" || n === "cash") react("entusiasmado", "saltar", pick(BIG));
      else if (n === "sad") react("apenado", null, pick(OOPS));
    };
    const onEnd = (e: Event) => {
      const s = (e as CustomEvent<number>).detail;
      if (s >= 0.99) react("orgulloso", "orgullo", "¡Perfecto! Estoy muy orgulloso.", 6000, true);
      else if (s >= 0.6) react("muy_feliz", "saltar", "¡Muy bien jugado!", 6000, true);
      else if (s > 0) react("feliz", "saludar", "¡Buen intento! ¿Otra?", 6000, true);
      else react("triste", null, "La próxima sale, ya verás.", 6000, true);
    };
    window.addEventListener(GAME_SFX, onSfx);
    window.addEventListener(GAME_END, onEnd);
    return () => { window.removeEventListener(GAME_SFX, onSfx); window.removeEventListener(GAME_END, onEnd); window.clearTimeout(back.current); };
  }, [idle]);
  return r;
}

/** Mochito animado dentro de un juego: respira, parpadea y reacciona a lo que pasa. */
export function ReactiveMochito({ outfit, className }: { outfit?: Record<string, string>; className?: string }) {
  const r = useMochitoReacts();
  return <MochitoFigure outfit={outfit} mood={r.mood} action={r.action} actionKey={r.key} className={className} />;
}

/** El globito de lo que dice Mochito. */
function Bubble({ text }: { text: string }) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence>
      {text && (
        <motion.span key={text} role="status" className="relative rounded-2xl bg-card px-3 py-2 text-sm font-semibold shadow-sm before:absolute before:-left-1.5 before:bottom-3 before:size-3 before:rotate-45 before:bg-card"
          initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(6px) scale(0.95)" }} animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }} exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}>{text}</motion.span>
      )}
    </AnimatePresence>
  );
}

/**
 * Envuelve cualquier juego de la sala. Si el juego no tiene a Mochito en la escena,
 * lo pone arriba, animado, para que festeje y anime contigo.
 */
export function GameStage({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(true);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const check = () => setOwn(!!el.querySelector("[data-mochito]"));
    check();
    const mo = new MutationObserver(check);
    mo.observe(el, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, []);
  return (
    <div className="flex flex-col gap-3">
      {!own && <Buddy />}
      <div ref={box}>{children}</div>
    </div>
  );
}

function Buddy() {
  const { profile } = useProfile();
  const r = useMochitoReacts();
  return (
    <div className="flex min-h-24 items-end gap-2" aria-label="Mochito te acompaña" role="group">
      <span className={cn("block h-24 w-20 shrink-0")}><MochitoFigure outfit={profile?.mochito_outfit} mood={r.mood} action={r.action} actionKey={r.key} /></span>
      <span className="mb-6"><Bubble text={r.say} /></span>
    </div>
  );
}
