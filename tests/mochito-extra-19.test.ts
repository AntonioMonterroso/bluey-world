import { describe, expect, it } from "vitest";
import { rng } from "@/lib/game/engine";
import {
  RIDDLES, boxWeights, compassMake, fragileBoxes, groupMake, loadOk, movingOf, patientsOf, riddleMake, safeSteer, shipsOf, showOf, subMake, thing,
} from "@/lib/mochito-extra-19";

describe("faro y peluches", () => {
  it("cada barco tiene un camino seguro", () => {
    const s = shipsOf("2026-12-02");
    expect(s).toHaveLength(4);
    expect(safeSteer("izq")).toBe("der");
    expect(safeSteer("ninguna")).toBe("recto");
  });
  it("tres pacientes distintos con males distintos", () => {
    const p = patientsOf("d");
    expect(new Set(p.map((x) => x.plush)).size).toBe(3);
    expect(new Set(p.map((x) => x.ailment.id)).size).toBe(3);
  });
});

describe("mudanza y radio", () => {
  it("dos cosas de cada cuarto y el camión se carga de pesado a liviano", () => {
    const m = movingOf("d");
    expect(m).toHaveLength(8);
    const packed = Object.fromEntries(m.map((id) => [id, thing(id).room]));
    const w = boxWeights(packed);
    const order = (Object.keys(w) as (keyof typeof w)[]).sort((a, b) => w[b] - w[a]);
    expect(loadOk(order, w)).toBe(true);
    expect(fragileBoxes({ platos: "cocina", almohada: "cuarto" })).toEqual(["cocina"]);
  });
  it("el programa trae dos llamadas con la buena entre las opciones", () => {
    const s = showOf("d");
    expect(s.calls).toHaveLength(2);
    for (const c of s.calls) expect(c.options).toContain(c.good);
  });
});

describe("juegos", () => {
  it("grupos y restas: respuesta única y en las opciones", () => {
    for (const l of ["facil", "normal", "dificil"] as const) {
      const r = rng(`g${l}`);
      for (let i = 0; i < 60; i++) {
        const g = groupMake(r, l);
        expect(g.options[g.ok]).toBe(g.groups * g.each);
        expect(new Set(g.options).size).toBe(g.options.length);
        expect(g.options.length).toBeGreaterThanOrEqual(3);
        const s = subMake(r, l);
        expect(s.options[s.ok]).toBe(s.total - s.eaten);
        expect(s.eaten).toBeGreaterThan(0);
        expect(s.eaten).toBeLessThan(s.total);
        expect(new Set(s.options).size).toBe(3);
      }
    }
  });
  it("la brújula nunca saca a Mochito del mapa", () => {
    for (const l of ["facil", "normal", "dificil"] as const) {
      const r = rng(`b${l}`);
      for (let i = 0; i < 60; i++) {
        const q = compassMake(r, l);
        let row = Math.floor(q.start / q.n), col = q.start % q.n;
        for (const m of q.moves) { const k = m.k; if (m.dir === "norte") row -= k; if (m.dir === "sur") row += k; if (m.dir === "este") col += k; if (m.dir === "oeste") col -= k; expect(row).toBeGreaterThanOrEqual(0); expect(row).toBeLessThan(q.n); expect(col).toBeGreaterThanOrEqual(0); expect(col).toBeLessThan(q.n); }
        expect(row * q.n + col).toBe(q.end);
      }
    }
  });
  it("adivinanzas: ocho distintas y la respuesta en las opciones", () => {
    const rs = riddleMake(rng("a"), "dificil");
    expect(new Set(rs.map((x) => x.id)).size).toBe(8);
    for (const q of rs) { expect(q.options[q.ok]).toBe(q.id); expect(new Set(q.options).size).toBe(5); }
    expect(RIDDLES.length).toBeGreaterThanOrEqual(16);
  });
});
