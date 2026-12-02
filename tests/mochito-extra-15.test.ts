import { describe, expect, it } from "vitest";
import { rng } from "@/lib/game/engine";
import {
  BIKE_SPOTS, birdsFor, bikeRoute, countMake, danceOf, iceMake, iceOk, iceOrdersOf, iceSolve, lettersMake, mapClashes, mapColorable, mapMake, slide,
} from "@/lib/mochito-extra-15";

describe("heladería", () => {
  it("pedidos con una bola más y orden exacto", () => {
    const o = iceOrdersOf("2026-12-02");
    expect(o.map((x) => x.scoops.length)).toEqual([1, 2, 3]);
    expect(iceOk(o[2], o[2].cup, [...o[2].scoops], o[2].top)).toBe(true);
    if (o[2].scoops[0] !== o[2].scoops[2]) expect(iceOk(o[2], o[2].cup, [...o[2].scoops].reverse(), o[2].top)).toBe(false);
  });
});

describe("bicicleta y baile", () => {
  it("la ruta tiene 8 paradas conocidas", () => {
    const r = bikeRoute("2026-12-02");
    expect(r).toHaveLength(8);
    for (const s of r) expect(BIKE_SPOTS.some((x) => x.id === s)).toBe(true);
  });
  it("primero los bailes que no te sabes", () => {
    expect(danceOf("x").id).toBe("perrito");
    expect(danceOf("x", { perrito: 1 }).id).toBe("patitas");
  });
});

describe("casita para pájaros", () => {
  it("llegan los de esa altura y el colibrí con casita roja", () => {
    expect(birdsFor("d", "alta", "azul").sort()).toEqual(["carpintero", "quetzal"]);
    expect(birdsFor("d", "baja", "rojo")).toContain("colibri");
  });
});

describe("ordena las letras", () => {
  it("nunca empieza en orden", () => {
    for (const l of ["facil", "normal", "dificil"] as const) for (const x of lettersMake(rng(l), l)) expect(x.tiles.map((t) => t.ch).join("")).not.toBe(x.w);
  });
});

describe("laberinto de hielo", () => {
  it("resbala hasta la roca y siempre tiene solución con el mínimo pedido", () => {
    const rocks = Array(16).fill(false); rocks[3] = true;
    expect(slide(rocks, 4, 0, 1, 99)).toBe(2);
    for (const l of ["facil", "normal", "dificil"] as const) {
      const r = rng(`h${l}`);
      for (let i = 0; i < 10; i++) { const m = iceMake(r, l); expect(iceSolve(m.rocks, m.n, m.start, m.bone)).toBe(m.best); expect(m.best).toBeGreaterThan(0); }
    }
  });
});

describe("colorea el mapa", () => {
  it("todos los mapas se pueden pintar y se detectan choques", () => {
    for (const l of ["facil", "normal", "dificil"] as const) {
      const m = mapMake(rng(`m${l}`), l);
      const sol = mapColorable(m.adj, m.colors)!;
      expect(mapClashes(m.adj, sol).size).toBe(0);
      const a = 0, b = [...m.adj[0]][0];
      const bad = sol.map((c) => c) as (number | null)[]; bad[b] = bad[a];
      expect(mapClashes(m.adj, bad).has(a)).toBe(true);
    }
  });
});

describe("cuenta rápido", () => {
  it("la respuesta está en las opciones y cuadra con lo que se ve", () => {
    for (const l of ["facil", "normal", "dificil"] as const) {
      const r = rng(`c${l}`);
      for (let i = 0; i < 50; i++) {
        const q = countMake(r, l);
        expect(q.options).toContain(q.answer);
        expect(q.items.filter((x) => x.kind === q.ask)).toHaveLength(q.answer);
      }
    }
  });
});
