import { rng, shuffle } from "@/lib/game/engine";

type Lvl = "facil" | "normal" | "dificil";

export type DiffKind = "color" | "falta" | "aparece" | "forma" | "direccion" | "tamano";
export interface DiffChange { id: string; label: string; kind: DiffKind; x: number; y: number; r: number; scale?: number }
export interface DiffScene { id: string; name: string; changes: DiffChange[] }

const c = (id: string, label: string, kind: DiffKind, x: number, y: number, r: number, scale?: number): DiffChange =>
  scale ? { id, label, kind, x, y, r, scale } : { id, label, kind, x, y, r };

/** Todas las escenas: cada cambio con su lugar y su zona para tocar, en un dibujo de 100×75. */
export const DIFF_SCENES: DiffScene[] = [
  { id: "parque", name: "Parque", changes: [
    c("sol", "El sol cambió de color", "color", 88, 11, 8),
    c("nube", "Falta la nube", "falta", 34, 10, 8),
    c("manzana", "Falta una manzana", "falta", 14, 26, 6),
    c("flor", "La flor cambió de color", "color", 64, 64, 5.5),
    c("pelota", "La pelota cambió de color", "color", 80, 66, 6),
    c("pajaro", "Falta el pájaro", "falta", 56, 40, 5.5),
    c("mariposa", "La mariposa cambió de color", "color", 70, 24, 6),
    c("ventana", "La ventana cambió de color", "color", 90, 42, 5.5),
    c("hueso", "Falta el hueso", "falta", 54, 70, 5),
    c("cometa", "El barrilete cambió de color", "color", 56, 9, 7),
    c("valla", "Falta una tabla de la cerca", "falta", 72, 50, 5.5),
    c("hongo", "El hongo cambió de color", "color", 8, 66, 6),
    c("banca", "La banca cambió de color", "color", 36, 62, 6),
    c("arbusto", "El arbusto es más grande", "tamano", 44, 49, 5, 1.4),
    c("globo", "Apareció un globo", "aparece", 26, 40, 5),
  ] },
  { id: "cocina", name: "Cocina", changes: [
    c("reloj", "El reloj marca otra hora", "direccion", 82, 12, 6),
    c("maceta", "La flor de la ventana cambió de color", "color", 50, 21, 5),
    c("taza", "La taza cambió de color", "color", 8, 22, 4.5),
    c("frasco", "Falta el frasco", "falta", 20, 22, 4.5),
    c("botella", "La botella cambió de forma", "forma", 31, 21, 4.5),
    c("sarten", "El sartén mira al otro lado", "direccion", 66, 14, 5),
    c("cuchara", "La cuchara es más grande", "tamano", 74, 31, 4.5, 1.4),
    c("tetera", "La tetera cambió de color", "color", 12, 42, 5.5),
    c("pan", "El pan cambió de forma", "forma", 28, 43, 5),
    c("frutero", "Falta una fruta", "falta", 44, 42, 5),
    c("galleta", "Apareció una galleta", "aparece", 60, 43, 4.5),
    c("olla", "La olla cambió de color", "color", 86, 41, 6),
    c("perilla", "La manija cambió de forma", "forma", 14, 61, 5),
    c("trapo", "El trapo cambió de color", "color", 36, 60, 5),
    c("plato", "Falta el hueso del plato", "falta", 60, 66, 5),
    c("lampara", "La lámpara es más pequeña", "tamano", 30, 6, 5, 0.65),
    c("abeja", "Apareció una abeja en la ventana", "aparece", 41, 13, 4),
  ] },
  { id: "playa", name: "Playa", changes: [
    c("sol", "El sol cambió de color", "color", 88, 10, 6),
    c("nube", "Falta la nube", "falta", 40, 8, 6),
    c("gaviota", "La gaviota vuela al otro lado", "direccion", 62, 14, 5),
    c("barco", "La vela cambió de color", "color", 20, 35, 6),
    c("boya", "Apareció una boya", "aparece", 48, 40, 4.5),
    c("pez", "El pez salta al otro lado", "direccion", 74, 38, 5),
    c("sombrilla", "La sombrilla cambió de color", "color", 86, 52, 6),
    c("castillo", "El castillo cambió de forma", "forma", 22, 60, 6),
    c("cubeta", "La cubeta cambió de color", "color", 37, 67, 5),
    c("pala", "La pala mira al otro lado", "direccion", 50, 60, 4.5),
    c("estrella", "La estrella de mar cambió de color", "color", 62, 69, 5),
    c("concha", "Falta la concha", "falta", 74, 62, 4.5),
    c("pelota", "La pelota es más grande", "tamano", 7, 53, 5, 1.4),
    c("cangrejo", "El cangrejo mira al otro lado", "direccion", 92, 68, 5),
    c("helado", "El helado cambió de color", "color", 34, 50, 4.5),
  ] },
  { id: "cuarto", name: "Mi cuarto", changes: [
    c("ventana", "En la ventana hay estrella en vez de luna", "forma", 80, 14, 6),
    c("cuadro", "El cuadro cambió de color", "color", 34, 14, 6),
    c("lampara", "La lámpara mira al otro lado", "direccion", 8, 10, 5),
    c("almohada", "La almohada cambió de color", "color", 10, 40, 5),
    c("osito", "Falta el osito", "falta", 26, 42, 5.5),
    c("cobija", "La cobija cambió de color", "color", 14, 52, 4.5),
    c("libro", "Un libro cambió de color", "color", 60, 24, 5),
    c("planta", "La planta cambió de forma", "forma", 72, 31, 5),
    c("despertador", "El despertador marca otra hora", "direccion", 48, 40, 5),
    c("alfombra", "La alfombra cambió de color", "color", 62, 64, 6),
    c("pelota", "La pelota es más grande", "tamano", 84, 66, 5, 1.4),
    c("cohete", "Apareció un cohete de juguete", "aparece", 92, 48, 5),
    c("zapatos", "Falta un zapato", "falta", 40, 68, 5),
    c("bloques", "Un bloque cambió de forma", "forma", 24, 66, 5),
    c("caja", "La caja de juguetes cambió de color", "color", 7, 66, 5),
    c("guirnalda", "Apareció una estrella en la pared", "aparece", 52, 8, 5),
  ] },
  { id: "granja", name: "Granja", changes: [
    c("sol", "El sol perdió sus rayos", "forma", 10, 10, 6),
    c("nube", "La nube es más grande", "tamano", 34, 8, 5, 1.4),
    c("pajaros", "Falta un pájaro", "falta", 56, 10, 5),
    c("veleta", "La veleta apunta al otro lado", "direccion", 82, 8, 5),
    c("ventana", "La ventana del granero cambió de color", "color", 83, 30, 5),
    c("puerta", "La puerta del granero cambió de forma", "forma", 83, 48, 6),
    c("vaca", "Las manchas de la vaca cambiaron de color", "color", 50, 46, 6),
    c("cerdo", "El cerdo mira al otro lado", "direccion", 30, 60, 6),
    c("gallina", "La gallina cambió de color", "color", 12, 51, 5),
    c("pollito", "Apareció un pollito", "aparece", 14, 66, 4.5),
    c("tractor", "El tractor cambió de color", "color", 64, 64, 6),
    c("heno", "El heno es más pequeño", "tamano", 93, 66, 5, 0.65),
    c("manzano", "Faltan las manzanas del árbol", "falta", 24, 32, 6),
    c("espantapajaros", "El sombrero cambió de color", "color", 44, 28, 6),
    c("cerca", "Falta una tabla de la cerca", "falta", 65, 44, 5),
    c("calabaza", "La calabaza cambió de color", "color", 46, 68, 5),
  ] },
  { id: "espacio", name: "Espacio", changes: [
    c("luna", "La luna cambió de forma", "forma", 12, 12, 6),
    c("anillo", "El planeta cambió de color", "color", 40, 14, 6),
    c("cohete", "La punta del cohete cambió de color", "color", 70, 24, 7),
    c("fugaz", "Apareció una estrella fugaz", "aparece", 90, 8, 5),
    c("satelite", "El satélite mira al otro lado", "direccion", 26, 32, 5),
    c("cometa", "Falta el cometa", "falta", 52, 37, 5),
    c("ovni", "Las luces del platillo cambiaron de color", "color", 88, 34, 6),
    c("astronauta", "El visor cambió de color", "color", 40, 52, 6),
    c("bandera", "La bandera mira al otro lado", "direccion", 58, 58, 5),
    c("crater", "El cráter es más grande", "tamano", 18, 66, 5, 1.4),
    c("roca", "La roca cambió de forma", "forma", 74, 66, 5),
    c("alien", "El amigo verde cambió de color", "color", 90, 60, 5),
    c("estrella", "La estrella cambió de forma", "forma", 6, 38, 5),
    c("planetita", "El planeta pequeño es más grande", "tamano", 58, 8, 4.5, 1.45),
    c("rover", "Falta la antena del carrito", "falta", 32, 68, 5),
  ] },
  { id: "tienda", name: "Tienda", changes: [
    c("letrero", "El letrero cambió de color", "color", 50, 6, 5),
    c("manzanas", "Las manzanas cambiaron de color", "color", 10, 16, 5),
    c("botella", "La botella cambió de forma", "forma", 24, 16, 5),
    c("frasco", "Falta la tapa del frasco", "falta", 38, 16, 5),
    c("cereal", "La caja de cereal es más grande", "tamano", 64, 16, 5, 1.3),
    c("pan", "El pan cambió de forma", "forma", 78, 16, 5),
    c("platanos", "Los plátanos están verdes", "color", 92, 16, 5),
    c("leche", "La leche cambió de color", "color", 10, 38, 5),
    c("queso", "El queso cambió de forma", "forma", 24, 38, 5),
    c("huevos", "Falta un huevo", "falta", 38, 38, 5),
    c("zanahorias", "Las zanahorias apuntan al otro lado", "direccion", 52, 38, 5),
    c("latas", "Apareció otra lata", "aparece", 66, 38, 5),
    c("canasta", "La canasta cambió de color", "color", 14, 62, 6),
    c("caja", "La caja registradora cambió de forma", "forma", 74, 57, 6),
    c("gato", "Apareció un gato", "aparece", 44, 64, 5),
    c("flores", "Las flores cambiaron de color", "color", 92, 64, 5),
  ] },
  { id: "salon", name: "Salón de clases", changes: [
    c("casa", "La casa del pizarrón cambió de forma", "forma", 40, 18, 6),
    c("solcito", "El sol del pizarrón cambió de color", "color", 60, 18, 6),
    c("reloj", "El reloj marca otra hora", "direccion", 88, 10, 6),
    c("ventana", "Apareció un pájaro en la ventana", "aparece", 10, 16, 6),
    c("cartel", "El cartel cambió de color", "color", 88, 31, 5),
    c("globo", "El globo terráqueo cambió de color", "color", 8, 40, 5),
    c("manzana", "La manzana cambió de color", "color", 40, 40, 4.5),
    c("libros", "Los libros son más grandes", "tamano", 56, 40, 5, 1.35),
    c("borrador", "Falta el borrador", "falta", 28, 33, 4.5),
    c("lapiz", "El lápiz apunta al otro lado", "direccion", 14, 62, 5),
    c("cuaderno", "El cuaderno cambió de color", "color", 30, 64, 5),
    c("mochila", "La mochila cambió de forma", "forma", 46, 66, 5),
    c("regla", "Falta la regla", "falta", 62, 62, 5),
    c("crayones", "Un crayón cambió de color", "color", 78, 64, 5),
    c("papelera", "La papelera es más pequeña", "tamano", 93, 62, 5, 0.65),
  ] },
  { id: "mar", name: "Bajo el mar", changes: [
    c("pez", "El pez nada al otro lado", "direccion", 20, 14, 5),
    c("pezrayas", "Las rayas del pez cambiaron de color", "color", 50, 10, 5),
    c("medusa", "La medusa es más grande", "tamano", 78, 12, 6, 1.35),
    c("burbujas", "Falta una burbuja", "falta", 36, 26, 5),
    c("tortuga", "La tortuga nada al otro lado", "direccion", 64, 28, 6),
    c("pulpo", "El pulpo cambió de color", "color", 88, 36, 6),
    c("caballito", "El caballito de mar cambió de color", "color", 8, 34, 5),
    c("pezglobo", "Apareció un pez globo", "aparece", 32, 44, 5),
    c("alga", "El alga cambió de color", "color", 50, 50, 5),
    c("cofre", "El cofre está abierto", "forma", 18, 64, 6),
    c("estrella", "La estrella de mar cambió de color", "color", 36, 66, 5),
    c("concha", "Apareció una concha", "aparece", 54, 68, 4.5),
    c("cangrejo", "El cangrejo mira al otro lado", "direccion", 70, 64, 5),
    c("coral", "El coral cambió de color", "color", 88, 62, 6),
    c("ancla", "Falta el ancla", "falta", 72, 46, 5),
  ] },
  { id: "bosque", name: "Bosque", changes: [
    c("sol", "El sol es más pequeño", "tamano", 90, 10, 6, 0.65),
    c("pajaro", "El pájaro cambió de color", "color", 22, 18, 5),
    c("nido", "Falta un huevo del nido", "falta", 40, 14, 5),
    c("ardilla", "La ardilla mira al otro lado", "direccion", 60, 26, 5),
    c("buho", "El búho cerró los ojos", "forma", 10, 30, 5),
    c("hongos", "Los hongos cambiaron de color", "color", 20, 62, 5),
    c("zorro", "El zorro cambió de color", "color", 40, 56, 6),
    c("conejo", "El conejo es más grande", "tamano", 62, 58, 5, 1.35),
    c("erizo", "El erizo mira al otro lado", "direccion", 84, 64, 5),
    c("mariposa", "La mariposa cambió de color", "color", 52, 40, 5),
    c("pina", "Apareció una piña de pino", "aparece", 78, 47, 4.5),
    c("flor", "Falta la flor", "falta", 8, 55, 5),
    c("tronco", "El tronco cambió de forma", "forma", 28, 46, 5),
    c("letrero", "La flecha apunta al otro lado", "direccion", 74, 14, 5),
    c("caracol", "El caracol cambió de color", "color", 48, 70, 4),
  ] },
  { id: "ciudad", name: "Ciudad", changes: [
    c("avion", "El avión vuela al otro lado", "direccion", 20, 8, 5),
    c("nube", "Falta la nube", "falta", 50, 8, 5),
    c("globo", "El globo cambió de color", "color", 80, 10, 6),
    c("ventana", "Una ventana se apagó", "color", 10, 26, 5),
    c("reloj", "El reloj marca otra hora", "direccion", 34, 22, 5),
    c("bandera", "La bandera cambió de forma", "forma", 58, 22, 5),
    c("antena", "Falta la antena", "falta", 72, 28, 5),
    c("letrero", "El letrero cambió de color", "color", 90, 34, 5),
    c("semaforo", "El semáforo está en verde", "color", 8, 44, 5),
    c("arbol", "El árbol es más grande", "tamano", 26, 44, 5, 1.35),
    c("farola", "La farola cambió de forma", "forma", 46, 42, 5),
    c("buzon", "El buzón cambió de color", "color", 64, 46, 5),
    c("auto", "El auto va al otro lado", "direccion", 24, 64, 6),
    c("bus", "El autobús cambió de color", "color", 50, 64, 6),
    c("bici", "Apareció una bicicleta", "aparece", 74, 64, 5),
    c("hidrante", "El hidrante cambió de color", "color", 92, 52, 5),
  ] },
  { id: "fiesta", name: "Fiesta", changes: [
    c("banderin", "Un banderín cambió de color", "color", 20, 6, 5),
    c("banderin2", "Falta un banderín", "falta", 80, 6, 5),
    c("globorojo", "El globo cambió de color", "color", 8, 24, 5),
    c("globo", "El globo es más grande", "tamano", 22, 29, 5, 1.35),
    c("globos", "Apareció un globo", "aparece", 90, 26, 5),
    c("pinata", "La piñata cambió de forma", "forma", 64, 20, 6),
    c("pastel", "Falta una vela", "falta", 46, 36, 6),
    c("vaso", "El vaso cambió de color", "color", 33, 38, 4.5),
    c("cupcake", "El betún cambió de color", "color", 60, 40, 4.5),
    c("regalo", "El moño cambió de color", "color", 12, 62, 6),
    c("regalo2", "La caja de regalo cambió de forma", "forma", 28, 66, 5),
    c("gorro", "El gorro es más pequeño", "tamano", 44, 66, 5, 0.65),
    c("osito", "Falta el osito", "falta", 60, 64, 5),
    c("matraca", "La matraca apunta al otro lado", "direccion", 76, 64, 5),
    c("serpentina", "La serpentina cambió de forma", "forma", 92, 48, 5),
  ] },
  { id: "invierno", name: "Invierno", changes: [
    c("nube", "La nube es más grande", "tamano", 16, 8, 5, 1.35),
    c("humo", "Falta el humo de la chimenea", "falta", 78, 9, 5),
    c("ventana", "La luz de la ventana cambió de color", "color", 84, 32, 5),
    c("corona", "Apareció una corona en la puerta", "aparece", 72, 40, 5),
    c("pino", "La estrella del pino cambió de forma", "forma", 42, 10, 5),
    c("pajaro", "El pajarito cambió de color", "color", 24, 26, 5),
    c("muneco", "La bufanda cambió de color", "color", 52, 44, 6),
    c("trineo", "El trineo va al otro lado", "direccion", 24, 62, 6),
    c("pinguino", "El pingüino mira al otro lado", "direccion", 8, 44, 5),
    c("guantes", "Los guantes cambiaron de color", "color", 40, 66, 5),
    c("bolas", "La bola de nieve es más grande", "tamano", 62, 66, 5, 1.4),
    c("huellas", "Faltan huellas", "falta", 80, 64, 5),
    c("carambanos", "Aparecieron carámbanos", "aparece", 93, 20, 4.5),
    c("patines", "Los patines cambiaron de color", "color", 94, 52, 4.5),
    c("copo", "El copo cambió de forma", "forma", 62, 24, 4.5),
  ] },
  { id: "jardin", name: "Jardín", changes: [
    c("arcoiris", "El arcoíris cambió de color", "color", 30, 10, 6),
    c("sol", "El sol perdió sus rayos", "forma", 88, 10, 6),
    c("abeja", "La abeja vuela al otro lado", "direccion", 52, 12, 4.5),
    c("regadera", "La regadera cambió de color", "color", 10, 44, 5),
    c("pajarera", "La casita de pájaros cambió de forma", "forma", 66, 26, 5),
    c("girasol", "El girasol es más grande", "tamano", 28, 32, 6, 1.3),
    c("tulipanes", "Un tulipán cambió de color", "color", 44, 40, 5),
    c("mariposa", "Apareció una mariposa", "aparece", 82, 32, 5),
    c("pato", "El pato nada al otro lado", "direccion", 62, 52, 5),
    c("nenufar", "Falta el nenúfar", "falta", 78, 58, 4.5),
    c("caracol", "Falta el caracol", "falta", 20, 64, 4.5),
    c("gnomo", "El gorro del gnomo cambió de color", "color", 36, 62, 5),
    c("fresas", "La fresa es más grande", "tamano", 50, 68, 5, 1.4),
    c("carretilla", "La carretilla cambió de color", "color", 90, 66, 6),
    c("manguera", "La manguera cambió de forma", "forma", 6, 61, 4.5),
  ] },
  { id: "tren", name: "Estación de tren", changes: [
    c("reloj", "El reloj marca otra hora", "direccion", 50, 10, 6),
    c("nube", "Falta la nube", "falta", 20, 8, 5),
    c("pajaro", "Apareció un pájaro", "aparece", 80, 8, 5),
    c("letrero", "El letrero cambió de color", "color", 30, 22, 5),
    c("farol", "El farol es más grande", "tamano", 70, 21, 5, 1.35),
    c("humo", "El humo cambió de forma", "forma", 12, 31, 5),
    c("ventana", "La ventana de la locomotora cambió de color", "color", 24, 44, 5),
    c("pasajero", "Apareció alguien en la ventana", "aparece", 46, 44, 5),
    c("vagon", "La ventana del vagón cambió de color", "color", 68, 44, 5),
    c("rueda", "La rueda cambió de forma", "forma", 30, 56, 5),
    c("maleta", "La maleta cambió de color", "color", 20, 67, 5),
    c("paraguas", "El paraguas apunta al otro lado", "direccion", 44, 67, 5),
    c("gato", "Apareció un gato", "aparece", 62, 67, 5),
    c("bote", "El bote de basura cambió de forma", "forma", 80, 66, 5),
    c("senal", "La señal está en verde", "color", 92, 40, 5),
  ] },
];

