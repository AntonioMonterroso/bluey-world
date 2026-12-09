"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Boxes, Compass, CircleQuestionMark, TowerControl, Truck, Radio, Hammer, Flame, Wheat, Grid3x3 as CrossIcon, TextQuote, Ruler, Link2, ChartColumn, ArrowLeftRight, CalendarDays, Mountain, WashingMachine, Hexagon, WandSparkles, Bot, FishSymbol, Orbit, Code, Shuffle, Music4, ChartPie, IceCreamCone, Bike, Music2, Bird, CaseSensitive, Earth, Eye, Amphora, Pizza as PizzaIcon, PersonStanding, FlipHorizontal2, Scale, SearchX, Sailboat, Umbrella, VenetianMask, Clock, PencilLine, Signpost, BrickWall, PaintBucket, Plus, Shapes, FlaskConical, Paintbrush, Candy, Zap, Sigma, ChessKnight, Music, Sofa, Package, Droplet, TestTubes, Network, Library, Snowflake, Spline, ArrowUpDown, Disc, Minus, PawPrint, Clapperboard, FireExtinguisher, CloudSun, Bean, Move, Lightbulb, CircleDashed, Tractor, Telescope, Waves, SprayCan, ShoppingBasket, Sandwich, CarFront, Contrast, Rainbow, Waypoints, Image as ImageIcon, Wind as WindIcon, Shell as ShellIcon, Flashlight, House, Grid2x2, SquareDot, Ship, Worm, Baby, Drama, Recycle, Wrench, Shovel as ShovelIcon, RectangleHorizontal as Domino, Crown as CrownIcon, Bone as BoneIcon, Smile, TreeDeciduous, FerrisWheel, Cake as CakeIcon, Columns4, Calculator, Dices, Scissors as ScissorsIcon, Cat, Mail as MailIcon, Tent, GlassWater, Grid3x3 as GridIcon, SpellCheck, Flag, Blocks, Armchair, ChefHat, GraduationCap, Map as MapIcon, Hash, Layers, Cylinder, Target as TargetIcon, Drum, TrainFront, Fish, Disc3, SearchCheck, Type, Sprout, Scissors, Luggage, PartyPopper, BookOpen, CloudRain, Leaf, Palette, Puzzle, Route, Stethoscope, Sun, Trophy, Wind, Award, Check, Star, Target, BookHeart, Cake, Gift, Moon, Bath, Bell, Bone, Camera, Coins, Cookie, Dog, Droplets, Flower2, Footprints, Gamepad2, Hand, Heart, Home, Lock, Shirt, Sparkles, TreePine, Users, Wand2 } from "lucide-react";
import { DressedImage } from "@/components/dressed-image";
import { MochitoFigure } from "@/components/mochito-figure";
import type { RigAction, RigMood } from "@/lib/mochito-rig";
import { goTo, type MochitoGoto } from "@/lib/mochito-goto";
import { MochitoHome, ThingArt } from "@/components/mochito-things";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { updateProfile, useProfile } from "@/lib/db/profile";
import { PET_ITEMS, owns, type ShopItem } from "@/lib/game/shop";
import { buyItem, useGame } from "@/lib/game/use-game";
import { MOOD_LABEL, actionLine, mochitoSays, mochitoState, type MochitoNews } from "@/lib/mochito";
import { LEVEL_UP, MEDAL_WON, THING_NEW, TRICK_DONE, WALK_GO } from "@/lib/mochito-lines";
import { useMochitoDid } from "@/components/mochito";
import { medalInputOf, claimBirthday, claimMissions, missionsEventId, markGreeted, mochitoDo, mochitoWalk, openDailyGift, setMochitoThing } from "@/lib/mochito-actions";
import { BIRTHDAY_GIFT, MOCHITO_BDAY_LINES, festiveOf, giftFor, giftOpened, isMorning, isNight, logDayTitle, mochitoBirthday, morningLine, nextStreak, sleepyLine } from "@/lib/mochito-life";
import { dayKey } from "@/lib/game/engine";
import { FRIENDS as FRIENDS_ALL } from "@/lib/mochito-play";
import { MISSIONS_REWARD, missionProgress, missionsFor, type Mission, EMPTY_STATS, FRIEND_AT, MEDALS, BATH_STEPS, type BathStep, TEACH_TRIES, TRICKS, earnedMedals, friendsOf, mochitoLevel, trickReady, walkedToday, type Friend, type WalkFind } from "@/lib/mochito-play";
import { FriendsTab } from "@/components/mochito-friends";
import { StickersTab } from "@/components/mochito-stickers";
import { HouseArt, HouseDesigner } from "@/components/mochito-house";
import { PhotoTab } from "@/components/mochito-photos";
import { DreamsScene, dreamsPending } from "@/components/mochito-dreams";
import { ShowScene, StoryScene, VetScene, WeatherLayer } from "@/components/mochito-care-2";
import { GardenScene, PartyScene, SalonScene, SouvenirShelf, TripScene } from "@/components/mochito-care-3";
import { DerbyScene, DigScene, MarketScene, PicnicScene } from "@/components/mochito-care-9";
import { CarWashScene, FarmScene, NightScene, PoolScene } from "@/components/mochito-care-10";
import { BalloonScene, CinemaScene, FireScene, ZooScene } from "@/components/mochito-care-11";
import { AquariumScene, LibraryScene, MuseumScene, SnowScene } from "@/components/mochito-care-12";
import { FortScene, MusicScene, ShopScene, TrainScene } from "@/components/mochito-care-13";
import { AgilityScene, CircusScene, MuralScene, ScienceScene } from "@/components/mochito-care-14";
import { BoatScene, ButterflyScene, CostumeScene, RainScene } from "@/components/mochito-care-15";
import { GrandScene, PizzaScene, PotteryScene, YogaScene } from "@/components/mochito-care-16";
import { FishingScene, MagicScene, PlanetScene, RobotScene } from "@/components/mochito-care-18";
import { BeesScene, HikeScene, LaundryScene, ParadeScene } from "@/components/mochito-care-19";
import { CarpentryScene, MarshScene, TortillaScene } from "@/components/mochito-care-20";
import { LighthouseScene, MovingScene, PlushScene, RadioScene } from "@/components/mochito-care-21";
import { BikeScene, BirdhouseScene, DanceScene, IceCreamScene } from "@/components/mochito-care-17";
import { BeachScene, ChoresScene, KiteScene, SleepoverScene } from "@/components/mochito-care-8";
import { choresOf } from "@/lib/mochito-extra-6";
import { CleanScene, DaycareScene, TheaterScene, WorkshopScene } from "@/components/mochito-care-7";
import { FairScene, FriendBdayScene, PrizeShelf, TeethScene, TreeScene } from "@/components/mochito-care-6";
import { fairKey, friendBdays, teethDone } from "@/lib/mochito-extra-4";
import { BuddyScene, CampScene, MailScene, SkyShelf, StandScene } from "@/components/mochito-care-5";
import { campKey, letterOf } from "@/lib/mochito-extra-3";
import { BakeScene, DiplomaShelf, RoomScene, SchoolScene, StreetScene, TreasureShelf } from "@/components/mochito-care-4";
import { nextCourse } from "@/lib/mochito-extra-2";
import { daysToParty, groomActive, isWeekend, mochitoParty, partyId, plotGrowth, tripKey } from "@/lib/mochito-extra";
import { AILMENTS, WEATHER, checkupDue, mochitoAilment, rainOutfit, showWeek, weatherOf, type Weather } from "@/lib/mochito-more";
import { TRICK_MOVES } from "@/lib/mochito-moves";
import { sfx } from "@/lib/sfx";
import { cn } from "@/lib/utils";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const pickOf = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

type Tab = "cuidar" | "trucos" | "medallas" | "cosas" | "amigos" | "fotos" | "diario" | "pegatinas";
const TABS: { id: Tab; label: string; icon: typeof Heart }[] = [
  { id: "cuidar", label: "Cuidar", icon: Heart },
  { id: "trucos", label: "Trucos", icon: Wand2 },
  { id: "medallas", label: "Medallas", icon: Award },
  { id: "cosas", label: "Sus cosas", icon: Home },
  { id: "amigos", label: "Amigos", icon: Users },
  { id: "fotos", label: "Fotos", icon: Camera },
  { id: "diario", label: "Diario", icon: BookHeart },
  { id: "pegatinas", label: "Pegatinas", icon: Star },
];

const GAMES: { goto: MochitoGoto; name: string; icon: typeof Bone }[] = [
  { goto: "juego:mochito", name: "Galletas", icon: Cookie },
  { goto: "juego:pelota", name: "Pelota", icon: Dog },
  { goto: "juego:escondidas", name: "Escondidas", icon: Sparkles },
  { goto: "juego:simon", name: "Simón dice", icon: Wand2 },
  { goto: "juego:carrera", name: "Carrera", icon: Footprints },
  { goto: "juego:cocinam", name: "Cocinar", icon: Cookie },
  { goto: "juego:memoriam", name: "Memoria", icon: Sparkles },
  { goto: "juego:hueso", name: "Hueso", icon: Bone },
  { goto: "juego:ritmo", name: "Ritmo", icon: Footprints },
  { goto: "juego:burbujas", name: "Burbujas", icon: Droplets },
  { goto: "juego:loteria", name: "Lotería", icon: Star },
  { goto: "juego:rompecabezas", name: "Rompecabezas", icon: Puzzle },
  { goto: "juego:lluvia", name: "Lluvia", icon: Cookie },
  { goto: "juego:laberinto", name: "Laberinto", icon: Route },
  { goto: "juego:pintar", name: "Pintar", icon: Palette },
  { goto: "juego:pesca", name: "Pesca", icon: Fish },
  { goto: "juego:frisbee", name: "Frisbee", icon: Disc3 },
  { goto: "juego:diferencias", name: "Diferencias", icon: SearchCheck },
  { goto: "juego:sopa", name: "Sopa de letras", icon: Type },
  { goto: "juego:numeros", name: "Por números", icon: Hash },
  { goto: "juego:sombras", name: "Sombras", icon: Layers },
  { goto: "juego:latas", name: "Tumba latas", icon: Cylinder },
  { goto: "juego:bolos", name: "Bolos", icon: TargetIcon },
  { goto: "juego:tren", name: "Tren de huesos", icon: TrainFront },
  { goto: "juego:tambor", name: "Tambores", icon: Drum },
  { goto: "juego:gato", name: "Gato", icon: GridIcon },
  { goto: "juego:ahorcado", name: "La galleta", icon: SpellCheck },
  { goto: "juego:golf", name: "Minigolf", icon: Flag },
  { goto: "juego:torre", name: "Torre", icon: Blocks },
  { goto: "juego:cuatro", name: "Cuatro en línea", icon: Columns4 },
  { goto: "juego:sumas", name: "Sumas", icon: Calculator },
  { goto: "juego:escaleras", name: "Escaleras", icon: Dices },
  { goto: "juego:piedra", name: "Piedra, papel…", icon: ScissorsIcon },
  { goto: "juego:topos", name: "Topos", icon: ShovelIcon },
  { goto: "juego:domino", name: "Dominó", icon: Domino },
  { goto: "juego:damas", name: "Damas", icon: CrownIcon },
  { goto: "juego:huesos", name: "Junta huesos", icon: BoneIcon },
  { goto: "juego:sudoku", name: "Sudoku", icon: Grid2x2 },
  { goto: "juego:cajitas", name: "Cajitas", icon: SquareDot },
  { goto: "juego:barquitos", name: "Barquitos", icon: Ship },
  { goto: "juego:gusanito", name: "Gusanito", icon: Worm },
  { goto: "juego:voltea", name: "Voltea fichas", icon: Contrast },
  { goto: "juego:colores", name: "Colores", icon: Rainbow },
  { goto: "juego:tubos", name: "Tuberías", icon: Waypoints },
  { goto: "juego:dibujo", name: "Dibujo", icon: ImageIcon },
  { goto: "juego:semillas", name: "Semillitas", icon: Bean },
  { goto: "juego:deslizar", name: "Deslizantes", icon: Move },
  { goto: "juego:luces", name: "Luces", icon: Lightbulb },
  { goto: "juego:saltafichas", name: "Salta fichas", icon: CircleDashed },
  { goto: "juego:palitos", name: "Palitos", icon: Minus },
  { goto: "juego:unecolores", name: "Une colores", icon: Spline },
  { goto: "juego:mayormenor", name: "Mayor o menor", icon: ArrowUpDown },
  { goto: "juego:discos", name: "Discos", icon: Disc },
  { goto: "juego:cajas", name: "Cajas", icon: Package },
  { goto: "juego:charcos", name: "Charcos", icon: Droplet },
  { goto: "juego:pelotas", name: "Pelotas", icon: TestTubes },
  { goto: "juego:puentes", name: "Puentes", icon: Network },
  { goto: "juego:juntatres", name: "Junta tres", icon: Candy },
  { goto: "juego:rayo", name: "Rayo de luz", icon: Zap },
  { goto: "juego:magico", name: "Mágico", icon: Sigma },
  { goto: "juego:caballo", name: "Caballo", icon: ChessKnight },
  { goto: "juego:bloques", name: "Bloques", icon: BrickWall },
  { goto: "juego:inunda", name: "Inunda", icon: PaintBucket },
  { goto: "juego:sumadiez", name: "Suma diez", icon: Plus },
  { goto: "juego:quesigue", name: "¿Qué sigue?", icon: Shapes },
  { goto: "juego:figura", name: "Figura", icon: Puzzle },
  { goto: "juego:hora", name: "¿Qué hora es?", icon: Clock },
  { goto: "juego:puntos", name: "Une puntos", icon: PencilLine },
  { goto: "juego:flechas", name: "Flechas", icon: Signpost },
  { goto: "juego:espejo", name: "Espejo", icon: FlipHorizontal2 },
  { goto: "juego:balanza", name: "Balanza", icon: Scale },
  { goto: "juego:rio", name: "Cruza el río", icon: Sailboat },
  { goto: "juego:nova", name: "¿Cuál no va?", icon: SearchX },
  { goto: "juego:letras", name: "Letras", icon: CaseSensitive },
  { goto: "juego:hielo", name: "Hielo", icon: Snowflake },
  { goto: "juego:mapa", name: "Mapa", icon: Earth },
  { goto: "juego:cuenta", name: "Cuenta rápido", icon: Eye },
  { goto: "juego:programa", name: "Programa", icon: Code },
  { goto: "juego:quecambio", name: "¿Qué cambió?", icon: Shuffle },
  { goto: "juego:rimas", name: "Rimas", icon: Music4 },
  { goto: "juego:fracciones", name: "Fracciones", icon: ChartPie },
  { goto: "juego:paga", name: "Paga exacto", icon: Coins },
  { goto: "juego:opuestos", name: "Opuestos", icon: ArrowLeftRight },
  { goto: "juego:calendario", name: "Calendario", icon: CalendarDays },
  { goto: "juego:silabas", name: "Sílabas", icon: Hand },
  { goto: "juego:crucigrama", name: "Crucigrama", icon: CrossIcon },
  { goto: "juego:oracion", name: "Oraciones", icon: TextQuote },
  { goto: "juego:mide", name: "¿Cuánto mide?", icon: Ruler },
  { goto: "juego:encadena", name: "Encadena", icon: Link2 },
  { goto: "juego:grafica", name: "Gráfica", icon: ChartColumn },
  { goto: "juego:grupos", name: "Grupos", icon: Boxes },
  { goto: "juego:restas", name: "Restas", icon: Cookie },
  { goto: "juego:brujula", name: "Brújula", icon: Compass },
  { goto: "juego:adivinanzas", name: "Adivinanzas", icon: CircleQuestionMark },
];

