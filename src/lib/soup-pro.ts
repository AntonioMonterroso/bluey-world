import { rng, shuffle } from "./game/engine";

export type SoupLevel = "facil" | "normal" | "dificil";

export const ICON_KEYS = [
  "Dog", "Bone", "PawPrint", "Cookie", "Volleyball", "Footprints", "Ear", "Trees", "Bed", "Bath", "Sparkles", "Heart",
  "Cat", "Rabbit", "Squirrel", "Turtle", "Snail", "Rat", "Panda", "Fish", "Bird",
  "Fence", "Egg", "Milk", "Wheat", "Tractor",
  "Waves", "Shell", "Shrimp", "Ship", "Sailboat", "Anchor", "Lighthouse", "TreePalm",
  "Leaf", "Flower", "Banana", "Bug",
  "ShoppingBasket", "Apple", "Cherry", "Grape", "Citrus", "Avocado",
  "Salad", "Carrot", "Broccoli", "LeafyGreen", "Bean",
  "Utensils", "Pizza", "Soup", "Drumstick", "Beef", "Sandwich", "Ham", "Bacon", "Popcorn",
  "Dessert", "Cake", "CakeSlice", "IceCream", "Donut", "Candy", "Lollipop", "Cupcake",
  "Palette", "Hash", "Dice1", "Dice2", "Dice3", "Dice4", "Dice5", "Dice6",
  "School", "Pencil", "BookOpen", "NotebookPen", "Backpack", "Ruler", "Eraser", "Scissors",
  "House", "DoorOpen", "Sofa", "Lamp", "ShowerHead", "Key", "Tv", "Clock", "BrickWall",
  "ChefHat", "CookingPot", "GlassWater", "Coffee", "Blender", "Refrigerator", "Microwave",
  "Shirt", "SportShoe", "Glasses",
  "PersonStanding", "Eye", "Mouth", "Hand", "Brain",
  "ToyBrick", "Car", "TrainFront", "Balloon", "Bot", "Drum", "Plane",
  "Route", "Bus", "Bike", "Motorbike", "Truck", "CarTaxiFront", "Rocket", "Ambulance", "TramFront",
  "BriefcaseBusiness", "Stethoscope", "Hammer", "Brush", "Wrench", "Camera", "Mic", "Shovel", "FireExtinguisher", "Croissant",
  "Trophy", "RugbyBall", "ChessKnight", "Dumbbell", "Goal",
  "Music", "Guitar", "Piano", "Bell",
  "CloudSun", "Sun", "CloudRain", "Cloud", "Wind", "Snowflake", "Zap", "CloudLightning", "Rainbow", "CloudFog", "CloudHail",
  "ThermometerSun", "ThermometerSnowflake", "Tornado", "Droplets", "Umbrella",
  "Orbit", "Moon", "Star", "Galaxy", "Satellite", "Earth", "Telescope", "Eclipse",
  "Sprout", "Rose", "TreeDeciduous", "TreePine", "PlantPot", "Shrub", "Clover",
  "HouseHeart", "Baby", "Drama", "Smile", "Frown", "Angry", "Laugh", "Shuffle",
] as const;
export type IconKey = (typeof ICON_KEYS)[number];

export interface SoupWord { word: string; label: string; icon: IconKey; color?: string }
export interface SoupTheme { id: string; name: string; icon: IconKey; words: SoupWord[] }

const PLAIN: Record<string, string> = { Á: "A", É: "E", Í: "I", Ó: "O", Ú: "U", Ü: "U" };
/** La palabra como va en la cuadrícula: sin tildes, pero con Ñ. */
export const plain = (label: string) => label.toUpperCase().replace(/[ÁÉÍÓÚÜ]/g, (c) => PLAIN[c]);

function theme(id: string, name: string, icon: IconKey, list: string, colors?: Record<string, string>): SoupTheme {
  const words = list.split(",").map((s) => {
    const [label, ic] = s.trim().split(/\s+/);
    return { word: plain(label), label, icon: (ic as IconKey | undefined) ?? icon, color: colors?.[label] };
  });
  return { id, name, icon, words };
}