export const DIFF_SCENE_IDS = DIFF_SCENES.map((s) => s.id);
/** La escena por su id (si no existe, el parque). */
export const sceneOf = (id: string) => DIFF_SCENES.find((s) => s.id === id) ?? DIFF_SCENES[0];

/** Las cantidades que se pueden elegir en «¿Cuántas?» para esa escena. */
export const COUNT_OPTIONS = [3, 5, 7, 10] as const;
export const countOptions = (scene: DiffScene) => COUNT_OPTIONS.filter((n) => n <= scene.changes.length);

/** Cuántas diferencias según el nivel: fácil 3-4, normal 6, difícil 8-10. */
export function levelCount(level: Lvl, rnd: () => number) {
  if (level === "facil") return 3 + Math.floor(rnd() * 2);
  if (level === "dificil") return 8 + Math.floor(rnd() * 3);
  return 6;
}

/** Nunca pide más diferencias de las que tiene la escena (ni menos de una). */
export const clampCount = (n: number, scene: DiffScene) => Math.max(1, Math.min(Math.round(n), scene.changes.length));

/** Elige qué cambios lleva esta partida. */
export const pickChanges = (rnd: () => number, scene: DiffScene, n: number) =>
  shuffle(scene.changes.map((ch) => ch.id), rnd).slice(0, clampCount(n, scene));

