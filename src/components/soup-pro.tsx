"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  Dog, Bone, PawPrint, Cookie, Volleyball, Footprints, Ear, Trees, Bed, Bath, Sparkles, Heart, Cat, Rabbit, Squirrel, Turtle, Snail, Rat, Panda, Fish,
  Bird, Fence, Egg, Milk, Wheat, Tractor, Waves, Shell, Shrimp, Ship, Sailboat, Anchor, Lighthouse, TreePalm, Leaf, Flower, Banana, Bug,
  ShoppingBasket, Apple, Cherry, Grape, Citrus, Avocado, Salad, Carrot, Broccoli, LeafyGreen, Bean, Utensils, Pizza, Soup as SoupIcon, Drumstick, Beef,
  Sandwich, Ham, Bacon, Popcorn, Dessert, Cake, CakeSlice, IceCream, Donut, Candy, Lollipop, Cupcake, Palette, Hash, Dice1, Dice2, Dice3, Dice4, Dice5,
  Dice6, School, Pencil, BookOpen, NotebookPen, Backpack, Ruler, Eraser, Scissors, House, DoorOpen, Sofa, Lamp, ShowerHead, Key, Tv, Clock, BrickWall,
  ChefHat, CookingPot, GlassWater, Coffee, Blender, Refrigerator, Microwave, Shirt, SportShoe, Glasses, PersonStanding, Eye, Mouth, Hand, Brain,
  ToyBrick, Car, TrainFront, Balloon, Bot, Drum, Plane, Route, Bus, Bike, Motorbike, Truck, CarTaxiFront, Rocket, Ambulance, TramFront,
  BriefcaseBusiness, Stethoscope, Hammer, Brush, Wrench, Camera, Mic, Shovel, FireExtinguisher, Croissant, Trophy, RugbyBall, ChessKnight, Dumbbell,
  Goal, Music, Guitar, Piano, Bell, CloudSun, Sun, CloudRain, Cloud, Wind, Snowflake, Zap, CloudLightning, Rainbow, CloudFog, CloudHail,
  ThermometerSun, ThermometerSnowflake, Tornado, Droplets, Umbrella, Orbit, Moon, Star, Galaxy, Satellite, Earth, Telescope, Eclipse, Sprout, Rose,
  TreeDeciduous, TreePine, PlantPot, Shrub, Clover, HouseHeart, Baby, Drama, Smile, Frown, Angry, Laugh, Shuffle, CalendarDays, CheckCircle2,
  Lightbulb, type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEFAULT_PLAY, Result, rngFor, type Play } from "@/components/mini-games";
import { dayKey } from "@/lib/game/engine";
import { mochitoDo } from "@/lib/mochito-actions";
import { sfx } from "@/lib/sfx";
import {
  ALL_THEMES, DEFAULT_SIZE, MIXED_ID, SIZES, WORDS_FOR, dailyDoneKey, dailySoup, soupFind, soupLine, soupOf, soupScore, soupSnap, themeOf,
  type IconKey, type Soup, type SoupLevel, type SoupSize, type SoupWord,
} from "@/lib/soup-pro";
import { cn } from "@/lib/utils";

