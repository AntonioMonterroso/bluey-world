import { describe, expect, it } from "vitest";
import { rng } from "@/lib/game/engine";
import {
  PLANETS, RHYMES, biteOf, canDo, cardsOf, changeMake, coinAfter, deal, fractionMake, fractionWords, gather, missionOf, planetsToday, progMake, progSolve, rhymeMake, runProgram,
} from "@/lib/mochito-extra-16";

describe("magia", () => {
  it("la moneda sigue a su vaso", () => { expect(coinAfter(0, [[0, 1], [1, 2]])).toBe(2); expect(coinAfter(2, [[0, 1]])).toBe(2); });
  it("el truco de las 9 cartas siempre termina en el centro", () => {
    const cards = cardsOf("2026-12-02");
    for (const card of cards) {
      let deck = cards;
      for (let k = 0; k < 2; k++) { const cols = deal(deck); deck = gather(cols, cols.findIndex((c) => c.includes(card))); }
      expect(deck[4]).toBe(card);
    }
  });
});

describe("robots", () => {
  it("la misión del día se puede hacer con un robot", () => {
    for (const d of ["a", "b", "c", "d", "e"]) {
      const m = missionOf(d);
      const robot = { cabeza: "antena", brazos: m.includes("recoger") ? "pinzas" : m.includes("saludar") ? "manos" : "resortes", pies: "patas", color: 0 };
      for (const t of m) expect(canDo(robot, t), `${d} ${t}`).toBe(true);
    }
    expect(canDo({ cabeza: "redonda", brazos: "manos", pies: "ruedas", color: 0 }, "subir")).toBe(false);
  });
});

describe("pesca y planetario", () => {
  it("pica algo con tamaño en su rango", () => {
    const b = biteOf("d", 0, "muelle", "lombriz");
    expect(b.size).toBeGreaterThan(0);
    expect(b.wait).toBeGreaterThanOrEqual(1400);
  });
  it("primero los planetas que no has visto", () => {
    expect(planetsToday("d").map((p) => p.id)).toEqual(["mercurio", "venus", "tierra"]);
    const seen = Object.fromEntries(PLANETS.map((p) => [p.id, 1]));
    expect(planetsToday("d", seen)).toHaveLength(3);
  });
});

describe("programa a Mochito", () => {
  it("cada nivel tiene solución con lo mínimo pedido y el programa la recorre", () => {
    for (const l of ["facil", "normal", "dificil"] as const) {
      const r = rng(`p${l}`);
      for (let i = 0; i < 8; i++) {
        const m = progMake(r, l);
        expect(progSolve(m.n, m.rocks, m.start, m.bone)).toBe(m.best);
        expect(m.max).toBeGreaterThanOrEqual(m.best);
      }
    }
    const rocks = Array(16).fill(false);
    expect(runProgram(["F", "F", "F"], { at: 0, dir: 1 }, 4, rocks, 3).end).toBe("hueso");
    expect(runProgram(["L", "F"], { at: 0, dir: 1 }, 4, rocks, 3).end).toBe("choque");
  });
});

describe("¿qué cambió?, rimas y fracciones", () => {
  it("el cambio se ve y la respuesta está en las opciones", () => {
    for (const l of ["facil", "normal", "dificil"] as const) {
      const r = rng(`c${l}`);
      for (let i = 0; i < 30; i++) {
        const q = changeMake(r, l);
        expect(q.after[q.spot]).not.toBe(q.before[q.spot]);
        if (q.kind === "falta") expect(q.options).toContain(q.before[q.spot]);
        else expect(q.before).not.toContain(q.after[q.spot]);
      }
    }
  });
  it("solo una opción rima", () => {
    const r = rng("r");
    for (let i = 0; i < 50; i++) {
      const q = rhymeMake(r, "dificil");
      const g = RHYMES.find((x) => (x as readonly string[]).includes(q.word))!;
      expect(q.options.filter((o) => (g as readonly string[]).includes(o))).toHaveLength(1);
    }
  });
  it("las fracciones tienen una sola respuesta", () => {
    expect(fractionWords(3, 4)).toBe("tres cuartos");
    expect(fractionWords(1, 3)).toBe("un tercio");
    for (const l of ["facil", "normal", "dificil"] as const) {
      const r = rng(`f${l}`);
      for (let i = 0; i < 60; i++) {
        const q = fractionMake(r, l);
        expect(q.ok).toBeGreaterThanOrEqual(0);
        const vals = q.options.map((o) => o.num / o.den);
        expect(new Set(vals).size).toBe(vals.length);
      }
    }
  });
});

describe("fracciones: siempre tres opciones", () => {
  it("las preguntas de cuánto queda traen 3 opciones", () => {
    for (const l of ["facil", "normal", "dificil"] as const) {
      const r = rng(`t${l}`);
      for (let i = 0; i < 100; i++) { const q = fractionMake(r, l); if (q.kind === "queda") expect(q.options).toHaveLength(3); }
    }
  });
});
