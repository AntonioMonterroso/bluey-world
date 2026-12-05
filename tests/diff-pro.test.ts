import { describe, expect, it } from "vitest";
import { rng } from "@/lib/game/engine";
import {
  COUNT_OPTIONS, DIFF_SCENES, clampCount, countOptions, dailyRound, diffHit, diffRound, diffScore, hintZone, levelCount, pickChanges, sceneOf,
} from "@/lib/diff-pro";
import { SCENE_DRAW } from "@/components/diff-scenes";

describe("escenas de diferencias", () => {
  it("hay al menos 14 escenas con ids únicos", () => {
    expect(DIFF_SCENES.length).toBeGreaterThanOrEqual(14);
    expect(new Set(DIFF_SCENES.map((s) => s.id)).size).toBe(DIFF_SCENES.length);
  });

  it("cada escena tiene de 14 a 20 cambios con ids únicos", () => {
    for (const s of DIFF_SCENES) {
      expect(s.changes.length, s.id).toBeGreaterThanOrEqual(14);
      expect(s.changes.length, s.id).toBeLessThanOrEqual(20);
      expect(new Set(s.changes.map((c) => c.id)).size, s.id).toBe(s.changes.length);
    }
  });

  it("cada cambio queda dentro del dibujo", () => {
    for (const s of DIFF_SCENES) for (const c of s.changes) {
      const where = `${s.id}/${c.id}`;
      expect(c.x - c.r, where).toBeGreaterThanOrEqual(0);
      expect(c.x + c.r, where).toBeLessThanOrEqual(100);
      expect(c.y - c.r, where).toBeGreaterThanOrEqual(0);
      expect(c.y + c.r, where).toBeLessThanOrEqual(75);
    }
  });

  it("los círculos de dos cambios no se tocan", () => {
    const bad: string[] = [];
    for (const s of DIFF_SCENES) {
      s.changes.forEach((a, i) => s.changes.slice(i + 1).forEach((b) => {
        if (Math.hypot(a.x - b.x, a.y - b.y) <= a.r + b.r) bad.push(`${s.id}: ${a.id}-${b.id}`);
      }));
    }
    expect(bad).toEqual([]);
  });

  it("cada escena tiene dibujo para cada uno de sus cambios", () => {
    for (const s of DIFF_SCENES) {
      expect(s.id in SCENE_DRAW, s.id).toBe(true);
      const d = SCENE_DRAW[s.id];
      if (!d) continue;
      expect(Object.keys(d.art).sort(), s.id).toEqual(s.changes.map((c) => c.id).sort());
    }
  });

  it("todo cambio tiene una frase y un tipo válido", () => {
    const kinds = ["color", "falta", "aparece", "forma", "direccion", "tamano"];
    for (const s of DIFF_SCENES) for (const c of s.changes) {
      expect(c.label.length).toBeGreaterThan(3);
      expect(kinds).toContain(c.kind);
      if (c.kind === "tamano") expect(c.scale).toBeDefined();
    }
  });
});

describe("cuántas diferencias", () => {
  it("el selector nunca ofrece más de las que hay", () => {
    for (const s of DIFF_SCENES) {
      for (const n of countOptions(s)) expect(n).toBeLessThanOrEqual(s.changes.length);
      for (const n of [...COUNT_OPTIONS, 25, 99]) {
        expect(pickChanges(rng(`p${n}`), s, n).length).toBe(Math.min(n, s.changes.length));
      }
    }
    const tiny = { id: "t", name: "t", changes: DIFF_SCENES[0].changes.slice(0, 4) };
    expect(countOptions(tiny)).toEqual([3]);
    expect(clampCount(10, tiny)).toBe(4);
    expect(pickChanges(rng("x"), tiny, 10)).toHaveLength(4);
  });

  it("según el nivel: fácil 3-4, normal 6, difícil 8-10", () => {
    for (let i = 0; i < 40; i++) {
      const r = rng(`n${i}`);
      expect([3, 4]).toContain(levelCount("facil", r));
      expect(levelCount("normal", r)).toBe(6);
      const d = levelCount("dificil", r);
      expect(d).toBeGreaterThanOrEqual(8);
      expect(d).toBeLessThanOrEqual(10);
    }
  });

  it("una partida trae cambios de esa escena, sin repetir", () => {
    const g = diffRound(rng("a"), "dificil", "cocina", null);
    expect(g.sceneId).toBe("cocina");
    expect(new Set(g.ids).size).toBe(g.ids.length);
    for (const id of g.ids) expect(sceneOf("cocina").changes.some((c) => c.id === id)).toBe(true);
    expect(diffRound(rng("b"), "normal", null, 7).ids).toHaveLength(7);
  });
});

describe("tocar y puntuar", () => {
  it("diffHit encuentra el cambio correcto y solo de los que faltan", () => {
    for (const s of DIFF_SCENES) {
      const ids = s.changes.map((c) => c.id);
      for (const c of s.changes) {
        expect(diffHit(c.x, c.y, s, ids)).toBe(c.id);
        expect(diffHit(c.x + c.r * 0.7, c.y, s, ids)).toBe(c.id);
        expect(diffHit(c.x, c.y, s, ids.filter((i) => i !== c.id))).toBeNull();
      }
    }
  });

  it("la lupa queda cerca del cambio y dentro del dibujo", () => {
    for (const s of DIFF_SCENES) for (const c of s.changes) {
      const z = hintZone(c, rng(c.id));
      expect(Math.hypot(z.x - c.x, z.y - c.y)).toBeLessThan(z.r);
      expect(z.x).toBeGreaterThanOrEqual(0);
      expect(z.y).toBeLessThanOrEqual(75);
    }
  });

  it("la puntuación baja con toques de más, lupas y al rendirse", () => {
    expect(diffScore(6, 6, 0, 0, false)).toBe(1);
    expect(diffScore(6, 6, 2, 0, false)).toBeLessThan(1);
    expect(diffScore(6, 6, 0, 1, false)).toBeLessThan(1);
    expect(diffScore(3, 6, 0, 0, true)).toBeLessThan(diffScore(3, 6, 0, 0, false));
    expect(diffScore(0, 6, 30, 5, true)).toBe(0);
  });
});

describe("diferencias del día", () => {
  it("son iguales para el mismo día y cambian otro día", () => {
    expect(dailyRound("2026-12-05")).toEqual(dailyRound("2026-12-05"));
    const days = Array.from({ length: 10 }, (_, i) => JSON.stringify(dailyRound(`2026-12-${10 + i}`)));
    expect(new Set(days).size).toBeGreaterThan(1);
    expect(dailyRound("2026-12-05").ids).toHaveLength(6);
  });
});