const COLOR_HEX: Record<string, string> = {
  ROJO: "#e0413a", AZUL: "#2f6fd6", VERDE: "#2f9e4a", AMARILLO: "#e8b917", NARANJA: "#ef7d1a", MORADO: "#7b3fb8",
  ROSADO: "#ec6fa4", BLANCO: "#f4f1ea", NEGRO: "#2a2622", GRIS: "#8a8a8a", CAFÉ: "#7a4b25", CELESTE: "#5bbbe8",
  DORADO: "#c9a227", PLATEADO: "#b8bcc2", VIOLETA: "#8f5bd6", TURQUESA: "#22b3a6", LILA: "#b99ae0", CREMA: "#efe1b8",
};

export const THEMES: SoupTheme[] = [
  theme("perritos", "Perritos", "Dog", "PERRO Dog, HUESO Bone, PATITA PawPrint, COLITA, GALLETA Cookie, PELOTA Volleyball, PASEO Footprints, CORREA, LADRA, OREJAS Ear, CACHORRO Dog, PARQUE Trees, MOCHITO Dog, COLLAR, CAMITA Bed, BAÑO Bath, AMIGO, TRUCO Sparkles, PLATITO, CARIÑO Heart"),
  theme("animales", "Animales", "PawPrint", "GATO Cat, CONEJO Rabbit, ARDILLA Squirrel, TORTUGA Turtle, CARACOL Snail, RATÓN Rat, PANDA Panda, PEZ Fish, PÁJARO Bird, PERRO Dog, LEÓN, TIGRE, OSO, JIRAFA, ELEFANTE, CEBRA, ZORRO, LOBO, CANGURO, CAMELLO"),
  theme("granja", "Granja", "Fence", "VACA, CERDO, OVEJA, CABRA, GALLINA, GALLO, POLLITO, CABALLO, BURRO, PATO Bird, HUEVO Egg, LECHE Milk, TRIGO Wheat, TRACTOR Tractor, ESTABLO, GRANJERO, MAÍZ, HENO, CERCA Fence"),
  theme("mar", "Mar", "Waves", "PEZ Fish, BALLENA, DELFÍN, PULPO, TIBURÓN, CANGREJO, CONCHA Shell, CAMARÓN Shrimp, FOCA, MEDUSA, ALGA, ARENA, OLA Waves, BARCO Ship, VELERO Sailboat, ANCLA Anchor, FARO Lighthouse, CORAL, TORTUGA Turtle, ISLA TreePalm"),
  theme("selva", "Selva", "Trees", "MONO, TUCÁN Bird, LORO Bird, JAGUAR, SERPIENTE, COCODRILO, GORILA, PEREZOSO, RANA, TAPIR, LIANA, PALMERA TreePalm, HOJA Leaf, RÍO, CASCADA, IGUANA, PUMA, ORQUÍDEA Flower, BANANO Banana, TIGRE"),
  theme("insectos", "Insectos", "Bug", "ABEJA, HORMIGA, MARIPOSA, MOSCA, MOSQUITO, GRILLO, MARIQUITA, LIBÉLULA, ESCARABAJO, LUCIÉRNAGA, POLILLA, AVISPA, CIGARRA, PULGA, TERMITA, ORUGA, PIOJO, CUCARACHA"),
  theme("aves", "Aves", "Bird", "ÁGUILA, BÚHO, LECHUZA, LORO, TUCÁN, PALOMA, PATO, GANSO, CISNE, GAVIOTA, PELÍCANO, FLAMENCO, PINGÜINO, COLIBRÍ, CANARIO, GORRIÓN, QUETZAL, CUERVO, PAVO, AVESTRUZ"),
  theme("frutas", "Frutas", "ShoppingBasket", "MANZANA Apple, BANANO Banana, CEREZA Cherry, UVA Grape, LIMÓN Citrus, NARANJA Citrus, AGUACATE Avocado, FRESA, PIÑA, MANGO, PERA, SANDÍA, MELÓN, PAPAYA, KIWI, DURAZNO, CIRUELA, COCO, MORA, GUAYABA"),
  theme("verduras", "Verduras", "Salad", "ZANAHORIA Carrot, BRÓCOLI Broccoli, LECHUGA LeafyGreen, TOMATE, PAPA, CEBOLLA, AJO, PEPINO, CHILE, ELOTE, FRIJOL Bean, ARVEJA, ESPINACA LeafyGreen, APIO, RÁBANO, CALABAZA, REPOLLO, BERENJENA, CHAYOTE, EJOTE Bean"),
  theme("comida", "Comida", "Utensils", "PIZZA Pizza, SOPA Soup, PAN, ARROZ, HUEVO Egg, QUESO, POLLO Drumstick, CARNE Beef, PESCADO Fish, TORTILLA, TAMAL, TACO, SÁNDWICH Sandwich, ENSALADA Salad, FIDEOS, FRIJOLES Bean, JAMÓN Ham, TOCINO Bacon, PALOMITAS Popcorn"),
  theme("postres", "Postres", "Dessert", "PASTEL Cake, GALLETA Cookie, HELADO IceCream, DONA Donut, DULCE Candy, PALETA Lollipop, FLAN, GELATINA, CHOCOLATE, MAGDALENA Cupcake, CREPA, MERENGUE, CHURRO, BUÑUELO, BOMBÓN, CARAMELO Candy, TARTA CakeSlice, PANQUEQUE"),
  theme("colores", "Colores", "Palette", Object.keys(COLOR_HEX).join(", "), COLOR_HEX),
  theme("numeros", "Números", "Hash", "UNO Dice1, DOS Dice2, TRES Dice3, CUATRO Dice4, CINCO Dice5, SEIS Dice6, SIETE, OCHO, NUEVE, DIEZ, ONCE, DOCE, TRECE, CATORCE, QUINCE, VEINTE, CIEN, MIL"),
  theme("escuela", "Escuela", "School", "LÁPIZ Pencil, LIBRO BookOpen, CUADERNO NotebookPen, MOCHILA Backpack, PIZARRA, REGLA Ruler, BORRADOR Eraser, TIJERAS Scissors, CRAYÓN, GOMA, AULA, RECREO, TAREA, PUPITRE, CLASE, LETRAS, NÚMEROS Hash, ESTUCHE"),
  theme("casa", "Casa", "House", "PUERTA DoorOpen, VENTANA, TECHO, CUARTO, CAMA Bed, SOFÁ Sofa, SILLA, MESA, LÁMPARA Lamp, BAÑO Bath, DUCHA ShowerHead, ESPEJO, ALFOMBRA, JARDÍN, LLAVE Key, ESCALERA, CORTINA, TELE Tv, RELOJ Clock, PARED BrickWall"),
  theme("cocina", "Cocina", "ChefHat", "OLLA CookingPot, SARTÉN, ESTUFA, HORNO, CUCHARA, TENEDOR, CUCHILLO, PLATO, VASO GlassWater, TAZA Coffee, LICUADORA Blender, REFRI Refrigerator, DELANTAL, GORRO ChefHat, RECETA, BATIDOR, SALERO, TOSTADOR, MICROONDAS Microwave, JARRA"),
  theme("ropa", "Ropa", "Shirt", "PLAYERA Shirt, PANTALÓN, VESTIDO, FALDA, SUÉTER, CHAQUETA, ZAPATO, TENIS SportShoe, CALCETÍN, GORRA, SOMBRERO, BUFANDA, GUANTES, PIJAMA, BOTAS, LENTES Glasses, CINTURÓN, SANDALIAS, BLUSA, ABRIGO"),
  theme("cuerpo", "Cuerpo", "PersonStanding", "CABEZA, OJO Eye, OREJA Ear, NARIZ, BOCA Mouth, DIENTE, LENGUA, MANO Hand, DEDO, BRAZO, CODO, PIERNA, RODILLA, PIE Footprints, PELO, CUELLO, ESPALDA, HOMBRO, CORAZÓN Heart, CEREBRO Brain"),
  theme("juguetes", "Juguetes", "ToyBrick", "PELOTA Volleyball, MUÑECA, CARRITO Car, TREN TrainFront, CUBOS ToyBrick, PELUCHE, TROMPO, YOYO, COMETA, GLOBO Balloon, ROBOT Bot, DADO Dice5, CANICAS, TAMBOR Drum, PATINETA, AVIONCITO Plane, BARQUITO Sailboat, PIRINOLA"),
  theme("transportes", "Transportes", "Route", "CARRO Car, BUS Bus, TREN TrainFront, AVIÓN Plane, BARCO Ship, BICI Bike, MOTO Motorbike, CAMIÓN Truck, TAXI CarTaxiFront, METRO, COHETE Rocket, AMBULANCIA Ambulance, TRACTOR Tractor, VELERO Sailboat, TRANVÍA TramFront, CANOA, CAMIONETA, LANCHA"),
  theme("oficios", "Oficios", "BriefcaseBusiness", "CHEF ChefHat, PILOTO Plane, POLICÍA, DENTISTA, ARTISTA Palette, CARTERO, PANADERO Croissant, BOMBERO FireExtinguisher, MÉDICO Stethoscope, CARPINTERO Hammer, PINTOR Brush, CAJERO, GRANJERO Tractor, MECÁNICO Wrench, ASTRONAUTA Rocket, CANTANTE Mic, JARDINERO Shovel, FOTÓGRAFO Camera, COCINERO ChefHat"),
  theme("deportes", "Deportes", "Trophy", "FÚTBOL, BÁSQUETBOL, BÉISBOL, TENIS, VOLEIBOL Volleyball, NATACIÓN, CICLISMO Bike, KÁRATE, BOXEO, GOLF, RUGBY RugbyBall, CARRERA, PATINAJE, SURF, ESQUÍ, AJEDREZ ChessKnight, GIMNASIA, YOGA, PESAS Dumbbell, GOL Goal"),
  theme("instrumentos", "Instrumentos", "Music", "GUITARRA Guitar, PIANO Piano, TAMBOR Drum, FLAUTA, VIOLÍN, MARIMBA, TROMPETA, ARPA, MARACAS, BATERÍA Drum, SAXOFÓN, CLARINETE, UKELELE, BAJO, ACORDEÓN, TRIÁNGULO, XILÓFONO, CAMPANA Bell, PANDERETA, ARMÓNICA"),
  theme("clima", "Clima", "CloudSun", "SOL Sun, LLUVIA CloudRain, NUBE Cloud, VIENTO Wind, NIEVE Snowflake, RAYO Zap, TRUENO CloudLightning, ARCOÍRIS Rainbow, NIEBLA CloudFog, GRANIZO CloudHail, CALOR ThermometerSun, FRÍO ThermometerSnowflake, TORMENTA CloudLightning, HURACÁN, TORNADO Tornado, ROCÍO Droplets, BRISA Wind, CHARCO, PARAGUAS Umbrella"),
  theme("espacio", "Espacio", "Orbit", "SOL Sun, LUNA Moon, ESTRELLA Star, PLANETA, COHETE Rocket, COMETA, GALAXIA Galaxy, ASTRONAUTA Rocket, SATÉLITE Satellite, TIERRA Earth, MARTE, SATURNO, ÓRBITA Orbit, TELESCOPIO Telescope, ECLIPSE Eclipse, METEORITO, NAVE Rocket, ASTEROIDE, CRÁTER"),
  theme("plantas", "Plantas", "Sprout", "FLOR Flower, ROSA Rose, ÁRBOL TreeDeciduous, PINO TreePine, HOJA Leaf, SEMILLA, RAÍZ, TALLO, CACTUS, HELECHO, GIRASOL, MACETA PlantPot, CÉSPED, ARBUSTO Shrub, TRÉBOL Clover, PALMERA TreePalm, MUSGO, BROTE Sprout, PÉTALO, TULIPÁN"),
  theme("familia", "Familia", "HouseHeart", "MAMÁ, PAPÁ, HERMANO, HERMANA, ABUELO, ABUELA, TÍO, TÍA, PRIMO, PRIMA, BEBÉ Baby, HIJO, HIJA, NIETO, NIETA, SOBRINO, SOBRINA, MASCOTA PawPrint, HOGAR HouseHeart"),
  theme("emociones", "Emociones", "Drama", "FELIZ Smile, TRISTE Frown, ENOJO Angry, MIEDO, CALMA, SORPRESA, ALEGRÍA Laugh, AMOR Heart, TERNURA, ORGULLO, VERGÜENZA, CELOS, TIMIDEZ, CONFIANZA, ÁNIMO, ESPERANZA, NERVIOS, GRATITUD, PAZ"),
];

