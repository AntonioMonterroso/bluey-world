import { describe, expect, it } from "vitest";
import { rng } from "@/lib/game/engine";
import {
  FORT_H, SONGS, beamMinFlips, STORE, beamMake, beamSpec, beamTrace, canExact, fortDone, fortPlace, fortQueue, fortStory, knightHint, knightMoves, knightSolve, knightSpec, knightStart,
  m3HasMove, m3Make, m3Matches, m3Resolve, m3Spec, m3Valid, magicDone, magicLines, magicMake, magicSpec, magicSum, payChange, songOf, storeOf, trainOf,
} from "@/lib/mochito-extra-11";

describe("tienda de ropa", () => {
  it("cuatro prendas, primero las nuevas, y todas se pueden pagar exacto", () => {
    const s = storeOf("2026-11-28", ["wear:gorra"]);
    expect(s.length).toBe(4);
    expect(s.map((x) => x.id)).not.toContain("wear:gorra");
    for (const x of STORE) expect(canExact(x.price)).toBe(true);
    expect(payChange([5, 2], 6)).toBe(1);
  });
});

describe("tren", () => {
  it("tres estaciones con su nombre entre las opciones", () => {
    const t = trainOf("2026-11-28", ["playa"]);
    expect(t.stops.length).toBe(3);
    expect(t.stops.map((s) => s.station.id)).not.toContain("playa");
    for (const s of t.stops) expect(s.options).toContain(s.station.id);
  });
});

describe("música", () => {
  it("primero una canción que no sabes y notas válidas", () => {
    expect(songOf("2026-11-28", ["estrellita"]).id).not.toBe("estrellita");
    for (const s of SONGS) for (const p of s.phrases) for (const n of p) { expect(n).toBeGreaterThanOrEqual(0); expect(n).toBeLessThanOrEqual(7); }
  });
});

describe("fuerte de cojines", () => {
  it("un cojín grande sobre uno chico se cae, y se puede terminar", () => {
    let t = [[1], []];
    expect(fortPlace(t, 0, 3).fell).toBe(true);
    t = [[3, 2, 1], [3, 2]];
    const r = fortPlace(t, 1, 1);
    expect(fortDone(r.towers)).toBe(true);
    expect(fortPlace(r.towers, 0, 1).full).toBe(true);
    expect(fortQueue("x").sort()).toEqual([1, 1, 2, 2, 3, 3]);
    expect(FORT_H).toBe(3);
    expect(fortStory(1, 0, 2)[1]).toMatch(/^Un día, la astronauta/);
    expect(fortStory(1, 0, 1)[2]).toMatch(/que la seguía/);
    expect(fortStory(0, 0, 1)[2]).toMatch(/que lo seguía/);
  });
});

describe("junta tres", () => {
  it("el tablero empieza sin líneas, con jugadas, y la cascada cuenta puntos", () => {
    for (const l of ["facil", "normal", "dificil"] as const) {
      const s = m3Spec(l);
      const r = rng(`m${l}`);
      let b = m3Make(r, s.n, s.kinds);
      expect(m3Matches(b, s.n).size).toBe(0);
      expect(m3HasMove(b, s.n)).toBe(true);
      let total = 0;
      for (let k = 0; k < s.moves; k++) {
        let done = false;
        for (let i = 0; i < s.n * s.n && !done; i++) for (const j of [i + 1, i + s.n]) {
          if (j < s.n * s.n && m3Valid(b, s.n, i, j)) {
            const x = b.slice(); [x[i], x[j]] = [x[j], x[i]];
            const res = m3Resolve(x, s.n, s.kinds, r);
            total += res.points; b = res.board; done = true; break;
          }
        }
        expect(done).toBe(true);
      }
      expect(total).toBeGreaterThan(s.goal * 0.5);
    }
  });
});

describe("rayo de luz", () => {
  it("revuelto no llega, con la solución sí", () => {
    for (const l of ["facil", "normal", "dificil"] as const) {
      const s = beamSpec(l);
      const p = beamMake(rng(`b${l}`), s.n, s.turns, s.decoys, s.flips);
      expect(p.minFlips).toBeGreaterThanOrEqual(s.flips);
      expect(beamMinFlips(p, p.mirrors)).toBe(p.minFlips);
      expect(beamTrace(p, p.mirrors).hit).toBe(false);
      expect(beamTrace(p, p.solution).hit).toBe(true);
      expect(p.mirrors[p.target]).toBeUndefined();
    }
  });
});

describe("cuadrado mágico", () => {
  it("la solución suma igual en todas las líneas", () => {
    for (const l of ["facil", "normal", "dificil"] as const) {
      const s = magicSpec(l);
      const m = magicMake(rng(`q${l}`), s.n, s.given);
      expect(magicDone(m.solution, s.n)).toBe(true);
      expect(m.fixed.filter((v) => v > 0).length).toBe(s.given);
      expect(magicLines(m.solution, s.n).every((x) => x === magicSum(s.n))).toBe(true);
      expect(magicDone(m.fixed, s.n)).toBe(false);
    }
  });
});

describe("salto del caballo", () => {
  it("desde la casilla de inicio se puede pisar todo y la pista ayuda", () => {
    for (const l of ["facil", "normal", "dificil"] as const) {
      const { r, c } = knightSpec(l);
      const start = knightStart(rng(`k${l}`), r, c);
      const path = knightSolve(r, c, Array(r * c).fill(false), start);
      expect(path?.length).toBe(r * c);
      const v = Array(r * c).fill(false); v[start] = true;
      const h = knightHint(r, c, v, start);
      expect(h).not.toBeNull();
      expect(knightMoves(start, r, c, v)).toContain(h);
    }
  });
});