/** Una escena al azar. */
export const randomScene = (rnd: () => number) => DIFF_SCENES[Math.floor(rnd() * DIFF_SCENES.length)];

/** Arma una partida: escena y cambios. `count` null = según el nivel. */
export function diffRound(rnd: () => number, level: Lvl, sceneId: string | null, count: number | null) {
  const scene = sceneId ? sceneOf(sceneId) : randomScene(rnd);
  const n = count ?? levelCount(level, rnd);
  return { sceneId: scene.id, ids: pickChanges(rnd, scene, n) };
}

/** Las diferencias del día: la misma escena y los mismos cambios para toda la familia. */
export function dailyRound(key: string) {
  const rnd = rng("dif:" + key);
  const scene = randomScene(rnd);
  return { sceneId: scene.id, ids: pickChanges(rnd, scene, 6) };
}

/** Qué cambio (de los que faltan) tocaste, si alguno. */
export function diffHit(x: number, y: number, scene: DiffScene, left: string[]): string | null {
  let best: string | null = null;
  let bestD = Infinity;
  for (const ch of scene.changes) {
    if (!left.includes(ch.id)) continue;
    const dist = Math.hypot(x - ch.x, y - ch.y);
    if (dist <= ch.r + 1.5 && dist < bestD) { best = ch.id; bestD = dist; }
  }
  return best;
}

/** Zona suave de la lupa: un círculo más grande que no está justo encima del cambio. */
export function hintZone(ch: DiffChange, rnd: () => number) {
  const a = rnd() * Math.PI * 2, d = ch.r * 0.6 * rnd();
  const r = ch.r * 2.2;
  const x = Math.min(100 - r * 0.6, Math.max(r * 0.6, ch.x + Math.cos(a) * d));
  const y = Math.min(75 - r * 0.6, Math.max(r * 0.6, ch.y + Math.sin(a) * d));
  return { x, y, r };
}

/** Puntuación justa: encontradas, menos un poco por toques de más y por lupas; rendirse baja más. */
export function diffScore(found: number, total: number, mistakes: number, hints: number, gaveUp: boolean) {
  if (total <= 0) return 0;
  let s = found / total - Math.min(0.4, mistakes * 0.05) - hints * (0.5 / total);
  if (gaveUp) s *= 0.85;
  return Math.max(0, Math.round(Math.min(1, s) * 100) / 100);
}

/** Clave de localStorage para saber si hoy ya se hicieron las del día. */
export const dailyStoreKey = (key: string) => `mochito-dif-dia:${key}`;