const ICONS: Record<IconKey, LucideIcon> = {
  Dog, Bone, PawPrint, Cookie, Volleyball, Footprints, Ear, Trees, Bed, Bath, Sparkles, Heart, Cat, Rabbit, Squirrel, Turtle, Snail, Rat, Panda, Fish,
  Bird, Fence, Egg, Milk, Wheat, Tractor, Waves, Shell, Shrimp, Ship, Sailboat, Anchor, Lighthouse, TreePalm, Leaf, Flower, Banana, Bug,
  ShoppingBasket, Apple, Cherry, Grape, Citrus, Avocado, Salad, Carrot, Broccoli, LeafyGreen, Bean, Utensils, Pizza, Soup: SoupIcon, Drumstick, Beef,
  Sandwich, Ham, Bacon, Popcorn, Dessert, Cake, CakeSlice, IceCream, Donut, Candy, Lollipop, Cupcake, Palette, Hash, Dice1, Dice2, Dice3, Dice4, Dice5,
  Dice6, School, Pencil, BookOpen, NotebookPen, Backpack, Ruler, Eraser, Scissors, House, DoorOpen, Sofa, Lamp, ShowerHead, Key, Tv, Clock, BrickWall,
  ChefHat, CookingPot, GlassWater, Coffee, Blender, Refrigerator, Microwave, Shirt, SportShoe, Glasses, PersonStanding, Eye, Mouth, Hand, Brain,
  ToyBrick, Car, TrainFront, Balloon, Bot, Drum, Plane, Route, Bus, Bike, Motorbike, Truck, CarTaxiFront, Rocket, Ambulance, TramFront,
  BriefcaseBusiness, Stethoscope, Hammer, Brush, Wrench, Camera, Mic, Shovel, FireExtinguisher, Croissant, Trophy, RugbyBall, ChessKnight, Dumbbell,
  Goal, Music, Guitar, Piano, Bell, CloudSun, Sun, CloudRain, Cloud, Wind, Snowflake, Zap, CloudLightning, Rainbow, CloudFog, CloudHail,
  ThermometerSun, ThermometerSnowflake, Tornado, Droplets, Umbrella, Orbit, Moon, Star, Galaxy, Satellite, Earth, Telescope, Eclipse, Sprout, Rose,
  TreeDeciduous, TreePine, PlantPot, Shrub, Clover, HouseHeart, Baby, Drama, Smile, Frown, Angry, Laugh, Shuffle,
};

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const WORD_COLORS = ["#f6c744", "#8fd17f", "#7cc6f2", "#f28ab2", "#b99cf0", "#f6a65a", "#6fd1c3", "#f0a3a3", "#c7dd6b", "#9fb4f5", "#e8b4e6", "#d9c29a"];
const LEVEL_TEXT: Record<SoupLevel, string> = {
  facil: "Las palabras van hacia la derecha o hacia abajo.",
  normal: "Van hacia la derecha, hacia abajo o en diagonal.",
  dificil: "Pueden ir en cualquier dirección, ¡hasta al revés!",
};

function readDone(day: string) {
  try { return window.localStorage.getItem(dailyDoneKey(day)) === "1"; } catch { return false; }
}

function WordIcon({ w, className }: { w: SoupWord; className?: string }) {
  const Icon = ICONS[w.icon];
  return <Icon aria-hidden className={className} style={w.color ? { color: w.color, fill: w.color, fillOpacity: 0.35 } : undefined} />;
}