export const MIXED_ID = "revueltos";
export const MIXED: SoupTheme = {
  id: MIXED_ID,
  name: "Revueltos",
  icon: "Shuffle",
  words: (() => {
    const seen = new Set<string>();
    return THEMES.flatMap((t) => t.words).filter((w) => (seen.has(w.word) ? false : (seen.add(w.word), true)));
  })(),
};
export const ALL_THEMES: SoupTheme[] = [MIXED, ...THEMES];
export const themeOf = (id: string) => ALL_THEMES.find((t) => t.id === id) ?? THEMES[0];

export const SIZES = [6, 8, 10, 12, 14] as const;
export type SoupSize = (typeof SIZES)[number];
export const WORDS_FOR: Record<SoupSize, number> = { 6: 4, 8: 6, 10: 8, 12: 10, 14: 12 };
export const DEFAULT_SIZE: Record<SoupLevel, SoupSize> = { facil: 8, normal: 10, dificil: 12 };

/** Direcciones en que pueden ir las palabras según el nivel. */
export function soupDirs(level: SoupLevel): [number, number][] {
  const easy: [number, number][] = [[0, 1], [1, 0]];
  const diag: [number, number][] = [[1, 1], [-1, 1]];
  const back: [number, number][] = [[0, -1], [-1, 0], [-1, -1], [1, -1]];
  return level === "facil" ? easy : level === "normal" ? [...easy, ...diag] : [...easy, ...diag, ...back];
}

