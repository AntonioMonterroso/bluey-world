import { describe, expect, it } from "vitest";
import { DRAWINGS } from "@/components/paint-art";
import {
  EMPTY_DOC, FAMILIES, PALETTE, SHAPES, TEXTURES, THEMES, addShape, companion, countPainted, fillKey, fillLabel, fillRef, histPush, histRedo,
  histStart, histUndo, isHex, paintProScore, paintRegion, parseFill, patternId, pushRecent, removeShape, texturedKeys,
} from "@/lib/paint-pro";

describe("dibujos", () => {
  it("hay al menos 24 con ids únicos y tema válido", () => {
    expect(DRAWINGS.length).toBeGreaterThanOrEqual(24);
    expect(new Set(DRAWINGS.map((d) => d.id)).size).toBe(DRAWINGS.length);
    const themes = new Set(THEMES.map((t) => t.id));
    for (const d of DRAWINGS) expect(themes.has(d.theme)).toBe(true);
    for (const t of THEMES) expect(DRAWINGS.some((d) => d.theme === t.id)).toBe(true);
  });
  it("cada uno tiene de 12 a 30 partes con id único y nombre", () => {
    for (const d of DRAWINGS) {
      expect(d.regions.length, d.id).toBeGreaterThanOrEqual(12);
      expect(d.regions.length, d.id).toBeLessThanOrEqual(30);
      expect(new Set(d.regions.map((r) => r.id)).size, d.id).toBe(d.regions.length);
      for (const r of d.regions) expect(r.name.trim().length, `${d.id}/${r.id}`).toBeGreaterThan(2);
      expect(d.regions[0].flat, `${d.id} fondo pintable`).toBe(true);
    }
  });
  it("conserva a Mochito clásico", () => {
    const m = DRAWINGS.find((d) => d.id === "mochito")!;
    expect(m.theme).toBe("mochito");
    expect(m.regions.map((r) => r.id)).toContain("pelota");
  });
});

describe("paleta y texturas", () => {
  it("tiene 30 o más colores con hex válido, nombre y familia", () => {
    expect(PALETTE.length).toBeGreaterThanOrEqual(30);
    expect(new Set(PALETTE.map((c) => c.id)).size).toBe(PALETTE.length);
    expect(new Set(PALETTE.map((c) => c.hex)).size).toBe(PALETTE.length);
    const fams = new Set(FAMILIES.map((f) => f.id));
    for (const c of PALETTE) { expect(isHex(c.hex), c.id).toBe(true); expect(fams.has(c.family)).toBe(true); expect(c.name.length).toBeGreaterThan(2); }
    for (const f of FAMILIES) expect(PALETTE.filter((c) => c.family === f.id).length).toBeGreaterThanOrEqual(3);
  });
  it("los ids de patrón son estables", () => {
    expect(patternId("rayas", "#E23B3B")).toBe("pp-rayas-e23b3b");
    expect(patternId("rayas", "#e23b3b")).toBe(patternId("rayas", "#E23B3B"));
    expect(patternId("puntos", "#e23b3b", "tb")).toBe("tb-puntos-e23b3b");
    expect(fillRef(fillKey("#e23b3b", "zigzag"))).toBe("url(#pp-zigzag-e23b3b)");
    expect(fillRef(fillKey("#E23B3B"))).toBe("#e23b3b");
  });
  it("claves de relleno ida y vuelta, con nombre", () => {
    for (const t of TEXTURES) expect(parseFill(fillKey("#3f8fd8", t.id))).toEqual({ hex: "#3f8fd8", tex: t.id });
    expect(fillLabel(fillKey("#e23b3b", "rayas"))).toBe("Rojo fresa con rayas");
    expect(fillLabel("#e23b3b")).toBe("Rojo fresa");
  });
  it("el tono compañero es hex válido y distinto", () => {
    for (const c of PALETTE) { const t = companion(c.hex); expect(isHex(t)).toBe(true); expect(t).not.toBe(c.hex); }
  });
  it("hay al menos 10 formas con trazo", () => {
    expect(SHAPES.length).toBeGreaterThanOrEqual(10);
    for (const s of SHAPES) expect(s.d.startsWith("M")).toBe(true);
  });
});

describe("documento e historial", () => {
  it("pinta, borra y cuenta", () => {
    let d = paintRegion(EMPTY_DOC, "sol", "#f7d23e");
    d = paintRegion(d, "cielo", fillKey("#7cc3ef", "degradado"));
    expect(countPainted(d, ["sol", "cielo", "pasto"])).toBe(2);
    d = paintRegion(d, "sol", null);
    expect(countPainted(d, ["sol", "cielo", "pasto"])).toBe(1);
    expect(EMPTY_DOC.fills).toEqual({});
  });
  it("lista las texturas usadas sin repetir", () => {
    let d = paintRegion(EMPTY_DOC, "a", fillKey("#e23b3b", "rayas"));
    d = paintRegion(d, "b", fillKey("#e23b3b", "rayas"));
    d = addShape(d, { id: "f1", kind: "estrella", x: 10, y: 10, size: "chica", fill: fillKey("#5bb06a", "puntos") });
    d = addShape(d, { id: "f2", kind: "corazon", x: 10, y: 10, size: "grande", fill: "#5bb06a" });
    expect(texturedKeys(d)).toEqual(["#5bb06a|puntos", "#e23b3b|rayas"]);
    expect(removeShape(d, "f1").shapes.map((s) => s.id)).toEqual(["f2"]);
  });
  it("deshace y rehace", () => {
    let h = histStart(0);
    h = histPush(h, 1);
    h = histPush(h, 2);
    h = histUndo(h);
    expect(h.now).toBe(1);
    h = histRedo(h);
    expect(h.now).toBe(2);
    h = histUndo(histUndo(h));
    expect(h.now).toBe(0);
    expect(histUndo(h)).toBe(h);
    h = histPush(h, 5);
    expect(h.future).toEqual([]);
  });
  it("recientes: últimos 6 sin repetir", () => {
    let r: string[] = [];
    for (const c of ["a", "b", "c", "a", "d", "e", "f", "g"]) r = pushRecent(r, c);
    expect(r).toEqual(["g", "f", "e", "d", "a", "c"]);
  });
});

describe("puntuación", () => {
  it("sube con las partes y un poquito con las formas", () => {
    expect(paintProScore(0, 20, 5)).toBe(0);
    expect(paintProScore(10, 20)).toBeCloseTo(0.5);
    expect(paintProScore(10, 20, 2)).toBeCloseTo(0.6);
    expect(paintProScore(10, 20, 9)).toBeCloseTo(0.65);
    expect(paintProScore(20, 20, 3)).toBe(1);
    expect(paintProScore(3, 0)).toBe(0);
  });
});
