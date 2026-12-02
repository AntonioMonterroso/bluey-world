import { describe, expect, it } from "vitest";
import { rng } from "@/lib/game/engine";
import {
  EXPERIMENTS, PATTERNS, brickSpec, brickStep, courseOf, courseTime, experimentOf, floodDone, floodFill, floodGreedy, floodMake, floodRegion, floodSpec, jumpGrade, juggleOf,
  markAt, nextPanel, panelDone, patternMake, ribbonOf, spotHit, sumOver, sumPush, sumRow, sumSpec, wobble,
} from "@/lib/mochito-extra-12";

describe("circo", () => {
  it("cinco lanzamientos, la barra se mueve y el reflector pasa", () => {
    expect(juggleOf("2026-12-02").length).toBe(5);
    expect(wobble(0, 1)).toBeGreaterThan(0);
    expect(spotHit(1200)).toBe(true);
    expect(spotHit(0)).toBe(false);
  });
});

describe("feria de ciencias", () => {
  it("primero un experimento nuevo y listones según aciertos", () => {
    expect(experimentOf("2026-12-02", ["flotar"]).id).not.toBe("flotar");
    for (const e of EXPERIMENTS) for (const q of e.qs) expect(q.a[q.ok]).toBeTruthy();
    expect(ribbonOf(3).id).toBe("azul");
    expect(ribbonOf(1).id).toBe("amarillo");
  });
});

describe("mural", () => {
  it("el panel siguiente y cuándo está pintado", () => {
    expect(nextPanel(undefined)).toBe(0);
    expect(nextPanel({ panels: [{ tpl: "sol", colors: [0, 1, 2, 3] }] })).toBe(1);
    expect(panelDone("sol", [0, 1, 2, 3])).toBe(true);
    expect(panelDone("sol", [0, null, 2, 3])).toBe(false);
  });
});

describe("agilidad", () => {
  it("seis obstáculos, la marca va y viene y el tiempo baja con saltos perfectos", () => {
    expect(courseOf("x").length).toBe(6);
    expect(markAt(500, 1000)).toBeCloseTo(0.5);
    expect(markAt(1500, 1000)).toBeCloseTo(0.5);
    expect(jumpGrade(0.5, 0.5, 0.2)).toBe("perfecto");
    expect(jumpGrade(0.9, 0.5, 0.2)).toBe("tropezon");
    expect(courseTime(Array(6).fill("perfecto"))).toBeLessThan(courseTime(Array(6).fill("bien")));
  });
});

describe("rompe bloques", () => {
  it("rebota en la pared y rompe un bloque", () => {
    const s = brickSpec("normal");
    const bricks = Array(s.rows * s.cols).fill(true);
    const r = brickStep({ x: 0.01, y: 0.5, vx: -0.5, vy: 0 }, 0.016, 0.5, s.paddle, bricks, s.rows, s.cols);
    expect(r.ball.vx).toBeGreaterThan(0);
    const up = brickStep({ x: 0.5, y: 0.13, vx: 0, vy: -0.5 }, 0.016, 0.5, s.paddle, bricks, s.rows, s.cols);
    expect(up.hit.length).toBe(1);
    expect(up.ball.vy).toBeGreaterThan(0);
    const pad = brickStep({ x: 0.5, y: 0.9, vx: 0.1, vy: 0.5 }, 0.016, 0.5, s.paddle, bricks, s.rows, s.cols);
    expect(pad.ball.vy).toBeLessThan(0);
  });
});

describe("inunda de color", () => {
  it("el límite alcanza para terminar", () => {
    for (const l of ["facil", "normal", "dificil"] as const) {
      const s = floodSpec(l);
      const { board, limit } = floodMake(rng(`fl${l}`), s.n, s.colors, s.slack);
      expect(limit).toBe(floodGreedy(board, s.n, s.colors) + s.slack);
      let b = board;
      for (let k = 0; k < 300 && !floodDone(b); k++) b = floodFill(b, s.n, (b[0] + 1) % s.colors);
      expect(floodDone(b)).toBe(true);
      expect(floodRegion(b, s.n).size).toBe(s.n * s.n);
    }
  });
});

describe("suma diez", () => {
  it("las filas suben y se llena", () => {
    const s = sumSpec("facil");
    let cols = Array.from({ length: s.cols }, () => [] as number[]);
    for (let i = 0; i < s.rows; i++) cols = sumPush(cols, sumRow(rng(`r${i}`), s.cols));
    expect(sumOver(cols, s.rows)).toBe(false);
    cols = sumPush(cols, sumRow(rng("z"), s.cols));
    expect(sumOver(cols, s.rows)).toBe(true);
  });
});

describe("¿qué sigue?", () => {
  it("la respuesta siempre está entre las opciones y no se repiten", () => {
    for (const l of ["facil", "normal", "dificil"] as const) for (let k = 0; k < PATTERNS * 10; k++) {
      const p = patternMake(rng(`p${l}${k}`), l);
      expect(p.ok).toBeGreaterThanOrEqual(0);
      expect(p.seq.length).toBeGreaterThanOrEqual(4);
      const keys = p.options.map((o) => JSON.stringify(o));
      expect(new Set(keys).size).toBe(keys.length);
    }
  });
});
