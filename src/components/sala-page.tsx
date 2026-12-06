"use client";

import { GameStage } from "@/components/mochito-reacts";
import { useState } from "react";
import { Boxes, Cookie, Compass, CircleQuestionMark, TextQuote, Ruler, Link2, ChartColumn, ArrowLeftRight, CalendarDays, Hand, Code, Shuffle, Music4, ChartPie, CaseSensitive, Snowflake, Earth, Eye, FlipHorizontal2, Scale, Sailboat, SearchX, Clock, PencilLine, Signpost, BrickWall, PaintBucket, Plus, Shapes, Candy, Zap, Sigma, ChessKnight, Package, Droplet, TestTubes, Network, Spline, ArrowUpDown, Disc, Minus, Bean, Move, Lightbulb, CircleDashed, Contrast, Rainbow, Waypoints, Image as ImageIcon, Grid2x2, SquareDot, Ship, Worm, Shovel, RectangleHorizontal as Domino, Crown, Columns4, Calculator, Dices, Scissors, Grid3x3 as GridIcon, SpellCheck, Flag, Blocks, Hash, Layers, Cylinder, Target, TrainFront, Drum, Fish, Disc3, SearchCheck, Type, Palette, Puzzle, Route, CloudRain, Bone, Brain, ChefHat, Music, ScanSearch, CircleDot, Grid3x3, Dog, EyeOff, Footprints, LayoutGrid, Wand2, Cake, Coins, ListOrdered, Search, ShoppingBasket, Timer, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CakeGame } from "@/components/cake-game";
import { GuessGame, MemoryGame, Result, StepsGame, type Play } from "@/components/mini-games";
import { CatchGame, ChangeGame } from "@/components/mini-games-2";
import { MochitoGame } from "@/components/mochito-game";
import { FetchGame, HideGame } from "@/components/mochito-games-2";
import { RunGame, SimonGame } from "@/components/mochito-games-3";
import { CookGame, MemoGame } from "@/components/mochito-games-4";
import { BoneGame, RhythmGame } from "@/components/mochito-games-5";
import { BubbleGame, LoteriaGame } from "@/components/mochito-games-6";
import { CookieRainGame, MazeGame } from "@/components/mochito-games-7";
import { PuzzleGame } from "@/components/puzzle-pro";
import { PaintGame } from "@/components/paint-pro";
import { FishGame, FrisbeeGame } from "@/components/mochito-games-8";
import { DiffGame } from "@/components/diff-pro";
import { SoupGame } from "@/components/soup-pro";
import { CodeGame, FlipGame, PicGame, PipesGame } from "@/components/mochito-games-14";
import { LightsGame, PegGame, SeedsGame, SlideGame } from "@/components/mochito-games-15";
import { FlowGame, HanoiGame, HiLoGame, SticksGame } from "@/components/mochito-games-16";
import { BallSortGame, BridgesGame, PuddlesGame, SokobanGame } from "@/components/mochito-games-17";
import { BeamGame, KnightGame, MagicGame, Match3Game } from "@/components/mochito-games-18";
import { BreakoutGame, FloodGame, PatternGame, SumTenGame } from "@/components/mochito-games-19";
import { ArrowsGame, ClockGame, DotsGame, ShapeGame } from "@/components/mochito-games-20";
import { BalanceGame, MirrorGame, OddGame, RiverGame } from "@/components/mochito-games-21";
import { CountGame, IceGame, LettersGame, MapGame } from "@/components/mochito-games-22";
import { ChangeGame as WhatChangedGame, FractionGame, ProgramGame, RhymeGame } from "@/components/mochito-games-23";
import { CalendarGame, OppositesGame, PayGame, SyllableGame } from "@/components/mochito-games-24";
import { ChainGame, CrosswordGame, GraphGame, MeasureGame, SentenceGame } from "@/components/mochito-games-25";
import { CompassGame, GroupsGame, RiddleGame, SubtractGame } from "@/components/mochito-games-26";
import { BoxesGame, ShipsGame, SudokuGame, WormGame } from "@/components/mochito-games-13";
import { BonesGame, CheckersGame, DominoGame, MolesGame } from "@/components/mochito-games-12";
import { ConnectFourGame, LaddersGame, RpsGame, SumsGame } from "@/components/mochito-games-11";
import { GolfGame, HangmanGame, TicTacGame, TowerGame } from "@/components/mochito-games-10";
import { BowlingGame, CansGame, DrumGame, NumbersGame, ShadowGame, TrainGame } from "@/components/mochito-games-9";
import { mochitoGameGoto, useClearMochitoGoto } from "@/lib/mochito-goto";
import { OvenGame } from "@/components/oven-game";
import { Stars } from "@/components/stars";
import { requestFor, type CakeRequest } from "@/lib/game/cake";
import { dayKey, rng } from "@/lib/game/engine";
import { CHALLENGE_BONUS, DAILY_COIN_CAP, LEVELS, dailyChallenge, levelLabel, ovenPeriod, starsOf, type Level, type MiniGame } from "@/lib/game/minigames";
import { gameName, useChallengeDone, useMiniRecipes, useMiniScores, useMiniToday } from "@/lib/minigames";
import { useIsClient } from "@/lib/use-is-client";
import { cn } from "@/lib/utils";

