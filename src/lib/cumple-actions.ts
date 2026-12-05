"use client";

import { db, type OwnedItem } from "@/lib/db/db";
import { DEFAULT_PROFILE, PROFILE_ID, updateProfile } from "@/lib/db/profile";
import { upsertRow } from "@/lib/db/repo";
import { writeAwards } from "@/lib/game/use-game";
import { GIFTS, PARTY_BONUS, PARTY_ID, addStickers, cumpleOf, cumpleThisYear, giftId, itemKey, pendingItems, photoId, withDecor, type CumpleState, type GiftItem } from "@/lib/cumple";

let chain: Promise<unknown> = Promise.resolve();
const serial = <T,>(fn: () => Promise<T>): Promise<T> => { const run = chain.then(fn, fn); chain = run.catch(() => undefined); return run; };

async function current(now: number) {
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  return cumpleThisYear(p.cumple, cumpleOf(now).year);
}

/** Guarda lo que se va preparando para la fiesta. */
export function saveCumple(now: number, patch: Partial<CumpleState>) {
  return serial(async () => {
    const s = await current(now);
    await updateProfile({ cumple: { ...s, ...patch } });
  });
}

/** Entrega lo que se queda de los regalos ya abiertos y que aún no llegó (una sola vez cada cosa). */
export function deliverGifts(now: number) {
  return serial(async () => {
    const s = await current(now);
    const pend = pendingItems(s);
    if (pend.length === 0) return [] as { day: number; item: GiftItem }[];
    const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
    const items = pend.map((x) => x.item);
    for (const it of items) {
      if (it.kind !== "wear" && it.kind !== "pet") continue;
      const row = await db.owned_items.get(it.id);
      if (!row || row.deleted_at) await upsertRow<OwnedItem>("owned_items", { id: it.id, bought_at: now, deleted_at: null });
    }
    const stickers = items.filter((it) => it.kind === "sticker").map((it) => it.id);
    const decor = items.filter((it) => it.kind === "casa").map((it) => it.id);
    await updateProfile({
      cumple: { ...s, got: [...new Set([...(s.got ?? []), ...items.map(itemKey)])] },
      ...(stickers.length ? { mochito_stickers: addStickers(p.mochito_stickers, stickers) } : {}),
      ...(decor.length ? { mochito_house: withDecor(p.mochito_house, decor) } : {}),
    });
    return pend;
  });
}

/** Abre el regalo de un día de la semana (el de hoy o uno que se quedó sin abrir). Paga una sola vez y entrega lo que trae. */
export async function openGift(now: number, day: number) {
  const c = cumpleOf(now);
  if (!c.inWeek || day < 1 || day > c.day) return null;
  const g = await serial(async () => {
    const s = await current(now);
    if (s.gifts?.includes(day)) return null;
    const gift = GIFTS[day - 1];
    await writeAwards([{ id: giftId(c.year, day), kind: "cumple", label: `Regalo de cumpleaños (día ${day})`, xp: gift.xp, coins: gift.coins, at: now }], await db.game_events.toArray());
    await updateProfile({ cumple: { ...s, gifts: [...(s.gifts ?? []), day], opened: { ...s.opened, [day]: now } } });
    return gift;
  });
  if (g) await deliverGifts(now);
  return g;
}

/** Guarda la foto de recuerdo del cumpleaños en el álbum de Mochito (una por año). */
export function saveCumplePhoto(now: number, data: string) {
  return serial(async () => {
    const c = cumpleOf(now);
    const s = await current(now);
    if ((s.got ?? []).includes("foto|foto")) return false;
    await db.mochito_photos.put({ id: photoId(c.year), at: now, data, scene: "cumple" });
    await updateProfile({ cumple: { ...s, got: [...(s.got ?? []), "foto|foto"] } });
    return true;
  });
}

/** Se pone el conjunto de fiesta (solo lo que ya tiene). */
export async function wearPartyOutfit(outfit: Record<string, string>) {
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  await updateProfile({ outfit: { ...p.outfit, ...outfit } });
}

/** Terminó la fiesta del 10: el premio grande, una vez por año. */
export async function finishParty(now: number, age: number) {
  const c = cumpleOf(now);
  if (!c.isDay) return null;
  return serial(async () => {
    const s = await current(now);
    if (s.party) return null;
    await writeAwards([{ id: PARTY_ID(c.year), kind: "cumple", label: "¡Tu fiesta de cumpleaños!", ...PARTY_BONUS, at: now }], await db.game_events.toArray());
    await updateProfile({ cumple: { ...s, age, party: true } });
    return PARTY_BONUS;
  });
}
