import { describe, expect, it } from "vitest";
import { rng } from "@/lib/game/engine";
import {
  PUZZLE_IMAGES, PUZZLE_SIZES, PUZZLE_THEMES, bestAlbum, doneCount, dropResult, imagesOf, isSolved, makeEdges, minSwaps,
  pieceScore, piecePath, shuffleTiles, sidePoints, starsFor, suggestedSize, swapScore, trayOrder,
} from "@/lib/puzzles-pro";

const round = (p: number[][]) => p.map(([x, y]) => [Math.round(x * 1e6) / 1e6, Math.round(y * 1e6) / 1e6]);

describe("revuelto", () => {
  it("nunca empieza armado en ningún tamaño y es una permutación", () => {
    for (const n of PUZZLE_SIZES) {
      for (let s = 0; s < 60; s++) {
        const p = shuffleTiles(rng(`r${n}-${s}`), n);
        expect(p).toHaveLength(n * n);
        expect([...p].sort((a, b) => a - b)).toEqual(Array.from({ length: n * n }, (_, i) => i));
        expect(isSolved(p)).toBe(false);
        expect(minSwaps(p)).toBeGreaterThan(0);
        expect(p.filter((x, i) => x === i).length).toBeLessThanOrEqual(Math.floor((n * n) / 4));
      }
    }
  });
  it("la bandeja trae todas las piezas una vez", () => {
    for (const n of PUZZLE_SIZES) {
      const t = trayOrder(rng(`t${n}`), n);
      expect(new Set(t).size).toBe(n * n);
    }
  });
  it("cambios mínimos", () => {
    expect(minSwaps([1, 0, 2, 3])).toBe(1);
    expect(minSwaps([1, 2, 0, 3])).toBe(2);
    expect(minSwaps([0, 1, 2, 3])).toBe(0);
  });
  it("tamaño sugerido por nivel", () => {
    expect(suggestedSize("facil")).toBe(3);
    expect(suggestedSize("normal")).toBe(4);
    expect(suggestedSize("dificil")).toBe(5);
  });
});

describe("muescas", () => {
  it("la lengüeta de una pieza es el hueco de su vecina", () => {
    for (const n of PUZZLE_SIZES) {
      const e = makeEdges(rng(`e${n}`), n);
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const p = e[r * n + c];
          if (c < n - 1) {
            const q = e[r * n + c + 1];
            expect(p.right).not.toBe(0);
            expect(p.right + q.left).toBe(0);
          }
          if (r < n - 1) {
            const q = e[(r + 1) * n + c];
            expect(p.bottom).not.toBe(0);
            expect(p.bottom + q.top).toBe(0);
          }
        }
      }
    }
  });
  it("los bordes del tablero son rectos", () => {
    for (const n of PUZZLE_SIZES) {
      const e = makeEdges(rng(`b${n}`), n);
      for (let i = 0; i < n; i++) {
        expect(e[i].top).toBe(0);
        expect(e[(n - 1) * n + i].bottom).toBe(0);
        expect(e[i * n].left).toBe(0);
        expect(e[i * n + n - 1].right).toBe(0);
      }
    }
  });
  it("las curvas de dos vecinas coinciden punto por punto", () => {
    for (const s of [1, -1] as const) {
      const right = round(sidePoints("right", s));
      const left = round(sidePoints("left", -s as 1 | -1).map(([x, y]) => [x + 1, y]).reverse());
      expect(left).toEqual(right);
      const bottom = round(sidePoints("bottom", s));
      const top = round(sidePoints("top", -s as 1 | -1).map(([x, y]) => [x, y + 1]).reverse());
      expect(top).toEqual(bottom);
    }
  });
  it("la lengüeta sale del cuadro y el hueco entra", () => {
    expect(Math.max(...sidePoints("right", 1).map((p) => p[0]))).toBeGreaterThan(1.15);
    expect(Math.min(...sidePoints("right", -1).map((p) => p[0]))).toBeLessThan(0.85);
    expect(sidePoints("top", 0)).toEqual([[0, 0], [1, 0]]);
  });
  it("el contorno es un camino cerrado dentro de 0..1", () => {
    const d = piecePath({ top: 0, right: 1, bottom: -1, left: 1 });
    expect(d.startsWith("M")).toBe(true);
    expect(d.endsWith("Z")).toBe(true);
    const nums = d.match(/-?\d+(\.\d+)?/g)!.map(Number);
    expect(Math.min(...nums)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...nums)).toBeLessThanOrEqual(1);
  });
});

describe("soltar piezas", () => {
  it("se pega cerca de su lugar, regresa si es otro lugar y se ignora fuera", () => {
    expect(dropResult(0.25, 0.25, 2, 0)).toBe("pega");
    expect(dropResult(0.3, 0.2, 2, 0)).toBe("pega");
    expect(dropResult(0.75, 0.25, 2, 0)).toBe("otro");
    expect(dropResult(0.75, 0.75, 2, 3)).toBe("pega");
    expect(dropResult(1.2, 0.5, 2, 3)).toBe("fuera");
  });
});

describe("puntuación y estrellas", () => {
  it("perfecto da 3 estrellas y las ayudas bajan un poco", () => {
    expect(swapScore(5, 5, 0, 16)).toBe(1);
    expect(starsFor(swapScore(5, 5, 0, 16))).toBe(3);
    expect(swapScore(5, 5, 1, 16)).toBeLessThan(1);
    expect(starsFor(swapScore(5, 5, 1, 16))).toBe(3);
    expect(pieceScore(16, 16, 0)).toBe(1);
    expect(pieceScore(20, 16, 0)).toBeCloseTo(0.8);
    expect(starsFor(pieceScore(20, 16, 0))).toBe(2);
    expect(starsFor(pieceScore(60, 16, 6))).toBe(1);
    expect(pieceScore(200, 16, 30)).toBe(0.2);
    expect(swapScore(0, 3, 0, 9)).toBe(0);
  });
  it("cortes de estrellas", () => {
    expect(starsFor(0.95)).toBe(3);
    expect(starsFor(0.9)).toBe(3);
    expect(starsFor(0.75)).toBe(2);
    expect(starsFor(0.3)).toBe(1);
  });
  it("el álbum nunca baja una mejor marca", () => {
    expect(bestAlbum(undefined, "mar-faro", 2)).toEqual({ "mar-faro": 2 });
    expect(bestAlbum({ "mar-faro": 3 }, "mar-faro", 2)).toBeNull();
    expect(bestAlbum({ "mar-faro": 1, x: 2 }, "mar-faro", 3)).toEqual({ "mar-faro": 3, x: 2 });
    expect(doneCount({ "mar-faro": 1 }, ["mar-faro", "mar-fondo"])).toBe(1);
  });
});

describe("imágenes", () => {
  it("hay al menos 32 con ids únicos y temas válidos de 3 a 4 cada uno", () => {
    expect(PUZZLE_IMAGES.length).toBeGreaterThanOrEqual(32);
    expect(new Set(PUZZLE_IMAGES.map((p) => p.id)).size).toBe(PUZZLE_IMAGES.length);
    const themes = new Set(PUZZLE_THEMES.map((t) => t.id));
    for (const p of PUZZLE_IMAGES) expect(themes.has(p.theme)).toBe(true);
    for (const t of PUZZLE_THEMES) {
      expect(imagesOf(t.id).length).toBeGreaterThanOrEqual(3);
      expect(imagesOf(t.id).length).toBeLessThanOrEqual(4);
    }
  });
});
