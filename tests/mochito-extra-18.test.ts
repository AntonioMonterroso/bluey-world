import { describe, expect, it } from "vitest";
import { rng } from "@/lib/game/engine";
import {
  CHAIN_STEPS, CHAIN_WORDS, PROJECTS, SENTENCES, SIDE_MS, WINDOW_MS, chainKey, chainNext, chainStart, crossCells, crossMake, doneName, doneOf, graphMake,
  marshOrdersOf, measureMake, planOf, sentenceMake, sentenceOk, tortillaOrdersOf, tortillaPhase,
} from "@/lib/mochito-extra-18";

const LV = ["facil", "normal", "dificil"] as const;

describe("carpintería", () => {
  it("medidas de 5 en 5 y las parejas iguales", () => {
    for (const p of PROJECTS) {
      const plan = planOf(p.id, "2026-12-02");
      expect(plan).toHaveLength(p.pieces.length);
      for (const pc of plan) expect(pc.cm % 5).toBe(0);
      const patas = plan.filter((x) => x.name === plan[1].name);
      expect(new Set(patas.map((x) => x.cm)).size).toBe(1);
    }
  });
});

describe("malvaviscos y tortillas", () => {
  it("el punto depende de la grieta", () => {
    expect(doneName(doneOf(500, "chica"))).toBe("crudo");
    expect(doneName(doneOf(2500, "grande"))).toBe("tostado");
    expect(doneName(doneOf(9000, "grande"))).toBe("quemado");
    expect(marshOrdersOf("d")).toHaveLength(4);
  });
  it("la tortilla pasa por todas sus fases", () => {
    expect(tortillaPhase(0, null, 100)).toBe("cruda");
    expect(tortillaPhase(0, null, SIDE_MS + 10)).toBe("voltear");
    expect(tortillaPhase(0, null, SIDE_MS + WINDOW_MS + 10)).toBe("quemada");
    expect(tortillaPhase(0, 5000, 5100)).toBe("cocinando");
    expect(tortillaPhase(0, 5000, 5000 + SIDE_MS + 10)).toBe("lista");
    expect(tortillaOrdersOf("d").every((o) => o.count >= 2 && o.count <= 3)).toBe(true);
  });
});

describe("crucigrama", () => {
  it("las palabras se cruzan con la misma letra y caben", () => {
    for (const l of LV) {
      const r = rng(`x${l}`);
      for (let i = 0; i < 30; i++) {
        const m = crossMake(r, l);
        expect(m.words.length).toBe(l === "facil" ? 2 : l === "normal" ? 3 : 4);
        expect(m.rows).toBeLessThanOrEqual(9); expect(m.cols).toBeLessThanOrEqual(9);
        const cells = crossCells(m.words);
        const total = m.words.reduce((a, w) => a + w.w.length, 0);
        const shared = [...cells.values()].filter((c) => c.words.length > 1).length;
        expect(cells.size).toBe(total - shared);
        for (const c of cells.values()) for (const k of c.words) {
          const w = m.words[k];
          const idx = w.dir === "h" ? c.c - w.c : c.r - w.r;
          expect(w.w[idx]).toBe(c.ch);
        }
      }
    }
  });
});

describe("arma la oración", () => {
  it("las fichas tienen todas las palabras y no empiezan en orden", () => {
    for (const l of LV) {
      const r = rng(`o${l}`);
      for (let i = 0; i < 20; i++) {
        const s = sentenceMake(r, l);
        expect(s.tiles.length).toBe(s.words.length + (l === "dificil" ? 1 : 0));
        expect(sentenceOk(s.words, s.tiles.slice(0, s.words.length).map((t) => t.w))).toBe(false);
        expect(sentenceOk(s.words, [...s.words])).toBe(true);
      }
      for (const [x] of SENTENCES[l]) expect(new Set(x.split(" ")).size).toBe(x.split(" ").length);
    }
  });
});

describe("¿cuánto mide?", () => {
  it("la respuesta va en las opciones y en difícil está la trampa del final", () => {
    for (const l of LV) {
      const r = rng(`m${l}`);
      for (let i = 0; i < 50; i++) {
        const q = measureMake(r, l);
        expect(q.options).toContain(q.answer);
        expect(new Set(q.options).size).toBe(q.options.length);
        if (l === "dificil") expect(q.options).toContain(q.start + q.len);
      }
    }
  });
});

describe("encadena palabras", () => {
  it("toda palabra tiene con quién seguir y siempre hay una sola buena", () => {
    for (const w of CHAIN_WORDS) expect(CHAIN_WORDS.some((x) => x[0] === w[w.length - 1] && chainKey(x) !== chainKey(w))).toBe(true);
    for (const l of LV) {
      const r = rng(`e${l}`);
      let cur = chainStart(r);
      for (let i = 0; i < CHAIN_STEPS * 5; i++) {
        const s = chainNext(cur, r, l);
        expect(s.options.filter((o) => o[0] === cur[cur.length - 1])).toHaveLength(1);
        cur = s.answer;
      }
    }
  });
});

describe("haz la gráfica", () => {
  it("cuenta lo regado y la respuesta cuadra", () => {
    for (const l of LV) {
      const r = rng(`g${l}`);
      for (let i = 0; i < 40; i++) {
        const g = graphMake(r, l);
        g.counts.forEach((c, k) => expect(g.spots.filter((s) => s.kind === k)).toHaveLength(c));
        expect(new Set(g.spots.map((s) => s.cell)).size).toBe(g.spots.length);
        expect(g.options).toContain(g.answer);
        if (g.q.type === "mas") expect(g.counts[g.answer]).toBe(Math.max(...g.counts));
        if (g.q.type === "diferencia") expect(g.answer).toBe(g.counts[g.q.a] - g.counts[g.q.b]);
      }
    }
  });
});
