import { describe, expect, it } from "vitest";
import { awakeToTell, daysToNextLetter, dreamOf, letterDay, mochitoLetter, photoLine, PHOTO_POSES } from "@/lib/mochito-extra-20";

const at = (d: string, h = 10) => { const [y, m, day] = d.split("-").map(Number); return new Date(y, m - 1, day, h).getTime(); };

describe("sueños", () => {
  it("el mismo sueño todo el día, empieza en mayúscula y usa lo vivido", () => {
    const c = { friends: ["Lila"], places: ["la playa"], harvest: ["fresas"], nickname: "Cielo" };
    const a = dreamOf("2026-12-08", c);
    expect(dreamOf("2026-12-08", c)).toEqual(a);
    expect(a.text[0]).toBe(a.text[0].toUpperCase());
    const many = Array.from({ length: 30 }, (_, i) => dreamOf(`2026-11-${String(i + 1).padStart(2, "0")}`, c).text);
    expect(new Set(many).size).toBeGreaterThan(8);
    expect(many.some((t) => t.includes("Lila") || t.includes("la playa") || t.includes("fresas") || t.includes("Cielo"))).toBe(true);
    expect(dreamOf("2026-12-08", { friends: [], places: [], harvest: [] }).text).not.toContain("undefined");
  });
  it("lo cuenta después de las 6 de la mañana", () => {
    expect(awakeToTell(at("2026-12-08", 3))).toBe(false);
    expect(awakeToTell(at("2026-12-08", 7))).toBe(true);
  });
});

describe("cartas de Mochito", () => {
  it("llega una cada tres días y la cuenta regresiva va de 1 a 3", () => {
    const days = ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06", "2026-12-07"];
    const letters = days.map((d) => letterDay(at(d)));
    expect(new Set(letters).size).toBe(3);
    for (const d of days) { const n = daysToNextLetter(at(d)); expect(n).toBeGreaterThanOrEqual(1); expect(n).toBeLessThanOrEqual(3); }
    for (const [i, d] of days.entries()) expect(letters[i] <= d).toBe(true);
  });
  it("habla de lo que han hecho, firma Mochito y no usa género", () => {
    const l = mochitoLetter("2026-12-08", { nickname: "Cielo", days: 12, level: 3, walks: 5, tricks: 2, harvested: 4, friends: 2, photos: 1 });
    expect(l.body.at(-1)).toContain("Mochito");
    expect(l.body.length).toBeGreaterThanOrEqual(5);
    const all = Array.from({ length: 20 }, (_, i) => mochitoLetter(`2026-10-${String(i + 1).padStart(2, "0")}`, { days: 3, level: 2, walks: 1, tricks: 1, harvested: 1, friends: 1, photos: 0 }).body.join(" "));
    for (const t of all) expect(t).not.toMatch(/Querid[oa]|undefined/);
  });
});

describe("poses de foto", () => {
  it("cada pose tiene su frase", () => {
    for (const p of PHOTO_POSES) expect(photoLine(p.id).length).toBeGreaterThan(5);
  });
});