export interface PlacedWord extends SoupWord { cells: number[] }
export interface Soup { size: number; themeId: string; level: SoupLevel; cells: string[]; words: PlacedWord[] }

const FILL = "AAAAABCCDDEEEEEFGHIIIJLLMMNNÑOOOOPPQRRRSSSTTUUUVYZ";

/** Elige palabras que quepan y que ninguna esté dentro de otra. */
export function soupPick(rnd: () => number, words: SoupWord[], size: number, n: number): SoupWord[] {
  const out: SoupWord[] = [];
  for (const w of shuffle(words.filter((x) => x.word.length <= size), rnd)) {
    if (out.length >= n) break;
    if (out.some((o) => o.word.includes(w.word) || w.word.includes(o.word))) continue;
    out.push(w);
  }
  return out;
}

function tryPlace(rnd: () => number, words: SoupWord[], size: number, dirs: [number, number][]): PlacedWord[] | null {
  const cells: string[] = Array(size * size).fill("");
  const placed: PlacedWord[] = [];
  for (const w of [...words].sort((a, b) => b.word.length - a.word.length)) {
    const chars = [...w.word];
    let done = false;
    for (let tries = 0; tries < 120 && !done; tries++) {
      const [dr, dc] = dirs[Math.floor(rnd() * dirs.length)];
      const r0 = Math.floor(rnd() * size), c0 = Math.floor(rnd() * size);
      const rEnd = r0 + dr * (chars.length - 1), cEnd = c0 + dc * (chars.length - 1);
      if (rEnd < 0 || cEnd < 0 || rEnd >= size || cEnd >= size) continue;
      const pos = chars.map((_, k) => (r0 + dr * k) * size + c0 + dc * k);
      if (pos.some((i, k) => cells[i] && cells[i] !== chars[k])) continue;
      pos.forEach((i, k) => { cells[i] = chars[k]; });
      placed.push({ ...w, cells: pos });
      done = true;
    }
    if (!done) return null;
  }
  return placed;
}

