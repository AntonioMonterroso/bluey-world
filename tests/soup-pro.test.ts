import { describe, expect, it } from "vitest";
import * as Lucide from "lucide-react";
import { rng } from "@/lib/game/engine";
import {
  ALL_THEMES, ICON_KEYS, MIXED_ID, SIZES, THEMES, WORDS_FOR, dailySoup, plain, soupDirs, soupFind, soupLine, soupOf, soupScore, soupSnap, type SoupLevel,
} from "@/lib/soup-pro";

const LEVELS: SoupLevel[] = ["facil", "normal", "dificil"];

describe("temas", () => {
  it("al menos 24 temas con 14 a 20 palabras sin repetir, de 3 a 10 letras", () => {
    expect(THEMES.length).toBeGreaterThanOrEqual(24);
    expect(new Set(ALL_THEMES.map((t) => t.id)).size).toBe(ALL_THEMES.length);
    for (const t of THEMES) {
      expect(t.words.length, t.id).toBeGreaterThanOrEqual(14);
      expect(t.words.length, t.id).toBeLessThanOrEqual(20);
      expect(new Set(t.words.map((w) => w.word)).size, t.id).toBe(t.words.length);
      for (const w of t.words) {
        expect(w.word, t.id).toMatch(/^[A-ZÑ]{3,10}$/);
        expect(plain(w.label)).toBe(w.word);
      }
    }
  });
  it("las palabras de perritos de siempre siguen ahí", () => {
    const old = ["PERRO", "HUESO", "PATITA", "COLITA", "GALLETA", "PELOTA", "PASEO", "CORREA", "LADRA", "OREJAS", "CACHORRO", "PARQUE", "MOCHITO", "COLLAR", "CAMITA", "BAÑO", "AMIGO", "TRUCO", "PLATITO", "CARIÑO"];
    expect(THEMES.find((t) => t.id === "perritos")!.words.map((w) => w.word)).toEqual(old);
  });
  it("cada ícono existe en lucide-react", () => {
    const lib = Lucide as unknown as Record<string, unknown>;
    for (const k of ICON_KEYS) expect(lib[k], k).toBeTruthy();
    for (const t of ALL_THEMES) for (const w of t.words) expect(ICON_KEYS).toContain(w.icon);
  });
  it("quita tildes pero deja la Ñ", () => {
    expect(plain("PINGÜINO")).toBe("PINGUINO");
    expect(plain("PIÑA")).toBe("PIÑA");
    expect(plain("CAMIÓN")).toBe("CAMION");
  });
});

describe("armar la sopa", () => {
  it("para cada tamaño, nivel y tema se arma siempre con todas sus palabras en línea recta", () => {
    for (const size of SIZES) for (const level of LEVELS) {
      const dirs = soupDirs(level).map(([r, c]) => `${r},${c}`);
      for (let s = 0; s < 200; s++) {
        const id = ALL_THEMES[s % ALL_THEMES.length].id;
        const soup = soupOf(rng(`p${size}${level}${s}`), id, size, level);
        expect(soup.cells.length).toBe(size * size);
        expect(soup.words.length).toBe(WORDS_FOR[size]);
        expect(new Set(soup.words.map((w) => w.word)).size).toBe(soup.words.length);
        for (const w of soup.words) {
          const chars = [...w.word];
          expect(w.cells.length).toBe(chars.length);
          w.cells.forEach((i, k) => expect(soup.cells[i]).toBe(chars[k]));
          const line = soupLine(size, w.cells[0], w.cells[w.cells.length - 1]);
          expect(line).toEqual(w.cells);
          const dr = Math.sign(Math.floor(w.cells[1] / size) - Math.floor(w.cells[0] / size));
          const dc = Math.sign((w.cells[1] % size) - (w.cells[0] % size));
          expect(dirs).toContain(`${dr},${dc}`);
        }
        for (const ch of soup.cells) expect(ch).toMatch(/^[A-ZÑ]$/);
      }
    }
  });
  it("cada tema da suficientes palabras para cada tamaño", () => {
    for (const t of ALL_THEMES) for (const size of SIZES) {
      const soup = soupOf(rng(`t${t.id}${size}`), t.id, size, "dificil");
      expect(soup.words.length, `${t.id} ${size}`).toBe(WORDS_FOR[size]);
    }
  });
  it("revueltos mezcla palabras de varios temas", () => {
    const soup = soupOf(rng("mix"), MIXED_ID, 14, "normal");
    const themes = new Set(soup.words.map((w) => THEMES.find((t) => t.words.some((x) => x.word === w.word))!.id));
    expect(themes.size).toBeGreaterThan(2);
  });
});

describe("encontrar palabras", () => {
  const soup = soupOf(rng("find"), "animales", 10, "dificil");
  it("soupFind funciona en ambos sentidos", () => {
    for (const w of soup.words) {
      expect(soupFind(soup, w.cells[0], w.cells[w.cells.length - 1])).toBe(w.word);
      expect(soupFind(soup, w.cells[w.cells.length - 1], w.cells[0])).toBe(w.word);
    }
  });
  it("lo que no es línea recta no cuenta", () => {
    expect(soupLine(10, 0, 12)).toBeNull();
    expect(soupFind(soup, 0, 12)).toBeNull();
  });
  it("el arrastre se ajusta a la línea más cercana y no se sale", () => {
    expect(soupSnap(10, 0, 13)).toBe(3);
    expect(soupSnap(10, 0, 31)).toBe(30);
    expect(soupSnap(10, 0, 43)).toBe(44);
    expect(soupSnap(10, 0, 5)).toBe(5);
    for (let a = 0; a < 100; a += 7) for (let b = 0; b < 100; b += 3) expect(soupLine(10, a, soupSnap(10, a, b))).not.toBeNull();
  });
  it("el puntaje baja con fallos y ayudas", () => {
    expect(soupScore(8, 8, 0)).toBe(1);
    expect(soupScore(8, 8, 1)).toBeLessThan(1);
    expect(soupScore(8, 8, 0, 2)).toBe(0.9);
    expect(soupScore(0, 8, 5, 5)).toBe(0);
  });
});

describe("sopa del día", () => {
  it("es la misma para el mismo día y cambia otro día", () => {
    expect(dailySoup("2026-12-05")).toEqual(dailySoup("2026-12-05"));
    const days = ["2026-12-06", "2026-12-07", "2026-12-08", "2026-12-09"].map((d) => JSON.stringify(dailySoup(d)));
    expect(days.some((d) => d !== JSON.stringify(dailySoup("2026-12-05")))).toBe(true);
  });
});
