import { describe, expect, it } from "vitest";
import { chairsRound, cutVerdict, fractionName, friendGifts, friendTry, lineSeconds, musicFor, reactionOf, slicesFor, songOf, tailPlace, tailScore, TAIL_SPOT } from "@/lib/cumple-juegos";

describe("canción", () => {
  it("lleva el nombre al final y todas las notas son válidas", () => {
    const song = songOf("Ana");
    expect(song.at(-1)!.text).toContain("Ana");
    for (const l of song) {
      expect(l.notes.every((n) => n.f > 100 && n.d > 0)).toBe(true);
      expect(lineSeconds(l.notes)).toBeGreaterThan(1);
    }
  });
  it("sin nombre no queda una coma suelta", () => {
    expect(songOf().at(-1)!.text).not.toContain(", !");
  });
});

describe("repartir el pastel", () => {
  it("una rebanada por persona", () => {
    expect(slicesFor(5)).toBe(5);
    expect(cutVerdict(5, 5)).toBe("bien");
    expect(cutVerdict(4, 5)).toBe("faltan");
    expect(cutVerdict(6, 5)).toBe("sobran");
    expect(fractionName(4)).toBe("un cuarto");
  });
});

describe("juego de las sillas", () => {
  it("el más lento se queda sin silla", () => {
    const r = chairsRound(["tu", "mochito", "lila"], 10, 1, "x");
    expect(r.seated).toContain("tu");
    expect(r.seated).toHaveLength(2);
    expect(chairsRound(["tu", "mochito", "lila"], Infinity, 1, "x").out).toBe("tu");
  });
  it("tiempos y música dentro de rango y estables", () => {
    expect(reactionOf("lila", 2, "s")).toBe(reactionOf("lila", 2, "s"));
    expect(reactionOf("mochito", 1, "s")).toBeLessThan(901);
    const m = musicFor(3, "s");
    expect(m).toBeGreaterThanOrEqual(2800);
    expect(m).toBeLessThanOrEqual(6200);
  });
});

describe("ponle la cola al burro", () => {
  it("justo en su lugar son 3 estrellas", () => {
    expect(tailScore(TAIL_SPOT.x, TAIL_SPOT.y).stars).toBe(3);
    expect(tailPlace(TAIL_SPOT.x, TAIL_SPOT.y)).toBe("¡justo donde va!");
    expect(tailScore(0.9, 0.9).stars).toBe(0);
  });
  it("el intento de un amigo queda dentro del cartel", () => {
    const t = friendTry("pepa", "2026");
    expect(t.x).toBeGreaterThan(0);
    expect(t.x).toBeLessThan(1);
    expect(friendTry("pepa", "2026")).toEqual(t);
  });
});

describe("regalos de los amigos", () => {
  it("cada amigo trae algo distinto y su regalo está entre las opciones", () => {
    const g = friendGifts(["lila", "tomas", "pepa", "panque"], 2026);
    expect(new Set(g.map((x) => x.gift)).size).toBe(4);
    for (const x of g) {
      expect(x.options).toHaveLength(3);
      expect(new Set(x.options).size).toBe(3);
      expect(x.options).toContain(x.gift);
    }
    expect(friendGifts(["lila"], 2026)[0].gift).toBe(g[0].gift);
  });
});