const LIST: { id: MiniGame; text: string; icon: typeof Brain }[] = [
  { id: "mochito", text: "Tres carriles: atrapa lo que Mochito pide y esquiva lo que le hace daño.", icon: Bone },
  { id: "pelota", text: "Lanza la pelota a la banderita y Mochito corre por ella.", icon: Dog },
  { id: "escondidas", text: "Mochito se esconde en el local. ¡Encuéntralo a tiempo!", icon: EyeOff },
  { id: "simon", text: "Repite los trucos de Mochito en el mismo orden.", icon: Wand2 },
  { id: "carrera", text: "Salta charcos y piedras camino al parque.", icon: Footprints },
  { id: "cocinam", text: "Galletas de perro con ingredientes seguros, en orden.", icon: ChefHat },
  { id: "memoriam", text: "Parejas de Mochito en poses y sus amigos del parque.", icon: LayoutGrid },
  { id: "hueso", text: "Cava en el parque: frío o caliente hasta hallar su hueso.", icon: ScanSearch },
  { id: "ritmo", text: "Toca al ritmo cuando las patitas lleguen a la línea.", icon: Music },
  { id: "burbujas", text: "Mochito brinca a reventar burbujas; las doradas valen más.", icon: CircleDot },
  { id: "loteria", text: "Mochito canta las cartas y tú llenas tu tabla.", icon: Grid3x3 },
  { id: "rompecabezas", text: "36 dibujos, piezas de verdad y de 2×2 a 6×6.", icon: Puzzle },
  { id: "lluvia", text: "Llueven galletas: atrápalas y esquiva las ramitas.", icon: CloudRain },
  { id: "laberinto", text: "Guía a Mochito hasta su hueso. Cada día hay uno nuevo.", icon: Route },
  { id: "pintar", text: "27 dibujos, 36 colores, texturas y calcomanías.", icon: Palette },
  { id: "pesca", text: "Cuando el corcho se hunda, ¡jala rápido!", icon: Fish },
  { id: "frisbee", text: "Lanza con la fuerza justa para que Mochito lo atrape.", icon: Disc3 },
  { id: "diferencias", text: "15 escenas casi iguales: encuentra lo que cambió.", icon: SearchCheck },
  { id: "sopa", text: "28 temas, 5 tamaños y la sopa del día.", icon: Type },
  { id: "numeros", text: "Cada número es un color: pinta el dibujo sin salirte del número.", icon: Hash },
  { id: "sombras", text: "Une cada cosa con su sombra.", icon: Layers },
  { id: "latas", text: "Apunta y lanza la pelota para tumbar la torre de latas.", icon: Cylinder },
  { id: "bolos", text: "Boliche en el parque: apunta, dale efecto y tumba los pinos.", icon: Target },
  { id: "tren", text: "Junta huesos y se te suman amiguitos atrás. ¡No choques!", icon: TrainFront },
  { id: "tambor", text: "Mochito toca una melodía y tú la repites.", icon: Drum },
  { id: "gato", text: "Tres en línea contra Mochito: huesos contra pelotas.", icon: GridIcon },
  { id: "ahorcado", text: "Adivina la palabra antes de que Mochito se coma la galleta.", icon: SpellCheck },
  { id: "golf", text: "Hoyos en el parque con obstáculos: apunta y elige la fuerza.", icon: Flag },
  { id: "torre", text: "Suelta cada bloque justo encima para hacer la torre más alta.", icon: Blocks },
  { id: "cuatro", text: "Contra Mochito: junta cuatro fichas en línea antes que él.", icon: Columns4 },
  { id: "sumas", text: "Junta exacto los huesos que pide Mochito, con los menos toques.", icon: Calculator },
  { id: "escaleras", text: "Juego de mesa con dado: escaleras que suben y resbaladillas que bajan.", icon: Dices },
  { id: "piedra", text: "Al mejor de cinco contra Mochito. Descubre sus mañas.", icon: Scissors },
  { id: "topos", text: "Toca los topos antes de que se escondan. ¡A Mochito no!", icon: Shovel },
  { id: "domino", text: "Dominó contra Mochito: el primero sin fichas gana.", icon: Domino },
  { id: "damas", text: "Huesos contra pelotas: avanza en diagonal y come saltando.", icon: Crown },
  { id: "huesos", text: "Desliza y junta huesos iguales hasta el hueso dorado.", icon: Bone },
  { id: "sudoku", text: "Llena la cuadrícula sin repetir dibujos en fila, columna ni cuadro.", icon: Grid2x2 },
  { id: "cajitas", text: "Traza rayas por turnos: quien cierra la cajita se la queda.", icon: SquareDot },
  { id: "barquitos", text: "Encuentra los barquitos de Mochito antes que él los tuyos.", icon: Ship },
  { id: "gusanito", text: "Come galletas para crecer sin chocar con la orilla ni tu cola.", icon: Worm },
  { id: "voltea", text: "Encierra las pelotas de Mochito y voltéalas a hueso.", icon: Contrast },
  { id: "colores", text: "Adivina la fila de colores de Mochito con sus pistas.", icon: Rainbow },
  { id: "tubos", text: "Gira los tubos para que el agua llegue a la plantita.", icon: Waypoints },
  { id: "dibujo", text: "Pinta lo que dicen los números y aparece un dibujo.", icon: ImageIcon },
  { id: "semillas", text: "Reparte semillas por los hoyitos y guarda más que Mochito.", icon: Bean },
  { id: "deslizar", text: "Desliza los cuadritos al hueco hasta ponerlos en orden.", icon: Move },
  { id: "luces", text: "Cada toque cambia una luz y sus vecinas: apágalas todas.", icon: Lightbulb },
  { id: "saltafichas", text: "Brinca fichas para quitarlas hasta dejar solo una.", icon: CircleDashed },
  { id: "palitos", text: "Toma 1, 2 o 3 palitos; a quien le toque el último, pierde.", icon: Minus },
  { id: "unecolores", text: "Une los puntos del mismo color sin cruzarte y llena el tablero.", icon: Spline },
  { id: "mayormenor", text: "Adivina si la siguiente carta será mayor o menor.", icon: ArrowUpDown },
  { id: "discos", text: "Pasa la torre de discos a otro palo sin poner grande sobre chico.", icon: Disc },
  { id: "cajas", text: "Empuja las cajas hasta sus marcas sin dejarlas atoradas.", icon: Package },
  { id: "charcos", text: "Destapa el jardín sin pisar los charcos escondidos.", icon: Droplet },
  { id: "pelotas", text: "Pasa pelotas entre tubos hasta que cada uno sea de un color.", icon: TestTubes },
  { id: "puentes", text: "Une las islas con puentes sin que se crucen.", icon: Network },
  { id: "juntatres", text: "Cambia golosinas vecinas para juntar tres iguales.", icon: Candy },
  { id: "rayo", text: "Gira los espejos para que la luz llegue al hueso.", icon: Zap },
  { id: "magico", text: "Acomoda números para que todas las líneas sumen igual.", icon: Sigma },
  { id: "caballo", text: "Salta en forma de L y pisa todas las casillas.", icon: ChessKnight },
  { id: "bloques", text: "Rebota la pelota con la tabla y rompe todos los bloques.", icon: BrickWall },
  { id: "inunda", text: "Cambia el color de la esquina hasta pintar todo el tablero.", icon: PaintBucket },
  { id: "sumadiez", text: "Junta números que sumen 10 antes de que lleguen arriba.", icon: Plus },
  { id: "quesigue", text: "Mira la serie y escoge lo que sigue.", icon: Shapes },
  { id: "figura", text: "Acomoda las piezas hasta llenar toda la figura.", icon: Puzzle },
  { id: "hora", text: "Lee el reloj de agujas o ponlo en la hora.", icon: Clock },
  { id: "puntos", text: "Toca los números en orden y descubre el dibujo.", icon: PencilLine },
  { id: "flechas", text: "Sigue las flechas: ¿qué casita llega al hueso?", icon: Signpost },
  { id: "espejo", text: "Pinta la otra mitad como en un espejo.", icon: FlipHorizontal2 },
  { id: "balanza", text: "Pon pesas hasta que la balanza quede derecha.", icon: Scale },
  { id: "rio", text: "Cruza a todos sin dejar solos a los que se pelean.", icon: Sailboat },
  { id: "nova", text: "De cuatro cosas, encuentra la que no va.", icon: SearchX },
  { id: "letras", text: "Ordena las letras revueltas para formar la palabra.", icon: CaseSensitive },
  { id: "hielo", text: "Resbala por el hielo hasta llegar al hueso.", icon: Snowflake },
  { id: "mapa", text: "Pinta el mapa sin que dos vecinas se repitan.", icon: Earth },
  { id: "cuenta", text: "Mira un momento y cuenta cuántas había.", icon: Eye },
  { id: "programa", text: "Pon las órdenes en fila y mira si Mochito llega al hueso.", icon: Code },
  { id: "quecambio", text: "Mira bien: algo va a cambiar. ¿Qué fue?", icon: Shuffle },
  { id: "rimas", text: "Escoge la palabra que rima.", icon: Music4 },
  { id: "fracciones", text: "¿Qué parte de la pizza quedó?", icon: ChartPie },
  { id: "paga", text: "Paga justo con lo que traes en el monedero.", icon: Coins },
  { id: "opuestos", text: "Une cada palabra con su contrario.", icon: ArrowLeftRight },
  { id: "calendario", text: "Días de la semana y meses del año.", icon: CalendarDays },
  { id: "silabas", text: "Aplaude las sílabas de cada palabra.", icon: Hand },
  { id: "crucigrama", text: "Crucigrama con dibujos de pista.", icon: GridIcon },
  { id: "oracion", text: "Ordena las palabras para armar la oración.", icon: TextQuote },
  { id: "mide", text: "Mide con huesitos o con la regla.", icon: Ruler },
  { id: "encadena", text: "Cada palabra empieza con la última sílaba de la otra.", icon: Link2 },
  { id: "grafica", text: "Cuenta, sube las barras y lee tu gráfica.", icon: ChartColumn },
  { id: "grupos", text: "Platos con los mismos huesitos: cuenta de grupo en grupo.", icon: Boxes },
  { id: "restas", text: "Tacha las galletas que se comió Mochito.", icon: Cookie },
  { id: "brujula", text: "Norte, sur, este y oeste en el mapa.", icon: Compass },
  { id: "adivinanzas", text: "Lee la adivinanza y escoge el dibujo.", icon: CircleQuestionMark },
  { id: "pasos", text: "Pon en orden los pasos de tus recetas.", icon: ListOrdered },
  { id: "memoria", text: "Encuentra las parejas de ingredientes.", icon: Brain },
  { id: "adivina", text: "Pistas de ingredientes y a adivinar.", icon: Search },
  { id: "atrapa", text: "Atrapa lo que va en un pastel y esquiva lo que no.", icon: ShoppingBasket },
  { id: "cambio", text: "Da el vuelto exacto a cada cliente.", icon: Coins },
  { id: "torta", text: "Crema y adornos como los pidió el cliente.", icon: Cake },
  { id: "horno", text: "Saca la tanda en el punto dorado.", icon: Timer },
];