function rowsPlace(rnd: () => number, words: SoupWord[], size: number): PlacedWord[] {
  const rows = shuffle(Array.from({ length: size }, (_, r) => r), rnd);
  return words.map((w, k) => {
    const c0 = Math.floor(rnd() * (size - w.word.length + 1));
    return { ...w, cells: [...w.word].map((_, j) => rows[k] * size + c0 + j) };
  });
}

/** Arma la sopa del tema, del tamaño y nivel pedidos; nunca falla. */
export function soupOf(rnd: () => number, themeId: string, size: number, level: SoupLevel): Soup {
  const t = themeOf(themeId);
  const n = WORDS_FOR[size as SoupSize] ?? Math.max(3, size - 2);
  const words = soupPick(rnd, t.words, size, n);
  const dirs = soupDirs(level);
  let placed: PlacedWord[] | null = null;
  for (let attempt = 0; attempt < 60 && !placed; attempt++) placed = tryPlace(rnd, words, size, dirs);
  placed ??= rowsPlace(rnd, words, size);
  const cells: string[] = Array(size * size).fill("");
  for (const w of placed) w.cells.forEach((i, k) => { cells[i] = [...w.word][k]; });
  for (let i = 0; i < cells.length; i++) if (!cells[i]) cells[i] = FILL[Math.floor(rnd() * FILL.length)];
  const order = new Map(words.map((w, k) => [w.word, k]));
  placed.sort((a, b) => order.get(a.word)! - order.get(b.word)!);
  return { size, themeId: t.id, level, cells, words: placed };
}

