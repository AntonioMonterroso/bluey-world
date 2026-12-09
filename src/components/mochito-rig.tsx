"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import {
  ACTIONS, BODY_DROP, BROWS, DETAILS, EYES, FACES, MOUTHS, RIG_H, RIG_W,
  TOUCH_S, actionActive, blendPose, earWiggleAt, easeOut, faceFor, touchFace, touchPose, idleLookAt, poseAttrs, postureFor, restPose, targetPose,
  type BrowKey, type DetailKey, type TouchZone, type EyeKey, type Expression, type MouthKey, type Pose, type PoseAttrs, type RigAction, type RigMood, type Shape,
} from "@/lib/mochito-rig";
import { cn } from "@/lib/utils";

const FUR = "#FDEB94";
const EAR = "#F5BC69";
const LINE = "#80501F";
const lineProps = { stroke: LINE, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

type Group = "mouths" | "eyes" | "brows" | "details";
type Els = Partial<Record<keyof PoseAttrs | "mover", Element>> & Record<Group, Record<string, Element>>;

type Inst = { visible: boolean; read: (now: number) => void; write: (t: number) => void };

const live = new Set<Inst>();
const pointer = { x: 0, y: 0, at: -1e9, downX: 0, downY: 0, downAt: -1e9, upAt: -1e9 };
let raf = 0;
let hooked = false;

function frame(ts: number) {
  raf = 0;
  if (document.hidden) return;
  const t = ts / 1000;
  let any = false;
  for (const i of live) if (i.visible) { i.read(ts); any = true; }
  for (const i of live) if (i.visible) i.write(t);
  if (any) raf = requestAnimationFrame(frame);
}

function wake() {
  if (!raf && typeof document !== "undefined" && !document.hidden) raf = requestAnimationFrame(frame);
}

function hook() {
  if (hooked) return;
  hooked = true;
  const move = (e: PointerEvent) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.at = performance.now(); };
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("pointerdown", (e) => { move(e); pointer.downX = e.clientX; pointer.downY = e.clientY; pointer.downAt = pointer.at; }, { passive: true });
  const up = () => { pointer.upAt = performance.now(); };
  window.addEventListener("pointerup", up, { passive: true });
  window.addEventListener("pointercancel", up, { passive: true });
  document.addEventListener("visibilitychange", wake);
}

/** True si el punto de la pantalla cae sobre esa parte (con un poco de margen para el dedo). */
function onPart(part: Element | null | undefined, x: number, y: number, pad = 8) {
  const shape = part instanceof SVGGeometryElement ? part : part?.querySelector("path");
  const m = shape?.getScreenCTM();
  if (!shape || !m) return false;
  const inv = m.inverse();
  return [[0, 0], [pad, 0], [-pad, 0], [0, pad], [0, -pad]].some(([dx, dy]) => {
    const p = new DOMPoint(x + dx, y + dy).matrixTransform(inv);
    return shape.isPointInFill(p) || shape.isPointInStroke(p);
  });
}

function Shapes({ list }: { list: Shape[] }) {
  return list.map((s, i) => s.e
    ? <ellipse key={i} cx={s.e[0]} cy={s.e[1]} rx={s.e[2]} ry={s.e[3]} fill={s.fill} stroke={s.stroke ?? "none"} strokeWidth={s.w ?? 0} />
    : <path key={i} d={s.d} fill={s.fill} stroke={s.stroke ?? "none"} strokeWidth={s.w ?? 0} strokeLinecap="round" strokeLinejoin="round" />);
}

function Leg({ dark = false }: { dark?: boolean }) {
  return (
    <>
      <path d="M 92 268 L 130 268 L 130 333 Q 141 339 143 351 Q 145 359 128 359 L 106 359 Q 91 357 90 351 L 90 329 Q 83 329 87 323 Q 78 319 88 315 Q 84 313 90 308 Z" fill={dark ? "#F3DC86" : FUR} strokeWidth="2.1" {...lineProps} />
      <path d="M 115 337 Q 120 341 119 356 M 130 338 Q 135 344 134 355" fill="none" strokeWidth="1.9" {...lineProps} />
      <path d="M 94 276 L 128 276 L 128 291 L 93 291 Z" fill="#D5AD62" />
    </>
  );
}

