import { describe, expect, it } from "vitest";
import { rng } from "@/lib/game/engine";
import {
  AQUA_GOALS, BOOKS, DINOS, FISH, POPS, RETURNS, SNOW_PARTS, SOKO_LEVELS, TANKS, aquariumOf, feedState, fightOf, hashiCross, hashiDone, hashiMake, hashiPairs, hashiSpec,
  libraryOf, msCount, msMake, msOpen, msSpec, msWon, museumOf, pairKey, snowState, sokoDone, sokoParse, sokoSolve, sokoStep, sokoStuck, sortDeal, sortDone, sortMove,
  sortSolvable, sortSpec,
} from "@/lib/mochito-extra-10";

describe("biblioteca", () => {
  it("el libro de hoy es uno que no has leído y los del carrito van a lugares libres", () => {
    const l = libraryOf("2026-11-28", ["luna", "pato"]);
    expect(["luna", "pato"]).not.toContain(l.book.id);
    expect(l.returns.length).toBe(RETURNS);
    expect(l.returns.some((r) => r.shelf === l.book.shelf && r.num === l.book.num)).toBe(false);
    expect(new Set(BOOKS.map((b) => `${b.shelf}:${b.num}`)).size).toBe(BOOKS.length);
    expect(libraryOf("2026-11-28", BOOKS.map((b) => b.id)).book).toBeTruthy();
  });
});

describe("museo", () => {
  it("tres esqueletos y el nombre correcto siempre entre las opciones", () => {
    const m = museumOf("2026-11-28", ["trex"]);
    expect(m.length).toBe(3);
    expect(m.map((x) => x.dino.id)).not.toContain("trex");
    for (const x of m) { expect(x.options).toContain(x.dino.id); expect(new Set(x.options).size).toBe(3); }
    expect(DINOS.length).toBe(8);
  });
});

describe("acuario", () => {
  it("cada animal está en una pecera y la guía pide tres", () => {
    const a = aquariumOf("2026-11-28", []);
    expect(a.tanks.length).toBe(TANKS);
    expect(a.tanks.flat().sort()).toEqual(FISH.map((f) => f.id).sort());
    expect(a.goals.length).toBe(AQUA_GOALS);
    expect(feedState(7)).toBe("bien");
    expect(feedState(9)).toBe("mucho");
    expect(feedState(3)).toBe("poco");
  });
});

describe("nieve", () => {
  it("tamaños de las bolas y la guerrita", () => {
    expect(snowState(0, 70)).toBe("lista");
    expect(snowState(2, 50)).toBe("grande");
    expect(snowState(1, 20)).toBe("chica");
    expect(SNOW_PARTS[0].min).toBeGreaterThan(SNOW_PARTS[1].max);
    const f = fightOf("2026-11-28");
    expect(f.length).toBe(POPS);
    for (let i = 1; i < f.length; i++) expect(f[i].at).toBeGreaterThan(f[i - 1].at + f[i - 1].up);
  });
});

describe("empuja las cajas", () => {
  it("todos los niveles tienen solución en su mínimo de pasos", () => {
    for (const lv of Object.values(SOKO_LEVELS)) for (const { rows, par } of lv) {
      const s = sokoParse(rows);
      expect(s.boxes.length).toBe(s.goals.length);
      expect(sokoSolve(s)).toBe(par);
    }
  });
  it("no empuja dos cajas ni atraviesa paredes, y avisa de una esquina", () => {
    const s = sokoParse(["######", "#@$$.#", "#   .#", "######"]);
    expect(sokoStep(s, "derecha")).toBeNull();
    expect(sokoStep(s, "arriba")).toBeNull();
    const one = sokoParse(["#####", "#@$ #", "#  .#", "#####"]);
    const m = sokoStep(one, "derecha")!;
    expect(m.pushed).toBe(true);
    expect(sokoStuck(m.s)).toBe(true);
    expect(sokoDone(sokoParse(["####", "#@*#", "####"]))).toBe(true);
  });
});

describe("charcos escondidos", () => {
  it("el primer toque es seguro y destapa una zona", () => {
    for (const l of ["facil", "normal", "dificil"] as const) {
      const { n, m } = msSpec(l);
      const safe = Math.floor((n * n) / 2);
      const mines = msMake(rng(`ms${l}`), n, m, safe);
      expect(mines.filter(Boolean).length).toBe(m);
      expect(mines[safe]).toBe(false);
      expect(msCount(mines, n, safe)).toBe(0);
      const open = msOpen(mines, n, mines.map(() => false), safe);
      expect(open.filter(Boolean).length).toBeGreaterThan(1);
      expect(open.some((o, i) => o && mines[i])).toBe(false);
      expect(msWon(mines, mines.map((x) => !x))).toBe(true);
    }
  });
});

describe("ordena las pelotas", () => {
  it("se reparte con solución y los movimientos siguen la regla", () => {
    for (const l of ["facil", "normal", "dificil"] as const) {
      const s = sortSpec(l);
      const t = sortDeal(rng(`b${l}`), s.colors, s.cap, s.empty);
      expect(t.length).toBe(s.colors + s.empty);
      expect(t.flat().length).toBe(s.colors * s.cap);
      expect(sortSolvable(t, s.cap)).toBe(true);
      expect(sortDone(t, s.cap)).toBe(false);
    }
    expect(sortMove([[0, 1], [0]], 0, 1, 4)).toBeNull();
    expect(sortMove([[1, 0, 0], [0]], 0, 1, 4)).toEqual([[1], [0, 0, 0]]);
    expect(sortMove([[0, 0, 0], [0, 0]], 0, 1, 4)).toEqual([[0], [0, 0, 0, 0]]);
  });
});

describe("islas y puentes", () => {
  it("la solución del mapa cuadra, no se cruza y une todo", () => {
    for (const l of ["facil", "normal", "dificil"] as const) {
      const s = hashiSpec(l);
      const { islands, sol } = hashiMake(rng(`h${l}`), s.n, s.k);
      expect(islands.length).toBe(s.k);
      const pairs = hashiPairs(islands).map(([a, b]) => pairKey(a, b));
      const bridges: Record<string, number> = {};
      for (const b of sol) { expect(pairs).toContain(pairKey(b.a, b.b)); bridges[pairKey(b.a, b.b)] = b.w; }
      for (const p of sol) for (const q of sol) expect(hashiCross(islands, [p.a, p.b], [q.a, q.b])).toBe(false);
      expect(hashiDone(islands, bridges)).toBe(true);
      const first = Object.keys(bridges)[0];
      expect(hashiDone(islands, { ...bridges, [first]: 0 })).toBe(false);
    }
  });
  it("dos puentes en cruz se detectan", () => {
    const isl = [{ r: 1, c: 0, need: 1 }, { r: 1, c: 4, need: 1 }, { r: 0, c: 2, need: 1 }, { r: 3, c: 2, need: 1 }];
    expect(hashiCross(isl, [0, 1], [2, 3])).toBe(true);
  });
});
