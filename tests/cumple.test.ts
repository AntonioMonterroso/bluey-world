import { describe, expect, it } from "vitest";
import { GARLAND, GIFTS, cumpleOf, cumpleThisYear, garlandShuffle, readiness, taskDone } from "@/lib/cumple";

const at = (m: number, d: number) => new Date(2026, m - 1, d, 15).getTime();

describe("semana de cumpleaños", () => {
  it("del 4 al 10 de diciembre es la semana y el 10 es el gran día", () => {
    expect(cumpleOf(at(12, 3)).inWeek).toBe(false);
    expect(cumpleOf(at(12, 2)).teaser).toBe(true);
    expect(cumpleOf(at(12, 2)).daysLeft).toBe(8);
    expect(cumpleOf(at(12, 4))).toMatchObject({ inWeek: true, day: 1, daysLeft: 6 });
    expect(cumpleOf(at(12, 10))).toMatchObject({ inWeek: true, day: 7, isDay: true });
    expect(cumpleOf(at(12, 11))).toMatchObject({ inWeek: false, after: true });
    expect(cumpleOf(at(6, 10)).inWeek).toBe(false);
  });
  it("cada regalo es más grande y el del 10 es el máximo", () => {
    for (let i = 1; i < GIFTS.length; i++) expect(GIFTS[i].coins).toBeGreaterThan(GIFTS[i - 1].coins);
    expect(GIFTS[6].items.map((it) => it.id)).toContain("wear:x-cumple");
  });
  it("las tareas cuentan y el año nuevo empieza limpio", () => {
    const s = { year: 2026, invited: ["a", "b", "c"], bags: { a: "pelota", b: "silbato", c: "burbujas" }, garland: true };
    expect(taskDone(s, "invitaciones")).toBe(true);
    expect(taskDone(s, "bolsitas")).toBe(true);
    expect(readiness(s)).toBe(3);
    expect(cumpleThisYear(s, 2027)).toEqual({ year: 2027 });
    const g = garlandShuffle(2026);
    expect(g.map((x) => x.ch).sort().join("")).toBe(GARLAND.replace(/ /g, "").split("").sort().join(""));
  });
});
