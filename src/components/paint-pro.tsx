"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  CakeSlice, Car, Castle, Check, Dog, Eraser, Flower2, LayoutGrid, PaintBucket, PawPrint, Redo2, RotateCcw, Shapes, Shuffle, Undo2,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEFAULT_PLAY, Result, rngFor, type Play } from "@/components/mini-games";
import { DecoLayer, DRAWINGS, DrawingThumb, INK, RegionShape, TextureDef, drawingById, type PaintRegion } from "@/components/paint-art";
import { mochitoDo, savePainting } from "@/lib/mochito-actions";
import {
  EMPTY_DOC, FAMILIES, PALETTE, SHAPES, SIZES, TEXTURES, THEMES, addShape, colorName, countPainted, fillKey, fillLabel, fillRef, histPush,
  histRedo, histStart, histUndo, luminance, paintProScore, paintRegion, pushRecent, recolorShape, removeShape, sizeScale, texturedKeys,
  type Hist, type PaintDoc, type PlacedShape, type ShapeKind, type SizeId, type TextureId, type ThemeId,
} from "@/lib/paint-pro";
import { sfx } from "@/lib/sfx";
import { cn } from "@/lib/utils";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const EMPTY_HIST = histStart<PaintDoc>(EMPTY_DOC);
type Tool = "rellenar" | "formas" | "borrar";
type Filter = ThemeId | "todos";

const THEME_ICON: Record<ThemeId, LucideIcon> = { animales: PawPrint, mochito: Dog, vehiculos: Car, comida: CakeSlice, naturaleza: Flower2, fantasia: Castle, formas: Shapes };
const TOOLS: { id: Tool; name: string; Icon: LucideIcon }[] = [
  { id: "rellenar", name: "Rellenar", Icon: PaintBucket },
  { id: "formas", name: "Formas", Icon: Shapes },
  { id: "borrar", name: "Borrar", Icon: Eraser },
];
const chip = (on: boolean) => cn(
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-2xl border-2 px-3 text-sm font-semibold transition-[background-color,border-color,transform] duration-150 active:scale-[0.97]",
  on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-secondary",
);
const markColor = (hex: string) => (luminance(hex) > 0.45 ? "#2a211c" : "#ffffff");

/** Muestra chiquita de un relleno (color con su textura). */
function Swatch({ k, prefix, className }: { k: string; prefix: string; className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("block", className)} aria-hidden focusable="false">
      <defs><TextureDef k={k} prefix={prefix} /></defs>
      <rect x="1" y="1" width="38" height="38" rx="9" fill={fillRef(k, prefix)} stroke={INK} strokeWidth="2" />
    </svg>
  );
}