/** Sopa de letras con muchos temas, cinco tamaños, pistas con dibujo, ayuda y sopa del día. */
export function SoupGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const reduce = useReducedMotion();
  const [dailyInfo] = useState(() => { const s = dailySoup(dayKey(Date.now())); return { name: themeOf(s.themeId).name, size: s.size }; });
  const [dayDone, setDayDone] = useState(() => readDone(dayKey(Date.now())));
  const [size, setSize] = useState<SoupSize>(DEFAULT_SIZE[play.level]);
  const [usedSeed, setUsedSeed] = useState(false);
  const [soup, setSoup] = useState<Soup | null>(null);
  const [daily, setDaily] = useState<string | null>(null);
  const [found, setFound] = useState<string[]>([]);
  const [first, setFirst] = useState<number | null>(null);
  const [drag, setDrag] = useState<{ start: number; end: number } | null>(null);
  const [misses, setMisses] = useState(0);
  const [hints, setHints] = useState(0);
  const [hintCell, setHintCell] = useState<number | null>(null);
  const [gaveUp, setGaveUp] = useState(false);
  const [flash, setFlash] = useState<number[]>([]);
  const done = !!soup && (found.length === soup.words.length || gaveUp);

  useEffect(() => { if (done) void mochitoDo("game", { game: "Sopa de letras" }); }, [done]);

  function reset(next: Soup, day: string | null) {
    setSoup(next); setDaily(day); setFound([]); setFirst(null); setDrag(null); setMisses(0); setHints(0); setHintCell(null); setGaveUp(false); setFlash([]);
  }
  function start(themeId: string, n: SoupSize = size) {
    sfx("click");
    reset(soupOf(rngFor(play, !usedSeed), themeId, n, play.level), null);
    setUsedSeed(true);
  }
  function startDaily() {
    sfx("click");
    const day = dayKey(Date.now());
    reset(dailySoup(day), day);
    setDayDone(readDone(day));
  }
  function toMenu() { sfx("click"); setSoup(null); }

  function check(s: Soup, a: number, b: number) {
    const w = soupFind(s, a, b);
    if (w && found.includes(w)) return;
    if (w) {
      setFound((f) => (f.includes(w) ? f : [...f, w]));
      sfx("coin");
      if (hintCell !== null && s.words.find((x) => x.word === w)?.cells.includes(hintCell)) setHintCell(null);
      if (daily && found.length + 1 === s.words.length) {
        try { window.localStorage.setItem(dailyDoneKey(daily), "1"); } catch {}
        setDayDone(true);
      }
      return;
    }
    setMisses((m) => m + 1);
    setFlash(soupLine(s.size, a, b) ?? [a, b]);
    sfx("sad");
    setTimeout(() => setFlash([]), 500);
  }

  function tap(i: number) {
    if (!soup || done) return;
    if (first === null) { setFirst(i); sfx("click"); return; }
    if (first === i) { setFirst(null); return; }
    check(soup, first, i);
    setFirst(null);
  }

  function cellAt(x: number, y: number) {
    const el = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-i]");
    return el ? Number(el.dataset.i) : null;
  }
  function onDown(e: React.PointerEvent<HTMLDivElement>) {
    if (!soup || done || (e.pointerType === "mouse" && e.button !== 0)) return;
    const i = cellAt(e.clientX, e.clientY);
    if (i === null) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ start: i, end: i });
  }
  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!soup || !drag) return;
    const i = cellAt(e.clientX, e.clientY);
    if (i === null) return;
    const end = soupSnap(soup.size, drag.start, i);
    if (end !== drag.end) setDrag((d) => (d ? { start: d.start, end } : d));
  }
  function onUp() {
    if (!soup || !drag) return;
    const { start: a, end: b } = drag;
    setDrag(null);
    if (a === b) tap(a);
    else { setFirst(null); check(soup, a, b); }
  }

  function help() {
    if (!soup || done) return;
    const missing = soup.words.find((w) => !found.includes(w.word));
    if (!missing) return;
    sfx("click");
    setHints((h) => h + 1);
    setHintCell(missing.cells[0]);
    setTimeout(() => setHintCell((c) => (c === missing.cells[0] ? null : c)), 2600);
  }

  if (!soup) {
    return (
      <section aria-labelledby="g-sopa" className="flex w-full max-w-4xl flex-col gap-5">
        <h2 id="g-sopa" className="text-3xl">Sopa de letras</h2>
        <button
          type="button"
          onClick={startDaily}
          className="flex min-h-20 flex-wrap items-center gap-4 rounded-3xl border-4 border-[#d99a1e] bg-[#ffe7a3] p-4 text-left text-[#3a2a10] transition-transform duration-150 active:scale-[0.97] dark:border-[#e8b54a] dark:bg-[#4a3a17] dark:text-[#fbeccb]"
        >
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#f6c744] text-[#3a2a10]"><CalendarDays aria-hidden className="size-7" /></span>
          <span className="flex min-w-48 flex-1 flex-col">
            <span className="font-heading text-2xl">Sopa del día</span>
            <span className="text-sm font-semibold">Hoy: {dailyInfo.name} · {dailyInfo.size}×{dailyInfo.size} · la misma para toda la familia</span>
          </span>
          {dayDone && (
            <span className="flex shrink-0 items-center gap-1 rounded-full bg-[#2f7a3e] px-3 py-1 text-sm font-semibold text-white">
              <CheckCircle2 aria-hidden className="size-4" /> Ya la hiciste hoy
            </span>
          )}
        </button>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 font-heading text-xl">Tamaño</legend>
          <div className="flex flex-wrap gap-2">
            {SIZES.map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={size === n}
                onClick={() => { sfx("click"); setSize(n); }}
                className={cn("h-12 min-w-16 rounded-2xl border-2 px-4 text-base font-semibold transition-[background-color,color] duration-150 active:scale-[0.97]", size === n ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}
              >
                {n}×{n}
              </button>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">{WORDS_FOR[size]} palabras. {LEVEL_TEXT[play.level]}</p>
        </fieldset>

        <div className="flex flex-col gap-2">
          <h3 className="font-heading text-xl">Escoge un tema</h3>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {ALL_THEMES.map((t, k) => {
              const Icon = ICONS[t.icon];
              return (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => start(t.id)}
                    className={cn("flex min-h-16 w-full items-center gap-3 rounded-2xl border-2 p-3 text-left transition-transform duration-150 active:scale-[0.97]", t.id === MIXED_ID ? "border-primary bg-secondary" : "border-border bg-card")}
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl text-[#2a2118]" style={{ background: WORD_COLORS[k % WORD_COLORS.length] }}><Icon aria-hidden className="size-6" /></span>
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate font-semibold">{t.name}</span>
                      <span className="text-xs text-muted-foreground">{t.id === MIXED_ID ? "de todos los temas" : `${t.words.length} palabras`}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div>
          <Button variant="outline" className="h-12 rounded-2xl px-6 text-base" onClick={onExit}>Salir</Button>
        </div>
      </section>
    );
  }

  const t = themeOf(soup.themeId);
  const colorOf = new Map<number, string>();
  soup.words.forEach((w, k) => {
    if (found.includes(w.word)) for (const c of w.cells) colorOf.set(c, WORD_COLORS[k % WORD_COLORS.length]);
  });
  const missingCells = new Set(gaveUp ? soup.words.filter((w) => !found.includes(w.word)).flatMap((w) => w.cells) : []);
  const live = new Set(drag ? soupLine(soup.size, drag.start, drag.end) ?? [] : first !== null ? [first] : []);
  const raw = gaveUp ? soupScore(found.length, soup.words.length, misses, hints) * 0.8 : soupScore(found.length, soup.words.length, misses, hints);
  const score = Math.round(raw * 100) / 100;

  return (
    <section aria-labelledby="g-sopa" className="flex w-full max-w-3xl flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="g-sopa" className="text-3xl">Sopa de letras</h2>
        <span className="rounded-full bg-secondary px-3 py-1 text-sm font-semibold">{daily ? `Sopa del día · ${t.name}` : t.name} · {soup.size}×{soup.size}</span>
      </div>
      <p className="text-muted-foreground">Arrastra el dedo de la primera letra a la última, o tócalas una y luego la otra. {LEVEL_TEXT[soup.level]}</p>

      <ul className="flex flex-wrap gap-2" aria-label="Palabras que hay que encontrar">
        {soup.words.map((w, k) => {
          const ok = found.includes(w.word);
          const lost = gaveUp && !ok;
          return (
            <li
              key={w.word}
              className={cn("flex min-h-9 items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold", ok ? "text-[#2a2118] line-through decoration-2" : lost ? "bg-muted text-muted-foreground" : "bg-secondary")}
              style={ok ? { background: WORD_COLORS[k % WORD_COLORS.length] } : undefined}
            >
              <WordIcon w={w} className="size-5 shrink-0" />
              <span>{w.label}</span>
              {ok && <span className="sr-only">(encontrada)</span>}
              {lost && <span className="sr-only">(faltó)</span>}
            </li>
          );
        })}
      </ul>

      <motion.div
        key={soup.cells.join("")}
        initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(8px)" }}
        animate={reduce ? { opacity: 1 } : { opacity: 1, transform: "translateY(0px)" }}
        transition={{ duration: 0.35, ease: EASE_OUT }}
        className="mx-auto w-full max-w-xl"
        style={{ containerType: "inline-size" }}
      >
        <div
          role="grid"
          aria-label="Sopa de letras"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={() => setDrag(null)}
          className="grid w-full touch-none select-none gap-[2px] rounded-3xl bg-[#f2e3c6] p-1.5 dark:bg-[#5a4a32]"
          style={{ gridTemplateColumns: `repeat(${soup.size}, minmax(0, 1fr))` }}
        >
          {soup.cells.map((ch, i) => {
            const on = live.has(i);
            const color = colorOf.get(i);
            return (
              <button
                key={i}
                type="button"
                data-i={i}
                onClick={(e) => { if (e.detail === 0) tap(i); }}
                aria-label={`${ch}, fila ${Math.floor(i / soup.size) + 1}, columna ${(i % soup.size) + 1}`}
                aria-pressed={first === i}
                className={cn(
                  "flex aspect-square min-w-0 items-center justify-center rounded-[22%] font-heading font-semibold leading-none transition-[background-color,color] duration-150",
                  on ? "bg-primary text-primary-foreground"
                    : hintCell === i ? "animate-pulse bg-[#ffd75e] text-[#2a2118] ring-4 ring-[#d98a00]"
                      : flash.includes(i) ? "bg-destructive/30"
                        : color ? "text-[#2a2118]"
                          : missingCells.has(i) ? "bg-muted-foreground/35"
                            : "bg-card",
                )}
                style={{ fontSize: `clamp(0.7rem, ${(58 / soup.size).toFixed(2)}cqw, 1.6rem)`, ...(color && !on && hintCell !== i ? { background: color } : {}) }}
              >
                {ch}
              </button>
            );
          })}
        </div>
      </motion.div>

      <p className="text-sm font-semibold" aria-live="polite">
        {found.length} de {soup.words.length} palabras
        {misses ? ` · ${misses} ${misses === 1 ? "intento fallido" : "intentos fallidos"}` : ""}
        {hints ? ` · ${hints} ${hints === 1 ? "ayuda" : "ayudas"}` : ""}
      </p>

      {done ? (
        <Result
          game="sopa"
          play={play}
          score={score}
          onAgain={daily ? toMenu : () => start(soup.themeId, soup.size as SoupSize)}
          onExit={onExit}
          detail={gaveUp
            ? `Encontraste ${found.length} de ${soup.words.length}. Las que faltaban quedaron en gris.`
            : daily ? "¡Sopa del día terminada! Mañana habrá otra." : hints ? `¡Todas las palabras! Usaste ${hints} ${hints === 1 ? "ayuda" : "ayudas"}.` : "¡Todas las palabras! Mochito dice: «¡Lees mejor que yo!»"}
        />
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button className="h-12 rounded-2xl px-6 text-base active:scale-[0.97]" onClick={help} disabled={hintCell !== null}>
            <Lightbulb aria-hidden className="size-5" /> Ayuda
          </Button>
          <Button variant="outline" className="h-12 rounded-2xl px-6 text-base active:scale-[0.97]" onClick={() => { sfx("sad"); setGaveUp(true); setFirst(null); setDrag(null); }}>Me rindo</Button>
          <Button variant="outline" className="h-12 rounded-2xl px-6 text-base active:scale-[0.97]" onClick={toMenu}>Otro tema</Button>
          <Button variant="outline" className="h-12 rounded-2xl px-6 text-base active:scale-[0.97]" onClick={onExit}>Salir</Button>
        </div>
      )}
    </section>
  );
}
