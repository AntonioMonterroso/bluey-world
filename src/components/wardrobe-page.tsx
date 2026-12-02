"use client";

import { useState } from "react";
import { Check, Coins, Dices, Eraser, Pencil, Save, SlidersHorizontal, Sparkles, Star, Sun, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DressedImage } from "@/components/dressed-image";
import { cameFromMochito, useClearMochitoGoto } from "@/components/mochito";
import { WearTuner } from "@/components/wear-tuner";
import { WardrobeStage } from "@/components/wardrobe-stage";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { inputClass, labelClass } from "@/components/ui/fields";
import { useStaff } from "@/lib/bakery-team";
import { MOCHITO, getCharacter } from "@/lib/characters";
import { upsertRow } from "@/lib/db/repo";
import { updateProfile, useProfile } from "@/lib/db/profile";
import type { BakeryStaff } from "@/lib/db/db";
import { anchorsFor } from "@/lib/game/anchors";
import { dayKey } from "@/lib/game/engine";
import { encodeWear, idOf, parseWear } from "@/lib/game/outfit";
import { owns } from "@/lib/game/shop";
import { buyItem, useGame } from "@/lib/game/use-game";
import { WEAR_ITEMS, WEAR_SLOTS, wearById, type WearItem, type WearSlot } from "@/lib/game/wardrobe";
import { useIsClient } from "@/lib/use-is-client";
import { cn } from "@/lib/utils";

type Outfit = Record<string, string>;
type Tab = WearSlot | "looks";
const MAX_LOOKS = 12;

/** Dónde mirar en cada tarjeta: la parte del cuerpo de esa prenda, de cerca. */
function focusOf(charId: string, slot: WearSlot) {
  const a = anchorsFor(charId);
  if (!a) return { x: 0.5, y: 0.5, zoom: 1 };
  switch (slot) {
    case "head": return { x: a.hx, y: a.hy + (a.ey - a.hy) * 0.25, zoom: 2.1 };
    case "face": return { x: a.ex ?? a.hx, y: a.ey, zoom: 2.5 };
    case "neck": return { x: a.tx, y: a.tt + 0.02, zoom: 2.4 };
    case "body": return { x: a.tx, y: (a.tt + a.tb) / 2 + 0.04, zoom: 1.7 };
    case "hand": return { x: a.hrx ?? a.tx + a.tw * 0.6, y: (a.hry ?? (a.tt + a.tb) / 2) - 0.08, zoom: 1.8 };
    case "feet": return { x: a.fx ?? a.tx, y: (a.fy ?? 0.95) - 0.05, zoom: 2.4 };
    default: return { x: 0.5, y: 0.5, zoom: 1 };
  }
}

/** La prenda vista de cerca, en el personaje que estás vistiendo. */
function Closeup({ charId, item }: { charId: string; item: WearItem }) {
  const ch = getCharacter(charId);
  const f = focusOf(charId, item.slot);
  return (
    <span className="relative block h-28 w-full overflow-hidden rounded-2xl bg-secondary/60" aria-hidden>
      <span className="absolute left-1/2 top-1/2 block" style={{ height: `${f.zoom * 100}%`, aspectRatio: `${ch.w} / ${ch.h}`, transform: `translate(${-f.x * 100}%, ${-f.y * 100}%)` }}>
        <DressedImage char={charId} outfit={{ [item.slot]: item.id }} className="h-full" />
      </span>
    </span>
  );
}