const LEVEL_KEY = "bw-sala-level";
function initialLevel(): Level {
  try { const v = localStorage.getItem(LEVEL_KEY); return v === "facil" || v === "dificil" ? v : "normal"; } catch { return "normal"; }
}

function Inner() {
  const recipes = useMiniRecipes();
  const today = useMiniToday();
  const scores = useMiniScores();
  const challengeDone = useChallengeDone();
  const [level, setLevel] = useState<Level>(initialLevel);
  const [game, setGame] = useState<MiniGame | null>(() => mochitoGameGoto());
  useClearMochitoGoto();
  const [play, setPlay] = useState<Play>({ level: "normal" });
  const [score, setScore] = useState<number | null>(null);
  const [req, setReq] = useState<CakeRequest | null>(null);
  const day = dayKey(Date.now());
  const challenge = dailyChallenge(day);

  const exit = () => { setGame(null); setScore(null); setReq(null); };
  function start(g: MiniGame, p: Play) {
    setScore(null);
    setPlay(p);
    setReq(g === "torta" ? requestFor(rng(`${Date.now()}`)) : null);
    setGame(g);
  }
  function chooseLevel(l: Level) { setLevel(l); try { localStorage.setItem(LEVEL_KEY, l); } catch {} }
  if (recipes === undefined || scores === undefined) return null;

  const k = `${game}-${play.level}-${play.challenge ? "r" : "n"}`;
  if (game === "pasos") return <GameStage key={k}><StepsGame recipes={recipes} play={play} onExit={exit} /></GameStage>;
  if (game === "memoria") return <GameStage key={k}><MemoryGame recipes={recipes} play={play} onExit={exit} /></GameStage>;
  if (game === "adivina") return <GameStage key={k}><GuessGame recipes={recipes} play={play} onExit={exit} /></GameStage>;
  if (game === "atrapa") return <GameStage key={k}><CatchGame play={play} onExit={exit} /></GameStage>;
  if (game === "cambio") return <GameStage key={k}><ChangeGame play={play} onExit={exit} /></GameStage>;
  if (game === "mochito") return <GameStage key={k}><MochitoGame play={play} onExit={exit} /></GameStage>;
  if (game === "pelota") return <GameStage key={k}><FetchGame play={play} onExit={exit} /></GameStage>;
  if (game === "escondidas") return <GameStage key={k}><HideGame play={play} onExit={exit} /></GameStage>;
  if (game === "simon") return <GameStage key={k}><SimonGame play={play} onExit={exit} /></GameStage>;
  if (game === "carrera") return <GameStage key={k}><RunGame play={play} onExit={exit} /></GameStage>;
  if (game === "cocinam") return <GameStage key={k}><CookGame play={play} onExit={exit} /></GameStage>;
  if (game === "memoriam") return <GameStage key={k}><MemoGame play={play} onExit={exit} /></GameStage>;
  if (game === "hueso") return <GameStage key={k}><BoneGame play={play} onExit={exit} /></GameStage>;
  if (game === "ritmo") return <GameStage key={k}><RhythmGame play={play} onExit={exit} /></GameStage>;
  if (game === "burbujas") return <GameStage key={k}><BubbleGame play={play} onExit={exit} /></GameStage>;
  if (game === "loteria") return <GameStage key={k}><LoteriaGame play={play} onExit={exit} /></GameStage>;
  if (game === "rompecabezas") return <GameStage key={k}><PuzzleGame play={play} onExit={exit} /></GameStage>;
  if (game === "lluvia") return <GameStage key={k}><CookieRainGame play={play} onExit={exit} /></GameStage>;
  if (game === "laberinto") return <GameStage key={k}><MazeGame play={play} onExit={exit} /></GameStage>;
  if (game === "pintar") return <GameStage key={k}><PaintGame play={play} onExit={exit} /></GameStage>;
  if (game === "pesca") return <GameStage key={k}><FishGame play={play} onExit={exit} /></GameStage>;
  if (game === "frisbee") return <GameStage key={k}><FrisbeeGame play={play} onExit={exit} /></GameStage>;
  if (game === "diferencias") return <GameStage key={k}><DiffGame play={play} onExit={exit} /></GameStage>;
  if (game === "sopa") return <GameStage key={k}><SoupGame play={play} onExit={exit} /></GameStage>;
  if (game === "numeros") return <GameStage key={k}><NumbersGame play={play} onExit={exit} /></GameStage>;
  if (game === "sombras") return <GameStage key={k}><ShadowGame play={play} onExit={exit} /></GameStage>;
  if (game === "latas") return <GameStage key={k}><CansGame play={play} onExit={exit} /></GameStage>;
  if (game === "bolos") return <GameStage key={k}><BowlingGame play={play} onExit={exit} /></GameStage>;
  if (game === "tren") return <GameStage key={k}><TrainGame play={play} onExit={exit} /></GameStage>;
  if (game === "tambor") return <GameStage key={k}><DrumGame play={play} onExit={exit} /></GameStage>;
  if (game === "gato") return <GameStage key={k}><TicTacGame play={play} onExit={exit} /></GameStage>;
  if (game === "ahorcado") return <GameStage key={k}><HangmanGame play={play} onExit={exit} /></GameStage>;
  if (game === "golf") return <GameStage key={k}><GolfGame play={play} onExit={exit} /></GameStage>;
  if (game === "torre") return <GameStage key={k}><TowerGame play={play} onExit={exit} /></GameStage>;
  if (game === "cuatro") return <GameStage key={k}><ConnectFourGame play={play} onExit={exit} /></GameStage>;
  if (game === "sumas") return <GameStage key={k}><SumsGame play={play} onExit={exit} /></GameStage>;
  if (game === "escaleras") return <GameStage key={k}><LaddersGame play={play} onExit={exit} /></GameStage>;
  if (game === "piedra") return <GameStage key={k}><RpsGame play={play} onExit={exit} /></GameStage>;
  if (game === "topos") return <GameStage key={k}><MolesGame play={play} onExit={exit} /></GameStage>;
  if (game === "domino") return <GameStage key={k}><DominoGame play={play} onExit={exit} /></GameStage>;
  if (game === "damas") return <GameStage key={k}><CheckersGame play={play} onExit={exit} /></GameStage>;
  if (game === "huesos") return <GameStage key={k}><BonesGame play={play} onExit={exit} /></GameStage>;
  if (game === "sudoku") return <GameStage key={k}><SudokuGame play={play} onExit={exit} /></GameStage>;
  if (game === "cajitas") return <GameStage key={k}><BoxesGame play={play} onExit={exit} /></GameStage>;
  if (game === "barquitos") return <GameStage key={k}><ShipsGame play={play} onExit={exit} /></GameStage>;
  if (game === "gusanito") return <GameStage key={k}><WormGame play={play} onExit={exit} /></GameStage>;
  if (game === "voltea") return <GameStage key={k}><FlipGame play={play} onExit={exit} /></GameStage>;
  if (game === "colores") return <GameStage key={k}><CodeGame play={play} onExit={exit} /></GameStage>;
  if (game === "tubos") return <GameStage key={k}><PipesGame play={play} onExit={exit} /></GameStage>;
  if (game === "dibujo") return <GameStage key={k}><PicGame play={play} onExit={exit} /></GameStage>;
  if (game === "semillas") return <GameStage key={k}><SeedsGame play={play} onExit={exit} /></GameStage>;
  if (game === "deslizar") return <GameStage key={k}><SlideGame play={play} onExit={exit} /></GameStage>;
  if (game === "luces") return <GameStage key={k}><LightsGame play={play} onExit={exit} /></GameStage>;
  if (game === "saltafichas") return <GameStage key={k}><PegGame play={play} onExit={exit} /></GameStage>;
  if (game === "palitos") return <GameStage key={k}><SticksGame play={play} onExit={exit} /></GameStage>;
  if (game === "unecolores") return <GameStage key={k}><FlowGame play={play} onExit={exit} /></GameStage>;
  if (game === "mayormenor") return <GameStage key={k}><HiLoGame play={play} onExit={exit} /></GameStage>;
  if (game === "discos") return <GameStage key={k}><HanoiGame play={play} onExit={exit} /></GameStage>;
  if (game === "cajas") return <GameStage key={k}><SokobanGame play={play} onExit={exit} /></GameStage>;
  if (game === "charcos") return <GameStage key={k}><PuddlesGame play={play} onExit={exit} /></GameStage>;
  if (game === "pelotas") return <GameStage key={k}><BallSortGame play={play} onExit={exit} /></GameStage>;
  if (game === "puentes") return <GameStage key={k}><BridgesGame play={play} onExit={exit} /></GameStage>;
  if (game === "juntatres") return <GameStage key={k}><Match3Game play={play} onExit={exit} /></GameStage>;
  if (game === "rayo") return <GameStage key={k}><BeamGame play={play} onExit={exit} /></GameStage>;
  if (game === "magico") return <GameStage key={k}><MagicGame play={play} onExit={exit} /></GameStage>;
  if (game === "caballo") return <GameStage key={k}><KnightGame play={play} onExit={exit} /></GameStage>;
  if (game === "bloques") return <GameStage key={k}><BreakoutGame play={play} onExit={exit} /></GameStage>;
  if (game === "inunda") return <GameStage key={k}><FloodGame play={play} onExit={exit} /></GameStage>;
  if (game === "sumadiez") return <GameStage key={k}><SumTenGame play={play} onExit={exit} /></GameStage>;
  if (game === "quesigue") return <GameStage key={k}><PatternGame play={play} onExit={exit} /></GameStage>;
  if (game === "figura") return <GameStage key={k}><ShapeGame play={play} onExit={exit} /></GameStage>;
  if (game === "hora") return <GameStage key={k}><ClockGame play={play} onExit={exit} /></GameStage>;
  if (game === "puntos") return <GameStage key={k}><DotsGame play={play} onExit={exit} /></GameStage>;
  if (game === "flechas") return <GameStage key={k}><ArrowsGame play={play} onExit={exit} /></GameStage>;
  if (game === "espejo") return <GameStage key={k}><MirrorGame play={play} onExit={exit} /></GameStage>;
  if (game === "balanza") return <GameStage key={k}><BalanceGame play={play} onExit={exit} /></GameStage>;
  if (game === "rio") return <GameStage key={k}><RiverGame play={play} onExit={exit} /></GameStage>;
  if (game === "nova") return <GameStage key={k}><OddGame play={play} onExit={exit} /></GameStage>;
  if (game === "letras") return <GameStage key={k}><LettersGame play={play} onExit={exit} /></GameStage>;
  if (game === "hielo") return <GameStage key={k}><IceGame play={play} onExit={exit} /></GameStage>;
  if (game === "mapa") return <GameStage key={k}><MapGame play={play} onExit={exit} /></GameStage>;
  if (game === "programa") return <GameStage key={k}><ProgramGame play={play} onExit={exit} /></GameStage>;
  if (game === "quecambio") return <GameStage key={k}><WhatChangedGame play={play} onExit={exit} /></GameStage>;
  if (game === "rimas") return <GameStage key={k}><RhymeGame play={play} onExit={exit} /></GameStage>;
  if (game === "fracciones") return <GameStage key={k}><FractionGame play={play} onExit={exit} /></GameStage>;
  if (game === "paga") return <GameStage key={k}><PayGame play={play} onExit={exit} /></GameStage>;
  if (game === "opuestos") return <GameStage key={k}><OppositesGame play={play} onExit={exit} /></GameStage>;
  if (game === "calendario") return <GameStage key={k}><CalendarGame play={play} onExit={exit} /></GameStage>;
  if (game === "silabas") return <GameStage key={k}><SyllableGame play={play} onExit={exit} /></GameStage>;
  if (game === "crucigrama") return <GameStage key={k}><CrosswordGame play={play} onExit={exit} /></GameStage>;
  if (game === "oracion") return <GameStage key={k}><SentenceGame play={play} onExit={exit} /></GameStage>;
  if (game === "mide") return <GameStage key={k}><MeasureGame play={play} onExit={exit} /></GameStage>;
  if (game === "encadena") return <GameStage key={k}><ChainGame play={play} onExit={exit} /></GameStage>;
  if (game === "grafica") return <GameStage key={k}><GraphGame play={play} onExit={exit} /></GameStage>;
  if (game === "grupos") return <GameStage key={k}><GroupsGame play={play} onExit={exit} /></GameStage>;
  if (game === "restas") return <GameStage key={k}><SubtractGame play={play} onExit={exit} /></GameStage>;
  if (game === "brujula") return <GameStage key={k}><CompassGame play={play} onExit={exit} /></GameStage>;
  if (game === "adivinanzas") return <GameStage key={k}><RiddleGame play={play} onExit={exit} /></GameStage>;
  if (game === "cuenta") return <GameStage key={k}><CountGame play={play} onExit={exit} /></GameStage>;

  return (
    <div className="flex max-w-5xl flex-col gap-6">
      <h1 className="text-4xl">Sala de juegos</h1>

      <section aria-labelledby="reto" className="flex flex-wrap items-center gap-4 rounded-[2rem] border bg-card p-5">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-[var(--gold)] text-foreground"><Trophy className="size-7" aria-hidden /></span>
        <div className="min-w-0 flex-1">
          <h2 id="reto" className="text-xl">Reto del día</h2>
          <p className="text-sm text-muted-foreground">
            {gameName(challenge.game)} en {levelLabel(challenge.level).toLowerCase()}. Saca 3 estrellas o más y ganas +{CHALLENGE_BONUS.coins} monedas extra (aparte del tope).
          </p>
        </div>
        {challengeDone ? (
          <p className="rounded-full bg-secondary px-4 py-2 text-sm font-semibold">¡Cumplido hoy!</p>
        ) : (
          <Button className="h-12 rounded-2xl px-6" onClick={() => start(challenge.game, { level: challenge.level, seedKey: `reto:${day}`, challenge: true })}>Jugar el reto</Button>
        )}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Dificultad">
          <span className="text-sm font-semibold">Dificultad:</span>
          {LEVELS.map((l) => (
            <button key={l.id} type="button" role="radio" aria-checked={level === l.id} onClick={() => chooseLevel(l.id)} className={cn("min-h-11 rounded-full border-2 px-4 text-sm font-semibold", level === l.id ? "border-primary bg-primary text-primary-foreground" : "border-transparent bg-card")}>
              {l.label}{l.mult !== 1 ? ` · ×${l.mult}` : ""}
            </button>
          ))}
        </div>
        <p className="text-sm font-semibold text-muted-foreground">Hoy: {Math.min(today.coins, DAILY_COIN_CAP)} de {DAILY_COIN_CAP} monedas de la sala</p>
      </div>

      {score !== null && game && <Result game={game} play={play} score={score} onAgain={() => start(game, play)} onExit={exit} />}

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {LIST.map((g) => {
          const Icon = g.icon;
          const rec = scores[g.id];
          return (
            <li key={g.id}>
              <button type="button" onClick={() => start(g.id, { level })} className="flex h-full min-h-44 w-full flex-col items-start gap-3 rounded-[2rem] border bg-card p-6 text-left hover:bg-accent/40">
                <span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground"><Icon className="size-6" aria-hidden /></span>
                <span className="font-heading text-2xl">{gameName(g.id)}</span>
                <span className="text-sm text-muted-foreground">{g.text}</span>
                <span className="mt-auto flex flex-wrap items-center gap-2 text-xs font-semibold text-muted-foreground">
                  {rec ? (<><span>Récord</span><Stars value={starsOf(rec.best)} className="[&_span]:size-3.5 [&_svg]:size-3.5" /><span>({levelLabel(rec.best_level as Level).toLowerCase()}) · {rec.plays} {rec.plays === 1 ? "partida" : "partidas"}</span></>) : "Sin jugar todavía"}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-muted-foreground">En difícil se gana más por partida. El tope del día sigue igual: lo que más rinde es cocinar de verdad.</p>

      {game === "torta" && req && score === null && (
        <CakeGame request={req} who="una clienta de práctica" onCancel={exit} onDone={(s) => setScore(s.quality)} />
      )}
      {game === "horno" && score === null && <OvenGame name="una tanda de práctica" period={ovenPeriod(play.level)} onCancel={exit} onDone={(q) => setScore(q)} />}
    </div>
  );
}

export function SalaPage() {
  return useIsClient() ? <Inner /> : null;
}