const WEATHER_ICON: Record<Weather, typeof Sun> = { sol: Sun, lluvia: CloudRain, viento: Wind, hojas: Leaf };

function Bar({ label, value, icon: Icon }: { label: string; value: number; icon: typeof Heart }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="flex items-center justify-between gap-1 text-xs font-semibold">
        <span className="flex items-center gap-1 whitespace-nowrap"><Icon className="size-3.5 text-primary" aria-hidden /> {label}</span>
        <span className="hidden tabular-nums text-muted-foreground sm:inline">{value} %</span>
      </p>
      <div className="h-2.5 overflow-hidden rounded-full bg-secondary" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}>
        <div className="h-full rounded-full bg-primary" style={{ width: `${value}%`, transition: "width 400ms cubic-bezier(0.23, 1, 0.32, 1)" }} />
      </div>
    </div>
  );
}

const action = "flex min-h-20 flex-col items-center justify-center gap-1 rounded-3xl border-2 border-border bg-card p-3 text-sm font-semibold transition-[border-color,opacity] duration-150 hover:border-primary active:scale-[0.97] disabled:opacity-50 disabled:hover:border-border";

export function MochitoPanel({ open, onOpenChange, now, news }: { open: boolean; onOpenChange: (o: boolean) => void; now: number; news: MochitoNews[] }) {
  const { profile } = useProfile();
  const g = useGame();
  const reduce = useReducedMotion();
  const care = profile.mochito_care ?? {};
  const stats = { ...EMPTY_STATS, ...profile.mochito_stats };
  const tricks = profile.mochito_tricks ?? [];
  const lvl = mochitoLevel(stats.xp);
  const state = mochitoState(care, now);
  const [tab, setTab] = useState<Tab>("cuidar");
  const [line, setLine] = useState<string | null>(null);
  const [hearts, setHearts] = useState(0);
  const [move, setMove] = useState<{ id: string; n: number } | null>(null);
  const [practice, setPractice] = useState<Record<string, number>>({});
  const [games, setGames] = useState(false);
  const [bath, setBath] = useState(false);
  const [scene, setScene] = useState<"vet" | "story" | "show" | "garden" | "salon" | "trip" | "party" | "room" | "street" | "school" | "bake" | "buddy" | "mail" | "camp" | "stand" | "teeth" | "tree" | "fair" | "fbday" | "daycare" | "theater" | "clean" | "workshop" | "kite" | "beach" | "sleep" | "chores" | "market" | "dig" | "picnic" | "derby" | "farm" | "night" | "pool" | "carwash" | "zoo" | "cinema" | "fire" | "balloon" | "library" | "museum" | "aquarium" | "snow" | "shop" | "train" | "music" | "fort" | "circus" | "science" | "mural" | "agility" | "boat" | "rain" | "butterfly" | "costume" | "grand" | "pottery" | "pizza" | "yoga" | "icecream" | "bike" | "dance" | "birdhouse" | "magic" | "robot" | "fishing" | "planet" | "hike" | "laundry" | "parade" | "bees" | "carpentry" | "marsh" | "tortilla" | "lighthouse" | "plushie" | "moving" | "radio" | "dreams" | null>(null);
  const [walk, setWalk] = useState<{ phase: "going" | "done"; find?: Awaited<ReturnType<typeof mochitoWalk>> } | null>(null);
  const walkRef = useRef<{ arrived: boolean; find?: Awaited<ReturnType<typeof mochitoWalk>> }>({ arrived: false });
  const did = useMochitoDid(open ? now : 0);
  const ctx = { now, birthday: profile.birthday, did };
  const bday = mochitoBirthday(stats.days, now);
  const festive = festiveOf(now, !!bday?.isToday);
  const sleeping = isNight(now);
  const greet = isMorning(now) && profile.mochito_greet !== dayKey(now);
  const ailment = mochitoAilment(now, care.vet);
  const vetDue = !!ailment || checkupDue(care.vet, now);
  const weather = weatherOf(now);
  const WeatherIcon = WEATHER_ICON[weather];
  const showDone = profile.mochito_show?.week === showWeek(now);
  const groom = groomActive(profile.mochito_groom, now) ? profile.mochito_groom : null;
  const party = mochitoParty(stats.days, now);
  const partyDone = g.events.some((e) => e.id === partyId(now));
  const tripReady = isWeekend(now) && profile.mochito_trips?.last !== tripKey(now);
  const thirsty = (profile.mochito_garden ?? []).some((p) => p && !plotGrowth(p, now).ready && !plotGrowth(p, now).wateredToday);
  const ripe = (profile.mochito_garden ?? []).some((p) => p && plotGrowth(p, now).ready);
  const met = friendsOf(profile.mochito_friends);
  const said = line ?? (bday?.isToday ? MOCHITO_BDAY_LINES[now % MOCHITO_BDAY_LINES.length] : sleeping ? sleepyLine(0) : ailment ? AILMENTS[ailment].says : news[0]?.text ?? mochitoSays(state.mood, new Date(now).getHours(), (now % 997) / 997, ctx));
  const [gifting, setGifting] = useState<{ coins: number; streak: number; bonus: number } | null>(null);
  const [react, setReact] = useState<{ a: RigAction; n: number } | null>(null);
  const act = (a: RigAction) => setReact((r) => ({ a, n: (r?.n ?? 0) + 1 }));
  const hour = new Date(now).getHours();
  const rigMood: RigMood = ailment || state.mood === "hambre" ? "triste" : state.mood === "sucio" ? "apenado" : state.mood === "aburrido" ? "preocupado" : hour === 21 ? "cansado" : state.mood === "feliz" ? "feliz" : "neutral";
  useEffect(() => {
    if (!open) return;
    if (bday?.isToday) void claimBirthday().then((age) => { if (age) { sfx("success"); setLine(`¡Hoy cumplo ${age} ${age === 1 ? "año" : "años"}! Gracias por cuidarme. Te dejé un regalo: ${BIRTHDAY_GIFT.coins} monedas.`); } });
    else if (greet) void markGreeted().then(() => setLine(morningLine(now)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const said: Record<string, string[]> = {
      oreja: ["¡Jiji, me haces cosquillas en la oreja!", "Mis orejas son muy suavecitas, ¿verdad?", "¿Me rascas detrás de la oreja? Ahí me gusta."],
      nariz: ["A… a… ¡ACHÚ! Perdón, me hiciste cosquillas en la nariz.", "¡ACHÚ! Uy, ¿te salpiqué?", "¡Mi nariz! A… ¡achú! Jaja."],
      panza: ["¡Jajaja! ¡La panza no, que me da risa!", "¡Más, más! Mira cómo pataleo.", "Rascarme la panza es lo mejor del mundo."],
      pata: ["¡Choca esos cinco!", "¡Pata arriba! Somos un gran equipo.", "¿Quieres mi pata? ¡Aquí está!"],
      cola: ["¡Mi cola! No la puedo parar de mover.", "¡Uy! ¿Quién me tocó la cola? Jaja.", "Mira qué rápido la muevo cuando estoy feliz."],
      cargar: ["¡Uuuy, qué alto! Me encanta que me cargues.", "¡Arriba! Desde aquí se ve todo.", "Ay, qué abrazo tan rico."],
    };
    const on = (e: Event) => {
      const z = (e as CustomEvent<string>).detail;
      if (!said[z]) return;
      if (isNight(Date.now())) { setLine(sleepyLine(1)); return; }
      setLine(pickOf(said[z]));
      sfx("click");
    };
    window.addEventListener("mochito:toque", on);
    return () => window.removeEventListener("mochito:toque", on);
  }, [open]);
  async function gift() {
    const r = await openDailyGift();
    if (!r) return;
    sfx("cash");
    act("sorpresa");
    setGifting(r);
    setLine(r.bonus ? `¡Racha de ${r.streak} días! Te traje un regalo especial: ${r.coins} monedas.` : `¡Toma! Te guardé ${r.coins} monedas. ${r.streak === 1 ? "Mañana vuelve por otro." : `Llevamos ${r.streak} días seguidos.`}`);
  }

  async function after(kind: Parameters<typeof mochitoDo>[0], extra?: { trick?: string }) {
    const r = await mochitoDo(kind, extra);
    if (r.after > r.before || r.medals.length) act("orgullo");
    if (r.after > r.before) { sfx("success"); setLine(`${pickOf(LEVEL_UP)} Ya soy nivel ${r.after}.${TRICKS.some((t) => t.level === r.after) ? " ¡Y puedo aprender un truco nuevo!" : ""}`); }
    else if (r.medals.length) { sfx("success"); setLine(`${pickOf(MEDAL_WON)} Es «${r.medals[0]}».`); }
    if (r.sticker) setLine((l) => `${l ?? ""} ¡Y me gané la pegatina «${r.sticker!.name}»!`.trim());
    if (r.wear.length) { sfx("success"); setLine((l) => `${l ?? ""} ¡Y gané ropa nueva: ${r.wear.join(", ")}! Está en el vestuario.`.trim()); }
  }
  function pet() {
    setHearts((n) => n + 1);
    act("alegria");
    sfx("success");
    setLine(isNight(Date.now()) ? sleepyLine(hearts + 1) : pickOf(actionLine.petted));
    void after("pet");
  }
  function feed() {
    if (mochitoState(care, Date.now()).full) { setLine(pickOf(actionLine.full)); return; }
    sfx("coin");
    act("saltar");
    setLine(pickOf(actionLine.fed));
    void after("treat");
  }
  function talk() { setLine(mochitoSays(state.mood, new Date().getHours(), Math.random(), { ...ctx, now: Date.now() })); sfx("click"); }
  async function goWalk() {
    walkRef.current = { arrived: false };
    setWalk({ phase: "going" });
    setLine(pickOf(WALK_GO));
    sfx("door");
    const find = await mochitoWalk();
    walkRef.current.find = find;
    setWalk((w) => (w ? { ...w, find } : w));
    if (walkRef.current.arrived) tell(find);
  }
  function arrive() {
    walkRef.current.arrived = true;
    setWalk((w) => (w ? { ...w, phase: "done" } : w));
    if (walkRef.current.find) tell(walkRef.current.find);
  }
  function tell(find: WalkFind & { medals?: string[]; levelUp?: number; friend?: Friend | null; met?: number }) {
    sfx(find.kind === "coins" ? "coin" : "success");
    const friend = find.friend ? (find.met === FRIEND_AT ? ` ¡Y me encontré a ${find.friend.name} otra vez! Ahora somos amigos.` : (find.met ?? 0) > FRIEND_AT ? ` Jugué con mi amigo ${find.friend.name}.` : ` Conocí a ${find.friend.name}. Me dijo: «${find.friend.says}»`) : "";
    setLine(`${find.text}${friend}${find.levelUp ? ` ¡Y subí al nivel ${find.levelUp}!` : find.medals?.length ? ` ¡Y gané la medalla «${find.medals[0]}»!` : ""}`);
  }
  async function finishBath() {
    sfx("success");
    setLine(pickOf(["¡Rechinando de limpio! Huelo a jabón de coco.", "¡Qué rico baño! Ahora estoy suavecito.", "Ya no tengo lodo. ¡Mira cómo brillo!", "Gracias por bañarme. Me siento nuevo."]));
    const r = await mochitoDo("bath");
    if (r.after > r.before) setLine(`${pickOf(LEVEL_UP)} Ya soy nivel ${r.after}.`);
    else if (r.medals.length) setLine(`${pickOf(MEDAL_WON)} Es «${r.medals[0]}».`);
  }
  function doTrick(id: string) {
    const t = TRICKS.find((x) => x.id === id)!;
    setMove({ id, n: (move?.n ?? 0) + 1 });
    sfx("click");
    setLine(pickOf([t.says, t.says, t.says, ...TRICK_DONE]));
  }
  function teach(id: string) {
    const n = (practice[id] ?? 0) + 1;
    setPractice({ ...practice, [id]: n });
    setMove({ id, n: (move?.n ?? 0) + 1 });
    if (n < TEACH_TRIES) { sfx("click"); setLine(n === 1 ? "Mmm… ¿así? Otra vez, despacito." : "¡Casi! Una vez más y me sale."); return; }
    sfx("success");
    setLine(`¡Aprendí a ${TRICKS.find((x) => x.id === id)!.name.toLowerCase()}! Dame una galleta, ¿sí?`);
    void after("trick", { trick: id });
  }

  const walked = walkedToday(stats, now) && !walk;
  const medalsHave = new Set(earnedMedals(medalInputOf(profile)).map((m) => m.id));
  const moving = move ? TRICK_MOVES[move.id] : null;

  return (
    <Sheet open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) { setLine(null); setGames(false); setWalk(null); setBath(false); setScene(null); setGifting(null); setTab("cuidar"); } }}>
      <SheetContent side="bottom" className="mx-auto max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-[2rem] p-5 pb-8">
        <SheetHeader className="p-0">
          <SheetTitle className="font-heading text-2xl">Mochito · Nivel {lvl.level}</SheetTitle>
          <SheetDescription className="text-sm">Está <span className="font-semibold text-foreground">{MOOD_LABEL[state.mood].toLowerCase()}</span>. Cuídalo, enséñale trucos y sácalo a pasear.</SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-1">
          <div className="h-2 overflow-hidden rounded-full bg-secondary" role="progressbar" aria-label={`Nivel ${lvl.level}`} aria-valuemin={0} aria-valuemax={lvl.need || 1} aria-valuenow={lvl.max ? lvl.need : lvl.have}>
            <div className="h-full rounded-full bg-[var(--gold)]" style={{ width: lvl.max ? "100%" : `${Math.round((lvl.have / lvl.need) * 100)}%`, transition: "width 400ms cubic-bezier(0.23, 1, 0.32, 1)" }} />
          </div>
          <p className="text-xs text-muted-foreground">{lvl.max ? "¡Nivel máximo! Mochito es un campeón." : `Le faltan ${lvl.need - lvl.have} puntos para el nivel ${lvl.level + 1}.`}</p>
        </div>

        <div className={cn("relative flex items-end gap-6 rounded-3xl p-3 pl-14 transition-[background-color] duration-500", sleeping && "bg-[#26244a] text-white")}>
          {sleeping && <Moon className="absolute right-4 top-3 size-6 fill-amber-200 text-amber-200" aria-hidden />}
          {bday?.isToday && <Cake className="absolute bottom-3 left-3 size-9 text-primary" aria-label="Pastel de cumpleaños" />}
          <button type="button" onClick={pet} aria-label="Acariciar a Mochito" className="relative h-32 shrink-0 cursor-pointer rounded-3xl active:scale-[0.97]">
            <MochitoHome home={profile.mochito_home}>
              <motion.span
                key={move ? `${move.id}-${move.n}` : "quieto"}
                className="relative block h-full"
                style={{ transformOrigin: "50% 100%" }}
                initial={false}
                animate={moving && !reduce ? { transform: moving } : undefined}
                transition={{ duration: move?.id === "bailar" ? 1.4 : 0.9, ease: EASE_OUT }}
              >
                <MochitoFigure outfit={profile.mochito_outfit} festive={festive} groom={groom} sleeping={sleeping} mood={rigMood} action={react?.a ?? "saludar"} actionKey={react?.n ?? 0}>{care.muddy && <Mud />}</MochitoFigure>
              </motion.span>
            </MochitoHome>
            {hearts > 0 && (
              <motion.span
                key={hearts}
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-2 text-primary"
                initial={{ opacity: 1, transform: "translate(-50%, 0px) scale(0.95)" }}
                animate={{ opacity: 0, transform: "translate(-50%, -40px) scale(1.2)" }}
                transition={{ duration: reduce ? 0.4 : 0.8, ease: EASE_OUT }}
              >
                <Heart className="size-7 fill-current" />
              </motion.span>
            )}
          </button>
          <p aria-live="polite" className="mb-6 min-w-0 flex-1 rounded-3xl rounded-bl-md bg-secondary px-4 py-3 text-base leading-snug text-pretty text-foreground">{said}</p>
        </div>

        <div role="tablist" aria-label="Rincón de Mochito" className="grid grid-cols-4 gap-1 rounded-[1.75rem] bg-secondary p-1 sm:grid-cols-8">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => { setTab(t.id); sfx("click"); }} className={cn("flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-3xl px-1 text-[11px] font-semibold leading-tight transition-[background-color,color] duration-150 active:scale-[0.97] sm:text-xs", tab === t.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground")}>
                <Icon className="size-4 shrink-0" aria-hidden /> <span className="whitespace-nowrap">{t.label}</span>
              </button>
            );
          })}
        </div>

        {tab === "cuidar" && (
          <div role="tabpanel" className="flex flex-col gap-4">
            {scene === "lighthouse" ? (
              <LighthouseScene day={dayKey(now)} house={profile.mochito_lighthouse} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "plushie" ? (
              <PlushScene day={dayKey(now)} hospital={profile.mochito_plushie} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "moving" ? (
              <MovingScene day={dayKey(now)} moving={profile.mochito_moving} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "radio" ? (
              <RadioScene day={dayKey(now)} radio={profile.mochito_radio} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "carpentry" ? (
              <CarpentryScene day={dayKey(now)} shop={profile.mochito_carpentry} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "marsh" ? (
              <MarshScene day={dayKey(now)} marsh={profile.mochito_marsh} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "tortilla" ? (
              <TortillaScene day={dayKey(now)} shop={profile.mochito_tortilla} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "hike" ? (
              <HikeScene day={dayKey(now)} hike={profile.mochito_hike} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "laundry" ? (
              <LaundryScene day={dayKey(now)} laundry={profile.mochito_laundry} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "parade" ? (
              <ParadeScene day={dayKey(now)} parade={profile.mochito_parade} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "bees" ? (
              <BeesScene day={dayKey(now)} bees={profile.mochito_bees} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "magic" ? (
              <MagicScene day={dayKey(now)} magic={profile.mochito_magic} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "robot" ? (
              <RobotScene day={dayKey(now)} shop={profile.mochito_robot} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "fishing" ? (
              <FishingScene day={dayKey(now)} fishing={profile.mochito_fishing} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "planet" ? (
              <PlanetScene day={dayKey(now)} planet={profile.mochito_planet} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "icecream" ? (
              <IceCreamScene day={dayKey(now)} shop={profile.mochito_icecream} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "bike" ? (
              <BikeScene day={dayKey(now)} bike={profile.mochito_bike} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "dance" ? (
              <DanceScene day={dayKey(now)} dance={profile.mochito_dance} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "birdhouse" ? (
              <BirdhouseScene day={dayKey(now)} house={profile.mochito_birdhouse} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "grand" ? (
              <GrandScene day={dayKey(now)} grand={profile.mochito_grand} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "pottery" ? (
              <PotteryScene day={dayKey(now)} pottery={profile.mochito_pottery} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "pizza" ? (
              <PizzaScene day={dayKey(now)} pizza={profile.mochito_pizza} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "yoga" ? (
              <YogaScene day={dayKey(now)} yoga={profile.mochito_yoga} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "boat" ? (
              <BoatScene day={dayKey(now)} boat={profile.mochito_boat} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "rain" ? (
              <RainScene day={dayKey(now)} rain={profile.mochito_rain} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "butterfly" ? (
              <ButterflyScene day={dayKey(now)} garden={profile.mochito_butterfly} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "costume" ? (
              <CostumeScene day={dayKey(now)} costume={profile.mochito_costume} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "circus" ? (
              <CircusScene day={dayKey(now)} done={profile.mochito_circus?.last === dayKey(now)} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "science" ? (
              <ScienceScene day={dayKey(now)} science={profile.mochito_science} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "mural" ? (
              <MuralScene day={dayKey(now)} mural={profile.mochito_mural} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "agility" ? (
              <AgilityScene day={dayKey(now)} agility={profile.mochito_agility} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "shop" ? (
              <ShopScene day={dayKey(now)} shop={profile.mochito_shop} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "train" ? (
              <TrainScene day={dayKey(now)} train={profile.mochito_train} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "music" ? (
              <MusicScene day={dayKey(now)} music={profile.mochito_music} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "fort" ? (
              <FortScene day={dayKey(now)} done={profile.mochito_fort?.last === dayKey(now)} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "library" ? (
              <LibraryScene day={dayKey(now)} library={profile.mochito_library} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "museum" ? (
              <MuseumScene day={dayKey(now)} museum={profile.mochito_museum} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "aquarium" ? (
              <AquariumScene day={dayKey(now)} aquarium={profile.mochito_aquarium} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "snow" ? (
              <SnowScene day={dayKey(now)} done={profile.mochito_snow?.last === dayKey(now)} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "zoo" ? (
              <ZooScene day={dayKey(now)} zoo={profile.mochito_zoo} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "cinema" ? (
              <CinemaScene day={dayKey(now)} done={profile.mochito_cinema?.last === dayKey(now)} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "fire" ? (
              <FireScene day={dayKey(now)} done={profile.mochito_fire?.last === dayKey(now)} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "balloon" ? (
              <BalloonScene day={dayKey(now)} balloon={profile.mochito_balloon} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "farm" ? (
              <FarmScene day={dayKey(now)} done={profile.mochito_farm?.last === dayKey(now)} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "night" ? (
              <NightScene day={dayKey(now)} now={now} sky={profile.mochito_sky} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "pool" ? (
              <PoolScene day={dayKey(now)} pool={profile.mochito_pool} look={{ outfit: profile.mochito_outfit, groom }} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "carwash" ? (
              <CarWashScene day={dayKey(now)} done={profile.mochito_carwash?.last === dayKey(now)} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "market" ? (
              <MarketScene day={dayKey(now)} done={profile.mochito_market?.last === dayKey(now)} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "dig" ? (
              <DigScene day={dayKey(now)} dig={profile.mochito_dig} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "picnic" ? (
              <PicnicScene day={dayKey(now)} done={profile.mochito_picnic?.last === dayKey(now)} friends={met} look={{ outfit: profile.mochito_outfit, groom }} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "derby" ? (
              <DerbyScene week={campKey(now)} derby={profile.mochito_derby} friendIds={met.map((f) => f.id)} look={{ outfit: profile.mochito_outfit, groom }} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "kite" ? (
              <KiteScene day={dayKey(now)} kite={profile.mochito_kite} look={{ outfit: profile.mochito_outfit, groom }} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "beach" ? (
              <BeachScene day={dayKey(now)} beach={profile.mochito_beach} look={{ outfit: profile.mochito_outfit, groom }} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "sleep" ? (
              <SleepoverScene done={profile.mochito_sleep?.last === dayKey(now)} friends={met} look={{ outfit: profile.mochito_outfit, groom }} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "chores" ? (
              <ChoresScene day={dayKey(now)} chores={profile.mochito_chores} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "daycare" ? (
              <DaycareScene day={dayKey(now)} done={profile.mochito_daycare?.last === dayKey(now)} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "theater" ? (
              <TheaterScene theater={profile.mochito_theater} friends={met} buddyName={profile.mochito_buddy?.name} buddyKind={profile.mochito_buddy?.kind} look={{ outfit: profile.mochito_outfit, groom }} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "clean" ? (
              <CleanScene day={dayKey(now)} done={profile.mochito_clean?.last === dayKey(now)} look={{ outfit: profile.mochito_outfit, groom }} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "workshop" ? (
              <WorkshopScene day={dayKey(now)} done={profile.mochito_workshop?.last === dayKey(now)} friendIds={met.map((f) => f.id)} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "teeth" ? (
              <TeethScene teeth={profile.mochito_teeth} now={now} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "tree" ? (
              <TreeScene tree={profile.mochito_tree} today={dayKey(now)} look={{ outfit: profile.mochito_outfit, groom }} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "fair" ? (
              <FairScene fair={profile.mochito_fair} now={now} look={{ outfit: profile.mochito_outfit, groom }} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "fbday" ? (
              <FriendBdayScene now={now} done={profile.mochito_fbdays} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "buddy" ? (
              <BuddyScene buddy={profile.mochito_buddy} now={now} look={{ outfit: profile.mochito_outfit, groom }} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "dreams" ? (
              <DreamsScene now={now} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "mail" ? (
              <MailScene day={dayKey(now)} mail={profile.mochito_mail} friendIds={met.map((f) => f.id)} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "camp" ? (
              <CampScene camp={profile.mochito_camp} now={now} look={{ outfit: profile.mochito_outfit, groom }} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "stand" ? (
              <StandScene day={dayKey(now)} done={profile.mochito_stand?.last === dayKey(now)} look={{ outfit: profile.mochito_outfit, groom }} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "room" ? (
              <RoomScene room={profile.mochito_room} home={profile.mochito_home} coins={g.coins} owned={new Set(g.events.map((e) => e.id))} look={{ outfit: profile.mochito_outfit, groom }} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "street" ? (
              <StreetScene day={dayKey(now)} done={profile.mochito_street === dayKey(now)} look={{ outfit: profile.mochito_outfit, groom }} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "school" ? (
              <SchoolScene school={profile.mochito_school} level={lvl.level} today={dayKey(now)} look={{ outfit: profile.mochito_outfit, groom }} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "bake" ? (
              <BakeScene jar={profile.mochito_jar} level={lvl.level} friends={met} look={{ outfit: profile.mochito_outfit, groom }} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "garden" ? (
              <GardenScene now={now} garden={profile.mochito_garden} basket={profile.mochito_basket} level={lvl.level} friends={met} outfit={profile.mochito_outfit} groom={groom} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "salon" ? (
              <SalonScene outfit={profile.mochito_outfit} groom={groom} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "trip" ? (
              <TripScene now={now} trips={profile.mochito_trips} outfit={profile.mochito_outfit} groom={groom} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "party" ? (
              <PartyScene party={party} nextIn={daysToParty(stats.days, now)} done={partyDone} friends={met} outfit={profile.mochito_outfit} groom={groom} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "vet" ? (
              <VetScene ailment={ailment} outfit={profile.mochito_outfit} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "story" ? (
              <StoryScene now={now} read={profile.mochito_stories} toy={profile.mochito_home?.toy} outfit={profile.mochito_outfit} onLine={setLine} onClose={() => setScene(null)} />
            ) : scene === "show" ? (
              <ShowScene now={now} outfit={profile.mochito_outfit} groom={groom} tricks={tricks} clean={state.clean} love={state.love} metFriends={friendsOf(profile.mochito_friends).map((f) => f.id)} result={profile.mochito_show} onLine={setLine} onClose={() => setScene(null)} />
            ) : bath ? (
              <BathScene reduce={!!reduce} muddy={!!care.muddy} outfit={profile.mochito_outfit} onStep={(t) => setLine(t)} onDone={() => void finishBath()} onClose={() => setBath(false)} />
            ) : walk ? (
              <WalkScene reduce={!!reduce} weather={weather} find={walk.phase === "done" ? walk.find : undefined} outfit={weather === "lluvia" ? rainOutfit(profile.mochito_outfit) : profile.mochito_outfit} house={profile.mochito_house} onArrive={arrive} onClose={() => setWalk(null)} />
            ) : (
              <>
                {ailment && !sleeping && (
                  <button type="button" onClick={() => { setScene("vet"); sfx("click"); setLine("¿Vamos con la doctora Pimienta? Me porto bien, prometido."); }} className="flex min-h-14 items-center gap-3 rounded-3xl border-2 border-destructive/40 bg-destructive/10 p-3 text-left active:scale-[0.97]">
                    <Stethoscope className="size-6 shrink-0 text-destructive" aria-hidden />
                    <span className="min-w-0 flex-1 text-sm"><span className="block font-semibold">Mochito no se siente bien: {AILMENTS[ailment].name.toLowerCase()}</span><span className="text-muted-foreground">Llévalo al veterinario y se cura enseguida.</span></span>
                  </button>
                )}
                <MissionsCard missions={missionsFor(now)} stats={profile.mochito_stats} now={now} did={new Set([...(did ?? []), ...(did?.includes("earned") ? ["spent"] : []), ...(giftOpened(profile.mochito_gift, now) ? ["gift"] : [])])} claimed={g.events.some((e) => e.id === missionsEventId(now))} onClaim={() => void claimMissions().then((ok) => { if (ok) { sfx("cash"); setLine(`¡Cumplimos las misiones! Te ganaste ${MISSIONS_REWARD.coins} monedas y yo subí un poquito.`); } })} />
                <GiftCard opened={giftOpened(profile.mochito_gift, now) && !gifting} gifting={gifting} streakNext={nextStreak(profile.mochito_gift, now)} streakNow={profile.mochito_gift?.streak ?? 0} onOpen={() => void gift()} reduce={!!reduce} />
                <p className="flex items-center gap-2 rounded-3xl bg-secondary/60 px-4 py-2 text-xs font-semibold"><WeatherIcon className="size-4 shrink-0 text-primary" aria-hidden /> {WEATHER[weather].today}</p>
                <div className="grid grid-cols-2 gap-3 rounded-3xl bg-secondary/60 p-3 sm:grid-cols-4">
                  <Bar label="Barriga" value={state.belly} icon={Bone} />
                  <Bar label="Cariño" value={state.love} icon={Heart} />
                  <Bar label="Diversión" value={state.fun} icon={Gamepad2} />
                  <Bar label="Limpieza" value={state.clean} icon={Droplets} />
                </div>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  <button type="button" className={action} onClick={pet}><Hand className="size-6 text-primary" aria-hidden /> Acariciar</button>
                  <button type="button" className={action} onClick={feed}><Cookie className="size-6 text-primary" aria-hidden /> Galleta</button>
                  <button type="button" className={action} onClick={() => { setBath(true); setLine(care.muddy ? "¡Sí! Quítame este lodo, por favor." : "¿Baño con burbujas? ¡Me encanta!"); sfx("click"); }}><Bath className="size-6 text-primary" aria-hidden /> Bañar</button>
                  <button type="button" className={action} disabled={walked} onClick={() => void goWalk()} title={walked ? "Ya paseó hoy. Mañana sale otra vez." : undefined}>
                    <Footprints className="size-6 text-primary" aria-hidden /> {walked ? "Mañana otra vez" : "Pasear"}
                  </button>
                  <button type="button" className={cn(action, games && "border-primary")} aria-expanded={games} onClick={() => { if (!games) act("reverencia"); setGames((v) => !v); }}><Gamepad2 className="size-6 text-primary" aria-hidden /> Jugar</button>
                  <Link href="/vestuario" className={action} onClick={() => { goTo("vestir"); onOpenChange(false); }}><Shirt className="size-6 text-primary" aria-hidden /> Vestir</Link>
                  <button type="button" className={cn(action, ailment && "border-destructive/50")} onClick={() => { setScene("vet"); sfx("click"); setLine(ailment ? "Sí, vamos. Me siento malito." : "¿Mi chequeo? Está bien, pero me das premio después."); }}>
                    <Stethoscope className="size-6 text-primary" aria-hidden /> {ailment ? "Al veterinario" : vetDue ? "Su chequeo" : "Veterinario"}
                  </button>
                  <button type="button" className={cn(action, sleeping && "border-primary")} onClick={() => { setScene("story"); sfx("click"); }}><BookOpen className="size-6 text-primary" aria-hidden /> Cuento</button>
                  <button type="button" className={action} onClick={() => { setScene("show"); sfx("click"); setLine(showDone ? "Ya concursamos esta semana. ¿Viste mi listón?" : "¿Un concurso? ¡Quiero el listón azul!"); }}>
                    <Trophy className="size-6 text-primary" aria-hidden /> {showDone ? "Su listón" : "Concurso"}
                  </button>
                  <button type="button" className={cn(action, (thirsty || ripe) && "border-primary")} onClick={() => { setScene("garden"); sfx("click"); setLine(ripe ? "¡Ya creció algo en el jardín! Vamos a cosechar." : thirsty ? "Las plantitas tienen sed. ¿Las regamos?" : "¿Vamos al jardín? Yo escarbo, tú siembras."); }}>
                    <Sprout className="size-6 text-primary" aria-hidden /> {ripe ? "¡A cosechar!" : thirsty ? "Regar" : "Jardín"}
                  </button>
                  <button type="button" className={action} onClick={() => { setScene("salon"); sfx("click"); setLine(groom ? "¿Otro peinado? ¡Sí! Me gusta estar guapo." : "¿Peluquería? Me porto bien si no me jalas."); }}><Scissors className="size-6 text-primary" aria-hidden /> Peluquería</button>
                  <button type="button" className={cn(action, tripReady && "border-primary")} onClick={() => { setScene("trip"); sfx("click"); setLine(tripReady ? "¡Es fin de semana! ¿Nos vamos de viaje?" : "Los viajes son el fin de semana. ¿Vemos mis recuerdos?"); }}><Luggage className="size-6 text-primary" aria-hidden /> {tripReady ? "¡De viaje!" : "Viajes"}</button>
                  <button type="button" className={cn(action, party && !partyDone && "border-primary")} onClick={() => { setScene("party"); sfx("click"); if (party && !partyDone) setLine("¡Es mi fiesta! ¿Me ayudas a decorar?"); }}><PartyPopper className="size-6 text-primary" aria-hidden /> {party && !partyDone ? "¡Su fiesta!" : "Fiesta"}</button>
                  <button type="button" className={action} onClick={() => { setScene("room"); sfx("click"); setLine("¿Me ayudas a arreglar mi cuarto? Quiero que quede bonito."); }}><Armchair className="size-6 text-primary" aria-hidden /> Su cuarto</button>
                  <button type="button" className={cn(action, profile.mochito_street !== dayKey(now) && "border-primary")} onClick={() => { setScene("street"); sfx("click"); setLine(profile.mochito_street === dayKey(now) ? "Ya dimos la vuelta a la colonia hoy. ¿Mañana otra?" : "¿Me pones la correa? ¡Quiero saludar a los vecinos!"); }}><MapIcon className="size-6 text-primary" aria-hidden /> {profile.mochito_street === dayKey(now) ? "Mañana, la colonia" : "Por la colonia"}</button>
                  <button type="button" className={cn(action, profile.mochito_school?.last !== dayKey(now) && nextCourse(profile.mochito_school, lvl.level) && "border-primary")} onClick={() => { setScene("school"); sfx("click"); setLine("¿A la escuela? Llevo mi lonchera… digo, mi hueso."); }}><GraduationCap className="size-6 text-primary" aria-hidden /> Escuela</button>
                  <button type="button" className={action} onClick={() => { setScene("bake"); sfx("click"); setLine("¿Galletas para mí? ¡Yo te ayudo a probarlas!"); }}><ChefHat className="size-6 text-primary" aria-hidden /> Hornear premios</button>
                  <button type="button" className={cn(action, profile.mochito_buddy && (profile.mochito_buddy.fed !== dayKey(now) || profile.mochito_buddy.played !== dayKey(now)) && "border-primary")} onClick={() => { setScene("buddy"); sfx("click"); setLine(profile.mochito_buddy ? `¿Vamos a ver a ${profile.mochito_buddy.name}?` : "¿Me adoptas un hermanito? ¡Prometo compartir mi cama!"); }}><Cat className="size-6 text-primary" aria-hidden /> {profile.mochito_buddy?.name ?? "Su mascota"}</button>
                  <button type="button" className={cn(action, (() => { const l = letterOf(dayKey(now), (met.length ? met : FRIENDS_ALL).map((f) => f.id)); return l && profile.mochito_mail?.[l.id]?.reply === undefined; })() && "border-primary")} onClick={() => { setScene("mail"); sfx("click"); }}><MailIcon className="size-6 text-primary" aria-hidden /> Buzón</button>
                  <button type="button" className={cn(action, dreamsPending(now, profile.mochito_dreams, profile.mochito_letters) && "border-primary")} onClick={() => { setScene("dreams"); sfx("click"); setLine(isMorning(now) ? "¡Buenos días! Anoche soñé algo bonito." : "Te dejé algo escrito. ¿Lo quieres ver?"); }}><Moon className="size-6 text-primary" aria-hidden /> Sueños y cartas</button>
                  <button type="button" className={cn(action, profile.mochito_camp?.last !== campKey(now) && "border-primary")} onClick={() => { setScene("camp"); sfx("click"); setLine(profile.mochito_camp?.last === campKey(now) ? "Ya acampamos esta semana. ¿Vemos las estrellas que descubrimos?" : "¿Acampamos? ¡Yo llevo la linterna!"); }}><Tent className="size-6 text-primary" aria-hidden /> Acampar</button>
                  <button type="button" className={cn(action, profile.mochito_stand?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("stand"); sfx("click"); setLine(profile.mochito_stand?.last === dayKey(now) ? "Hoy ya vendimos todo. ¡Mañana más!" : "¡A abrir el puesto! ¿Quién quiere limonada?"); }}><GlassWater className="size-6 text-primary" aria-hidden /> Limonada</button>
                  <button type="button" className={cn(action, !teethDone(profile.mochito_teeth, now) && "border-primary")} onClick={() => { setScene("teeth"); sfx("click"); setLine(teethDone(profile.mochito_teeth, now) ? "Ya tengo los dientes limpios. ¡Mira qué brillo!" : "¿Dientes? Bueno… pero que la pasta sepa a pollito."); }}><Smile className="size-6 text-primary" aria-hidden /> Dientes</button>
                  <button type="button" className={cn(action, profile.mochito_tree?.gathered !== dayKey(now) && (profile.mochito_tree?.built ?? []).length < 7 && "border-primary")} onClick={() => { setScene("tree"); sfx("click"); setLine("¡Nuestra casita del árbol! ¿Qué construimos hoy?"); }}><TreeDeciduous className="size-6 text-primary" aria-hidden /> Casita del árbol</button>
                  <button type="button" className={cn(action, profile.mochito_fair?.last !== fairKey(now) && "border-primary")} onClick={() => { setScene("fair"); sfx("click"); setLine(profile.mochito_fair?.last === fairKey(now) ? "La feria ya se fue. Regresa el mes que viene." : "¡Llegó la feria! ¿Nos subimos a la rueda?"); }}><FerrisWheel className="size-6 text-primary" aria-hidden /> {profile.mochito_fair?.last === fairKey(now) ? "Feria" : "¡La feria!"}</button>
                  <button type="button" className={cn(action, friendBdays(now, profile.mochito_fbdays).length > 0 && "border-primary")} onClick={() => { setScene("fbday"); sfx("click"); setLine(friendBdays(now, profile.mochito_fbdays).length ? "¡Hoy es cumpleaños de un amigo! Hay que llevarle regalo." : "¿Vemos cuándo cumplen años mis amigos?"); }}><CakeIcon className="size-6 text-primary" aria-hidden /> Cumpleaños</button>
                  <button type="button" className={cn(action, profile.mochito_daycare?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("daycare"); sfx("click"); setLine(profile.mochito_daycare?.last === dayKey(now) ? "Ya cuidamos cachorritos hoy. ¡Qué cansado y qué bonito!" : "¡Llegaron los cachorritos de los vecinos! ¿Me ayudas a cuidarlos?"); }}><Baby className="size-6 text-primary" aria-hidden /> Guardería</button>
                  <button type="button" className={action} onClick={() => { setScene("theater"); sfx("click"); setLine("¿Hacemos una obra de títeres? ¡Yo quiero ser el héroe!"); }}><Drama className="size-6 text-primary" aria-hidden /> Teatro</button>
                  <button type="button" className={cn(action, profile.mochito_clean?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("clean"); sfx("click"); setLine(profile.mochito_clean?.last === dayKey(now) ? "El parque sigue limpiecito. ¡Gracias a nosotros!" : "Alguien dejó basura en el parque. ¿La recogemos?"); }}><Recycle className="size-6 text-primary" aria-hidden /> Limpiar el parque</button>
                  <button type="button" className={cn(action, profile.mochito_workshop?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("workshop"); sfx("click"); setLine(profile.mochito_workshop?.last === dayKey(now) ? "Ya arreglamos un juguete hoy. Mañana viene otro." : "¡Alguien trajo un juguete roto al taller!"); }}><Wrench className="size-6 text-primary" aria-hidden /> Taller</button>
                  <button type="button" className={cn(action, profile.mochito_kite?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("kite"); sfx("click"); setLine(profile.mochito_kite?.last === dayKey(now) ? "¿Otra vez el barrilete? ¡Sí! A ver si llega más alto." : "¡Hace viento! ¿Volamos el barrilete?"); }}><WindIcon className="size-6 text-primary" aria-hidden /> Barrilete</button>
                  <button type="button" className={cn(action, profile.mochito_beach?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("beach"); sfx("click"); setLine(profile.mochito_beach?.last === dayKey(now) ? "Todavía tengo arena en las patas. ¿Vemos las conchas?" : "¡A la playa! Yo llevo la cubeta."); }}><ShellIcon className="size-6 text-primary" aria-hidden /> Playa</button>
                  <button type="button" className={cn(action, profile.mochito_sleep?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("sleep"); sfx("click"); setLine(profile.mochito_sleep?.last === dayKey(now) ? "Uaaah… todavía tengo sueño de la pijamada." : "¿Hacemos pijamada? ¡Invito a un amigo!"); }}><Flashlight className="size-6 text-primary" aria-hidden /> Pijamada</button>
                  <button type="button" className={cn(action, !(profile.mochito_chores?.day === dayKey(now) && (profile.mochito_chores.done ?? []).length >= choresOf(dayKey(now)).length) && "border-primary")} onClick={() => { setScene("chores"); sfx("click"); setLine("¿Ayudamos en casa? Yo detengo la cubeta… con la boca."); }}><House className="size-6 text-primary" aria-hidden /> Ayudar en casa</button>
                  <button type="button" className={cn(action, profile.mochito_market?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("market"); sfx("click"); setLine(profile.mochito_market?.last === dayKey(now) ? "Ya fuimos al mercado. ¿Viste qué bien cargué la bolsa?" : "¿Vamos al mercado? Yo llevo la lista… en la boca."); }}><ShoppingBasket className="size-6 text-primary" aria-hidden /> Mercado</button>
                  <button type="button" className={cn(action, profile.mochito_dig?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("dig"); sfx("click"); setLine(profile.mochito_dig?.last === dayKey(now) ? "¿Vemos el museo? ¡Nuestro dinosaurio va creciendo!" : "¡Escarbar es lo mío! ¿Buscamos huesos de dinosaurio?"); }}><ShovelIcon className="size-6 text-primary" aria-hidden /> Fósiles</button>
                  <button type="button" className={cn(action, profile.mochito_picnic?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("picnic"); sfx("click"); setLine(profile.mochito_picnic?.last === dayKey(now) ? "Todavía estoy lleno del picnic." : "¿Picnic en el parque? ¡Yo cuido la canasta!"); }}><Sandwich className="size-6 text-primary" aria-hidden /> Picnic</button>
                  <button type="button" className={cn(action, profile.mochito_derby?.week !== campKey(now) && "border-primary")} onClick={() => { setScene("derby"); sfx("click"); setLine(profile.mochito_derby?.week === campKey(now) ? "¿Otra bajada? ¡Esta vez más rápido!" : "¡Hay carrera de carritos esta semana! ¿Armamos el nuestro?"); }}><CarFront className="size-6 text-primary" aria-hidden /> Carrera</button>
                  <button type="button" className={cn(action, profile.mochito_farm?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("farm"); sfx("click"); setLine(profile.mochito_farm?.last === dayKey(now) ? "La vaca me mandó saludos. Mañana volvemos a la granja." : "¿Vamos a la granja? ¡Quiero conocer a la cabrita!"); }}><Tractor className="size-6 text-primary" aria-hidden /> Granja</button>
                  <button type="button" className={cn(action, profile.mochito_sky?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("night"); sfx("click"); setLine(profile.mochito_sky?.last === dayKey(now) ? "¿Vemos el cuaderno del cielo?" : "Ya salieron las estrellas. ¿Sacamos el telescopio?"); }}><Telescope className="size-6 text-primary" aria-hidden /> Estrellas</button>
                  <button type="button" className={cn(action, profile.mochito_pool?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("pool"); sfx("click"); setLine(profile.mochito_pool?.last === dayKey(now) ? "Todavía tengo las orejas mojadas." : "¡A la piscina! Yo nado de perrito, claro."); }}><Waves className="size-6 text-primary" aria-hidden /> Piscina</button>
                  <button type="button" className={cn(action, profile.mochito_carwash?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("carwash"); sfx("click"); setLine(profile.mochito_carwash?.last === dayKey(now) ? "El carro sigue brillando. ¡Buen trabajo!" : "El carro está lleno de lodo. ¿Lo lavamos? Yo me encargo de mojarme."); }}><SprayCan className="size-6 text-primary" aria-hidden /> Lavar el carro</button>
                  <button type="button" className={cn(action, profile.mochito_zoo?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("zoo"); sfx("click"); setLine(profile.mochito_zoo?.last === dayKey(now) ? "¿Vemos el álbum del zoológico?" : "¡Al zoológico! Quiero ver si la jirafa me alcanza las orejas."); }}><PawPrint className="size-6 text-primary" aria-hidden /> Zoológico</button>
                  <button type="button" className={cn(action, profile.mochito_cinema?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("cinema"); sfx("click"); setLine(profile.mochito_cinema?.last === dayKey(now) ? "Todavía pienso en la película de hoy." : "¿Vamos al cine? Yo cuido las palomitas… creo."); }}><Clapperboard className="size-6 text-primary" aria-hidden /> Cine</button>
                  <button type="button" className={cn(action, profile.mochito_fire?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("fire"); sfx("click"); setLine(profile.mochito_fire?.last === dayKey(now) ? "Hoy ya fuimos bomberos. ¡Qué valientes!" : "¡Suena la alarma de los bomberos! ¿Vamos a ayudar?"); }}><FireExtinguisher className="size-6 text-primary" aria-hidden /> Bomberos</button>
                  <button type="button" className={cn(action, profile.mochito_balloon?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("balloon"); sfx("click"); setLine(profile.mochito_balloon?.last === dayKey(now) ? "¿Vemos las fotos desde el globo?" : "¿Paseamos en globo? Prometo no ladrarle a los pájaros."); }}><CloudSun className="size-6 text-primary" aria-hidden /> Globo</button>
                  <button type="button" className={cn(action, profile.mochito_library?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("library"); sfx("click"); setLine(profile.mochito_library?.last === dayKey(now) ? "¿Vemos mi librero? Ya va creciendo." : "¿Vamos a la biblioteca? Prometo no ladrar… muy fuerte."); }}><Library className="size-6 text-primary" aria-hidden /> Biblioteca</button>
                  <button type="button" className={cn(action, profile.mochito_museum?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("museum"); sfx("click"); setLine(profile.mochito_museum?.last === dayKey(now) ? "¿Vemos el álbum de dinosaurios?" : "¡Al museo! Hay huesos gigantes… y no me dejan morderlos."); }}><Bone className="size-6 text-primary" aria-hidden /> Museo</button>
                  <button type="button" className={cn(action, profile.mochito_aquarium?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("aquarium"); sfx("click"); setLine(profile.mochito_aquarium?.last === dayKey(now) ? "¿Vemos el álbum del acuario?" : "¿Vamos al acuario? Llevo la linterna."); }}><Fish className="size-6 text-primary" aria-hidden /> Acuario</button>
                  <button type="button" className={cn(action, profile.mochito_snow?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("snow"); sfx("click"); setLine(profile.mochito_snow?.last === dayKey(now) ? "Todavía tengo las patas frías de tanta nieve." : "¡Nevó en la montaña! ¿Armamos un muñeco de nieve?"); }}><Snowflake className="size-6 text-primary" aria-hidden /> Nieve</button>
                  <button type="button" className={cn(action, profile.mochito_shop?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("shop"); sfx("click"); setLine(profile.mochito_shop?.last === dayKey(now) ? "¿Vemos lo que compramos?" : "¿Vamos a la tienda de ropa? Quiero probarme algo."); }}><Shirt className="size-6 text-primary" aria-hidden /> Tienda de ropa</button>
                  <button type="button" className={cn(action, profile.mochito_train?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("train"); sfx("click"); setLine(profile.mochito_train?.last === dayKey(now) ? "¿Vemos las estaciones que conocemos?" : "¡Chu-chu! ¿Nos subimos al tren?"); }}><TrainFront className="size-6 text-primary" aria-hidden /> Tren</button>
                  <button type="button" className={cn(action, profile.mochito_music?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("music"); sfx("click"); setLine(profile.mochito_music?.last === dayKey(now) ? "¿Vemos el cancionero?" : "¿Vamos a la clase de música? Yo canto… bueno, aúllo."); }}><Music className="size-6 text-primary" aria-hidden /> Música</button>
                  <button type="button" className={cn(action, profile.mochito_fort?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("fort"); sfx("click"); setLine(profile.mochito_fort?.last === dayKey(now) ? "El fuerte sigue en pie. ¡Qué buen cuento fue!" : "¿Armamos un fuerte de cojines? Yo traigo la linterna."); }}><Sofa className="size-6 text-primary" aria-hidden /> Fuerte</button>
                  <button type="button" className={cn(action, profile.mochito_circus?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("circus"); sfx("click"); setLine(profile.mochito_circus?.last === dayKey(now) ? "Todavía me río del payaso." : "¡Llegó el circo! ¿Vamos a ver los malabares?"); }}><Tent className="size-6 text-primary" aria-hidden /> Circo</button>
                  <button type="button" className={cn(action, profile.mochito_science?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("science"); sfx("click"); setLine(profile.mochito_science?.last === dayKey(now) ? "¿Vemos el cuaderno de experimentos?" : "¿Vamos a la feria de ciencias? Yo me pongo los lentes de científico."); }}><FlaskConical className="size-6 text-primary" aria-hidden /> Ciencias</button>
                  <button type="button" className={cn(action, profile.mochito_mural?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("mural"); sfx("click"); setLine(profile.mochito_mural?.last === dayKey(now) ? "¡Mira cómo va quedando el mural!" : "¿Pintamos un pedacito del mural? Yo detengo el bote."); }}><Paintbrush className="size-6 text-primary" aria-hidden /> Mural</button>
                  <button type="button" className={cn(action, profile.mochito_agility?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("agility"); sfx("click"); setLine(profile.mochito_agility?.last === dayKey(now) ? `Mi mejor tiempo: ${profile.mochito_agility?.best ?? "—"} segundos.` : "¿Corremos el circuito? ¡Túnel, valla y zigzag!"); }}><Flag className="size-6 text-primary" aria-hidden /> Agilidad</button>
                  <button type="button" className={cn(action, profile.mochito_boat?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("boat"); sfx("click"); setLine(profile.mochito_boat?.last === dayKey(now) ? "¿Vemos qué animales encontramos en el lago?" : "¿Paseamos en bote? Yo voy adelante."); }}><Sailboat className="size-6 text-primary" aria-hidden /> Bote</button>
                  <button type="button" className={cn(action, profile.mochito_rain?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("rain"); sfx("click"); setLine(profile.mochito_rain?.last === dayKey(now) ? "Mis botitas siguen mojadas." : "¡Está lloviendo! ¿Salimos a saltar charcos?"); }}><Umbrella className="size-6 text-primary" aria-hidden /> Lluvia</button>
                  <button type="button" className={cn(action, profile.mochito_butterfly?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("butterfly"); sfx("click"); setLine(profile.mochito_butterfly?.last === dayKey(now) ? "¿Vemos la guía de mariposas?" : "¿Sembramos flores para que vengan mariposas?"); }}><Flower2 className="size-6 text-primary" aria-hidden /> Mariposas</button>
                  <button type="button" className={cn(action, profile.mochito_costume?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("costume"); sfx("click"); setLine(profile.mochito_costume?.last === dayKey(now) ? "¿Vemos los disfraces que ya me puse?" : "¡Hay fiesta de disfraces! ¿Abrimos el baúl?"); }}><VenetianMask className="size-6 text-primary" aria-hidden /> Disfraces</button>
                  <button type="button" className={cn(action, profile.mochito_grand?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("grand"); sfx("click"); setLine(profile.mochito_grand?.last === dayKey(now) ? "La abuela dice que volvamos pronto." : "¿Vamos a visitar a los abuelos? ¡La abuela siempre tiene galletas!"); }}><House className="size-6 text-primary" aria-hidden /> Abuelos</button>
                  <button type="button" className={cn(action, profile.mochito_pottery?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("pottery"); sfx("click"); setLine(profile.mochito_pottery?.last === dayKey(now) ? "¿Vemos el estante de cerámica?" : "¿Vamos al taller de cerámica? Prometo no ensuciar… mucho."); }}><Amphora className="size-6 text-primary" aria-hidden /> Cerámica</button>
                  <button type="button" className={cn(action, profile.mochito_pizza?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("pizza"); sfx("click"); setLine(profile.mochito_pizza?.last === dayKey(now) ? "Todavía huelo a queso derretido." : "¿Abrimos la pizzería? Ya llegan los clientes."); }}><PizzaIcon className="size-6 text-primary" aria-hidden /> Pizzería</button>
                  <button type="button" className={cn(action, profile.mochito_yoga?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("yoga"); sfx("click"); setLine(profile.mochito_yoga?.last === dayKey(now) ? "Sigo relajadito de la clase." : "¿Hacemos yoga? El perro boca abajo me sale natural."); }}><PersonStanding className="size-6 text-primary" aria-hidden /> Yoga</button>
                  <button type="button" className={cn(action, profile.mochito_icecream?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("icecream"); sfx("click"); setLine(profile.mochito_icecream?.last === dayKey(now) ? "Todavía tengo la nariz fría de tanto helado." : "¿Abrimos la heladería? Hace calor y ya hay fila."); }}><IceCreamCone className="size-6 text-primary" aria-hidden /> Heladería</button>
                  <button type="button" className={cn(action, profile.mochito_bike?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("bike"); sfx("click"); setLine(profile.mochito_bike?.last === dayKey(now) ? "La bici quedó descansando en el patio." : "¿Paseamos en bici? Yo voy en la canasta."); }}><Bike className="size-6 text-primary" aria-hidden /> Bicicleta</button>
                  <button type="button" className={cn(action, profile.mochito_dance?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("dance"); sfx("click"); setLine(profile.mochito_dance?.last === dayKey(now) ? "¿Vemos los bailes que ya me sé?" : "¿Vamos a la clase de baile? ¡Tengo ritmo en la cola!"); }}><Music2 className="size-6 text-primary" aria-hidden /> Baile</button>
                  <button type="button" className={cn(action, profile.mochito_birdhouse?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("birdhouse"); sfx("click"); setLine(profile.mochito_birdhouse?.last === dayKey(now) ? "¿Vemos el álbum de pájaros?" : "¿Armamos una casita para pájaros? Yo detengo las tablas."); }}><Bird className="size-6 text-primary" aria-hidden /> Pájaros</button>
                  <button type="button" className={cn(action, profile.mochito_magic?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("magic"); sfx("click"); setLine(profile.mochito_magic?.last === dayKey(now) ? "Ya hicimos el show. ¡Todavía aplauden!" : "¿Clase de magia? Traigo mi sombrero y mi varita."); }}><WandSparkles className="size-6 text-primary" aria-hidden /> Magia</button>
                  <button type="button" className={cn(action, profile.mochito_robot?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("robot"); sfx("click"); setLine(profile.mochito_robot?.last === dayKey(now) ? "¿Vemos el estante de robots?" : "¿Armamos un robot? Yo le doy las tuercas."); }}><Bot className="size-6 text-primary" aria-hidden /> Robots</button>
                  <button type="button" className={cn(action, profile.mochito_fishing?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("fishing"); sfx("click"); setLine(profile.mochito_fishing?.last === dayKey(now) ? "¿Vemos la libreta de peces?" : "¿Vamos de pesca? Yo cuido la cubeta."); }}><FishSymbol className="size-6 text-primary" aria-hidden /> Pesca</button>
                  <button type="button" className={cn(action, profile.mochito_planet?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("planet"); sfx("click"); setLine(profile.mochito_planet?.last === dayKey(now) ? "Todavía veo estrellitas del planetario." : "¿Vamos al planetario? ¡A viajar por el espacio!"); }}><Orbit className="size-6 text-primary" aria-hidden /> Planetario</button>
                  <button type="button" className={cn(action, profile.mochito_hike?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("hike"); sfx("click"); setLine(profile.mochito_hike?.last === dayKey(now) ? "¿Vemos las cumbres a las que ya subimos?" : "¿Subimos a la montaña? Yo llevo la mochila… bueno, tú."); }}><Mountain className="size-6 text-primary" aria-hidden /> Montaña</button>
                  <button type="button" className={cn(action, profile.mochito_laundry?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("laundry"); sfx("click"); setLine(profile.mochito_laundry?.last === dayKey(now) ? "La ropa sigue secándose al sol." : "¿Lavamos la ropa? Yo busco los calcetines perdidos."); }}><WashingMachine className="size-6 text-primary" aria-hidden /> Lavandería</button>
                  <button type="button" className={cn(action, profile.mochito_parade?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("parade"); sfx("click"); setLine(profile.mochito_parade?.last === dayKey(now) ? "¿Vemos las carrozas que armamos?" : "¡Hoy hay desfile de carnaval! ¿Armamos la carroza?"); }}><PartyPopper className="size-6 text-primary" aria-hidden /> Desfile</button>
                  <button type="button" className={cn(action, profile.mochito_bees?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("bees"); sfx("click"); setLine(profile.mochito_bees?.last === dayKey(now) ? "¿Vemos la despensa de miel?" : "¿Visitamos al apicultor? Prometo no meter la nariz en la colmena."); }}><Hexagon className="size-6 text-primary" aria-hidden /> Apicultor</button>
                  <button type="button" className={cn(action, profile.mochito_carpentry?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("carpentry"); sfx("click"); setLine(profile.mochito_carpentry?.last === dayKey(now) ? "¿Vemos los muebles que hemos armado?" : "¿Vamos a la carpintería? Yo detengo la tabla."); }}><Hammer className="size-6 text-primary" aria-hidden /> Carpintería</button>
                  <button type="button" className={cn(action, profile.mochito_marsh?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("marsh"); sfx("click"); setLine(profile.mochito_marsh?.last === dayKey(now) ? "Todavía tengo malvavisco en los bigotes." : "¿Asamos malvaviscos en el volcán? Ya llevo los palitos."); }}><Flame className="size-6 text-primary" aria-hidden /> Malvaviscos</button>
                  <button type="button" className={cn(action, profile.mochito_tortilla?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("tortilla"); sfx("click"); setLine(profile.mochito_tortilla?.last === dayKey(now) ? "La tortillería ya cerró por hoy." : "¿Abrimos la tortillería? ¡Huele a comal calientito!"); }}><Wheat className="size-6 text-primary" aria-hidden /> Tortillería</button>
                  <button type="button" className={cn(action, profile.mochito_lighthouse?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("lighthouse"); sfx("click"); setLine(profile.mochito_lighthouse?.last === dayKey(now) ? "El faro sigue encendido, cuidando los barcos." : "¿Vamos al faro? Esta noche llegan barcos."); }}><TowerControl className="size-6 text-primary" aria-hidden /> Faro</button>
                  <button type="button" className={cn(action, profile.mochito_plushie?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("plushie"); sfx("click"); setLine(profile.mochito_plushie?.last === dayKey(now) ? "¿Vemos a los peluches que curamos?" : "¡Abrimos el hospital de peluches! Ya hay pacientes esperando."); }}><Stethoscope className="size-6 text-primary" aria-hidden /> Peluches</button>
                  <button type="button" className={cn(action, profile.mochito_moving?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("moving"); sfx("click"); setLine(profile.mochito_moving?.last === dayKey(now) ? "Todavía quedan cajas vacías para jugar." : "¿Ayudamos con la mudanza? Yo me meto en las cajas."); }}><Truck className="size-6 text-primary" aria-hidden /> Mudanza</button>
                  <button type="button" className={cn(action, profile.mochito_radio?.last !== dayKey(now) && "border-primary")} onClick={() => { setScene("radio"); sfx("click"); setLine(profile.mochito_radio?.last === dayKey(now) ? "¿Vemos las canciones que pusimos en la radio?" : "¡Estamos al aire en radio Mochito! Guau."); }}><Radio className="size-6 text-primary" aria-hidden /> Radio</button>
                  <button type="button" className={action} onClick={talk}><Sparkles className="size-6 text-primary" aria-hidden /> Otra frase</button>
                </div>
                {games && (
                  <div className="grid grid-cols-3 gap-2 rounded-3xl bg-secondary/60 p-2">
                    {GAMES.map((x) => {
                      const Icon = x.icon;
                      return (
                        <Link key={x.goto} href="/jugar/sala" onClick={() => { goTo(x.goto); onOpenChange(false); }} className="flex min-h-14 items-center justify-center gap-1.5 rounded-2xl bg-card px-2 text-sm font-semibold active:scale-[0.97]">
                          <Icon className="size-5 text-primary" aria-hidden /> {x.name}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            <section aria-labelledby="mochito-avisos" className="flex flex-col gap-2">
              <h3 id="mochito-avisos" className="flex items-center gap-1.5 text-sm font-semibold"><Bell className="size-4 text-primary" aria-hidden /> Te recuerdo</h3>
              {news.length === 0 ? (
                <p className="rounded-2xl bg-secondary/60 px-4 py-3 text-sm text-muted-foreground">Todo en orden por ahora. Si viene un pago, un pedido o suena un temporizador, te aviso aquí.</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {news.map((n) => (
                    <li key={n.id}>
                      <Link href={n.href} onClick={() => onOpenChange(false)} className={cn("flex min-h-12 items-center gap-2 rounded-2xl border-2 px-4 py-2 text-sm font-semibold", n.urgent ? "border-destructive/40 bg-destructive/10" : "border-transparent bg-secondary/60")}>
                        <span className={cn("size-2 shrink-0 rounded-full", n.urgent ? "bg-destructive" : "bg-primary")} aria-hidden />
                        {n.text}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <button type="button" onClick={() => { onOpenChange(false); void updateProfile({ mochito: false }); }} className="min-h-11 self-start text-sm font-semibold text-muted-foreground underline underline-offset-4">
              Esconder a Mochito (vuelve desde Ajustes)
            </button>
          </div>
        )}

        {tab === "trucos" && (
          <ul role="tabpanel" className="flex flex-col gap-2">
            {TRICKS.map((t) => {
              const learned = tricks.includes(t.id);
              const ready = trickReady(t, lvl.level);
              const tries = practice[t.id] ?? 0;
              return (
                <li key={t.id} className={cn("flex min-h-16 items-center gap-3 rounded-3xl border-2 bg-card p-3", learned ? "border-primary/40" : "border-border")}>
                  <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full", learned ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground")}>
                    {ready || learned ? <Wand2 className="size-5" aria-hidden /> : <Lock className="size-4" aria-hidden />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{learned ? "Ya lo sabe. Tócalo y lo hace." : ready ? (tries ? `Práctica ${tries} de ${TEACH_TRIES}` : `Practícalo ${TEACH_TRIES} veces y lo aprende.`) : `Se aprende en el nivel ${t.level}.`}</p>
                  </div>
                  {learned ? (
                    <button type="button" onClick={() => doTrick(t.id)} className="min-h-11 rounded-2xl bg-primary px-4 text-sm font-semibold text-primary-foreground active:scale-[0.97]">¡Hazlo!</button>
                  ) : ready ? (
                    <button type="button" onClick={() => teach(t.id)} className="min-h-11 rounded-2xl border-2 border-primary px-4 text-sm font-semibold active:scale-[0.97]">Enseñar</button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}

        {tab === "medallas" && (
          <div role="tabpanel" className="flex flex-col gap-3">
            <p className="text-sm text-muted-foreground">{medalsHave.size} de {MEDALS.length} medallas. Cada una da monedas.</p>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {MEDALS.map((m) => {
                const have = medalsHave.has(m.id);
                return (
                  <li key={m.id} className={cn("flex flex-col items-center gap-1 rounded-3xl border-2 p-3 text-center", have ? "border-[var(--gold)] bg-card" : "border-dashed border-border bg-secondary/40")}>
                    <span className={cn("flex size-11 items-center justify-center rounded-full", have ? "bg-[var(--gold)] text-foreground" : "bg-secondary text-muted-foreground")}>
                      {have ? <Award className="size-6" aria-hidden /> : <Lock className="size-4" aria-hidden />}
                    </span>
                    <p className="text-sm font-semibold leading-tight">{m.name}</p>
                    <p className="text-xs leading-snug text-muted-foreground">{m.desc}</p>
                    <p className="flex items-center gap-1 text-xs font-semibold"><Coins className="size-3.5 text-primary" aria-hidden /> {have ? "Ganada" : `+${m.coins}`}</p>
                  </li>
                );
              })}
            </ul>
            <p className="text-xs text-muted-foreground">Lleva {stats.days.length} {stats.days.length === 1 ? "día" : "días"} cuidándolo, {stats.walks} {stats.walks === 1 ? "paseo" : "paseos"} y {stats.games} {stats.games === 1 ? "partida" : "partidas"} juntos.</p>
          </div>
        )}

        {tab === "cosas" && <ThingsTab g={g} home={profile.mochito_home} onLine={setLine} />}
        {tab === "cosas" && <HouseDesigner house={profile.mochito_house} onLine={setLine} />}
        {tab === "cosas" && <SouvenirShelf places={profile.mochito_trips?.places} />}
        {tab === "cosas" && <TreasureShelf have={profile.mochito_treasures} />}
        {tab === "cosas" && <DiplomaShelf school={profile.mochito_school} />}
        {tab === "cosas" && <SkyShelf camp={profile.mochito_camp} />}
        {tab === "cosas" && <PrizeShelf fair={profile.mochito_fair} />}
        {tab === "amigos" && <FriendsTab met={profile.mochito_friends} />}
        {tab === "fotos" && <PhotoTab level={lvl.level} onLine={setLine} />}
        {tab === "pegatinas" && <StickersTab have={profile.mochito_stickers} outfit={profile.mochito_outfit} />}
        {tab === "diario" && <DiaryTab log={profile.mochito_log} now={now} since={bday?.since} />}
      </SheetContent>
    </Sheet>
  );
}

const SLOTS: { slot: "bed" | "bowl" | "toy"; label: string }[] = [
  { slot: "bed", label: "Cama" },
  { slot: "bowl", label: "Platito" },
  { slot: "toy", label: "Juguete" },
];

function ThingsTab({ g, home, onLine }: { g: ReturnType<typeof useGame>; home?: { bed?: string; bowl?: string; toy?: string }; onLine: (s: string) => void }) {
  const [msg, setMsg] = useState<string | null>(null);
  async function buy(item: ShopItem) {
    const problem = await buyItem(item);
    if (problem) { setMsg(problem); return; }
    sfx("cash");
    setMsg(`¡Es suyo! ${item.name}.`);
    const medals = await setMochitoThing(item.petSlot!, item.id);
    onLine(medals.length ? `${pickOf(MEDAL_WON)} Es «${medals[0]}».` : `¡Mi ${item.name.toLowerCase()}! ${pickOf(THING_NEW)}`);
  }
  return (
    <div role="tabpanel" className="flex flex-col gap-4">
      <p className="flex items-center justify-between gap-2 text-sm">
        <span className="text-muted-foreground">Sus cosas salen junto a él aquí y en tu local.</span>
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-secondary px-3 py-1 font-semibold"><Coins className="size-4 text-primary" aria-hidden /> {g.coins}</span>
      </p>
      <p role="status" className="min-h-5 text-sm font-semibold text-primary">{msg}</p>
      {SLOTS.map(({ slot, label }) => (
        <section key={slot} aria-label={label} className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">{label}</h3>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {PET_ITEMS.filter((i) => i.petSlot === slot).map((i) => {
              const mine = owns(i, g.ownedIds);
              const on = home?.[slot] === i.id;
              const missing = i.price - g.coins;
              return (
                <li key={i.id} className={cn("flex flex-col items-center gap-2 rounded-3xl border-2 bg-card p-2", on ? "border-primary" : "border-border")}>
                  <div className={cn("flex h-14 w-full items-center justify-center", !mine && "opacity-60 grayscale")}><ThingArt id={i.id} className="max-h-14" /></div>
                  <p className="text-center text-xs font-semibold leading-tight">{i.name}</p>
                  {mine ? (
                    <button type="button" onClick={() => { void setMochitoThing(slot, on ? undefined : i.id).then((m) => { if (!on) onLine(m.length ? `${pickOf(MEDAL_WON)} Es «${m[0]}».` : pickOf(THING_NEW)); }); }} className={cn("min-h-11 w-full rounded-2xl text-sm font-semibold active:scale-[0.97]", on ? "bg-secondary" : "bg-primary text-primary-foreground")}>
                      {on ? "Quitar" : "Poner"}
                    </button>
                  ) : i.event ? (
                    <p className="flex min-h-11 w-full items-center justify-center rounded-2xl bg-secondary/60 px-2 text-center text-[11px] font-semibold text-muted-foreground">Solo en: {i.event}</p>
                  ) : (
                    <button type="button" disabled={missing > 0} onClick={() => void buy(i)} className="flex min-h-11 w-full items-center justify-center gap-1 rounded-2xl border-2 border-primary text-xs font-semibold active:scale-[0.97] disabled:border-border disabled:text-muted-foreground">
                      <Coins className="size-3.5" aria-hidden /> {i.price}{missing > 0 ? ` · faltan ${missing}` : ""}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** El paseo: Mochito cruza el parque y al llegar cuenta lo que encontró. */
function WalkScene({ reduce, weather, find, outfit, house, onArrive, onClose }: { reduce: boolean; weather: Weather; find?: WalkFind; outfit?: Record<string, string>; house?: { style?: string; roof?: string; wall?: string; flowers?: string; sign?: string }; onArrive: () => void; onClose: () => void }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="relative h-40 overflow-hidden rounded-3xl bg-gradient-to-b from-sky-100 to-sky-50 dark:from-sky-950 dark:to-sky-900">
        <div className="absolute inset-x-0 bottom-0 h-10 bg-emerald-200 dark:bg-emerald-900" />
        <div className="absolute bottom-7 left-[3%] h-24 w-28"><HouseArt house={house} /></div>
        <TreePine className={cn("absolute bottom-8 right-[8%] size-16", weather === "hojas" ? "text-orange-600" : "text-emerald-700")} aria-hidden />
        <WeatherLayer weather={weather} />
        <Flower2 className="absolute bottom-3 left-[40%] size-6 text-pink-500" aria-hidden />
        <Flower2 className="absolute bottom-4 left-[62%] size-5 text-amber-500" aria-hidden />
        <motion.div
          className="absolute inset-x-0 bottom-3 h-24"
          initial={reduce ? { opacity: 0 } : { transform: "translateX(-10%)" }}
          animate={reduce ? { opacity: 1 } : { transform: "translateX(62%)" }}
          transition={{ duration: reduce ? 0.4 : 2.6, ease: [0.45, 0, 0.55, 1] }}
          onAnimationComplete={onArrive}
        >
          <MochitoFigure outfit={outfit} mood="feliz" action={find ? "olfatear" : "caminar"} />
        </motion.div>
      </div>
      {find ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-secondary/60 p-3">
          <p className="text-sm font-semibold">
            {find.kind === "coins" ? `+${find.coins} monedas` : find.kind === "wear" ? `Nueva prenda: ${find.itemName} (ya está en tu vestuario)` : "Un recuerdo bonito del paseo"} · +8 puntos para Mochito
          </p>
          <button type="button" onClick={onClose} className="min-h-11 rounded-2xl bg-primary px-5 text-sm font-semibold text-primary-foreground active:scale-[0.97]">Volver a casa</button>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground" aria-live="polite">{weather === "lluvia" ? "Mochito sale con sus botitas y su paraguas…" : "Mochito va de paseo por el parque…"}</p>
      )}
    </div>
  );
}

/** Manchitas de lodo encima de Mochito (después del paseo, hasta que lo bañas). */
function Mud({ fade = 0 }: { fade?: number }) {
  return (
    <svg viewBox="0 0 100 140" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden style={{ opacity: 1 - fade }}>
      <g fill="#7a5230" opacity="0.75">
        <ellipse cx="38" cy="96" rx="9" ry="6" />
        <ellipse cx="62" cy="108" rx="7" ry="5" />
        <ellipse cx="30" cy="126" rx="8" ry="4" />
        <ellipse cx="66" cy="128" rx="7" ry="4" />
        <circle cx="52" cy="88" r="3.5" />
        <circle cx="45" cy="114" r="3" />
      </g>
    </svg>
  );
}

/** El baño: mucho jabón tallándolo con el dedo, luego se enjuaga la espuma y al final se cepilla. */
const BATH_TEXT: Record<BathStep, { n: number; say: string; btn: string; next?: string }> = {
  jabon: { n: 1, say: "talla a Mochito con el dedo y llénalo de espuma", btn: "Enjabonar", next: "¡Cuánta espuma! Ahora enjuágame, que me pica la nariz." },
  enjuagar: { n: 2, say: "pasa el agua para quitarle toda la espuma", btn: "Enjuagar", next: "¡Brrr, qué fresquito! Ahora cepíllame el pelo, despacito." },
  cepillo: { n: 3, say: "pásale el cepillo por el pelo", btn: "Cepillar" },
};
type Bubble = { id: number; x: number; y: number; s: number };

function BathScene({ reduce, muddy, outfit, onStep, onDone, onClose }: { reduce: boolean; muddy: boolean; outfit?: Record<string, string>; onStep: (t: string) => void; onDone: () => void; onClose: () => void }) {
  const [step, setStep] = useState<BathStep | "listo">("jabon");
  const [rubs, setRubs] = useState(0);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [drops, setDrops] = useState<{ id: number; x: number }[]>([]);
  const last = useRef<{ x: number; y: number } | null>(null);
  const nextId = useRef(1);
  const total = step === "listo" ? 1 : BATH_STEPS[step];

  function rub(x: number, y: number, force = false) {
    if (step === "listo") return;
    const prev = last.current;
    const far = !prev || Math.hypot(x - prev.x, y - prev.y) > 0.09;
    if (!far && !force) return;
    last.current = { x, y };
    if (step === "jabon") {
      const more = Array.from({ length: 4 }, (_, k) => ({ id: nextId.current++, x: x + (Math.random() - 0.5) * 0.16, y: y + (Math.random() - 0.5) * 0.18, s: 0.6 + Math.random() * (k === 0 ? 1.1 : 0.7) }));
      setBubbles((b) => [...b, ...more].slice(-70));
    } else if (step === "enjuagar") {
      const id = nextId.current++;
      setDrops((d) => [...d.slice(-8), { id, x }]);
      setBubbles((b) => b.slice(Math.ceil(b.length / Math.max(1, BATH_STEPS.enjuagar - rubs))));
    }
    const n = rubs + 1;
    sfx("click");
    if (n < total) { setRubs(n); return; }
    const t = BATH_TEXT[step];
    if (step === "jabon") { setStep("enjuagar"); setRubs(0); last.current = null; onStep(t.next!); }
    else if (step === "enjuagar") { setStep("cepillo"); setRubs(0); last.current = null; setBubbles([]); setDrops([]); onStep(t.next!); }
    else { setStep("listo"); setBubbles([]); onDone(); }
  }
  const stepDone = step === "listo" ? 1 : rubs / total;
  const progress = step === "listo" ? 1 : (BATH_TEXT[step].n - 1 + stepDone) / 3;
  const mudFade = step === "jabon" ? stepDone : 1;
  const foam = step === "jabon" ? stepDone : step === "enjuagar" ? 1 - stepDone : 0;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-semibold" aria-live="polite">
        {step === "listo" ? "¡Listo! Mochito quedó limpiecito." : `Paso ${BATH_TEXT[step].n} de 3: ${BATH_TEXT[step].say} (${rubs} de ${total}).`}
      </p>
      <div
        className="relative flex h-56 touch-none select-none items-end justify-center overflow-hidden rounded-3xl bg-gradient-to-b from-sky-50 to-cyan-100 dark:from-sky-950 dark:to-cyan-950"
        onPointerMove={(e) => { if (e.buttons || e.pointerType === "touch") { const r = e.currentTarget.getBoundingClientRect(); rub((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); } }}
        onPointerDown={(e) => { const r = e.currentTarget.getBoundingClientRect(); rub((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); }}
      >
        <div className="absolute inset-x-6 bottom-2 h-16 rounded-b-[3rem] rounded-t-xl bg-white/80 shadow-inner dark:bg-white/20" aria-hidden />
        <div className="relative z-10 mb-5 h-44">
          <DressedImage char="mochito" outfit={outfit} alt="" className="h-full" />
          {muddy && <Mud fade={mudFade} />}
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-x-4 bottom-1 z-20 flex justify-center gap-0.5" style={{ opacity: foam, transition: "opacity 300ms cubic-bezier(0.23, 1, 0.32, 1)" }}>
          {Array.from({ length: 11 }, (_, k) => (
            <span key={k} className="rounded-full border border-white/80 bg-white/85 dark:bg-white/60" style={{ width: `${1.6 + ((k * 7) % 5) * 0.35}rem`, height: `${1.6 + ((k * 7) % 5) * 0.35}rem`, marginBottom: `${((k * 5) % 3) * 0.4}rem` }} />
          ))}
        </div>
        {bubbles.map((b) => (
          <motion.span
            key={b.id}
            aria-hidden
            className="pointer-events-none absolute z-20 rounded-full border-2 border-white bg-white/55 shadow-[inset_-2px_-2px_0_rgb(255_255_255/0.7)]"
            style={{ left: `${b.x * 100}%`, top: `${b.y * 100}%`, width: `${b.s * 1.5}rem`, height: `${b.s * 1.5}rem` }}
            initial={{ opacity: 0, transform: "translate(-50%, -50%) scale(0.95)" }}
            animate={{ opacity: 1, transform: reduce ? "translate(-50%, -50%) scale(1)" : "translate(-50%, -65%) scale(1.1)" }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE_OUT }}
          />
        ))}
        {drops.map((d) => (
          <motion.span
            key={d.id}
            aria-hidden
            className="pointer-events-none absolute top-0 z-30 h-5 w-2.5 rounded-full bg-sky-400/80"
            style={{ left: `${d.x * 100}%` }}
            initial={{ opacity: 0.9, transform: "translateY(0px)" }}
            animate={{ opacity: reduce ? 0.9 : 0, transform: reduce ? "translateY(0px)" : "translateY(200px)" }}
            transition={{ duration: 0.7, ease: EASE_OUT }}
          />
        ))}
        {step === "listo" && !reduce && (
          <motion.span aria-hidden className="pointer-events-none absolute right-6 top-6 z-20 text-primary" initial={{ opacity: 0, transform: "scale(0.95)" }} animate={{ opacity: 1, transform: "scale(1.1)" }} transition={{ duration: 0.4, ease: EASE_OUT }}>
            <Sparkles className="size-8" />
          </motion.span>
        )}
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-secondary" role="progressbar" aria-label="Avance del baño" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
        <div className="h-full rounded-full bg-primary" style={{ width: `${progress * 100}%`, transition: "width 200ms cubic-bezier(0.23, 1, 0.32, 1)" }} />
      </div>
      <div className="flex flex-wrap gap-2">
        {step !== "listo" && (
          <button type="button" onClick={() => rub(0.3 + ((rubs * 37) % 40) / 100, 0.3 + ((rubs * 23) % 45) / 100, true)} className="min-h-11 rounded-2xl border-2 border-primary px-5 text-sm font-semibold active:scale-[0.97]">
            {BATH_TEXT[step].btn}
          </button>
        )}
        <button type="button" onClick={onClose} className={cn("min-h-11 rounded-2xl px-5 text-sm font-semibold active:scale-[0.97]", step === "listo" ? "bg-primary text-primary-foreground" : "bg-secondary")}>
          {step === "listo" ? "Volver" : "Dejarlo para después"}
        </button>
      </div>
    </div>
  );
}

/** El regalo del día: se abre una vez al día y crece con la racha. */
function GiftCard({ opened, gifting, streakNext, streakNow, onOpen, reduce }: { opened: boolean; gifting: { coins: number; streak: number; bonus: number } | null; streakNext: number; streakNow: number; onOpen: () => void; reduce: boolean }) {
  if (gifting) {
    return (
      <motion.div className="flex items-center gap-3 rounded-3xl bg-[color-mix(in_oklch,var(--gold)_35%,transparent)] p-3" initial={{ opacity: 0, transform: "scale(0.95)" }} animate={{ opacity: 1, transform: "scale(1)" }} transition={{ duration: reduce ? 0.2 : 0.35, ease: EASE_OUT }}>
        <Gift className="size-8 shrink-0 text-primary" aria-hidden />
        <p className="text-sm font-semibold">+{gifting.coins} monedas · racha de {gifting.streak} {gifting.streak === 1 ? "día" : "días"}{gifting.bonus ? " · ¡bono especial!" : ""}</p>
      </motion.div>
    );
  }
  if (opened) {
    const to7 = 7 - (streakNow % 7);
    return (
      <p className="flex items-center gap-2 rounded-3xl bg-secondary/60 px-4 py-2 text-xs font-semibold text-muted-foreground">
        <Gift className="size-4 shrink-0 text-primary" aria-hidden /> Racha de {streakNow} {streakNow === 1 ? "día" : "días"}. Mañana hay otro regalo{to7 < 7 ? `; en ${to7} ${to7 === 1 ? "día" : "días"} llega el bono` : ""}.
      </p>
    );
  }
  const preview = giftFor(streakNext);
  return (
    <button type="button" onClick={onOpen} className="flex min-h-16 items-center gap-3 rounded-3xl border-2 border-[var(--gold)] bg-card p-3 text-left active:scale-[0.97]">
      <motion.span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[var(--gold)]" animate={reduce ? undefined : { transform: ["rotate(0deg)", "rotate(-8deg)", "rotate(8deg)", "rotate(0deg)"] }} transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 1.6, ease: EASE_OUT }}>
        <Gift className="size-6 text-foreground" aria-hidden />
      </motion.span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">Regalo del día</span>
        <span className="block text-xs text-muted-foreground">Día {streakNext} seguido{preview.bonus ? " · ¡hoy trae bono!" : ""}. Tócalo para abrirlo.</span>
      </span>
    </button>
  );
}

/** El diario de Mochito: lo que hicieron juntos cada día, contado por él. */
function DiaryTab({ log, now, since }: { log?: { d: string; e: string[] }[]; now: number; since?: string }) {
  const days = [...(log ?? [])].reverse();
  return (
    <div role="tabpanel" className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        Mochito anota solito lo que hacen juntos.{since ? ` Llegó a tu vida el ${new Date(since + "T12:00:00").toLocaleDateString("es-GT", { day: "numeric", month: "long", year: "numeric" })}.` : ""}
      </p>
      {days.length === 0 ? (
        <p className="rounded-2xl bg-secondary/60 px-4 py-3 text-sm text-muted-foreground">Todavía no hay recuerdos. Acarícialo, juega o sácalo a pasear y aquí lo cuenta.</p>
      ) : (
        <ol className="flex flex-col gap-3">
          {days.map((day) => (
            <li key={day.d} className="rounded-3xl border bg-card p-4">
              <h3 className="mb-2 text-sm font-semibold first-letter:uppercase">{logDayTitle(day.d, now)}</h3>
              <ul className="flex flex-col gap-1.5">
                {day.e.map((e) => (
                  <li key={e} className="flex gap-2 text-sm leading-snug"><span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />{e}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

/** Las tres misiones del día y su premio. */
function MissionsCard({ missions, stats, now, did, claimed, onClaim }: { missions: Mission[]; stats?: Parameters<typeof missionProgress>[1]; now: number; did: Set<string>; claimed: boolean; onClaim: () => void }) {
  const rows = missions.map((m) => ({ m, ...missionProgress(m, stats, now, did) }));
  const all = rows.every((r) => r.done);
  return (
    <section aria-labelledby="misiones" className="flex flex-col gap-2 rounded-3xl border-2 border-border bg-card p-3">
      <div className="flex items-center justify-between gap-2">
        <h3 id="misiones" className="flex items-center gap-1.5 text-sm font-semibold"><Target className="size-4 text-primary" aria-hidden /> Misiones de hoy</h3>
        <span className="text-xs font-semibold text-muted-foreground">{rows.filter((r) => r.done).length} de 3</span>
      </div>
      <ul className="flex flex-col gap-1.5">
        {rows.map(({ m, have, done }) => (
          <li key={m.id} className={cn("flex items-center gap-2 text-sm", done && "text-muted-foreground line-through")}>
            <span className={cn("flex size-5 shrink-0 items-center justify-center rounded-full border-2", done ? "border-primary bg-primary text-primary-foreground" : "border-border")}>{done && <Check className="size-3" aria-hidden />}</span>
            <span className="min-w-0 flex-1">{m.text}</span>
            {m.need > 1 && !done && <span className="text-xs tabular-nums text-muted-foreground">{have}/{m.need}</span>}
          </li>
        ))}
      </ul>
      {claimed ? (
        <p className="text-xs font-semibold text-primary">¡Misiones cumplidas! Mañana hay nuevas.</p>
      ) : all ? (
        <button type="button" onClick={onClaim} className="flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-primary px-4 text-sm font-semibold text-primary-foreground active:scale-[0.97]">
          <Coins className="size-4" aria-hidden /> Cobrar premio: {MISSIONS_REWARD.coins} monedas
        </button>
      ) : (
        <p className="text-xs text-muted-foreground">Cúmplelas todas y ganas {MISSIONS_REWARD.coins} monedas, y Mochito sube un poquito.</p>
      )}
    </section>
  );
}
