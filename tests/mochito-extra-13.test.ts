import { describe, expect, it } from "vitest";
import { rng } from "@/lib/game/engine";
import {
  ARROW_ROUNDS, BUTTERFLIES, COSTUMES, DOT_PICTURES, LANES, RIVER_ROWS, TRUNK, arrowsMake, butterfliesFor, clockAdd, clockMake, closestCostume, costumeOf, dotsMake, followArrows,
  gearReady, guestsOf, placeAt, puddleTimes, riverOf, rotate, shapeMake, splashAt, timeWords,
} from "@/lib/mochito-extra-13";

describe("paseo en bote", () => {
  it("cada fila deja carriles libres y el animal nunca está sobre el tronco", () => {
    for (const day of ["2026-12-01", "2026-12-02", "2026-12-25"]) {
      const river = riverOf(day);
      expect(river).toHaveLength(RIVER_ROWS);
      expect(river[0].log).toBeNull();
      for (const row of river) {
        if (row.animal) expect(row.animal.lane).not.toBe(row.log);
        if (row.log !== null) expect(row.log).toBeLessThan(LANES);
      }
      expect(river.filter((r) => r.animal).length).toBe(5);
    }
  });
});

describe("día de lluvia", () => {
  it("solo sirve lo de lluvia", () => {
    expect(gearReady(["botas", "impermeable", "paraguas"])).toBe(true);
    expect(gearReady(["botas", "impermeable", "paraguas", "lentes"])).toBe(false);
    expect(gearReady(["botas", "impermeable"])).toBe(false);
  });
  it("el salto cuenta solo cerca del charco y una vez", () => {
    const t = puddleTimes("2026-12-02");
    const used = t.map(() => false);
    expect(splashAt(t, t[0] + 100, used)).toBe(0);
    used[0] = true;
    expect(splashAt(t, t[0] + 100, used)).toBe(-1);
    expect(splashAt(t, t[1] - 600, used)).toBe(-1);
  });
});

describe("jardín de mariposas", () => {
  it("llegan las que encuentran todas sus flores", () => {
    expect(butterfliesFor(["naranja", "amarillo", "rojo"]).map((b) => b.id).sort()).toEqual(["golondrina", "limonera", "monarca"]);
    expect(butterfliesFor(["azul"])).toEqual([]);
  });
  it("todas se pueden atraer con tres macetas", () => {
    for (const b of BUTTERFLIES) expect(b.likes.length).toBeLessThanOrEqual(3);
  });
});

describe("fiesta de disfraces", () => {
  it("cada disfraz sale del baúl y se reconoce", () => {
    for (const c of COSTUMES) {
      for (const [s, id] of Object.entries(c.parts)) expect(TRUNK[s as keyof typeof TRUNK]).toContain(id);
      expect(costumeOf(c.parts)?.id).toBe(c.id);
    }
    expect(costumeOf({ head: "wear:copa" })).toBeNull();
    expect(closestCostume({ head: "wear:copa", hand: "wear:varita" }).costume?.id).toBe("mago");
  });
  it("tres invitados distintos con la respuesta entre las opciones", () => {
    const g = guestsOf("2026-12-02");
    expect(new Set(g.map((x) => x.char)).size).toBe(3);
    for (const x of g) { expect(x.options).toContain(x.costume); expect(new Set(x.options).size).toBe(3); }
  });
});

describe("arma la figura", () => {
  it("las piezas llenan el tablero exacto", () => {
    for (const l of ["facil", "normal", "dificil"] as const) {
      for (let s = 0; s < 20; s++) {
        const { w, h, pieces } = shapeMake(rng(`f${l}${s}`), l);
        expect(pieces.reduce((a, p) => a + p.length, 0)).toBe(w * h);
      }
    }
  });
  it("girar cuatro veces deja la pieza igual y placeAt respeta los bordes", () => {
    const p = [[0, 0], [0, 1], [1, 1]] as const;
    let q = [...p] as [number, number][];
    for (let i = 0; i < 4; i++) q = rotate(q) as [number, number][];
    expect(q).toEqual(p);
    const taken = Array(4).fill(null);
    expect(placeAt(p as never, 0, 0, 2, 2, taken)).toEqual([0, 1, 3]);
    expect(placeAt(p as never, 1, 0, 2, 2, taken)).toBeNull();
  });
});

describe("¿qué hora es?", () => {
  it("dice la hora como se dice", () => {
    expect(timeWords(3, 0)).toBe("las tres en punto");
    expect(timeWords(1, 30)).toBe("la una y media");
    expect(timeWords(3, 15)).toBe("las tres y cuarto");
    expect(timeWords(4, 45)).toBe("cuarto para las cinco");
    expect(timeWords(12, 50)).toBe("diez para la una");
    expect(timeWords(7, 35)).toBe("las siete y treinta y cinco");
  });
  it("las agujas dan la vuelta", () => {
    expect(clockAdd(12, 45, 15)).toEqual({ h: 1, m: 0 });
    expect(clockAdd(1, 0, -30)).toEqual({ h: 12, m: 30 });
  });
  it("tres opciones distintas con la buena", () => {
    for (const l of ["facil", "normal", "dificil"] as const) {
      const r = rng(`h${l}`);
      for (let i = 0; i < 30; i++) {
        const c = clockMake(r, l, i);
        expect(c.options.some((o) => o.h === c.h && o.m === c.m)).toBe(true);
        expect(new Set(c.options.map((o) => `${o.h}:${o.m}`)).size).toBe(3);
      }
    }
  });
});

describe("une los puntos", () => {
  it("en fácil salen dibujos cortos y los puntos no se encimen", () => {
    for (const p of dotsMake(rng("x"), "facil")) expect(p.pts.length).toBeLessThanOrEqual(11);
    for (const p of DOT_PICTURES) {
      for (let i = 0; i < p.pts.length; i++) for (let j = i + 1; j < p.pts.length; j++) {
        const d = Math.hypot(p.pts[i][0] - p.pts[j][0], p.pts[i][1] - p.pts[j][1]);
        expect(d, `${p.id} ${i}-${j}`).toBeGreaterThan(7);
      }
    }
  });
});

describe("camino de flechas", () => {
  it("solo una casita lleva al hueso", () => {
    for (const l of ["facil", "normal", "dificil"] as const) {
      const r = rng(`a${l}`);
      for (let k = 0; k < ARROW_ROUNDS * 3; k++) {
        const g = arrowsMake(r, l);
        const ends = g.houses.map((h) => followArrows(g.grid, g.n, g.bone, h).end);
        expect(ends.filter((e) => e === "hueso")).toHaveLength(1);
        expect(followArrows(g.grid, g.n, g.bone, g.ok).end).toBe("hueso");
      }
    }
  });
});
