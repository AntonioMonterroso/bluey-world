import { describe, expect, it } from "vitest";
import { rng } from "@/lib/game/engine";
import {
  BEAT_MS, BEATS, MONTHS, OPPOSITES, WEEKDAYS, basketOf, beatHit, calMake, canPay, isWhite, jarOk, oppMake, packMissing, payMake, socksOf, sortErrors, sylMake, sylParts, trackOptions, tracksOf,
} from "@/lib/mochito-extra-17";

describe("caminata", () => {
  it("dice qué faltó en la mochila", () => {
    expect(packMissing("volcan", ["agua", "gorra", "chaqueta"])).toEqual([]);
    expect(packMissing("volcan", ["agua", "mapa", "linterna"])).toEqual(["gorra", "chaqueta"]);
  });
  it("tres huellas distintas y la respuesta siempre está", () => {
    const t = tracksOf("2026-12-02");
    expect(new Set(t).size).toBe(3);
    for (const id of t) { const o = trackOptions("2026-12-02", id); expect(o).toContain(id); expect(new Set(o).size).toBe(3); }
  });
});

describe("lavandería", () => {
  it("la canasta trae blancos y de color", () => {
    for (const d of ["a", "b", "c"]) {
      const b = basketOf(d);
      expect(b).toHaveLength(8);
      expect(b.filter(isWhite)).toHaveLength(3);
    }
    const b = basketOf("a");
    expect(sortErrors(b, Object.fromEntries(b.map((id) => [id, isWhite(id) ? "blancos" : "colores"])))).toBe(0);
    expect(sortErrors(b, {})).toBe(8);
  });
  it("los calcetines vienen en pares", () => {
    const s = socksOf("x");
    expect(s).toHaveLength(8);
    for (let p = 0; p < 4; p++) expect(s.filter((x) => x.pair === p)).toHaveLength(2);
  });
});

describe("desfile y apicultor", () => {
  it("el toque cuenta si cae cerca del tiempo", () => {
    expect(beatHit(BEAT_MS)).toBe(0);
    expect(beatHit(BEAT_MS * 3 + 100)).toBe(2);
    expect(beatHit(BEAT_MS * 3 + 400)).toBe(-1);
    expect(beatHit(BEAT_MS * (BEATS + 1))).toBe(-1);
    expect(beatHit(100)).toBe(-1);
  });
  it("el frasco se para entre las rayitas", () => { expect(jarOk(80)).toBe(true); expect(jarOk(95)).toBe(false); expect(jarOk(50)).toBe(false); });
});

describe("paga exacto", () => {
  it("siempre se puede pagar justo", () => {
    for (const l of ["facil", "normal", "dificil"] as const) {
      const r = rng(`pay${l}`);
      for (let i = 0; i < 60; i++) { const q = payMake(r, l); expect(canPay(q.wallet, q.price)).toBe(true); }
    }
    expect(canPay([5, 5], 3)).toBe(false);
  });
});

describe("opuestos y calendario", () => {
  it("cada palabra tiene su contrario en la otra columna", () => {
    const r = rng("o");
    for (let i = 0; i < 30; i++) {
      const q = oppMake(r, "dificil");
      q.left.forEach((w, k) => {
        const pair = OPPOSITES.find((p) => (p as readonly string[]).includes(w))!;
        expect(pair).toContain(q.right[q.match[k]]);
      });
    }
  });
  it("las opciones son distintas y la respuesta está bien", () => {
    for (const l of ["facil", "normal", "dificil"] as const) {
      const r = rng(`cal${l}`);
      for (let i = 0; i < 80; i++) {
        const q = calMake(r, l);
        expect(new Set(q.options).size).toBe(q.options.length);
        expect(q.options[q.ok]).toBe(q.answer);
        expect(q.options.length).toBeGreaterThanOrEqual(3);
      }
    }
    const list: readonly string[] = WEEKDAYS;
    expect(list.indexOf("domingo")).toBe(6);
    expect(MONTHS).toHaveLength(12);
  });
});

describe("cuenta las sílabas", () => {
  it("cada nivel trae palabras con las sílabas de su rango", () => {
    expect(sylParts("MA·RI·PO·SA")).toHaveLength(4);
    for (const [l, lo, hi] of [["facil", 1, 3], ["normal", 2, 4], ["dificil", 3, 5]] as const) {
      const ws = sylMake(rng(`s${l}`), l);
      expect(ws).toHaveLength(8);
      for (const w of ws) { const n = sylParts(w).length; expect(n).toBeGreaterThanOrEqual(lo); expect(n).toBeLessThanOrEqual(hi); }
    }
  });
});