function Paw({ x, y, far = false }: { x: number; y: number; far?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M 0 0 Q -4 17 -1 36 L 1 43 Q 16 48 22 43 Q 23 36 13 33 L 14 0 Z" fill={far ? "#E6CA77" : FUR} strokeWidth="2.1" {...lineProps} />
      <path d="M 10 37 Q 13 40 13 44" fill="none" strokeWidth="1.4" {...lineProps} />
    </g>
  );
}

const HORIZONTAL_TAIL = "M 51 233 Q 30 237 15 222 Q 14 236 27 244 Q 8 245 7 250 Q 26 263 53 252 Z";

type Reg = (k: keyof PoseAttrs | "mover") => (el: Element | null) => void;
type RegIn = (group: Group, k: string) => (el: Element | null) => void;
const noReg = () => () => {};
const show = (on: boolean) => (on ? "inline" : "none");

/** El dibujo de Mochito en una pose fija (atributos de poseAttrs). */
export function RigArt({ a, face = "neutral", eyes, reg = noReg, regIn = noReg, className = "relative h-full w-auto select-none overflow-visible" }: {
  a: PoseAttrs; face?: Expression; eyes?: EyeKey; reg?: Reg; regIn?: RegIn; className?: string;
}) {
  const f = FACES[face];
  const eye = eyes ?? f.ojos;
  return (
  <svg viewBox={`0 0 ${RIG_W} ${RIG_H}`} width={RIG_W} height={RIG_H} className={className} aria-hidden>
    <g ref={reg("pie")} opacity={a.pie} display={show(a.pie > 0)}>
      <g ref={reg("cola")} transform={a.cola}>
        <path d="M 93 273 C 80 279 60 288 40 281 Q 36 282 43 287 L 50 289 Q 32 294 23 290 Q 16 294 31 304 Q 52 316 73 306 Q 93 298 103 283 Z" fill={FUR} strokeWidth="2.1" {...lineProps} />
      </g>
      <g ref={reg("piernaL")} transform={a.piernaL}><Leg dark /></g>
      <g ref={reg("piernaC")} transform={a.piernaC}><Leg /></g>
      <g ref={reg("brazoL")} transform={a.brazoL}>
        <path d="M 194 190 Q 203 214 203 256 Q 213 278 204 286 Q 198 291 192 280 L 185 256" fill={FUR} strokeWidth="2" {...lineProps} />
        <path d="M 197 267 Q 205 273 199 280" fill="none" strokeWidth="1.7" {...lineProps} />
      </g>
      <path data-zona="panza" d="M 61 126 Q 74 111 104 111 L 194 119 Q 219 145 214 173 L 213 209 Q 211 219 221 233 Q 223 240 216 238 L 211 232 Q 219 248 211 249 L 206 245 Q 209 253 205 260 Q 196 278 166 278 L 99 279 Q 78 276 69 256 Q 67 241 68 226 Q 55 232 57 224 L 62 217 Q 48 223 52 216 Q 62 207 62 197 Z" fill={FUR} strokeWidth="2.1" {...lineProps} />
      <g ref={reg("brazoC")} transform={a.brazoC}>
        <path d="M 72 189 Q 71 224 73 255 Q 71 267 68 272 Q 63 280 69 284 Q 75 288 79 282 Q 78 288 84 289 Q 91 288 94 281 Q 94 287 100 285 Q 109 285 109 274 L 106 191" fill={FUR} strokeWidth="2" {...lineProps} />
      </g>
    </g>
    <g ref={reg("cuatro")} opacity={a.cuatro} display={show(a.cuatro > 0)}>
      <g transform={`translate(0 ${BODY_DROP.cuatro})`}>
        <g ref={reg("colaH")} transform={a.colaH}><path d={HORIZONTAL_TAIL} fill={FUR} strokeWidth="2.1" {...lineProps} /></g>
        <Paw x={65} y={249} far /><Paw x={153} y={255} far />
        <path d="M 40 236 Q 43 208 75 209 Q 116 210 150 220 Q 172 226 186 249 Q 190 271 170 280 L 83 280 Q 52 278 41 258 Z" fill={FUR} strokeWidth="2.1" {...lineProps} />
        <Paw x={50} y={256} /><Paw x={140} y={255} />
      </g>
    </g>
    <g ref={reg("reverencia")} opacity={a.reverencia} display={show(a.reverencia > 0)}>
      <g transform={`translate(0 ${BODY_DROP.reverencia})`}>
        <g transform="rotate(-8 51 236)"><path d={HORIZONTAL_TAIL} fill={FUR} strokeWidth="2.1" {...lineProps} /></g>
        <Paw x={65} y={249} far /><Paw x={153} y={257} far />
        <path d="M 40 223 Q 44 203 72 205 Q 106 214 143 240 Q 165 256 186 258 Q 192 279 174 289 L 85 278 Q 49 269 40 248 Z" fill={FUR} strokeWidth="2.1" {...lineProps} />
        <Paw x={50} y={256} /><Paw x={140} y={263} />
      </g>
    </g>
    <g ref={reg("dormir")} opacity={a.dormir} display={show(a.dormir > 0)}>
      <g transform={`translate(0 ${BODY_DROP.dormir})`}>
        <g ref={reg("colaS")} transform={a.colaS}><path d="M 49 280 Q 26 292 8 283 Q 17 303 49 298 Z" fill={FUR} strokeWidth="2.1" {...lineProps} /></g>
        <path d="M 39 269 Q 47 243 83 244 Q 126 239 169 252 Q 195 261 199 284 Q 202 299 179 304 L 62 304 Q 37 300 39 269 Z" fill={FUR} strokeWidth="2.1" {...lineProps} />
        <path d="M 63 286 Q 51 293 56 302 Q 69 309 93 303 M 155 290 Q 176 300 194 294 Q 201 301 192 307 L 161 307 Q 150 305 147 300" fill={FUR} strokeWidth="2" {...lineProps} />
      </g>
    </g>
    <g ref={reg("head")} transform={a.head}>
      <g ref={reg("orejaL")} transform={a.orejaL}>
        <path d="M 173 8 Q 215 11 243 33 Q 257 48 245 82 Q 233 111 215 132 Q 207 139 200 124 L 190 48 Z" fill={EAR} strokeWidth="2.2" {...lineProps} />
        <path d="M 225 28 Q 248 40 247 54 Q 241 90 221 119 Q 219 99 227 77 Z" fill="#FAD582" />
      </g>
      <path d="M 59 146 Q 58 102 63 56 Q 73 24 99 17 Q 131 5 165 11 Q 207 10 224 34 Q 239 58 229 106 Q 224 140 215 158 Q 210 174 195 177 L 117 177 Q 84 175 68 161 Z" fill={FUR} />
      <path d="M 61 5 Q 73 0 90 11 Q 86 0 91 3 Q 103 9 99 19 L 87 32 Q 81 19 61 11 Q 54 6 61 5 Z" fill={EAR} strokeWidth="2.1" {...lineProps} />
      <g ref={regIn("eyes", "abiertos")} display={show(eye === "abiertos")}>
        <g ref={reg("ojoL")} transform={a.ojoL || undefined}>
          <ellipse cx="183" cy="82" rx="24" ry="35" fill="#FFFFFF" stroke="#080808" strokeWidth="2.3" />
          <g ref={reg("pupL")} transform={a.pupL}><ellipse cx="180" cy="85" rx="8" ry="13.5" fill="#080808" /><circle cx="177" cy="77" r="2.1" fill="#FFFFFF" opacity="0.85" /></g>
        </g>
        <g ref={reg("ojoC")} transform={a.ojoC || undefined}>
          <ellipse cx="121" cy="93" rx="31.2" ry="42.4" fill="#FFFFFF" stroke="#080808" strokeWidth="2.5" />
          <g ref={reg("pupC")} transform={a.pupC}><ellipse cx="126" cy="93" rx="9.6" ry="16" fill="#080808" /><circle cx="122" cy="84" r="2.6" fill="#FFFFFF" opacity="0.85" /></g>
        </g>
      </g>
      {(Object.keys(EYES) as EyeKey[]).filter((k) => k !== "abiertos").map((k) => (
        <g key={k} ref={regIn("eyes", k)} display={show(k === eye)}><Shapes list={EYES[k]} /></g>
      ))}
      <path d="M 159 91 Q 180 87 202 94 Q 227 98 226 112 Q 226 132 219 151 Q 210 172 195 173 L 169 172 Q 155 170 148 158" fill={FUR} strokeWidth="1.8" {...lineProps} />
      <path d="M 159 94 Q 185 88 208 96 Q 217 97 220 101 L 216 113 Q 191 115 153 116 Z" fill={EAR} />
      <path data-zona="nariz" d="M 181 99 Q 204 91 216 101 Q 224 108 215 123 Q 208 138 198 138 Q 188 136 179 118 Q 174 108 181 99 Z" fill="#3D2D27" stroke="#32251F" strokeWidth="2" strokeLinejoin="round" />
      <ellipse cx="201" cy="108" rx="10" ry="4.7" fill="#AD9691" />
      {(Object.keys(MOUTHS) as MouthKey[]).map((k) => (
        <g key={k} ref={regIn("mouths", k)} display={show(k === f.boca)}><Shapes list={MOUTHS[k]} /></g>
      ))}
      <g ref={reg("orejaC")} transform={a.orejaC}>
        <path d="M 91 16 Q 55 25 25 48 Q 2 63 4 82 Q 9 121 42 145 Q 60 158 73 155 Q 81 154 78 136 Q 87 145 86 131 L 86 90 Q 88 52 100 29 Z" fill={EAR} strokeWidth="2.5" {...lineProps} />
        <path d="M 8 73 Q 21 114 43 130 Q 53 138 55 104 Q 61 117 66 117 Q 79 112 84 87 Q 84 110 83 135 Q 79 133 77 132 Q 83 154 68 151 Q 32 144 12 105 Z" fill="#FAD382" />
      </g>
      <path d="M 91 30 Q 88 17 102 9 Q 114 1 128 10 Q 140 19 126 26 Q 113 27 105 35 Q 92 43 91 30 Z" fill="#FFF3B5" strokeWidth="2.1" {...lineProps} />
      <path d="M 155 17 Q 157 2 171 4 Q 188 3 197 15 Q 205 29 194 31 Q 184 31 176 25 Q 160 27 155 17 Z" fill="#FFF3B5" strokeWidth="2.1" {...lineProps} />
      <path d="M 150 35 Q 167 51 179 53 Q 185 53 173 42 Q 194 57 207 56 Q 220 53 213 43 Q 202 26 190 26" fill={FUR} strokeWidth="2" {...lineProps} />
      {(Object.keys(BROWS) as BrowKey[]).map((k) => (
        <g key={k} ref={regIn("brows", k)} display={show(k === f.cejas)}><Shapes list={BROWS[k]} /></g>
      ))}
      {(Object.keys(DETAILS) as DetailKey[]).map((k) => (
        <g key={k} ref={regIn("details", k)} display={show(!!f.detalles?.includes(k))}><Shapes list={DETAILS[k]} /></g>
      ))}
    </g>
  </svg>
  );
}

