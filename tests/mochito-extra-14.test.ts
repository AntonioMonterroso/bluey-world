import { describe, expect, it } from "vitest";
import { rng } from "@/lib/game/engine";
import {
  ODD_GROUPS, RIVER_PUZZLES, bakeGrade, balanceMake, fewestWeights, mirrorCheck, mirrorMake, mirrorWant, oddMake, orderOk, ordersOf, photoDone, photoShuffle, plantNeeds,
  potStars, riverCross, riverSolve, riverStart, riverTrouble, yogaSeq,
} from "@/lib/mochito-extra-14";

describe("abuelos", () => {
  it("plantas de 1 a 3 chorritos y la foto empieza revuelta", () => {
    for (const d of ["2026-12-01", "2026-12-02", "2026-12-03"]) {
      for (const n of plantNeeds(d)) expect(n).toBeGreaterThanOrEqual(1);
      const p = photoShuffle(d);
      expect([...p].sort()).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
      expect(photoDone(p)).toBe(false);
    }
  });
});

describe("cerámica", () => {
  it("estrellas según qué tan parecida quedó", () => {
    expect(potStars([30, 34, 34], [30, 34, 34])).toBe(3);
    expect(potStars([36, 40, 34], [30, 34, 34])).toBe(2);
    expect(potStars([60, 60, 60], [30, 34, 34])).toBe(1);
  });
});

describe("pizzería", () => {
  it("pedidos crecientes y revisión exacta", () => {
    const o = ordersOf("2026-12-02");
    expect(o.map((x) => x.toppings.length)).toEqual([1, 2, 3]);
    expect(orderOk(o[1], o[1].sauce, [...o[1].toppings].reverse())).toBe(true);
    expect(orderOk(o[1], o[1].sauce, [o[1].toppings[0]])).toBe(false);
    expect(bakeGrade(1000)).toBe("cruda");
    expect(bakeGrade(2200)).toBe("dorada");
    expect(bakeGrade(4500)).toBe("quemada");
  });
});

describe("yoga", () => {
  it("cuatro posturas sin repetir seguidas", () => {
    const s = yogaSeq("2026-12-02");
    expect(s).toHaveLength(4);
    for (let i = 1; i < s.length; i++) expect(s[i]).not.toBe(s[i - 1]);
  });
});

describe("completa el espejo", () => {
  it("el espejo correcto no tiene errores", () => {
    const m = mirrorMake(rng("e"), "normal");
    const half = m.w / 2;
    const right = Array.from({ length: m.h * half }, (_, i) => mirrorWant(m.left, m.w, Math.floor(i / half), half + (i % half)));
    expect(mirrorCheck(m.left, m.w, m.h, right)).toBe(0);
    right[0] = right[0] ? 0 : 1;
    expect(mirrorCheck(m.left, m.w, m.h, right)).toBe(1);
  });
});

describe("la balanza", () => {
  it("menos pesas posibles", () => {
    expect(fewestWeights(18, [1, 2, 5, 10])).toBe(4);
    expect(fewestWeights(9, [1, 2, 5])).toBe(3);
    for (const x of balanceMake(rng("b"), "facil")) expect(x).toBeLessThanOrEqual(10);
  });
});

describe("cruza el río", () => {
  it("los tres tienen solución", () => {
    expect(riverSolve(RIVER_PUZZLES.facil)).toBe(7);
    for (const l of ["normal", "dificil"] as const) expect(riverSolve(RIVER_PUZZLES[l])).toBeGreaterThan(0);
  });
  it("dejar al zorro con la gallina es problema", () => {
    const p = RIVER_PUZZLES.facil;
    expect(riverTrouble(p, riverCross(riverStart(p), ["maiz"]))).toEqual(["zorro", "gallina"]);
    expect(riverTrouble(p, riverCross(riverStart(p), ["gallina"]))).toBeNull();
  });
});

describe("¿cuál no va?", () => {
  it("el intruso nunca es del grupo", () => {
    for (const l of ["facil", "normal", "dificil"] as const) {
      const r = rng(`o${l}`);
      for (let i = 0; i < 200; i++) {
        const q = oddMake(r, l);
        const g = ODD_GROUPS.find((x) => x.name === q.group)!;
        expect(new Set(q.items).size).toBe(4);
        expect((g.items as readonly string[]).includes(q.items[q.odd])).toBe(false);
        q.items.forEach((x, j) => { if (j !== q.odd) expect((g.items as readonly string[]).includes(x)).toBe(true); });
      }
    }
  });
});