function Inner() {
  const { ready, profile } = useProfile();
  const game = useGame();
  const staff = useStaff();
  const [target, setTarget] = useState<"me" | "mochito" | string>(() => (cameFromMochito("vestir") ? "mochito" : "me"));
  useClearMochitoGoto();
  const [tab, setTab] = useState<Tab>("head");
  const [tryOn, setTryOn] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [lookName, setLookName] = useState("");
  const [tuning, setTuning] = useState(false);
  if (!ready || !game.ready || !staff) return null;

  const isDog = target === "mochito";
  const member: BakeryStaff | undefined = target === "me" || isDog ? undefined : staff.find((s) => s.id === target);
  const charId = isDog ? MOCHITO.id : member ? member.char : profile.character;
  const outfit: Outfit = (isDog ? profile.mochito_outfit : member ? member.outfit : profile.outfit) ?? {};
  const looks = profile.looks ?? [];
  const ch = getCharacter(charId);
  const dressable = anchorsFor(charId) !== null;
  const slot: WearSlot = tab === "looks" ? "head" : tab;

  const preview: Outfit = { ...outfit, ...tryOn };
  const tryingId = tab !== "looks" ? tryOn[tab] : undefined;
  const tryingItem = tryingId ? wearById(tryingId) : undefined;
  const worn = tab !== "looks" ? outfit[tab] : undefined;
  const wornItem = worn ? wearById(idOf(worn)) : undefined;

  function pickTarget(t: string) { setTarget(t); setTryOn({}); setTuning(false); setMessage(null); }
  function pickTab(t: Tab) { setTab(t); setTuning(false); }

  async function setOutfit(next: Outfit) {
    if (isDog) await updateProfile({ mochito_outfit: next });
    else if (member) await upsertRow<BakeryStaff>("bakery_staff", { ...member, outfit: next });
    else await updateProfile({ outfit: next });
  }

  /** Ponérsela: si no es tuya, primero la compra. Quita la prueba de esa parte. */
  async function wear(item: WearItem) {
    if (!owns(item, game.ownedIds)) {
      const problem = await buyItem(item);
      if (problem) return setMessage(problem);
      setMessage(`¡${item.name} ya es tuyo y ya lo trae puesto!`);
    } else setMessage(`Listo: ${item.name}.`);
    const fit = profile.fits?.[`${charId}|${item.id}`];
    await setOutfit({ ...outfit, [item.slot]: fit ? encodeWear(item.id, fit) : item.id });
    setTryOn((t) => { const n = { ...t }; delete n[item.slot]; return n; });
  }

  async function tune(slotId: string, value: string) {
    await setOutfit({ ...outfit, [slotId]: value });
    const { id, tweak } = parseWear(value);
    const key = `${charId}|${id}`;
    const fits = { ...(profile.fits ?? {}) };
    if (tweak.x || tweak.y || tweak.s !== 1 || tweak.r) fits[key] = { x: tweak.x, y: tweak.y, s: tweak.s, r: tweak.r };
    else delete fits[key];
    await updateProfile({ fits });
  }

  async function take(s: WearSlot) {
    const next = { ...outfit };
    delete next[s];
    await setOutfit(next);
    setTuning(false);
  }

  /** Tocar una tarjeta la prueba al instante; tocarla otra vez deja de probarla. */
  function toggleTry(item: WearItem) {
    const on = !!outfit[item.slot] && idOf(outfit[item.slot]) === item.id;
    if (on) return;
    setTryOn((t) => {
      const n = { ...t };
      if (n[item.slot] === item.id) delete n[item.slot];
      else n[item.slot] = item.id;
      return n;
    });
    setMessage(null);
  }

  async function surprise() {
    const mine = WEAR_ITEMS.filter((i) => owns(i, game.ownedIds) && (!i.mochito || isDog));
    if (mine.length === 0) return setMessage("Compra algo primero para poder combinarlo.");
    const next: Outfit = {};
    for (const s of WEAR_SLOTS) {
      const options = mine.filter((i) => i.slot === s.id);
      if (options.length && Math.random() < 0.7) next[s.id] = options[Math.floor(Math.random() * options.length)].id;
    }
    setTryOn({});
    await setOutfit(next);
  }

  async function saveLook(e?: React.FormEvent) {
    e?.preventDefault();
    if (Object.keys(outfit).length === 0) return setMessage("Ponle algo antes de guardar el look.");
    if (looks.length >= MAX_LOOKS) return setMessage(`Solo caben ${MAX_LOOKS} looks. Borra uno en «Mis looks».`);
    await updateProfile({ looks: [...looks, { name: lookName.trim() || `Look ${looks.length + 1}`, outfit }] });
    setLookName("");
    setMessage("Look guardado en «Mis looks».");
  }
  const saveLooks = (next: typeof looks) => updateProfile({ looks: next });
  const sortedIdx = looks.map((l, i) => ({ l, i })).sort((a, b) => Number(!!b.l.fav) - Number(!!a.l.fav) || a.i - b.i);

  async function lookOfTheDay() {
    const pool = looks.some((l) => l.fav) ? looks.filter((l) => l.fav) : looks;
    if (pool.length === 0) return setMessage("Guarda algún look primero.");
    const n = Number(dayKey(Date.now()).replace(/\D/g, "")) % pool.length;
    setTryOn({});
    await setOutfit(pool[n].outfit);
    setMessage(`Look del día: ${pool[n].name}.`);
  }

  const items = WEAR_ITEMS.filter((i) => i.slot === slot && (!i.mochito || isDog));
  const anyTry = Object.keys(tryOn).length > 0;

  /** La barra bajo el personaje: siempre dice qué está pasando y qué se puede hacer. */
  function statusBar() {
    if (tryingItem) {
      const mine = owns(tryingItem, game.ownedIds);
      const missing = tryingItem.price - game.coins;
      return (
        <div className="flex flex-col gap-2 rounded-3xl border-2 border-primary bg-card p-3">
          <p className="text-sm"><span className="font-semibold">Probando:</span> {tryingItem.name}</p>
          <div className="flex flex-wrap gap-2">
            {mine ? (
              <Button className="h-11 rounded-2xl" title="Se la deja puesta" onClick={() => void wear(tryingItem)}><Check aria-hidden /> Dejármela puesta</Button>
            ) : tryingItem.event ? (
              <p className="rounded-2xl bg-secondary px-3 py-2 text-xs font-semibold">{tryingItem.mochito ? `Se gana: ${tryingItem.event.replace("Solo Mochito · ", "")}` : `Solo en: ${tryingItem.event}`}</p>
            ) : (
              <Button className="h-11 rounded-2xl" disabled={missing > 0} title={missing > 0 ? `Te faltan ${missing} monedas` : `La compra por ${tryingItem.price} monedas y se la deja puesta`} onClick={() => void wear(tryingItem)}><Coins aria-hidden /> Comprar · {tryingItem.price}</Button>
            )}
            <Button variant="outline" className="h-11 rounded-2xl" title="Deja de probarla y vuelve a lo que traía" onClick={() => setTryOn((t) => { const n = { ...t }; delete n[slot]; return n; })}><X aria-hidden /> Ya no</Button>
          </div>
          {!mine && !tryingItem.event && missing > 0 && <p className="text-xs text-muted-foreground">Te faltan {missing} monedas.</p>}
        </div>
      );
    }
    if (wornItem && tab !== "looks") {
      return (
        <div className="flex flex-col gap-2 rounded-3xl bg-card p-3">
          <p className="text-sm"><span className="font-semibold">Lleva puesto:</span> {wornItem.name}</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" className="h-11 rounded-2xl" title="Cambiar color, lugar, tamaño o giro" onClick={() => setTuning(true)}><SlidersHorizontal aria-hidden /> Ajustar</Button>
            <Button variant="outline" className="h-11 rounded-2xl" title="Quitársela" onClick={() => void take(slot)}><X aria-hidden /> Quitar</Button>
          </div>
        </div>
      );
    }
    return <p className="rounded-3xl bg-card p-3 text-sm text-muted-foreground">{tab === "looks" ? "Usa un look guardado o guarda el que lleva puesto." : "Toca una prenda de la lista para probártela aquí."}</p>;
  }

  const extras = () => (
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" className="h-11 rounded-2xl" title="Le pone una combinación al azar de lo que ya es tuyo" onClick={() => void surprise()}><Dices aria-hidden /> Sorpréndeme</Button>
        <Button variant="outline" className="h-11 rounded-2xl" title="Guarda lo que lleva puesto en «Mis looks»" disabled={Object.keys(outfit).length === 0} onClick={() => void saveLook()}><Save aria-hidden /> Guardar look</Button>
        <Button variant="ghost" className="h-11 rounded-2xl" title="Le quita todo lo que lleva puesto" disabled={Object.keys(outfit).length === 0 && !anyTry} onClick={() => { setTryOn({}); setTuning(false); void setOutfit({}); }}><Eraser aria-hidden /> Quitar todo</Button>
      </div>
  );

  return (
    <div className="flex max-w-5xl flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl">Vestuario</h1>
        <p className="flex items-center gap-2 rounded-full bg-secondary px-5 py-2 font-heading text-xl">
          <Coins className="size-5 text-primary" aria-hidden /> {game.coins} monedas
        </p>
      </div>

      <section aria-label="A quién vistes" className="flex flex-col gap-2">
        <p className="text-sm font-semibold">Vistes a</p>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="A quién vistes">
          {[{ id: "me", name: `Yo · ${getCharacter(profile.character).name}` }, { id: "mochito", name: "Mochito" }, ...staff.map((s) => ({ id: s.id, name: getCharacter(s.char).name }))].map((t) => (
            <button key={t.id} type="button" role="radio" aria-checked={target === t.id} onClick={() => pickTarget(t.id)} className={cn("min-h-11 rounded-full border-2 px-5 text-sm font-semibold active:scale-[0.97]", target === t.id ? "border-primary bg-primary text-primary-foreground" : "border-transparent bg-card")}>
              {t.name}
            </button>
          ))}
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-[19rem_1fr]">
        <section aria-label="Probador" className="sticky top-0 z-20 -mx-4 flex flex-col gap-2 bg-background/95 px-4 pb-3 pt-2 backdrop-blur md:top-4 md:mx-0 md:self-start md:bg-transparent md:p-0 md:backdrop-blur-none">
          <div className="h-44 pb-2 md:h-80">
            <WardrobeStage
              charId={charId}
              outfit={preview}
              slot={slot}
              onSelect={(sl) => pickTab(sl as WearSlot)}
              onChange={(sl, v) => void tune(sl, v)}
              onDropItem={(id) => { const it = wearById(id); if (!it) return; pickTab(it.slot); toggleTry(it); }}
              editable={!!worn && !tryingItem}
              label={`Probador de ${ch.name}. Toca una prenda puesta para elegirla; arrástrala para moverla.`}
            />
          </div>
          {!dressable && <p className="rounded-2xl border border-dashed bg-card p-3 text-sm text-muted-foreground">{ch.name} no se puede vestir porque son varios personajes juntos.</p>}
          {statusBar()}
          <p role="status" className="min-h-5 text-sm font-semibold text-primary">{message}</p>
          <div className="hidden md:block">{extras()}</div>
        </section>

        <div className="flex min-w-0 flex-col gap-4">
          <div className="md:hidden">{extras()}</div>
          <div role="tablist" aria-label="Qué ponerle" className="grid grid-cols-4 gap-2">
            {[...WEAR_SLOTS, { id: "looks" as const, label: "Mis looks" }].map((s) => (
              <button key={s.id} type="button" role="tab" aria-selected={tab === s.id} onClick={() => pickTab(s.id)} className={cn("relative flex min-h-11 items-center justify-center rounded-2xl border-2 px-2 text-sm font-semibold active:scale-[0.97]", tab === s.id ? "border-primary bg-primary text-primary-foreground" : "border-transparent bg-card hover:border-border")}>
                {s.label}
                {s.id !== "looks" && (outfit[s.id] || tryOn[s.id]) && <span className={cn("absolute right-2 top-2 size-2 rounded-full", tryOn[s.id] ? "bg-[#f6c744]" : "bg-current")} aria-label={tryOn[s.id] ? "probando algo" : "con algo puesto"} />}
              </button>
            ))}
          </div>

          {tab !== "looks" ? (
            <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3" role="tabpanel" aria-label={`Prendas: ${WEAR_SLOTS.find((s) => s.id === slot)?.label}`}>
              {items.map((item) => {
                const mine = owns(item, game.ownedIds);
                const on = !!outfit[slot] && idOf(outfit[slot]) === item.id;
                const tried = tryOn[slot] === item.id;
                const missing = item.price - game.coins;
                return (
                  <li key={item.id} draggable onDragStart={(e) => { e.dataTransfer.setData("text/wear", item.id); e.dataTransfer.effectAllowed = "copy"; }} className={cn("flex flex-col gap-2 rounded-3xl border-2 bg-card p-2", on ? "border-primary" : tried ? "border-[#f6c744]" : "border-transparent")}>
                    <button type="button" aria-pressed={tried} onClick={() => toggleTry(item)} title={on ? "Ya lo trae puesto" : tried ? "Dejar de probar" : "Probárselo"} className="flex flex-col gap-2 rounded-2xl text-left active:scale-[0.97]">
                      <Closeup charId={charId} item={item} />
                      <span className="flex items-center justify-between gap-1 px-1">
                        <span className="text-sm font-semibold">{item.name}</span>
                        {on ? <span className="shrink-0 rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-primary-foreground">Puesto</span> : tried ? <span className="shrink-0 rounded-full bg-[#f6c744] px-2 py-0.5 text-[11px] font-bold text-[#3a2a00]">Probando</span> : null}
                      </span>
                    </button>
                    {on ? (
                      <Button variant="secondary" className="h-11 w-full rounded-2xl px-2" title="Cambiar color, lugar, tamaño o giro" onClick={() => setTuning(true)}><SlidersHorizontal aria-hidden /> Ajustar</Button>
                    ) : mine ? (
                      <Button className="h-11 w-full rounded-2xl px-2" title="Ponérsela" onClick={() => void wear(item)}>Ponérmela</Button>
                    ) : item.event ? (
                      <p className="rounded-2xl bg-secondary px-2 py-2 text-center text-xs font-semibold">{item.mochito ? `Se gana: ${item.event.replace("Solo Mochito · ", "")}` : `Solo en: ${item.event}`}</p>
                    ) : (
                      <Button className="h-11 w-full rounded-2xl px-2" disabled={missing > 0} title={missing > 0 ? `Te faltan ${missing} monedas` : `Comprarla por ${item.price} monedas y ponérmela`} onClick={() => void wear(item)}><Coins aria-hidden /> {item.price}</Button>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <section role="tabpanel" aria-label="Mis looks" className="flex flex-col gap-3">
              <form onSubmit={saveLook} className="flex flex-wrap items-end gap-3">
                <div className="flex min-w-48 flex-1 flex-col gap-2">
                  <label htmlFor="nombre-look" className={labelClass}>Nombre del look (lo que lleva puesto {ch.name})</label>
                  <input id="nombre-look" className={inputClass} value={lookName} maxLength={24} onChange={(e) => setLookName(e.target.value)} placeholder={`Look ${looks.length + 1}`} />
                </div>
                <Button type="submit" className="h-12 rounded-2xl px-5"><Save aria-hidden /> Guardar look</Button>
                <Button type="button" variant="outline" className="h-12 rounded-2xl" title="Le pone uno de tus favoritos; el mismo todo el día" onClick={() => void lookOfTheDay()}><Sun aria-hidden /> Look del día</Button>
              </form>
              {looks.length === 0 ? (
                <p className="text-sm text-muted-foreground">Todavía no tienes looks. Viste a tu personaje y toca «Guardar look».</p>
              ) : (
                <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                  {sortedIdx.map(({ l, i }) => (
                    <li key={`${l.name}-${i}`} className="flex flex-col items-center gap-2 rounded-3xl border bg-card p-3">
                      <div className="flex h-28 items-center justify-center"><DressedImage char={charId} outfit={l.outfit} className="h-28" /></div>
                      <p className="flex w-full items-center justify-center gap-1 truncate text-center text-sm font-semibold">{l.fav && <Star className="size-4 shrink-0 fill-current text-primary" aria-hidden />} <span className="truncate">{l.name}</span></p>
                      <Button className="h-11 w-full rounded-2xl" title="Ponerle este look" onClick={() => { setTryOn({}); void setOutfit(l.outfit); setMessage(`Lleva puesto: ${l.name}.`); }}><Sparkles aria-hidden /> Usar</Button>
                      <div className="flex w-full justify-center gap-2">
                        <button type="button" aria-pressed={!!l.fav} title={l.fav ? "Quitar de favoritos" : "Marcar como favorito"} aria-label={l.fav ? `Quitar ${l.name} de favoritos` : `Marcar ${l.name} como favorito`} onClick={() => void saveLooks(looks.map((x, k) => (k === i ? { ...x, fav: !x.fav } : x)))} className="flex size-11 items-center justify-center rounded-full bg-secondary/60 text-muted-foreground active:scale-[0.97]"><Star className={cn("size-4", l.fav && "fill-current text-primary")} aria-hidden /></button>
                        <button type="button" title="Cambiar el nombre" aria-label={`Cambiar el nombre de ${l.name}`} onClick={() => { const n = prompt("Nuevo nombre del look", l.name)?.trim(); if (n) void saveLooks(looks.map((x, k) => (k === i ? { ...x, name: n.slice(0, 24) } : x))); }} className="flex size-11 items-center justify-center rounded-full bg-secondary/60 text-muted-foreground active:scale-[0.97]"><Pencil className="size-4" aria-hidden /></button>
                        <button type="button" title="Borrar este look" aria-label={`Borrar ${l.name}`} onClick={() => void saveLooks(looks.filter((_, k) => k !== i))} className="flex size-11 items-center justify-center rounded-full bg-secondary/60 text-muted-foreground active:scale-[0.97]"><Trash2 className="size-4" aria-hidden /></button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>
      </div>

      <Sheet open={tuning && !!worn && !!wornItem} onOpenChange={setTuning}>
        <SheetContent side="bottom" className="max-h-[85dvh] overflow-y-auto rounded-t-3xl">
          <SheetHeader>
            <SheetTitle>Ajustar: {wornItem?.name}</SheetTitle>
            <SheetDescription>Los cambios se ven al momento y se recuerdan para {ch.name}.</SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-4 px-4 pb-6 md:flex-row md:items-start">
            <div className="mx-auto flex h-48 shrink-0 items-center justify-center rounded-3xl bg-secondary p-3 md:h-72"><DressedImage char={charId} outfit={outfit} className="h-full" /></div>
            {worn && wornItem && <div className="min-w-0 flex-1"><WearTuner bare name={wornItem.name} value={worn} onChange={(v) => void tune(slot, v)} /></div>}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function WardrobePage() {
  return useIsClient() ? <Inner /> : null;
}