/** Mochito dibujado por piezas y animado: respira, parpadea, mueve la cola y las orejas, sigue el dedo con la mirada y hace sus acciones. */
export function MochitoRig({ mood = "neutral", action = null, actionKey, sleeping = false, still = false, onActionEnd, className, behind, children }: {
  mood?: RigMood; action?: RigAction | null; actionKey?: number | string; sleeping?: boolean; still?: boolean; onActionEnd?: (a: RigAction) => void;
  className?: string; behind?: React.ReactNode; children?: React.ReactNode;
}) {
  const reduce = !!useReducedMotion();
  const root = useRef<HTMLSpanElement>(null);
  const [store] = useState(() => {
    const els: Els = { mouths: {}, eyes: {}, brows: {}, details: {} };
    const reg: Reg = (k) => (el) => { if (el) els[k] = el; };
    const regIn: RegIn = (group, k) => (el) => { if (el) els[group][k] = el; };
    return { els, reg, regIn };
  });
  const props = useRef({ mood, action, sleeping, reduce, onActionEnd });
  const started = useRef<{ action: RigAction | null; at: number; key: unknown }>({ action: null, at: 0, key: undefined });
  const [first] = useState(() => {
    const p = targetPose({ mood, action: null, actionT: 0, sleeping, reduce: true, lookX: 0, lookY: 0 }, 0);
    p.blink = 0;
    return { attrs: poseAttrs(p), face: sleeping ? "dormido" as const : mood };
  });

  useEffect(() => {
    props.current = { mood, action, sleeping, reduce, onActionEnd };
  }, [mood, action, sleeping, reduce, onActionEnd]);

  useEffect(() => {
    started.current = { action: action ?? null, at: performance.now() / 1000, key: actionKey };
  }, [action, actionKey]);

  useEffect(() => {
    const host = root.current;
    if (!host || still) return;
    const e = store.els;
    const written = new WeakMap<Element, Record<string, string>>();
    const setAttr = (el: Element | undefined, name: string, v: string) => {
      if (!el) return;
      const seen = written.get(el) ?? {};
      if (seen[name] === v) return;
      seen[name] = v;
      written.set(el, seen);
      if (name === "style.transform") (el as HTMLElement).style.transform = v;
      else if (name.startsWith("--")) (el as HTMLElement).style.setProperty(name, v);
      else if (v === "") el.removeAttribute(name);
      else el.setAttribute(name, v);
    };
    let cur: Pose = restPose();
    let from: Pose = cur;
    let tc = -1;
    let dur = 0.3;
    let sig = "";
    let postureMove = false;
    let lastPosture = "";
    let look: [number, number] = [0, 0];
    let lookTarget: [number, number] = [0, 0];
    let lastPointer = -1;
    let lastDown = pointer.downAt;
    let earTouch: { ear: "orejaL" | "orejaC"; at: number } | null = null;
    let touch: { zone: TouchZone; at: number; held: boolean; downAt: number } | null = null;
    const svg = host.querySelector("svg");
    const zoneAt = (x: number, y: number): TouchZone | "orejaL" | "orejaC" | null => {
      if (onPart(svg?.querySelector('[data-zona="nariz"]'), x, y, 6)) return "nariz";
      if (onPart(e.orejaC, x, y)) return "orejaC";
      if (onPart(e.orejaL, x, y)) return "orejaL";
      if (onPart(e.brazoC, x, y, 4) || onPart(e.brazoL, x, y, 4)) return "pata";
      if (onPart(e.cola, x, y) || onPart(e.colaH, x, y) || onPart(e.colaS, x, y)) return "cola";
      if (onPart(svg?.querySelector('[data-zona="panza"]'), x, y, 0)) return "panza";
      return null;
    };
    let frames = 0;
    let lastT = 0;
    let ended: unknown = null;
    const inst: Inst = {
      visible: false,
      read(now) {
        frames++;
        if (pointer.downAt !== lastDown) {
          lastDown = pointer.downAt;
          const z = zoneAt(pointer.downX, pointer.downY);
          if (z === "orejaC" || z === "orejaL") earTouch = { ear: z, at: pointer.downAt / 1000 };
          else if (z) touch = { zone: z, at: pointer.downAt / 1000, held: false, downAt: pointer.downAt };
          if (z) host.dispatchEvent(new CustomEvent("mochito:toque", { bubbles: true, detail: z === "orejaC" || z === "orejaL" ? "oreja" : z }));
        }
        if (touch && touch.zone === "panza" && pointer.upAt < touch.downAt && now - touch.downAt > 450 && Math.hypot(pointer.x - pointer.downX, pointer.y - pointer.downY) < 24) {
          touch = { zone: "cargar", at: now / 1000, held: true, downAt: touch.downAt };
          host.dispatchEvent(new CustomEvent("mochito:toque", { bubbles: true, detail: "cargar" }));
        }
        if (touch?.zone === "cargar" && touch.held && pointer.upAt >= touch.downAt) touch = { ...touch, held: false, at: now / 1000 };
        if (pointer.at !== lastPointer || frames % 30 === 0) {
          lastPointer = pointer.at;
          if (now - pointer.at < 4000) {
            const r = host.getBoundingClientRect();
            const ex = r.left + r.width * (150 / RIG_W), ey = r.top + r.height * (90 / RIG_H);
            const k = (v: number) => Math.max(-1, Math.min(1, v));
            lookTarget = [k((pointer.x - ex) / (r.width * 1.5 + 40)), k((pointer.y - ey) / (r.height * 1.2 + 40))];
          } else lookTarget = [Number.NaN, 0];
        }
      },
      write(t) {
        const pr = props.current;
        const st = started.current;
        const actionT = st.action === pr.action && pr.action ? t - st.at : -1;
        const active = actionActive(pr.action, actionT);
        if (pr.action && !active && actionT >= 0 && ended !== st && !ACTIONS[pr.action].loop) {
          ended = st;
          pr.onActionEnd?.(pr.action);
        }
        const input = { mood: pr.mood, action: active ? pr.action : null, actionT, sleeping: pr.sleeping, reduce: pr.reduce, lookX: 0, lookY: 0 };
        const posture = postureFor(input);
        const s = `${pr.mood}|${input.action}|${posture}|${pr.reduce}|${st.at}`;
        if (s !== sig) {
          from = cur;
          tc = t;
          postureMove = posture !== lastPosture;
          lastPosture = posture;
          dur = pr.reduce || !sig ? 0 : postureMove ? 0.45 : 0.3;
          sig = s;
        }
        const dt = Math.min(0.1, Math.max(0, t - lastT));
        lastT = t;
        const want = Number.isNaN(lookTarget[0]) ? idleLookAt(t) : lookTarget;
        const kLook = 1 - Math.exp(-dt * 10);
        look = [look[0] + (want[0] - look[0]) * kLook, look[1] + (want[1] - look[1]) * kLook];
        input.lookX = look[0];
        input.lookY = look[1];
        const target = targetPose(input, t);
        const u = dur <= 0 ? 1 : easeOut((t - tc) / dur);
        cur = u >= 1 ? target : blendPose(from, target, u);
        cur.blink = target.blink;
        cur.ladra = target.ladra;
        const dip = postureMove && u < 1 ? 1 - 0.08 * Math.sin(Math.PI * u) : 1;
        let shown = dip === 1 ? cur : { ...cur, sy: cur.sy * dip };
        if (earTouch) {
          const d = t - earTouch.at;
          const k = pr.reduce ? 0.35 : 1;
          const wL = earWiggleAt(earTouch.ear === "orejaL" ? d : d - 0.07, (earTouch.ear === "orejaL" ? 1 : 0.4) * k);
          const wC = earWiggleAt(earTouch.ear === "orejaC" ? d : d - 0.07, (earTouch.ear === "orejaC" ? 1 : 0.4) * k);
          if (d > 1.3) earTouch = null;
          else shown = { ...shown, orejaL: shown.orejaL + wL, orejaC: shown.orejaC - wC };
        }
        if (touch) {
          const d = t - touch.at;
          if (!touch.held && d > TOUCH_S[touch.zone] + 0.1) touch = null;
          else shown = touchPose(shown, touch.zone, d, touch.held, pr.reduce ? 0.3 : 1);
        }
        const a = poseAttrs(shown);
        setAttr(e.mover, "style.transform", a.mover);
        setAttr(e.mover, "--mochi-head", a.cssHead);
        setAttr(e.mover, "--mochi-body-o", a.pie.toFixed(2));
        for (const k of ["cola", "colaH", "colaS", "piernaL", "piernaC", "brazoL", "brazoC", "head", "orejaL", "orejaC", "pupL", "pupC", "ojoL", "ojoC"] as const) setAttr(e[k], "transform", a[k]);
        for (const k of ["pie", "cuatro", "reverencia", "dormir"] as const) {
          setAttr(e[k], "opacity", a[k].toFixed(2));
          setAttr(e[k], "display", a[k] < 0.01 ? "none" : "inline");
        }
        const touchedFace = touch && !pr.sleeping ? touchFace(touch.zone, t - touch.at, touch.held) : null;
        const face = FACES[touchedFace ?? faceFor(input, t, cur.ladra)];
        const eyes: EyeKey = cur.blink > 0.75 && face.ojos === "abiertos" ? "cerrados" : face.ojos;
        for (const [k, el] of Object.entries(e.mouths)) setAttr(el, "display", k === face.boca ? "inline" : "none");
        for (const [k, el] of Object.entries(e.eyes)) setAttr(el, "display", k === eyes ? "inline" : "none");
        for (const [k, el] of Object.entries(e.brows)) setAttr(el, "display", k === face.cejas ? "inline" : "none");
        for (const [k, el] of Object.entries(e.details)) setAttr(el, "display", face.detalles?.includes(k as DetailKey) ? "inline" : "none");
      },
    };
    hook();
    live.add(inst);
    const io = new IntersectionObserver((entries) => {
      inst.visible = entries.some((x) => x.isIntersecting);
      if (inst.visible) wake();
    });
    io.observe(host);
    return () => { io.disconnect(); live.delete(inst); };
  }, [still, store]);

  const { reg, regIn } = store;
  const a = first.attrs;
  return (
    <span ref={root} className={cn("relative inline-flex h-full align-bottom", className)} style={{ aspectRatio: `${RIG_W} / ${RIG_H}` }}>
      <span ref={reg("mover")} className="relative flex h-full w-full" style={{ transformOrigin: "50% 100%", transform: a.mover, ["--mochi-head" as string]: a.cssHead, ["--mochi-body-o" as string]: String(a.pie) }}>
        {behind}
        <RigArt a={first.attrs} face={first.face} reg={reg} regIn={regIn} />
        {children}
      </span>
    </span>
  );
}
