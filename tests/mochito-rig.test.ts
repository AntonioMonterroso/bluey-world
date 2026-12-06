import { describe, expect, it } from "vitest";
import {
  ACTIONS, BROWS, CYCLES, DETAILS, EYES, FACES, MOODS, MOUTHS, RIG_H, RIG_W,
  actionActive, blendPose, blinkAt, easeOut, earsFor, earWiggleAt, EAR_WIGGLE_S, faceFor, headMatrix, idleFaceAt, matrixText, poseAttrs, postureFor,
  restPose, sampleKeys, sampleLoop, targetPose, toCanvas, type Expression, type RigInput,
} from "@/lib/mochito-rig";

const input = (over: Partial<RigInput> = {}): RigInput => ({ mood: "neutral", action: null, actionT: 0, sleeping: false, reduce: false, lookX: 0, lookY: 0, ...over });

describe("curvas", () => {
  it("easeOut empieza en 0, termina en 1 y nunca retrocede", () => {
    expect(easeOut(0)).toBe(0);
    expect(easeOut(1)).toBe(1);
    let prev = 0;
    for (let x = 0.05; x <= 1; x += 0.05) { const v = easeOut(x); expect(v).toBeGreaterThanOrEqual(prev - 1e-9); prev = v; }
    expect(easeOut(0.3)).toBeGreaterThan(0.5);
  });

  it("sampleLoop pasa por cada fotograma y cierra la vuelta sin salto", () => {
    const f = CYCLES.caminar.pierna;
    f.forEach((v, i) => expect(sampleLoop(f, i / f.length)).toBeCloseTo(v, 6));
    expect(sampleLoop(f, 0.999)).toBeCloseTo(sampleLoop(f, 0), 0);
    expect(sampleLoop(f, -0.25)).toBeCloseTo(sampleLoop(f, 0.75), 6);
  });

  it("sampleLoop no da saltos bruscos entre fotogramas", () => {
    const f = CYCLES.correr.pierna;
    let prev = sampleLoop(f, 0);
    for (let p = 0.01; p < 1; p += 0.01) { const v = sampleLoop(f, p); expect(Math.abs(v - prev)).toBeLessThan(3); prev = v; }
  });

  it("sampleKeys respeta las claves y sujeta los extremos", () => {
    const k = [[0, 0], [1, 10], [2, 0]] as [number, number][];
    expect(sampleKeys(k, -1)).toBe(0);
    expect(sampleKeys(k, 1)).toBe(10);
    expect(sampleKeys(k, 0.5)).toBeCloseTo(5, 6);
    expect(sampleKeys(k, 5)).toBe(0);
  });
});

describe("parpadeo y gestos", () => {
  it("parpadea de vez en cuando y casi siempre tiene los ojos abiertos", () => {
    let closed = 0, open = 0;
    for (let t = 0; t < 120; t += 0.01) { if (blinkAt(t) > 0.9) closed++; else open++; }
    expect(closed).toBeGreaterThan(0);
    expect(closed / (closed + open)).toBeLessThan(0.08);
  });

  it("a veces pone cara de curioso o confundido y casi siempre no", () => {
    const seen = new Set<string>();
    let some = 0;
    for (let t = 0; t < 600; t += 0.1) { const f = idleFaceAt(t); if (f) { seen.add(f); some++; } }
    expect([...seen].every((f) => f === "curioso" || f === "confundido")).toBe(true);
    expect(some).toBeGreaterThan(0);
    expect(some / 6000).toBeLessThan(0.2);
  });

  it("orejas arriba y abajo como en las hojas", () => {
    expect(earsFor(1)).toEqual([20, -20]);
    expect(earsFor(-1)).toEqual([-12, 12]);
  });
});

describe("caras", () => {
  it("cada expresión usa piezas que existen", () => {
    for (const f of Object.values(FACES)) {
      expect(EYES[f.ojos]).toBeDefined();
      expect(MOUTHS[f.boca]).toBeDefined();
      expect(BROWS[f.cejas]).toBeDefined();
      for (const d of f.detalles ?? []) expect(DETAILS[d]).toBeDefined();
      expect(Math.abs(f.orejas)).toBeLessThanOrEqual(1);
    }
    for (const k of Object.keys(FACES) as Expression[]) expect(MOODS[k]).toBeDefined();
  });

  it("las 20 expresiones del usuario están", () => {
    for (const k of ["neutral", "feliz", "muy_feliz", "curioso", "pensativo", "preocupado", "triste", "sorprendido", "asustado", "enojado", "apenado", "orgulloso", "cansado", "dormido", "llorando", "entusiasmado", "olfateando", "ladrando", "confundido", "guino"]) {
      expect(FACES[k as Expression]).toBeDefined();
    }
  });

  it("la cara sigue a lo que pasa", () => {
    expect(faceFor(input({ sleeping: true }))).toBe("dormido");
    expect(faceFor(input({ action: "alegria", actionT: 0.5 }))).toBe("muy_feliz");
    expect(faceFor(input({ action: "saltar", actionT: 0.5 }))).toBe("entusiasmado");
    expect(faceFor(input({ action: "sorpresa", actionT: 0.5 }))).toBe("sorprendido");
    expect(faceFor(input({ action: "olfatear", actionT: 0.5 }))).toBe("olfateando");
    expect(faceFor(input({ action: "ladrar", actionT: 0.5 }), 3, 1)).toBe("ladrando");
    expect(faceFor(input({ mood: "triste", action: "saltar", actionT: 99 }))).toBe("triste");
  });
});

