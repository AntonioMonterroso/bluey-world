"use client";

import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Mail, Moon } from "lucide-react";
import { MochitoFigure } from "@/components/mochito-figure";
import { db } from "@/lib/db/db";
import { useProfile } from "@/lib/db/profile";
import { dayKey } from "@/lib/game/engine";
import { keepDream, keepLetter } from "@/lib/mochito-actions";
import { PLACES, SEEDS, type Place, type Seed } from "@/lib/mochito-extra";
import { awakeToTell, daysToNextLetter, dreamOf, letterDay, mochitoLetter } from "@/lib/mochito-extra-20";
import { EMPTY_STATS, friendsOf, mochitoLevel } from "@/lib/mochito-play";
import { sfx } from "@/lib/sfx";
import { cn } from "@/lib/utils";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const btn = "min-h-11 rounded-2xl px-5 text-sm font-semibold active:scale-[0.97]";
const dateOf = (day: string) => { const [y, m, d] = day.split("-").map(Number); const t = new Date(y, m - 1, d).toLocaleDateString("es-GT", { weekday: "long", day: "numeric", month: "long" }); return t[0].toUpperCase() + t.slice(1); };

/** Sueños y cartas: en la mañana te cuenta lo que soñó y cada tres días te deja una carta escrita por él. */
export function DreamsScene({ now, onLine, onClose }: { now: number; onLine: (s: string) => void; onClose: () => void }) {
  const { profile } = useProfile();
  const reduce = useReducedMotion();
  const photos = useLiveQuery(() => db.mochito_photos.count(), []) ?? 0;
  const [tab, setTab] = useState<"sueno" | "carta">("sueno");
  const [told, setTold] = useState(false);
  const [opened, setOpened] = useState(false);
  const day = dayKey(now);
  const met = friendsOf(profile.mochito_friends);
  const stats = { ...EMPTY_STATS, ...profile.mochito_stats };
  const food = Object.keys(profile.mochito_harvest ?? {}).filter((s) => SEEDS[s as Seed]?.kind === "comida").map((s) => SEEDS[s as Seed].name.toLowerCase());
  const places = Object.keys(profile.mochito_trips?.places ?? {}).map((p) => PLACES[p as Place]?.name.toLowerCase()).filter(Boolean) as string[];
  const awake = awakeToTell(now);
  const dream = dreamOf(day, { friends: met.map((f) => f.name), places, harvest: food, nickname: profile.nickname });
  const dreamSaved = profile.mochito_dreams?.some((d) => d.id === day);
  const showDream = awake && (told || dreamSaved);
  const pastDreams = (profile.mochito_dreams ?? []).filter((d) => d.id !== day).slice(0, 8);

  const lday = letterDay(now);
  const harvested = Object.values(profile.mochito_harvest ?? {}).reduce((a, b) => a + b, 0);
  const saved = profile.mochito_letters?.find((l) => l.id === `mochito-${lday}`);
  const letter = saved ?? mochitoLetter(lday, { nickname: profile.nickname, days: stats.days.length, level: mochitoLevel(stats.xp).level, walks: stats.walks, tricks: (profile.mochito_tricks ?? []).length, harvested, friends: met.length, photos });
  const showLetter = opened || !!saved;
  const pastLetters = (profile.mochito_letters ?? []).filter((l) => l.id !== letter.id).slice(0, 8);

  function tell() {
    setTold(true);
    sfx("success");
    void keepDream(dream);
    onLine("Uaaah… buenos días. ¿Te cuento lo que soñé? ¡Fue increíble!");
  }
  function open() {
    setOpened(true);
    sfx("success");
    void keepLetter(letter);
    onLine("¡La encontraste! La escribí yo solito… bueno, con la nariz.");
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2" role="tablist" aria-label="Sueños y cartas">
        {([["sueno", "Sus sueños", Moon], ["carta", "Cartas para ti", Mail]] as const).map(([id, name, Icon]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cn("flex min-h-11 flex-1 items-center justify-center gap-2 rounded-2xl border-2 px-3 text-sm font-semibold active:scale-[0.97]", tab === id ? "border-primary bg-primary text-primary-foreground" : "border-transparent bg-secondary")}>
            <Icon className="size-4" aria-hidden /> {name}
          </button>
        ))}
      </div>

      {tab === "sueno" ? (
        <div role="tabpanel" className="flex flex-col gap-3">
          <div className={cn("relative flex items-end gap-3 overflow-hidden rounded-3xl p-4", showDream || !awake ? "bg-gradient-to-b from-indigo-950 to-violet-900 text-white" : "bg-gradient-to-b from-amber-50 to-rose-100 dark:from-amber-950 dark:to-rose-950")}>
            <span className="block h-24 shrink-0"><MochitoFigure outfit={profile.mochito_outfit} sleeping={!awake} mood={showDream ? "muy_feliz" : "cansado"} /></span>
            <AnimatePresence mode="wait">
              {!awake ? (
                <motion.p key="soñando" className="text-sm font-semibold" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, ease: EASE_OUT }}>Shhh… está soñando ahorita. En la mañana te cuenta qué soñó.</motion.p>
              ) : showDream ? (
                <motion.p key="sueño" className="rounded-2xl bg-white/10 px-4 py-3 text-base leading-relaxed text-pretty" initial={{ opacity: 0, transform: reduce ? "none" : "translateY(8px)" }} animate={{ opacity: 1, transform: "translateY(0px)" }} transition={{ duration: 0.5, ease: EASE_OUT }}>
                  «{dream.text}»
                </motion.p>
              ) : (
                <motion.div key="contar" className="flex flex-col items-start gap-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, ease: EASE_OUT }}>
                  <p className="text-sm font-semibold">Mochito se acaba de despertar y tiene algo que contarte.</p>
                  <button type="button" onClick={tell} className={cn(btn, "bg-primary text-primary-foreground")}>Cuéntame tu sueño</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <section aria-labelledby="diario-suenos" className="flex flex-col gap-2">
            <h3 id="diario-suenos" className="text-sm font-semibold">Diario de sueños</h3>
            {pastDreams.length ? (
              <ul className="flex flex-col gap-2">
                {pastDreams.map((d) => (
                  <li key={d.id} className="rounded-2xl bg-secondary/60 px-4 py-3 text-sm"><span className="block text-xs font-semibold text-muted-foreground">{dateOf(d.id)}</span>{d.text}</li>
                ))}
              </ul>
            ) : (
              <p className="rounded-2xl bg-secondary/60 px-4 py-3 text-sm text-muted-foreground">Cada mañana que te cuente un sueño se guarda aquí.</p>
            )}
          </section>
        </div>
      ) : (
        <div role="tabpanel" className="flex flex-col gap-3">
          {showLetter ? (
            <motion.article
              aria-labelledby="carta-titulo"
              className="flex flex-col gap-2 rounded-3xl border-2 border-amber-200 bg-amber-50 p-5 text-stone-800 shadow-sm dark:border-amber-900 dark:bg-stone-900 dark:text-stone-100"
              initial={{ opacity: 0, transform: reduce ? "none" : "translateY(10px) scale(0.98)" }} animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }} transition={{ duration: 0.5, ease: EASE_OUT }}
            >
              <h3 id="carta-titulo" className="font-heading text-lg font-semibold">{letter.title}</h3>
              <p className="text-xs text-stone-500 dark:text-stone-400">{dateOf(letter.id.replace("mochito-", ""))}</p>
              {letter.body.map((l, i) => <p key={i} className={cn("leading-relaxed text-pretty", i === letter.body.length - 1 && "pt-1 text-right font-semibold")}>{l}</p>)}
              <PawPrint />
            </motion.article>
          ) : (
            <button type="button" onClick={open} className="flex min-h-24 items-center gap-4 rounded-3xl border-2 border-primary bg-card p-4 text-left active:scale-[0.97]">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary/15"><Mail className="size-7 text-primary" aria-hidden /></span>
              <span className="flex flex-col"><span className="font-semibold">¡Mochito te dejó una carta!</span><span className="text-sm text-muted-foreground">Tócala para abrirla.</span></span>
            </button>
          )}
          <p className="text-sm text-muted-foreground">{daysToNextLetter(now) === 1 ? "Mañana te escribe otra." : `Te escribe otra en ${daysToNextLetter(now)} días.`}</p>
          <section aria-labelledby="cartas-guardadas" className="flex flex-col gap-2">
            <h3 id="cartas-guardadas" className="text-sm font-semibold">Cartas guardadas</h3>
            {pastLetters.length ? (
              <ul className="flex flex-col gap-2">
                {pastLetters.map((l) => (
                  <li key={l.id}>
                    <details className="rounded-2xl bg-secondary/60 px-4 py-3 text-sm">
                      <summary className="min-h-6 cursor-pointer font-semibold">{l.title} <span className="font-normal text-muted-foreground">· {dateOf(l.id.replace("mochito-", ""))}</span></summary>
                      <div className="mt-2 flex flex-col gap-1">{l.body.map((x, i) => <p key={i}>{x}</p>)}</div>
                    </details>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-2xl bg-secondary/60 px-4 py-3 text-sm text-muted-foreground">Aquí se guardan las cartas que te escribe.</p>
            )}
          </section>
        </div>
      )}
      <button type="button" onClick={onClose} className={cn(btn, "self-start bg-secondary")}>Volver</button>
    </div>
  );
}

/** La huellita con que firma. */
function PawPrint() {
  return (
    <svg viewBox="0 0 40 40" className="size-9 self-end text-amber-700 dark:text-amber-300" aria-hidden>
      <g fill="currentColor">
        <ellipse cx="20" cy="27" rx="9" ry="7.5" />
        <ellipse cx="9.5" cy="17" rx="3.6" ry="4.6" />
        <ellipse cx="16" cy="10.5" rx="3.6" ry="4.8" />
        <ellipse cx="24" cy="10.5" rx="3.6" ry="4.8" />
        <ellipse cx="30.5" cy="17" rx="3.6" ry="4.6" />
      </g>
    </svg>
  );
}

/** True si hay sueño o carta sin ver (para resaltar el botón). */
export function dreamsPending(now: number, dreams?: { id: string }[], letters?: { id: string }[]) {
  const day = dayKey(now);
  return (awakeToTell(now) && !dreams?.some((d) => d.id === day)) || !letters?.some((l) => l.id === `mochito-${letterDay(now)}`);
}
