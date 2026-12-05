import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GIFTS, PARTY_OUTFIT, WEEK, addStickers, itemKey, pendingItems, photoPending, shelf, withDecor, type CumpleState } from "@/lib/cumple";

vi.mock("@/lib/supabase", () => ({ getSupabase: () => null }));

const at = (d: number) => new Date(2026, 11, d, 15).getTime();

describe("regalos de la semana de cumpleaños", () => {
  it("cada día trae monedas y algo que se queda, y todo existe en su catálogo", async () => {
    const { WEAR_ITEMS } = await import("@/lib/game/wardrobe");
    const { ART } = await import("@/components/wardrobe-art");
    const { PET_ITEMS } = await import("@/lib/game/shop");
    const { STICKERS } = await import("@/lib/mochito-stickers");
    const { HOUSE_DECOR } = await import("@/components/mochito-house");
    expect(GIFTS).toHaveLength(WEEK);
    for (const g of GIFTS) {
      expect(g.coins).toBeGreaterThan(0);
      expect(g.items.length).toBeGreaterThan(0);
      for (const it of g.items) {
        if (it.kind === "wear") { expect(WEAR_ITEMS.some((w) => w.id === it.id)).toBe(true); expect(ART[it.id]).toBeTruthy(); }
        if (it.kind === "pet") expect(PET_ITEMS.some((p) => p.id === it.id && p.event)).toBe(true);
        if (it.kind === "sticker") expect(STICKERS.some((st) => st.id === it.id)).toBe(true);
        if (it.kind === "casa") expect(HOUSE_DECOR.some((d) => d.id === it.id)).toBe(true);
      }
    }
    const keys = GIFTS.flatMap((g) => g.items.map(itemKey));
    expect(new Set(keys).size).toBe(keys.length);
    const last = GIFTS[WEEK - 1].items;
    expect(last.some((it) => it.kind === "foto")).toBe(true);
    expect(last.some((it) => it.kind === "casa" && it.id === "trofeo")).toBe(true);
    for (const id of Object.values(PARTY_OUTFIT)) expect(GIFTS.some((g) => g.items.some((it) => it.id === id))).toBe(true);
  });

  it("lo pendiente sale solo de días abiertos y no se repite lo ya entregado", () => {
    const s: CumpleState = { year: 2026, gifts: [2, 1] };
    expect(pendingItems(s).map((x) => x.day)).toEqual([1, 2]);
    const done = { ...s, got: pendingItems(s).map((x) => itemKey(x.item)) };
    expect(pendingItems(done)).toEqual([]);
    expect(pendingItems({ year: 2026, gifts: [7] }).some((x) => x.item.kind === "foto")).toBe(false);
    expect(photoPending({ year: 2026, gifts: [7] })).toBe(true);
    expect(photoPending({ year: 2026, gifts: [7], got: ["foto|foto"] })).toBe(false);
  });

  it("pegatinas, adornos y vitrina", () => {
    expect(addStickers({ "st-pastel": 2 }, ["st-pastel", "st-corona"])).toEqual({ "st-pastel": 3, "st-corona": 1 });
    expect(withDecor({ sign: "Mochito", decor: { globos: false } }, ["globos", "trofeo"])).toEqual({ sign: "Mochito", decor: { globos: false, trofeo: true } });
    const v = shelf({ year: 2026, gifts: [2, 1], opened: { 2: at(5) } }, 2026);
    expect(v.map((x) => x.day)).toEqual([1, 2]);
    expect(new Date(v[0].at).getDate()).toBe(4);
    expect(v[1].at).toBe(at(5));
  });
});

describe("entrega a quien ya abrió regalos", () => {
  beforeEach(async () => {
    const { db } = await import("@/lib/db/db");
    await Promise.all(db.tables.map((t) => t.clear()));
  });

  it("entrega una sola vez lo de los días ya abiertos y lo nuevo al abrir el siguiente", async () => {
    const { db } = await import("@/lib/db/db");
    const { updateProfile, PROFILE_ID } = await import("@/lib/db/profile");
    const { deliverGifts, openGift } = await import("@/lib/cumple-actions");
    await updateProfile({ name: "Prueba", cumple: { year: 2026, gifts: [1, 2, 3] }, mochito_stickers: { "st-confeti": 1 } });

    const first = await deliverGifts(at(5));
    expect(first.map((x) => x.item.id)).toEqual(["pet:x-balon", "globos", "wear:fiesta", "st-confeti"]);
    expect(await deliverGifts(at(5))).toEqual([]);
    const p = await db.profile.get(PROFILE_ID);
    expect(p?.mochito_stickers?.["st-confeti"]).toBe(2);
    expect((p?.mochito_house as { decor?: Record<string, boolean> })?.decor).toEqual({ globos: true });
    expect(await db.owned_items.get("pet:x-balon")).toBeTruthy();

    await Promise.all([deliverGifts(at(7)), openGift(at(7), 4), deliverGifts(at(7))]);
    const q = await db.profile.get(PROFILE_ID);
    expect(q?.cumple?.gifts).toEqual([1, 2, 3, 4]);
    expect(await db.owned_items.get("pet:x-cama-pastel")).toBeTruthy();
    expect(q?.mochito_stickers?.["st-confeti"]).toBe(2);
    expect(await openGift(at(7), 4)).toBeNull();
  });
});
