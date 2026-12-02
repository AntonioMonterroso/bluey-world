"use client";

import { db, type OwnedItem } from "@/lib/db/db";
import { DEFAULT_PROFILE, PROFILE_ID, updateProfile } from "@/lib/db/profile";
import { upsertRow } from "@/lib/db/repo";
import { writeAwards } from "@/lib/game/use-game";
import { GIFTS, PARTY_BONUS, PARTY_ID, cumpleOf, cumpleThisYear, giftId, type CumpleState } from "@/lib/cumple";

async function current(now: number) {
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  return cumpleThisYear(p.cumple, cumpleOf(now).year);
}

/** Guarda lo que se va preparando para la fiesta. */
export async function saveCumple(now: number, patch: Partial<CumpleState>) {
  const s = await current(now);
  await updateProfile({ cumple: { ...s, ...patch } });
}

/** Abre el regalo de un día de la semana (el de hoy o uno que se quedó sin abrir). Paga una sola vez. */
export async function openGift(now: number, day: number) {
  const c = cumpleOf(now);
  if (!c.inWeek || day < 1 || day > c.day) return null;
  const s = await current(now);
  if (s.gifts?.includes(day)) return null;
  const g = GIFTS[day - 1];
  await writeAwards([{ id: giftId(c.year, day), kind: "cumple", label: `Regalo de cumpleaños (día ${day})`, xp: g.xp, coins: g.coins, at: now }], await db.game_events.toArray());
  if (g.wear) await upsertRow<OwnedItem>("owned_items", { id: g.wear, bought_at: now });
  await updateProfile({ cumple: { ...s, gifts: [...(s.gifts ?? []), day] } });
  return g;
}

/** Terminó la fiesta del 10: el premio grande, una vez por año. */
export async function finishParty(now: number, age: number) {
  const c = cumpleOf(now);
  if (!c.isDay) return null;
  const s = await current(now);
  if (s.party) return null;
  await writeAwards([{ id: PARTY_ID(c.year), kind: "cumple", label: "¡Tu fiesta de cumpleaños!", ...PARTY_BONUS, at: now }], await db.game_events.toArray());
  await updateProfile({ cumple: { ...s, age, party: true } });
  return PARTY_BONUS;
}