/** Pinta a Mochito (versión grande): muchos dibujos, colores por familia, texturas y formas. */
export function PaintGame({ onExit, play = DEFAULT_PLAY }: { onExit: () => void; play?: Play }) {
  const reduce = useReducedMotion();
  const [view, setView] = useState<"elegir" | "pintar">("elegir");
  const [filter, setFilter] = useState<Filter>("todos");
  const [drawingId, setDrawingId] = useState(DRAWINGS[0].id);
  const [hists, setHists] = useState<Record<string, Hist<PaintDoc>>>({});
  const [color, setColor] = useState(PALETTE[1].hex);
  const [tex, setTex] = useState<TextureId>("liso");
  const [tool, setTool] = useState<Tool>("rellenar");
  const [shapeKind, setShapeKind] = useState<ShapeKind>("estrella");
  const [shapeSize, setShapeSize] = useState<SizeId>("mediana");
  const [recent, setRecent] = useState<string[]>([]);
  const [asking, setAsking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<{ colored: number; total: number; shapes: number; name: string } | null>(null);
  const [note, setNote] = useState("");
  const [firstPick, setFirstPick] = useState(true);
  const svgRef = useRef<SVGSVGElement>(null);
  const noRef = useRef<HTMLButtonElement>(null);
  const nextId = useRef(0);

  const drawing = drawingById(drawingId);
  const hist = hists[drawing.id] ?? EMPTY_HIST;
  const doc = hist.now;
  const ids = useMemo(() => drawing.regions.map((r) => r.id), [drawing]);
  const colored = countPainted(doc, ids);
  const total = ids.length;
  const key = fillKey(color, tex);
  const defs = texturedKeys(doc);
  const done = result !== null;

  useEffect(() => { if (done) void mochitoDo("game", { game: "Pinta a Mochito" }); }, [done]);
  useEffect(() => { if (asking) noRef.current?.focus(); }, [asking]);

  function commit(next: PaintDoc) {
    setHists((all) => ({ ...all, [drawing.id]: histPush(all[drawing.id] ?? EMPTY_HIST, next) }));
  }
  function used(hex: string) { setRecent((r) => pushRecent(r, hex)); }

  function placeAt(x: number, y: number) {
    nextId.current += 1;
    const s: PlacedShape = { id: `f${nextId.current}`, kind: shapeKind, x: Math.round(x), y: Math.round(y), size: shapeSize, fill: key };
    commit(addShape(doc, s));
    used(color);
    sfx("coin");
    setNote(`Pusiste ${SHAPES.find((z) => z.id === shapeKind)!.name.toLowerCase()} de color ${fillLabel(key).toLowerCase()}.`);
  }

  function tapRegion(r: PaintRegion, at: { x: number; y: number } | null) {
    if (saving) return;
    if (tool === "formas") { if (at) placeAt(at.x, at.y); return; }
    if (tool === "borrar") {
      if (!doc.fills[r.id]) return;
      commit(paintRegion(doc, r.id, null));
      sfx("click");
      setNote(`Borraste: ${r.name.toLowerCase()}.`);
      return;
    }
    if (doc.fills[r.id] === key) return;
    commit(paintRegion(doc, r.id, key));
    used(color);
    sfx("click");
    setNote(`${r.name}: ${fillLabel(key).toLowerCase()}.`);
  }

  function tapShape(s: PlacedShape) {
    if (saving || tool === "formas") return;
    const name = SHAPES.find((z) => z.id === s.kind)!.name.toLowerCase();
    if (tool === "borrar") { commit(removeShape(doc, s.id)); sfx("click"); setNote(`Quitaste ${name}.`); return; }
    if (s.fill === key) return;
    commit(recolorShape(doc, s.id, key));
    used(color);
    sfx("click");
    setNote(`Ahora ${name} es ${fillLabel(key).toLowerCase()}.`);
  }

  function pointFromEvent(e: React.MouseEvent<SVGElement>) {
    const svg = svgRef.current;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return { x: Math.max(0, Math.min(300, p.x)), y: Math.max(0, Math.min(300, p.y)) };
  }
  function pointFromBox(el: SVGGraphicsElement) {
    const b = el.getBBox();
    return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  }

  function undo() { setHists((all) => ({ ...all, [drawing.id]: histUndo(all[drawing.id] ?? EMPTY_HIST) })); sfx("click"); setNote("Deshiciste el último paso."); }
  function redo() { setHists((all) => ({ ...all, [drawing.id]: histRedo(all[drawing.id] ?? EMPTY_HIST) })); sfx("click"); setNote("Volviste a poner el paso."); }
  function resetAll() {
    commit(EMPTY_DOC);
    setAsking(false);
    sfx("click");
    setNote("Dibujo en blanco otra vez. Si te arrepientes, toca Deshacer.");
  }

  function pickColor(hex: string) {
    setColor(hex);
    if (tool === "borrar") setTool("rellenar");
    sfx("click");
  }

  function open(id: string) {
    setDrawingId(id);
    setView("pintar");
    setNote("");
    sfx("click");
  }
  function surprise() {
    const r = rngFor(play, firstPick);
    setFirstPick(false);
    open(DRAWINGS[Math.floor(r() * DRAWINGS.length)].id);
  }

  async function finish() {
    const node = svgRef.current;
    if (!node || saving) return;
    setSaving(true);
    try {
      const clone = node.cloneNode(true) as SVGSVGElement;
      clone.setAttribute("width", "600");
      clone.setAttribute("height", "600");
      clone.removeAttribute("class");
      const xml = new XMLSerializer().serializeToString(clone);
      const img = new Image();
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
      await new Promise<void>((ok, bad) => { img.onload = () => ok(); img.onerror = () => bad(); setTimeout(ok, 3000); });
      const canvas = document.createElement("canvas");
      canvas.width = 600; canvas.height = 600;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, 600, 600);
      ctx.drawImage(img, 0, 0, 600, 600);
      await savePainting(canvas.toDataURL("image/jpeg", 0.9));
    } catch {}
    setSaving(false);
    setResult({ colored, total, shapes: doc.shapes.length, name: drawing.name });
  }

  function again() {
    setHists((all) => ({ ...all, [drawing.id]: EMPTY_HIST }));
    setResult(null);
    setView("elegir");
    setNote("");
  }

  const fade = (delay = 0) => (reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.2, delay } }
    : { initial: { opacity: 0, transform: "translateY(8px)" }, animate: { opacity: 1, transform: "translateY(0px)" }, transition: { duration: 0.35, ease: EASE_OUT, delay } });

  if (result) {
    return (
      <section aria-labelledby="g-pintar" className="flex w-full max-w-2xl flex-col gap-4">
        <h2 id="g-pintar" className="text-3xl">Pinta a Mochito</h2>
        <Result
          game="pintar" play={play} score={paintProScore(result.colored, result.total, result.shapes)} onAgain={again} onExit={onExit}
          detail={`«${result.name}»: pintaste ${result.colored} de ${result.total} partes${result.shapes ? ` y pusiste ${result.shapes} ${result.shapes === 1 ? "forma" : "formas"}` : ""}. Ya está en el álbum de fotos de Mochito.`}
        />
      </section>
    );
  }

  if (view === "elegir") {
    const groups = THEMES.filter((t) => filter === "todos" || t.id === filter);
    return (
      <section aria-labelledby="g-pintar" className="flex w-full max-w-6xl flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2 id="g-pintar" className="text-3xl">Pinta a Mochito</h2>
            <p className="text-muted-foreground">Elige un dibujo para pintar. Hay {DRAWINGS.length}, ordenados por tema.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button className="h-12 rounded-2xl px-6 text-base active:scale-[0.97]" onClick={surprise}><Shuffle className="size-4" aria-hidden /> Sorpréndeme</Button>
            <Button variant="outline" className="h-12 rounded-2xl px-6 text-base active:scale-[0.97]" onClick={onExit}>Salir</Button>
          </div>
        </div>
        <div role="radiogroup" aria-label="Temas" className="flex flex-wrap gap-2">
          <button type="button" role="radio" aria-checked={filter === "todos"} onClick={() => setFilter("todos")} className={chip(filter === "todos")}><LayoutGrid className="size-4" aria-hidden /> Todos</button>
          {THEMES.map((t) => {
            const Icon = THEME_ICON[t.id];
            return (
              <button key={t.id} type="button" role="radio" aria-checked={filter === t.id} onClick={() => setFilter(t.id)} className={chip(filter === t.id)}>
                <Icon className="size-4" aria-hidden /> {t.name}
              </button>
            );
          })}
        </div>
        {groups.map((t, gi) => {
          const list = DRAWINGS.filter((d) => d.theme === t.id);
          const Icon = THEME_ICON[t.id];
          return (
            <motion.div key={t.id} {...fade(Math.min(gi, 6) * 0.04)} className="flex flex-col gap-2">
              <h3 className="flex items-center gap-2 text-xl"><Icon className="size-5 text-primary" aria-hidden /> {t.name}</h3>
              <ul className="grid grid-cols-2 gap-3 min-[520px]:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {list.map((d) => {
                  const h = hists[d.id];
                  const n = h ? countPainted(h.now, d.regions.map((r) => r.id)) : 0;
                  return (
                    <li key={d.id}>
                      <button
                        type="button" onClick={() => open(d.id)}
                        aria-label={`${d.name}, ${d.regions.length} partes${n ? `, llevas ${n} pintadas` : ""}`}
                        className="group flex w-full flex-col gap-1.5 rounded-3xl border-2 border-border bg-card p-2 text-left transition-[border-color,transform] duration-150 active:scale-[0.97] [@media(hover:hover)_and_(pointer:fine)]:hover:border-primary"
                      >
                        <span className="block aspect-square w-full overflow-hidden rounded-2xl border border-[#e8dcc6] bg-white"><DrawingThumb drawing={d} fills={h?.now.fills} /></span>
                        <span className="px-1 text-sm font-semibold leading-tight">{d.name}</span>
                        <span className="px-1 text-xs text-muted-foreground">{n ? `${n} de ${d.regions.length} pintadas` : `${d.regions.length} partes`}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          );
        })}
      </section>
    );
  }

  const shapeName = SHAPES.find((s) => s.id === shapeKind)!.name;
  const help = tool === "rellenar" ? "Toca una parte del dibujo para pintarla. También puedes tocar una forma para cambiarle el color."
    : tool === "formas" ? `Toca donde quieras poner ${shapeName.toLowerCase()}.`
    : "Toca una parte para dejarla en blanco, o una forma para quitarla.";
  const interactiveShapes = tool !== "formas";
  const tex1 = TEXTURES.find((t) => t.id === tex)!;

  return (
    <section aria-labelledby="g-pintar" className="flex w-full max-w-6xl flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 id="g-pintar" className="text-3xl">Pinta a Mochito</h2>
          <p className="text-muted-foreground">Dibujo: <span className="font-semibold text-foreground">{drawing.name}</span></p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="h-12 rounded-2xl px-5 text-base active:scale-[0.97]" onClick={() => setView("elegir")}><LayoutGrid className="size-4" aria-hidden /> Otros dibujos</Button>
          <Button variant="outline" className="h-12 rounded-2xl px-5 text-base active:scale-[0.97]" onClick={onExit}>Salir</Button>
        </div>
      </div>

      <div className="grid items-start gap-5 min-[900px]:grid-cols-[minmax(0,1fr)_minmax(19rem,23rem)]">
        <div className="flex min-w-0 flex-col gap-3 min-[900px]:sticky min-[900px]:top-4">
          <div className="flex flex-wrap items-center gap-2 rounded-3xl border-2 border-border bg-card p-2">
            <div role="radiogroup" aria-label="Herramienta" className="flex flex-wrap gap-1.5">
              {TOOLS.map(({ id, name, Icon }) => (
                <button key={id} type="button" role="radio" aria-checked={tool === id} onClick={() => { setTool(id); sfx("click"); }} className={chip(tool === id)}>
                  <Icon className="size-4" aria-hidden /> {name}
                </button>
              ))}
            </div>
            <span className="mx-1 hidden h-8 w-px bg-border min-[420px]:block" aria-hidden />
            <div className="flex flex-wrap gap-1.5">
              <button type="button" onClick={undo} disabled={!hist.past.length} aria-label="Deshacer" title="Deshacer" className={cn(chip(false), "px-3 disabled:opacity-40")}><Undo2 className="size-5" aria-hidden /></button>
              <button type="button" onClick={redo} disabled={!hist.future.length} aria-label="Rehacer" title="Rehacer" className={cn(chip(false), "px-3 disabled:opacity-40")}><Redo2 className="size-5" aria-hidden /></button>
              <button type="button" onClick={() => setAsking(true)} disabled={!colored && !doc.shapes.length} className={cn(chip(false), "disabled:opacity-40")}><RotateCcw className="size-4" aria-hidden /> Empezar de nuevo</button>
            </div>
          </div>

          <p className="text-sm text-muted-foreground">{help}</p>

          <svg
            ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" role="group" aria-label={`Dibujo para colorear: ${drawing.name}`}
            className="mx-auto block aspect-square w-full max-w-[min(100%,calc(100dvh-12rem))] touch-manipulation select-none rounded-3xl border-4 border-[#f2e3c6] bg-white dark:border-[#5a4a32]"
          >
            <defs>{defs.map((k) => <TextureDef key={k} k={k} />)}</defs>
            <rect width="300" height="300" fill="#ffffff" />
            {drawing.regions.map((r) => {
              const f = doc.fills[r.id];
              return (
                <g
                  key={r.id} role="button" tabIndex={0}
                  aria-label={`${r.name}${f ? `, ${fillLabel(f).toLowerCase()}` : ", sin pintar"}`}
                  onClick={(e) => tapRegion(r, pointFromEvent(e))}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tapRegion(r, pointFromBox(e.currentTarget)); } }}
                  className="cursor-pointer outline-none [&:focus-visible>*]:stroke-[#2563eb] [&:focus-visible>*]:[stroke-width:5]"
                >
                  <RegionShape r={r} fill={f ? fillRef(f) : "#ffffff"} />
                </g>
              );
            })}
            <DecoLayer deco={drawing.deco} />
            {doc.shapes.map((s) => {
              const k = sizeScale(s.size);
              const def = SHAPES.find((z) => z.id === s.kind)!;
              return (
                <g
                  key={s.id} transform={`translate(${s.x} ${s.y}) scale(${k})`}
                  pointerEvents={interactiveShapes ? undefined : "none"}
                  role={interactiveShapes ? "button" : undefined} tabIndex={interactiveShapes ? 0 : undefined}
                  aria-label={interactiveShapes ? `${def.name}, ${fillLabel(s.fill).toLowerCase()}` : undefined}
                  aria-hidden={interactiveShapes ? undefined : true}
                  onClick={(e) => { e.stopPropagation(); tapShape(s); }}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tapShape(s); } }}
                  className={cn(interactiveShapes && "cursor-pointer outline-none [&:focus-visible>*]:stroke-[#2563eb]")}
                >
                  <path d={def.d} fill={fillRef(s.fill)} stroke={INK} strokeWidth={2.4 / k} strokeLinejoin="round" />
                </g>
              );
            })}
          </svg>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3 text-sm font-semibold">
              <span>Pintaste {colored} de {total} partes{doc.shapes.length ? ` · ${doc.shapes.length} ${doc.shapes.length === 1 ? "forma" : "formas"}` : ""}</span>
              <span className="text-muted-foreground">{Math.round((colored / total) * 100)} %</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-secondary" role="progressbar" aria-label="Partes pintadas" aria-valuemin={0} aria-valuemax={total} aria-valuenow={colored}>
              <div className="h-full origin-left rounded-full bg-primary transition-transform duration-300" style={{ transform: `scaleX(${colored / total})`, transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)" }} />
            </div>
            <p role="status" aria-live="polite" className="min-h-5 text-sm text-muted-foreground">{note}</p>
            <Button className="h-12 rounded-2xl px-6 text-base active:scale-[0.97]" disabled={(!colored && !doc.shapes.length) || saving} onClick={() => void finish()}>
              <Check className="size-4" aria-hidden /> {saving ? "Guardando…" : "Terminar y guardar en el álbum"}
            </Button>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex items-center gap-3 rounded-3xl border-2 border-border bg-card p-3">
            {tool === "borrar"
              ? <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl border-2 border-dashed border-border bg-white text-[#3a2a22]"><Eraser className="size-7" aria-hidden /></span>
              : <Swatch k={key} prefix="cur" className="size-16 shrink-0" />}
            <div className="flex min-w-0 flex-col">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tool === "borrar" ? "Herramienta" : "Color elegido"}</span>
              <span className="truncate text-lg font-semibold">{tool === "borrar" ? "Borrador" : colorName(color)}</span>
              {tool !== "borrar" && <span className="text-sm text-muted-foreground">{tex === "liso" ? "Liso" : tex1.name}</span>}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <p className="text-sm font-semibold" id="pp-recientes">Usados hace poco</p>
            {recent.length ? (
              <div role="group" aria-labelledby="pp-recientes" className="flex flex-wrap gap-2">
                {recent.map((h) => (
                  <button key={h} type="button" onClick={() => pickColor(h)} aria-label={`Volver a usar ${colorName(h)}`} className="size-11 rounded-xl border-2 border-[#3a2a22]/40 transition-transform duration-150 active:scale-[0.97]" style={{ background: h }} />
                ))}
              </div>
            ) : <p className="text-sm text-muted-foreground">Aquí salen los colores que vayas usando.</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <p className="text-sm font-semibold" id="pp-texturas">Relleno</p>
            <div role="radiogroup" aria-labelledby="pp-texturas" className="grid grid-cols-3 gap-2 min-[420px]:grid-cols-6 min-[900px]:grid-cols-3">
              {TEXTURES.map((t) => (
                <button
                  key={t.id} type="button" role="radio" aria-checked={tex === t.id} onClick={() => { setTex(t.id); if (tool === "borrar") setTool("rellenar"); sfx("click"); }}
                  className={cn("flex min-h-11 flex-col items-center gap-1 rounded-2xl border-2 p-1.5 text-xs font-semibold transition-[border-color,transform] duration-150 active:scale-[0.97]", tex === t.id ? "border-primary bg-secondary" : "border-border bg-card")}
                >
                  <Swatch k={fillKey(color, t.id)} prefix="tb" className="size-8" />
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {tool === "formas" && (
              <motion.div key="formas" {...fade()} exit={{ opacity: 0, transition: { duration: 0.15, ease: EASE_OUT } }} className="flex flex-col gap-3 rounded-3xl border-2 border-border bg-card p-3">
                <div className="flex flex-col gap-1.5">
                  <p className="text-sm font-semibold" id="pp-formas">Forma</p>
                  <div role="radiogroup" aria-labelledby="pp-formas" className="grid grid-cols-6 gap-1.5 min-[900px]:grid-cols-4">
                    {SHAPES.map((s) => (
                      <button key={s.id} type="button" role="radio" aria-checked={shapeKind === s.id} aria-label={s.name} title={s.name} onClick={() => { setShapeKind(s.id); sfx("click"); }} className={cn("flex aspect-square min-h-11 items-center justify-center rounded-xl border-2 transition-[border-color,transform] duration-150 active:scale-[0.97]", shapeKind === s.id ? "border-primary bg-secondary" : "border-border bg-white")}>
                        <svg viewBox="-24 -24 48 48" className="size-8" aria-hidden focusable="false"><path d={s.d} fill={color} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" /></svg>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <p className="text-sm font-semibold" id="pp-tamano">Tamaño</p>
                  <div role="radiogroup" aria-labelledby="pp-tamano" className="flex flex-wrap gap-2">
                    {SIZES.map((z) => (
                      <button key={z.id} type="button" role="radio" aria-checked={shapeSize === z.id} onClick={() => { setShapeSize(z.id); sfx("click"); }} className={chip(shapeSize === z.id)}>
                        <span className="rounded-full bg-current" style={{ width: 6 + z.scale * 8, height: 6 + z.scale * 8 }} aria-hidden /> {z.name}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-col gap-1.5">
            <p className="text-sm font-semibold" id="pp-colores">Colores</p>
            <div role="radiogroup" aria-labelledby="pp-colores" className="flex flex-col gap-1.5">
              {FAMILIES.map((fam) => (
                <div key={fam.id} role="group" aria-label={fam.name} className="flex items-center gap-2">
                  <span className="w-20 shrink-0 text-xs font-semibold leading-tight text-muted-foreground">{fam.name}</span>
                  <div className="flex flex-wrap gap-1.5">
                    {PALETTE.filter((c) => c.family === fam.id).map((c) => {
                      const on = color === c.hex && tool !== "borrar";
                      return (
                        <button
                          key={c.id} type="button" role="radio" aria-checked={on} aria-label={c.name} title={c.name} onClick={() => pickColor(c.hex)}
                          className={cn("flex size-11 items-center justify-center rounded-xl border-2 transition-[box-shadow,transform] duration-150 active:scale-[0.97]", on ? "border-[#3a2a22] ring-4 ring-primary/70" : "border-[#3a2a22]/30")}
                          style={{ background: c.hex }}
                        >
                          {on && <Check className="size-5" style={{ color: markColor(c.hex) }} aria-hidden />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {asking && (
          <motion.div
            key="confirmar" className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: EASE_OUT }}
            onClick={() => setAsking(false)}
          >
            <motion.div
              role="alertdialog" aria-modal="true" aria-labelledby="pp-confirma-t" aria-describedby="pp-confirma-d"
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => { if (e.key === "Escape") setAsking(false); }}
              initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "scale(0.95)" }}
              animate={reduce ? { opacity: 1 } : { opacity: 1, transform: "scale(1)" }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, transform: "scale(0.97)" }}
              transition={{ duration: 0.22, ease: EASE_OUT }}
              className="flex w-full max-w-sm flex-col gap-4 rounded-3xl border-2 border-border bg-card p-6 text-center shadow-xl"
            >
              <p id="pp-confirma-t" className="font-heading text-2xl">¿Empezar de nuevo?</p>
              <p id="pp-confirma-d" className="text-muted-foreground">Se borran los colores y las formas de «{drawing.name}». Si cambias de idea, luego puedes tocar Deshacer.</p>
              <div className="flex flex-wrap justify-center gap-3">
                <Button ref={noRef} variant="outline" className="h-12 rounded-2xl px-6 text-base active:scale-[0.97]" onClick={() => setAsking(false)}>No, seguir pintando</Button>
                <Button className="h-12 rounded-2xl px-6 text-base active:scale-[0.97]" onClick={resetAll}>Sí, borrar todo</Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