/** Las casillas en línea recta de a hasta b (o null si no están en línea). */
export function soupLine(size: number, a: number, b: number): number[] | null {
  const ra = Math.floor(a / size), ca = a % size, rb = Math.floor(b / size), cb = b % size;
  if (!(ra === rb || ca === cb || Math.abs(rb - ra) === Math.abs(cb - ca))) return null;
  const dr = Math.sign(rb - ra), dc = Math.sign(cb - ca);
  const len = Math.max(Math.abs(rb - ra), Math.abs(cb - ca));
  return Array.from({ length: len + 1 }, (_, k) => (ra + dr * k) * size + ca + dc * k);
}

/** Ajusta el final del arrastre a la línea recta más cercana (horizontal, vertical o diagonal). */
export function soupSnap(size: number, a: number, b: number): number {
  const ra = Math.floor(a / size), ca = a % size;
  const dr = Math.floor(b / size) - ra, dc = (b % size) - ca;
  if (dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc)) return b;
  const oct = Math.round(Math.atan2(dr, dc) / (Math.PI / 4));
  const sr = Math.round(Math.sin((oct * Math.PI) / 4)), sc = Math.round(Math.cos((oct * Math.PI) / 4));
  let len = sr && sc ? Math.round((Math.abs(dr) + Math.abs(dc)) / 2) : sr ? Math.abs(dr) : Math.abs(dc);
  while (len > 0) {
    const r = ra + sr * len, c = ca + sc * len;
    if (r >= 0 && c >= 0 && r < size && c < size) return r * size + c;
    len--;
  }
  return a;
}

/** Qué palabra marcaste de a hasta b (en cualquier sentido). */
export function soupFind(s: Soup, a: number, b: number): string | null {
  const line = soupLine(s.size, a, b);
  if (!line) return null;
  const key = line.join(",");
  const back = [...line].reverse().join(",");
  return s.words.find((w) => { const k = w.cells.join(","); return k === key || k === back; })?.word ?? null;
}

/** Puntaje de 0 a 1: baja un poco con cada fallo y cada ayuda. */
export const soupScore = (found: number, total: number, misses: number, hints = 0) =>
  Math.max(0, Math.round(Math.min(1, found / total - misses * 0.04 - hints * 0.05) * 100) / 100);

/** La sopa del día: tema, tamaño y palabras salen de la fecha, igual para toda la familia. */
export function dailySoup(day: string): Soup {
  const rnd = rng("sopa:" + day);
  const t = THEMES[Math.floor(rnd() * THEMES.length)];
  const size = ([8, 10, 12] as const)[Math.floor(rnd() * 3)];
  return soupOf(rnd, t.id, size, "normal");
}

export const dailyDoneKey = (day: string) => `sopa-dia:${day}`;