describe("poses", () => {
  it("acciones de una vez terminan y las de ciclo no", () => {
    expect(actionActive("saltar", 0.5)).toBe(true);
    expect(actionActive("saltar", ACTIONS.saltar.dur + 0.01)).toBe(false);
    expect(actionActive("caminar", 1e6)).toBe(true);
    expect(actionActive(null, 0)).toBe(false);
  });

  it("dormir lo acuesta y las posturas caninas cambian el cuerpo", () => {
    expect(postureFor(input({ sleeping: true }))).toBe("dormir");
    expect(postureFor(input({ action: "reverencia", actionT: 0.2 }))).toBe("reverencia");
    expect(postureFor(input({ action: "reverencia", actionT: 50 }))).toBe("pie");
    const p = targetPose(input({ sleeping: true }), 10);
    expect(p.wDormir).toBe(1);
    expect(p.wPie).toBe(0);
  });

  it("el salto se agacha antes, sube y aterriza en el suelo", () => {
    const crouch = targetPose(input({ action: "saltar", actionT: 0.18 }), 1);
    const top = targetPose(input({ action: "saltar", actionT: 0.4 }), 1);
    const land = targetPose(input({ action: "saltar", actionT: 1.1 }), 1);
    expect(crouch.sy).toBeLessThan(0.97);
    expect(top.y).toBeLessThan(-50);
    expect(land.y).toBe(0);
    expect(Math.abs(land.sy - 1)).toBeLessThan(0.01);
  });

  it("caminar mueve piernas en contra y la cola va con retraso", () => {
    const p = targetPose(input({ action: "caminar", actionT: 0.225 }), 5);
    expect(p.piernaL).toBeCloseTo(-p.piernaC, 6);
    expect(Math.abs(p.piernaL)).toBeGreaterThan(10);
    expect(p.cola).not.toBeCloseTo(sampleLoop(CYCLES.caminar.cola, 0.25), 1);
  });

  it("con movimiento reducido el cuerpo no se mueve", () => {
    const a = targetPose(input({ reduce: true, action: "correr", actionT: 0.3 }), 4);
    const b = targetPose(input({ reduce: true, action: "correr", actionT: 0.6 }), 4.3);
    expect(a.y).toBe(0);
    expect(a.piernaL).toBe(0);
    expect(a.sy).toBe(b.sy);
    expect(a.cola).toBe(b.cola);
  });

  it("las pupilas siguen la mirada dentro de un límite", () => {
    const p = targetPose(input({ lookX: 5, lookY: -5 }), 3);
    expect(p.pupX).toBe(7);
    expect(p.pupY).toBe(-7);
  });

  it("mezclar poses va de una a otra", () => {
    const a = restPose();
    const b = { ...restPose(), cola: 20, wPie: 0, wDormir: 1 };
    expect(blendPose(a, b, 0).cola).toBe(0);
    expect(blendPose(a, b, 0.5).cola).toBe(10);
    expect(blendPose(a, b, 1).wDormir).toBe(1);
  });
});

describe("matrices y atributos", () => {
  it("de pie y quieto, la cabeza no se mueve", () => {
    expect(matrixText(headMatrix(restPose()))).toBe("matrix(1.0000 0.0000 0.0000 1.0000 0 0)");
  });

  it("la cabeza acostada se achica y baja", () => {
    const m = headMatrix(targetPose(input({ sleeping: true }), 0));
    expect(m[0]).toBeCloseTo(0.6, 1);
    expect(m[5]).toBeGreaterThan(200);
  });

  it("toCanvas lleva la traslación al lienzo de la ropa", () => {
    const m = toCanvas([1, 0, 0, 1, RIG_W, RIG_H]);
    expect(m[4]).toBeCloseTo(100, 6);
    expect(m[5]).toBeCloseTo(143, 6);
  });

  it("poseAttrs da textos listos para el dibujo", () => {
    const a = poseAttrs(restPose());
    expect(a.cola).toBe("rotate(0 96 280)");
    expect(a.piernaL).toBe("translate(57 0) rotate(0 111 278)");
    expect(a.pie).toBe(1);
    expect(a.dormir).toBe(0);
    expect(a.mover).toBe("translateY(0.000%) scaleY(1.0000)");
    expect(a.cssHead.startsWith("matrix(")).toBe(true);
  });

  it("la oreja tocada se menea y se calma sola", () => {
    expect(earWiggleAt(-0.1)).toBe(0);
    expect(earWiggleAt(EAR_WIGGLE_S)).toBe(0);
    const peak = Math.max(...Array.from({ length: 50 }, (_, i) => Math.abs(earWiggleAt(i * 0.02))));
    expect(peak).toBeGreaterThan(10);
    expect(peak).toBeLessThan(30);
    expect(Math.abs(earWiggleAt(0.9))).toBeLessThan(2);
    expect(Math.abs(earWiggleAt(0.07, 0.4))).toBeLessThan(Math.abs(earWiggleAt(0.07)));
  });
});
