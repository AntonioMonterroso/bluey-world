"use client";

import { db, type OwnedItem } from "@/lib/db/db";
import { DEFAULT_PROFILE, PROFILE_ID, updateProfile } from "@/lib/db/profile";
import { upsertRow } from "@/lib/db/repo";
import { dayKey } from "@/lib/game/engine";
import { addDream } from "@/lib/mochito-extra-20";
import { pushToast, writeAwards } from "@/lib/game/use-game";
import { STICKER_CHANCE, pickSticker, stickerCount, type Sticker } from "@/lib/mochito-stickers";
import { HARVEST_COINS, PARTY_COINS, PLACES, PLOTS, SEEDS, TRIP_COINS, partyId, plant, tripKey, waterPlot, type Groom, type Place, type Plot, type Seed } from "@/lib/mochito-extra";
import {
  BAKE_COINS, CLASS_COINS, CLASSES_PER_COURSE, COURSES, DIPLOMA_COINS, NEIGHBORS, PET_RECIPES, STREET_COINS, TREASURES, courseClasses, diplomas, roomBuyId, roomCozy, roomItem,
  type CourseId, type RoomSlot, type Treasure, type Treat,
} from "@/lib/mochito-extra-2";
import type { GameEvent } from "@/lib/db/db";
import { LIGHTHOUSE_COINS, MOVING_COINS, PLUSHIES, PLUSH_COINS, RADIO_COINS, SONGS as RADIO_SONGS, type PlushId, type SongId as RadioSongId } from "@/lib/mochito-extra-19";
import { CARPENTRY_COINS, MARSH_COINS, PROJECTS, tortillaCoins, type ProjectId } from "@/lib/mochito-extra-18";
import { BEATS, FLOAT_SHAPES, HONEYS, SHELF_FLOATS, TRAILS, beeCoins, hikeCoins, paradeCoins, LAUNDRY_COINS, type Float, type HoneyId, type TrailId } from "@/lib/mochito-extra-17";
import { FISHES as CATCH_FISH, MAGIC_COINS, PLANETS, ROBOT_COINS, SHELF_ROBOTS, fishCoins, planetCoins, type FishId as CatchId, type PlanetId, type Robot } from "@/lib/mochito-extra-16";
import { BIRDS, DANCES, BIKE_STOPS, ICE_ORDERS, birdCoins, bikeCoins, danceCoins, iceCoins, type BirdId, type DanceId, type HouseColor } from "@/lib/mochito-extra-15";
import { POTTERY, POTTERY_COINS, RECIPES_GRAND, SHELF_MAX, grandCoins, pizzaCoins, yogaCoins, type GrandRecipe, type PotPiece } from "@/lib/mochito-extra-14";
import { BOAT_COINS, BUTTERFLIES, COSTUMES, LAKE_ANIMALS, RAIN_DRINKS, butterflyCoins, costumeCoins, rainCoins, type ButterflyId, type CostumeId, type LakeAnimal } from "@/lib/mochito-extra-13";
import { AGILITY_COINS, CIRCUS_COINS, EXPERIMENTS, MURAL_COINS, MURAL_PANELS, SCIENCE_COINS, TEMPLATES, ribbonOf, type ExperimentId, type MuralPanel } from "@/lib/mochito-extra-12";
import { FORT_COINS, MUSIC_COINS, SHOP_COINS, SONGS, STORE, TRAIN_COINS, stationOf, type SongId, type StationId, type StoreItem } from "@/lib/mochito-extra-11";
import { AQUA_COINS, BOOKS, FISH, LIBRARY_COINS, MUSEUM_COINS, dinoOf, snowCoins, type BookId, type DinoId, type FishId } from "@/lib/mochito-extra-10";
import { BALLOON_COINS, CINEMA_COINS, FIRE_COINS, FIRE_PERFECT, MOVIES, PHOTO_COINS, PLACES_UP, QUIZ_COIN, ZOO_ANIMALS, ZOO_COINS, type MovieId, type PlaceUp, type ZooAnimal } from "@/lib/mochito-extra-9";
import { CAR_COINS, CAR_PERFECT, FARM_COINS, FLOATIES, FARM_PERFECT_COINS, MOON_PHASES, RINGS, STARS_COINS, WISH_COIN, poolCoins, skyName, type Floatie, type SkyThing } from "@/lib/mochito-extra-8";
import { CHANGE_BONUS, DINO_DONE_COINS, DINO_PARTS, MARKET_COINS, PICNIC_HEART, RACE_COINS, digCoins, nextPart, picnicCoins, type Derby } from "@/lib/mochito-extra-7";
import { CHORES, CHORES_ALL_COINS, CHORE_COIN, SHELLS, SLEEP_COINS, SLEEP_HEARTS, beachCoins, choresOf, kiteCoins, type ChoreId, type Shell } from "@/lib/mochito-extra-6";
import { DAYCARE_COINS, DAYCARE_PERFECT, PLAY_COINS, TOYS, WORKSHOP_COINS, type Toy } from "@/lib/mochito-extra-5";
import {
  BDAY_COINS, BDAY_FAV_COINS, FAIR_COINS, FRIEND_BDAYS, GIFTS, TEETH_COINS, TEETH_STREAK, TEETH_STREAK_COINS, TREE_DONE_COINS, TREE_PARTS, TREE_PART_COINS,
  addMats, canBuild, fairKey, gatherOf, teethNext, type Gift, type TreePart,
} from "@/lib/mochito-extra-4";
import { CAMP_COINS, CONSTELLATIONS, LETTER_COINS, PETS, STAND_COIN_PER, buddyName, campKey, type Constellation, type PetKind } from "@/lib/mochito-extra-3";
import { RIBBONS, WEATHER, weatherOf, type Ribbon, type Story, type Weather } from "@/lib/mochito-more";
import { MOCHITO_WEAR, WEAR_ITEMS, mochitoWearUnlocked } from "@/lib/game/wardrobe";
import { PET_ITEMS } from "@/lib/game/shop";
import { BIRTHDAY_GIFT, appendLog, giftFor, giftOpened, logLine, mochitoBirthday, nextStreak, type LogEvent } from "@/lib/mochito-life";
import { type MedalInput, MISSIONS_REWARD, EMPTY_STATS, FRIENDS, FRIEND_AT, TRICKS, applyCare, earnedMedals, friendsOf, medalEventId, mochitoLevel, walkFind, walkMeet, type CareKind, type Friend, type WalkFind } from "@/lib/mochito-play";

const thingsOf = (home: { bed?: string; bowl?: string; toy?: string } | undefined) => [home?.bed, home?.bowl, home?.toy].filter(Boolean).length;

/** Lo que cuentan las medallas, sacado del perfil. */
export function medalInputOf(p: Partial<typeof DEFAULT_PROFILE>): MedalInput {
  const stats = { ...EMPTY_STATS, ...p.mochito_stats };
  return {
    stats, tricks: p.mochito_tricks ?? [], level: mochitoLevel(stats.xp).level, things: thingsOf(p.mochito_home),
    friends: friendsOf(p.mochito_friends).length, stickers: stickerCount(p.mochito_stickers),
    weathers: new Set(p.mochito_weathers ?? []).size, storiesRead: new Set(p.mochito_stories ?? []).size, blue: p.mochito_ribbons?.azul ?? 0,
    harvests: Object.values(p.mochito_harvest ?? {}).reduce((a, n) => a + n, 0), seedKinds: Object.values(p.mochito_harvest ?? {}).filter((n) => n > 0).length,
    places: Object.values(p.mochito_trips?.places ?? {}).filter((n) => n > 0).length,
    cozy: roomCozy(p.mochito_room), treasures: Object.values(p.mochito_treasures ?? {}).filter((n) => n > 0).length,
    diplomas: diplomas(p.mochito_school), bakedKinds: Object.values(p.mochito_baked ?? {}).filter((n) => n > 0).length,
    recycled: p.mochito_clean?.total ?? 0, toyKinds: Object.values(p.mochito_workshop?.fixed ?? {}).filter((n) => n > 0).length, perfectDaycare: (p.mochito_daycare?.perfect ?? 0) > 0,
    kiteBest: p.mochito_kite?.best ?? 0, shellKinds: Object.values(p.mochito_beach?.shells ?? {}).filter((n) => (n ?? 0) > 0).length,
    sleepFriends: Object.keys(p.mochito_sleep?.friends ?? {}).length, choreStars: p.mochito_chores?.stars ?? 0,
    exactChange: p.mochito_market?.exact ?? 0, dinoParts: p.mochito_dig?.found ?? 0, perfectPicnic: (p.mochito_picnic?.perfect ?? 0) > 0, raceWins: p.mochito_derby?.wins ?? 0,
    farmEggs: p.mochito_farm?.eggs ?? 0, skyKinds: Object.values(p.mochito_sky?.seen ?? {}).filter((n) => (n ?? 0) > 0).length, allRings: (p.mochito_pool?.allRings ?? 0) > 0,
    zooKinds: Object.values(p.mochito_zoo?.seen ?? {}).filter((n) => (n ?? 0) > 0).length, perfectMovies: p.mochito_cinema?.perfect ?? 0, catsSaved: p.mochito_fire?.cats ?? 0, placesUp: Object.values(p.mochito_balloon?.photos ?? {}).filter((n) => (n ?? 0) > 0).length,
    booksRead: Object.values(p.mochito_library?.read ?? {}).filter((n) => (n ?? 0) > 0).length, dinoKinds: Object.values(p.mochito_museum?.seen ?? {}).filter((n) => (n ?? 0) > 0).length,
    fishKinds: Object.values(p.mochito_aquarium?.seen ?? {}).filter((n) => (n ?? 0) > 0).length, snowBest: p.mochito_snow?.best ?? 0,
    shopKinds: Object.values(p.mochito_shop?.bought ?? {}).filter((n) => (n ?? 0) > 0).length, stationKinds: Object.values(p.mochito_train?.seen ?? {}).filter((n) => (n ?? 0) > 0).length,
    songs: Object.values(p.mochito_music?.learned ?? {}).filter((n) => (n ?? 0) > 0).length,
    circusPerfect: p.mochito_circus?.perfect ?? 0, experiments: Object.values(p.mochito_science?.done ?? {}).filter((n) => (n ?? 0) > 0).length, agilityClean: p.mochito_agility?.clean ?? 0,
    boatKinds: Object.values(p.mochito_boat?.seen ?? {}).filter((n) => (n ?? 0) > 0).length, rainPerfect: p.mochito_rain?.perfect ?? 0,
    butterflyKinds: Object.values(p.mochito_butterfly?.seen ?? {}).filter((n) => (n ?? 0) > 0).length, costumeKinds: Object.values(p.mochito_costume?.worn ?? {}).filter((n) => (n ?? 0) > 0).length,
    grandRecipes: Object.values(p.mochito_grand?.baked ?? {}).filter((n) => (n ?? 0) > 0).length, potteryKinds: Object.values(p.mochito_pottery?.kinds ?? {}).filter((n) => (n ?? 0) > 0).length,
    pizzaPerfect: p.mochito_pizza?.perfect ?? 0, yogaCalm: p.mochito_yoga?.calm ?? 0,
    icePerfect: p.mochito_icecream?.perfect ?? 0, bikeSafe: p.mochito_bike?.safe ?? 0, dancesLearned: Object.values(p.mochito_dance?.learned ?? {}).filter((n) => (n ?? 0) > 0).length,
    birdKinds: Object.values(p.mochito_birdhouse?.seen ?? {}).filter((n) => (n ?? 0) > 0).length,
    peakKinds: Object.values(p.mochito_hike?.peaks ?? {}).filter((n) => (n ?? 0) > 0).length, laundryPerfect: p.mochito_laundry?.perfect ?? 0,
    projectKinds: Object.values(p.mochito_carpentry?.built ?? {}).filter((n) => (n ?? 0) > 0).length, marshPerfect: p.mochito_marsh?.perfect ?? 0,
    shipsSaved: p.mochito_lighthouse?.saved ?? 0, plushKinds: Object.values(p.mochito_plushie?.healed ?? {}).filter((n) => (n ?? 0) > 0).length,
    movingPerfect: p.mochito_moving?.perfect ?? 0, songKinds: Object.values(p.mochito_radio?.played ?? {}).filter((n) => (n ?? 0) > 0).length,
    tortillaPerfect: p.mochito_tortilla?.perfect ?? 0, tortillasMade: p.mochito_tortilla?.made ?? 0,
    paradePerfect: p.mochito_parade?.perfect ?? 0, honeyKinds: Object.values(p.mochito_bees?.jars ?? {}).filter((n) => (n ?? 0) > 0).length,
    magicPerfect: p.mochito_magic?.perfect ?? 0, robotPerfect: p.mochito_robot?.perfect ?? 0,
    caughtKinds: Object.values(p.mochito_fishing?.best ?? {}).filter((n) => (n ?? 0) > 0).length, planetKinds: Object.values(p.mochito_planet?.seen ?? {}).filter((n) => (n ?? 0) > 0).length,
    teethBest: p.mochito_teeth?.best ?? 0, treeParts: (p.mochito_tree?.built ?? []).length, bigPrizes: p.mochito_fair?.big ?? 0, fbdayFriends: Object.keys(p.mochito_fbdays ?? {}).length,
    buddyHearts: p.mochito_buddy?.hearts ?? 0, stars: new Set(p.mochito_camp?.stars ?? []).size, perfectStand: (p.mochito_stand?.perfect ?? 0) > 0,
  };
}

/** Anota recuerdos en el diario de Mochito. */
export async function mochitoLog(...events: LogEvent[]) {
  if (!events.length) return;
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  let log = p.mochito_log;
  const now = Date.now();
  for (const ev of events) log = appendLog(log, now, logLine(ev));
  await updateProfile({ mochito_log: log });
}

/** Paga las medallas nuevas (los ids son fijos, así que nunca se cobran dos veces). */
async function payMedals() {
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  const medals = earnedMedals(medalInputOf(p));
  if (!medals.length) return [];
  const existing = await db.game_events.toArray();
  const had = new Set(existing.filter((e) => !e.deleted_at).map((e) => e.id));
  const now = Date.now();
  await writeAwards(medals.map((m) => ({ id: medalEventId(m.id), kind: "mochito", label: `Medalla de Mochito: ${m.name}`, xp: 0, coins: m.coins, at: now })), existing);
  return medals.filter((m) => !had.has(medalEventId(m.id))).map((m) => m.name);
}

/** A veces gana una pegatina (según lo que hicieron). Avisa con un mensajito y la anota en su diario. */
export async function maybeSticker(kind: string, force = false): Promise<Sticker | null> {
  const chance = STICKER_CHANCE[kind] ?? 0;
  if (!force && Math.random() >= chance) return null;
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  const st = pickSticker(Math.random, p.mochito_stickers);
  const had = p.mochito_stickers?.[st.id] ?? 0;
  await updateProfile({ mochito_stickers: { ...p.mochito_stickers, [st.id]: had + 1 }, mochito_log: appendLog(p.mochito_log, Date.now(), logLine({ kind: "sticker", name: st.name })) });
  pushToast({ title: had ? "Pegatina repetida" : "¡Pegatina nueva!", lines: [`${st.name}${had ? ` (ya tienes ${had + 1})` : ""}`], levelUp: false });
  return st;
}

/** Le da la ropa exclusiva que ya ganó (por nivel o medallas). Devuelve los nombres de lo nuevo. */
export async function unlockMochitoWear() {
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  const input = medalInputOf(p);
  const level = input.level;
  const medals = new Set(earnedMedals(input).map((m) => m.id));
  const owned = new Set((await db.owned_items.toArray()).filter((o) => !o.deleted_at).map((o) => o.id));
  const fresh = MOCHITO_WEAR.filter((w) => !owned.has(w.id) && mochitoWearUnlocked(w, level, medals));
  const now = Date.now();
  for (const w of fresh) await upsertRow<OwnedItem>("owned_items", { id: w.id, bought_at: now });
  if (fresh.length) await mochitoLog(...fresh.map((w): LogEvent => ({ kind: "thing", name: `ropa nueva: ${w.name}` })));
  return fresh.map((w) => w.name);
}

/** Lo que haces con Mochito: suma a su nivel, a sus barras y revisa si ganó una medalla. Devuelve el nivel antes y después. */
export async function mochitoDo(kind: CareKind, extra: { trick?: string; friend?: string; game?: string; weather?: string; ailment?: string; story?: Story; show?: { ribbon: Ribbon; total: number; week: string } } = {}) {
  const now = Date.now();
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  const care = p.mochito_care ?? {};
  const before = mochitoLevel(p.mochito_stats?.xp ?? 0).level;
  const stats = applyCare(p.mochito_stats, kind, now, care.petted);
  const patch: Parameters<typeof updateProfile>[0] = { mochito_stats: stats };
  if (kind === "pet") patch.mochito_care = { ...care, petted: now };
  if (kind === "treat") patch.mochito_care = { ...care, fed: now };
  if (kind === "game") patch.mochito_care = { ...care, played: now };
  if (kind === "walk") patch.mochito_care = { ...care, played: now, muddy: true };
  if (kind === "bath") patch.mochito_care = { ...care, washed: now, muddy: false };
  if (kind === "vet") patch.mochito_care = { ...care, vet: now };
  if (kind === "walk" && extra.weather) patch.mochito_weathers = [...new Set([...(p.mochito_weathers ?? []), extra.weather])];
  if (kind === "story" && extra.story) patch.mochito_stories = [...new Set([...(p.mochito_stories ?? []), extra.story.id])];
  if (kind === "show" && extra.show) {
    patch.mochito_show = { week: extra.show.week, ribbon: extra.show.ribbon, total: extra.show.total };
    patch.mochito_ribbons = { ...p.mochito_ribbons, [extra.show.ribbon]: (p.mochito_ribbons?.[extra.show.ribbon] ?? 0) + 1 };
  }
  if (kind === "walk" && extra.friend) patch.mochito_friends = { ...p.mochito_friends, [extra.friend]: (p.mochito_friends?.[extra.friend] ?? 0) + 1 };
  if (kind === "trick" && extra.trick) patch.mochito_tricks = [...new Set([...(p.mochito_tricks ?? []), extra.trick])];
  const friend = extra.friend ? FRIENDS.find((f) => f.id === extra.friend) : undefined;
  const ev: LogEvent | null =
    kind === "pet" ? { kind: "pet" } : kind === "treat" ? { kind: "treat" } : kind === "bath" ? { kind: "bath" } : kind === "photo" ? { kind: "photo" }
    : kind === "game" ? { kind: "game", game: extra.game }
    : kind === "walk" ? { kind: "walk", friend: friend?.name, newFriend: !!friend && (p.mochito_friends?.[friend.id] ?? 0) + 1 === FRIEND_AT, weather: extra.weather ? WEATHER[extra.weather as Weather]?.walk : undefined }
    : kind === "vet" ? { kind: "vet", ailment: extra.ailment }
    : kind === "story" && extra.story ? { kind: "story", title: extra.story.title }
    : kind === "show" && extra.show ? { kind: "show", ribbon: RIBBONS[extra.show.ribbon].name, place: RIBBONS[extra.show.ribbon].place }
    : kind === "trick" && extra.trick ? { kind: "trick", name: TRICKS.find((t) => t.id === extra.trick)?.name ?? extra.trick } : null;
  if (ev) patch.mochito_log = appendLog(p.mochito_log, now, logLine(ev));
  await updateProfile(patch);
  const medals = await payMedals();
  const after = mochitoLevel(stats.xp).level;
  await mochitoLog(...medals.map((name): LogEvent => ({ kind: "medal", name })), ...(after > before ? [{ kind: "level", level: after } as LogEvent] : []));
  const sticker = await maybeSticker(kind);
  const more = sticker ? await payMedals() : [];
  const wear = await unlockMochitoWear();
  return { before, after, medals: [...medals, ...more], wear, sticker };
}

/** El paseo del día: una vez al día, encuentra algo, a veces un amiguito, y regresa con lodo. */
export async function mochitoWalk(): Promise<WalkFind & { medals: string[]; levelUp: number; friend: Friend | null; met: number }> {
  const now = Date.now();
  const owned = new Set((await db.owned_items.toArray()).filter((o) => !o.deleted_at).map((o) => o.id));
  const cheap = WEAR_ITEMS.filter((w) => !w.event && w.price > 0 && w.price <= 40 && !owned.has(w.id)).map((w) => ({ id: w.id, name: w.name }));
  const find = walkFind(now, cheap);
  const day = dayKey(now);
  if (find.kind === "coins") {
    await writeAwards([{ id: `mochito-paseo:${day}`, kind: "mochito", label: "Paseo con Mochito", xp: 0, coins: find.coins, at: now }], await db.game_events.toArray());
  }
  if (find.kind === "wear") await upsertRow<OwnedItem>("owned_items", { id: find.itemId, bought_at: now });
  const friend = walkMeet(now);
  const r = await mochitoDo("walk", { friend: friend?.id, weather: weatherOf(now) });
  const p = await db.profile.get(PROFILE_ID);
  const met = friend ? (p?.mochito_friends?.[friend.id] ?? 0) : 0;
  return { ...find, medals: r.medals, levelUp: r.after > r.before ? r.after : 0, friend, met };
}

/** Guarda una foto de Mochito en este dispositivo. */
export async function saveMochitoPhoto(data: string, scene: string) {
  const now = Date.now();
  await db.mochito_photos.put({ id: `foto-${now}`, at: now, data, scene });
  return mochitoDo("photo");
}
export const deleteMochitoPhoto = (id: string) => db.mochito_photos.delete(id);

export { FRIEND_AT };

/** Pone (o quita) una de sus cosas: cama, platito o juguete. */
export async function setMochitoThing(slot: "bed" | "bowl" | "toy", id: string | undefined) {
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  const item = id ? PET_ITEMS.find((i) => i.id === id) : undefined;
  await updateProfile({ mochito_home: { ...p.mochito_home, [slot]: id }, ...(item ? { mochito_log: appendLog(p.mochito_log, Date.now(), logLine({ kind: "thing", name: item.name })) } : {}) });
  const medals = await payMedals();
  await mochitoLog(...medals.map((name): LogEvent => ({ kind: "medal", name })));
  return medals;
}

/** Abre el regalo del día: monedas según la racha (con bonos a los 7 y 30 días). */
export async function openDailyGift() {
  const now = Date.now();
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (giftOpened(p.mochito_gift, now)) return null;
  const streak = nextStreak(p.mochito_gift, now);
  const gift = giftFor(streak);
  const day = dayKey(now);
  await updateProfile({ mochito_gift: { day, streak }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "gift", coins: gift.coins })) });
  await writeAwards([{ id: `mochito-regalo:${day}`, kind: "mochito", label: `Regalo de Mochito (racha de ${streak})`, xp: 0, coins: gift.coins, at: now }], await db.game_events.toArray());
  return { ...gift, streak };
}

/** Si hoy es su cumpleaños, da su regalo una sola vez al año. */
export async function claimBirthday() {
  const now = Date.now();
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  const b = mochitoBirthday(p.mochito_stats?.days, now);
  if (!b?.isToday) return null;
  const id = `mochito-cumple:${new Date(now).getFullYear()}`;
  if (await db.game_events.get(id)) return null;
  await writeAwards([{ id, kind: "mochito", label: `Cumpleaños de Mochito (${b.age} ${b.age === 1 ? "año" : "años"})`, xp: BIRTHDAY_GIFT.xp, coins: BIRTHDAY_GIFT.coins, at: now }], await db.game_events.toArray());
  await mochitoLog({ kind: "birthday", age: b.age });
  return b.age;
}

/** Marca que ya te dio los buenos días hoy. */
export const markGreeted = () => updateProfile({ mochito_greet: dayKey(Date.now()) });

export const missionsEventId = (now: number) => `mochito-misiones:${dayKey(now)}`;

/** Cobra el premio de las misiones del día (una vez al día). */
export async function claimMissions() {
  const now = Date.now();
  const id = missionsEventId(now);
  if (await db.game_events.get(id)) return false;
  await writeAwards([{ id, kind: "mochito", label: "Misiones del día con Mochito", xp: MISSIONS_REWARD.xp, coins: MISSIONS_REWARD.coins, at: now }], await db.game_events.toArray());
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  const stats = { ...EMPTY_STATS, ...p.mochito_stats };
  await updateProfile({ mochito_stats: { ...stats, xp: stats.xp + MISSIONS_REWARD.dogXp }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "missions" })) });
  await maybeSticker("missions");
  await payMedals();
  await unlockMochitoWear();
  return true;
}

/** Se curó (o pasó su chequeo) con la doctora Pimienta. Siempre gana una pegatina. */
export const mochitoVet = (ailment?: string) => mochitoDo("vet", { ailment });

/** Le leíste un cuento y se durmió. */
export const readStory = (story: Story) => mochitoDo("story", { story });

/** El concurso de la semana: una vez por semana da su listón y sus monedas. */
export async function enterShow(week: string, ribbon: Ribbon, total: number) {
  const id = `mochito-concurso:${week}`;
  if (await db.game_events.get(id)) return null;
  const now = Date.now();
  await writeAwards([{ id, kind: "mochito", label: `Concurso de perritos: ${RIBBONS[ribbon].name}`, xp: 0, coins: RIBBONS[ribbon].coins, at: now }], await db.game_events.toArray());
  return mochitoDo("show", { show: { week, ribbon, total } });
}

/** Guarda un dibujo pintado en su álbum de fotos. */
export async function savePainting(data: string) {
  const now = Date.now();
  await db.mochito_photos.put({ id: `pintura-${now}`, at: now, data, scene: "pintura" });
  await mochitoLog({ kind: "painting" });
}

// ── Jardín ──────────────────────────────────────────────────────────

const gardenOf = (g: (Plot | null)[] | undefined) => Array.from({ length: PLOTS }, (_, i) => g?.[i] ?? null);

/** Siembra una semilla en una parcela vacía. */
export async function plantSeed(i: number, seed: Seed) {
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  const garden = gardenOf(p.mochito_garden);
  if (garden[i]) return;
  garden[i] = plant(seed, Date.now());
  await updateProfile({ mochito_garden: garden });
}

/** Riega una parcela (cuenta una vez al día). */
export async function waterSeed(i: number) {
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  const garden = gardenOf(p.mochito_garden);
  const plot = garden[i];
  if (!plot) return;
  garden[i] = waterPlot(plot, Date.now());
  await updateProfile({ mochito_garden: garden });
}

/** Cosecha lo que ya creció: va a la canasta y da unas monedas. */
export async function harvestSeed(i: number) {
  const now = Date.now();
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  const garden = gardenOf(p.mochito_garden);
  const plot = garden[i];
  if (!plot) return null;
  garden[i] = null;
  const seed = plot.seed;
  await updateProfile({
    mochito_garden: garden,
    mochito_basket: { ...p.mochito_basket, [seed]: (p.mochito_basket?.[seed] ?? 0) + 1 },
    mochito_harvest: { ...p.mochito_harvest, [seed]: (p.mochito_harvest?.[seed] ?? 0) + 1 },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "harvest", what: SEEDS[seed].one })),
  });
  await writeAwards([{ id: `mochito-cosecha:${dayKey(now)}:${i}:${plot.planted}`, kind: "mochito", label: `Cosecha del jardín: ${SEEDS[seed].name.toLowerCase()}`, xp: 0, coins: HARVEST_COINS, at: now }], await db.game_events.toArray());
  return mochitoDo("garden");
}

/** Usa algo de la canasta: la comida se la come Mochito; las flores se las regalas a un amigo (o a él). */
export async function spendBasket(seed: Seed, friendId?: string) {
  const now = Date.now();
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  const have = p.mochito_basket?.[seed] ?? 0;
  if (have <= 0) return null;
  const friend = friendId ? FRIENDS.find((f) => f.id === friendId) : undefined;
  await updateProfile({
    mochito_basket: { ...p.mochito_basket, [seed]: have - 1 },
    ...(friend ? { mochito_friends: { ...p.mochito_friends, [friend.id]: (p.mochito_friends?.[friend.id] ?? 0) + 1 } } : {}),
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "gave", what: SEEDS[seed].one, to: friend?.name })),
  });
  return mochitoDo(SEEDS[seed].kind === "comida" ? "treat" : "pet");
}

// ── Peluquería ──────────────────────────────────────────────────────

/** Termina en la peluquería: el peinado le dura unos días. */
export async function saveGroom(g: Groom, styleName: string) {
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  await updateProfile({ mochito_groom: g, mochito_log: appendLog(p.mochito_log, Date.now(), logLine({ kind: "groom", style: styleName })) });
  return mochitoDo("groom");
}

// ── Viajes ──────────────────────────────────────────────────────────

/** El viaje del fin de semana: una vez por fin de semana, trae un recuerdo y unas monedas. */
export async function takeTrip(place: Place) {
  const now = Date.now();
  const key = tripKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_trips?.last === key) return null;
  const info = PLACES[place];
  const places = { ...p.mochito_trips?.places, [place]: (p.mochito_trips?.places?.[place] ?? 0) + 1 };
  await updateProfile({ mochito_trips: { last: key, places }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "trip", place: info.to, souvenir: info.souvenir })) });
  await writeAwards([{ id: `mochito-viaje:${key}`, kind: "mochito", label: `Viaje con Mochito ${info.to}`, xp: 0, coins: TRIP_COINS, at: now }], await db.game_events.toArray());
  return mochitoDo("trip");
}

// ── Fiesta ──────────────────────────────────────────────────────────

/** Su fiesta (una por día de fiesta): monedas, una pegatina y, si hay, una prenda nueva. */
export async function throwParty(what: string, friends: string[]) {
  const now = Date.now();
  const id = partyId(now);
  if (await db.game_events.get(id)) return null;
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  const owned = new Set((await db.owned_items.toArray()).filter((o) => !o.deleted_at).map((o) => o.id));
  const cheap = WEAR_ITEMS.filter((w) => !w.event && w.price > 0 && w.price <= 60 && !owned.has(w.id));
  const wear = cheap.length ? cheap[Math.floor(Math.random() * cheap.length)] : null;
  if (wear) await upsertRow<OwnedItem>("owned_items", { id: wear.id, bought_at: now });
  await updateProfile({ mochito_parties: [...(p.mochito_parties ?? []), dayKey(now)].slice(-60), mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "party", what, friends })) });
  await writeAwards([{ id, kind: "mochito", label: `Fiesta de Mochito (${what})`, xp: 0, coins: PARTY_COINS + (wear ? 0 : 10), at: now }], await db.game_events.toArray());
  const r = await mochitoDo("party");
  return { ...r, wear: wear?.name ?? null, coins: PARTY_COINS + (wear ? 0 : 10) };
}

// ── Su cuarto ───────────────────────────────────────────────────────

/** Pone algo en un rincón de su cuarto. Si no lo tiene, lo compra con monedas (una sola vez). */
export async function setRoomItem(slot: RoomSlot, id: string): Promise<string | null> {
  const item = roomItem(slot, id);
  const events = (await db.game_events.toArray()).filter((e) => !e.deleted_at);
  const owned = item.price === 0 || events.some((e) => e.id === roomBuyId(slot, id));
  if (!owned) {
    const coins = events.reduce((a, e) => a + e.coins, 0);
    if (coins < item.price) return `Te faltan ${item.price - coins} monedas.`;
    await upsertRow<GameEvent>("game_events", { id: roomBuyId(slot, id), kind: "buy", label: `Para el cuarto de Mochito: ${item.name}`, xp: 0, coins: -item.price, at: Date.now() });
  }
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  await updateProfile({ mochito_room: { ...p.mochito_room, [slot]: id }, ...(!owned ? { mochito_log: appendLog(p.mochito_log, Date.now(), logLine({ kind: "thing", name: `para mi cuarto: ${item.name}` })) } : {}) });
  const medals = await payMedals();
  await mochitoLog(...medals.map((name): LogEvent => ({ kind: "medal", name })));
  return null;
}

// ── Paseo por la colonia ────────────────────────────────────────────

/** Termina el paseo con correa (una vez al día): guarda los tesoros y da unas monedas. */
export async function finishStreet(found: Treasure[], neighbors: string[], cookies: number) {
  const now = Date.now();
  const day = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_street === day) return null;
  const treasures = { ...p.mochito_treasures };
  for (const t of found) treasures[t] = (treasures[t] ?? 0) + 1;
  const first = found[0] ? TREASURES.find((t) => t.id === found[0])?.name : undefined;
  const who = neighbors[0] ? NEIGHBORS[neighbors[0]]?.name : undefined;
  await updateProfile({ mochito_street: day, mochito_treasures: treasures, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "street", treasure: first, neighbor: who })) });
  await writeAwards([{ id: `mochito-colonia:${day}`, kind: "mochito", label: "Paseo con correa por la colonia", xp: 0, coins: STREET_COINS, at: now }], await db.game_events.toArray());
  for (let k = 0; k < Math.min(cookies, 2); k++) await mochitoDo("treat");
  return mochitoDo("street");
}

// ── Escuela de perritos ─────────────────────────────────────────────

/** Aprobó una clase (una por día). Con tres clases del curso gana su diploma. */
export async function passClass(course: CourseId) {
  const now = Date.now();
  const day = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  const school = p.mochito_school ?? {};
  if (school.last === day) return null;
  const n = courseClasses(school, course) + 1;
  const diploma = n >= CLASSES_PER_COURSE;
  const name = COURSES.find((c) => c.id === course)!.name;
  await updateProfile({ mochito_school: { last: day, done: { ...school.done, [course]: n } }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "school", course: name, diploma })) });
  const awards = [{ id: `mochito-clase:${day}`, kind: "mochito", label: `Escuela de perritos: ${name}`, xp: 0, coins: CLASS_COINS, at: now }];
  if (diploma) awards.push({ id: `mochito-diploma:${course}`, kind: "mochito", label: `Diploma de Mochito: ${name}`, xp: 0, coins: DIPLOMA_COINS, at: now });
  await writeAwards(awards, await db.game_events.toArray());
  const r = await mochitoDo("school");
  return { ...r, diploma, classNo: n };
}

// ── Cocina de premios ───────────────────────────────────────────────

/** Salió una tanda del horno: va al frasco. La primera tanda del día da unas monedas. */
export async function finishBake(t: Treat, count: number) {
  const now = Date.now();
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  await updateProfile({
    mochito_jar: { ...p.mochito_jar, [t]: (p.mochito_jar?.[t] ?? 0) + count },
    mochito_baked: { ...p.mochito_baked, [t]: (p.mochito_baked?.[t] ?? 0) + 1 },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "bake", recipe: PET_RECIPES[t].name, count })),
  });
  await writeAwards([{ id: `mochito-horneado:${dayKey(now)}`, kind: "mochito", label: "Premios horneados para Mochito", xp: 0, coins: BAKE_COINS, at: now }], await db.game_events.toArray());
  return mochitoDo("bake");
}

/** Saca un premio del frasco: para Mochito o para un amigo del parque. */
export async function spendJar(t: Treat, friendId?: string) {
  const now = Date.now();
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  const have = p.mochito_jar?.[t] ?? 0;
  if (have <= 0) return null;
  const friend = friendId ? FRIENDS.find((f) => f.id === friendId) : undefined;
  const what = `una ${PET_RECIPES[t].name.toLowerCase().replace(/^galletas/, "galleta").replace(/^bocaditos/, "bocadito")}`.replace("una bocadito", "un bocadito");
  await updateProfile({
    mochito_jar: { ...p.mochito_jar, [t]: have - 1 },
    ...(friend ? { mochito_friends: { ...p.mochito_friends, [friend.id]: (p.mochito_friends?.[friend.id] ?? 0) + 1 }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "gave", what, to: friend.name })) } : {}),
  });
  return mochitoDo(friend ? "pet" : "treat");
}

// ── Su mascota ──────────────────────────────────────────────────────

/** Adopta su mascota (una sola). */
export async function adoptBuddy(kind: PetKind, name: string) {
  const now = Date.now();
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_buddy) return null;
  const n = buddyName(name) || PETS[kind].name;
  await updateProfile({ mochito_buddy: { kind, name: n, since: dayKey(now), hearts: 0 }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "buddy", name: n, what: `un ${PETS[kind].name.toLowerCase()}`.replace("un tortuguita", "una tortuguita") })) });
  return mochitoDo("buddy");
}

/** Le da de comer o juegan con ella: cada cosa una vez al día suma un corazón. */
export async function buddyCare(what: "fed" | "played") {
  const now = Date.now();
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  const b = p.mochito_buddy;
  const d = dayKey(now);
  if (!b || b[what] === d) return null;
  await updateProfile({ mochito_buddy: { ...b, [what]: d, hearts: b.hearts + 1 } });
  return mochitoDo("buddy");
}

// ── Cartas ──────────────────────────────────────────────────────────

/** Contesta la carta del día: el amigo queda más cerca y da unas monedas (una vez por carta). */
export async function replyLetter(id: string, from: string, letter: number, reply: number) {
  const now = Date.now();
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_mail?.[id]?.reply !== undefined) return null;
  const friend = FRIENDS.find((f) => f.id === from);
  const mail = { ...p.mochito_mail, [id]: { from, letter, reply } };
  const keep = Object.fromEntries(Object.entries(mail).sort(([a], [b]) => a.localeCompare(b)).slice(-40));
  await updateProfile({
    mochito_mail: keep,
    mochito_friends: { ...p.mochito_friends, [from]: (p.mochito_friends?.[from] ?? 0) + 1 },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "letter", from: friend?.name ?? from })),
  });
  await writeAwards([{ id: `mochito-carta:${id}`, kind: "mochito", label: `Carta de ${friend?.name ?? from}`, xp: 0, coins: LETTER_COINS, at: now }], await db.game_events.toArray());
  return mochitoDo("letter");
}

// ── Campamento ──────────────────────────────────────────────────────

/** Terminó el campamento de la semana: guarda la constelación descubierta. */
export async function finishCamp(stars: Constellation) {
  const now = Date.now();
  const key = campKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_camp?.last === key) return null;
  const name = CONSTELLATIONS.find((c) => c.id === stars)!.name;
  await updateProfile({ mochito_camp: { last: key, stars: [...new Set([...(p.mochito_camp?.stars ?? []), stars])] }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "camp", stars: name })) });
  await writeAwards([{ id: `mochito-campamento:${key}`, kind: "mochito", label: "Campamento con Mochito", xp: 0, coins: CAMP_COINS, at: now }], await db.game_events.toArray());
  return mochitoDo("camp");
}

// ── Puesto de limonada ──────────────────────────────────────────────

/** Cierra el puesto del día: cobra por cada pedido bien servido. */
export async function finishStand(ok: number, total: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_stand?.last === d) return null;
  await updateProfile({ mochito_stand: { last: d, perfect: (p.mochito_stand?.perfect ?? 0) + (ok === total ? 1 : 0) }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "stand", ok, total })) });
  if (ok > 0) await writeAwards([{ id: `mochito-limonada:${d}`, kind: "mochito", label: "Puesto de limonada de Mochito", xp: 0, coins: ok * STAND_COIN_PER, at: now }], await db.game_events.toArray());
  return mochitoDo("stand");
}

// ── Dientes ─────────────────────────────────────────────────────────

/** Le cepillaste los dientes (cuenta una vez al día). Cada 7 días seguidos, la doctora lo felicita con un premio. */
export async function brushTeeth() {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_teeth?.last === d) return null;
  const t = teethNext(p.mochito_teeth, now);
  await updateProfile({ mochito_teeth: t, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "teeth", streak: t.streak ?? 1 })) });
  const awards = [{ id: `mochito-dientes:${d}`, kind: "mochito", label: "Le cepillaste los dientes a Mochito", xp: 0, coins: TEETH_COINS, at: now }];
  const bonus = (t.streak ?? 0) % TEETH_STREAK === 0;
  if (bonus) awards.push({ id: `mochito-dientes-racha:${d}`, kind: "mochito", label: `Racha de ${t.streak} días de dientes limpios`, xp: 0, coins: TEETH_STREAK_COINS, at: now });
  await writeAwards(awards, await db.game_events.toArray());
  const r = await mochitoDo("teeth");
  return { ...r, streak: t.streak ?? 1, bonus };
}

// ── Casita del árbol ────────────────────────────────────────────────

/** Junta los materiales del día (una vez al día). */
export async function gatherTree() {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  const t = p.mochito_tree ?? {};
  if (t.gathered === d) return null;
  const got = gatherOf(d);
  await updateProfile({ mochito_tree: { ...t, gathered: d, mats: addMats(t.mats, got) } });
  return got;
}

/** Construye una parte (una por día) si alcanzan los materiales. */
export async function buildTree(part: TreePart) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  const t = p.mochito_tree ?? {};
  const info = TREE_PARTS.find((x) => x.id === part)!;
  if (t.builtDay === d || (t.built ?? []).includes(part) || !canBuild(t, info)) return null;
  const built = [...(t.built ?? []), part];
  const done = built.length >= TREE_PARTS.length;
  await updateProfile({ mochito_tree: { ...t, built, builtDay: d, mats: addMats(t.mats, info.need, -1) }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "tree", part: info.name, done })) });
  const awards = [{ id: `mochito-arbol:${part}`, kind: "mochito", label: `Casita del árbol: ${info.name.toLowerCase()}`, xp: 0, coins: TREE_PART_COINS, at: now }];
  if (done) awards.push({ id: "mochito-arbol:terminada", kind: "mochito", label: "¡Casita del árbol terminada!", xp: 0, coins: TREE_DONE_COINS, at: now });
  await writeAwards(awards, await db.game_events.toArray());
  const r = await mochitoDo("tree");
  return { ...r, done };
}

// ── Feria ───────────────────────────────────────────────────────────

/** Terminó la feria del mes: guarda el premio de peluche. */
export async function finishFair(prize: string, big: boolean) {
  const now = Date.now();
  const key = fairKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_fair?.last === key) return null;
  await updateProfile({ mochito_fair: { last: key, prizes: [...(p.mochito_fair?.prizes ?? []), prize].slice(-24), big: (p.mochito_fair?.big ?? 0) + (big ? 1 : 0) }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "fair", prize })) });
  await writeAwards([{ id: `mochito-feria:${key}`, kind: "mochito", label: "Feria con Mochito", xp: 0, coins: FAIR_COINS, at: now }], await db.game_events.toArray());
  return mochitoDo("fair");
}

// ── Cumpleaños de sus amigos ────────────────────────────────────────

/** Festeja el cumpleaños de un amigo: si le das su regalo favorito, se pone más contento. */
export async function celebrateFriend(id: string, year: number, gift: Gift) {
  const now = Date.now();
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_fbdays?.[id] === year) return null;
  const fav = FRIEND_BDAYS[id]?.likes === gift;
  const friend = FRIENDS.find((f) => f.id === id);
  await updateProfile({
    mochito_fbdays: { ...p.mochito_fbdays, [id]: year },
    mochito_friends: { ...p.mochito_friends, [id]: (p.mochito_friends?.[id] ?? 0) + (fav ? 2 : 1) },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "fbday", friend: friend?.name ?? id, gift: GIFTS[gift] })),
  });
  await writeAwards([{ id: `mochito-cumple-amigo:${id}:${year}`, kind: "mochito", label: `Cumpleaños de ${friend?.name ?? id}`, xp: 0, coins: BDAY_COINS + (fav ? BDAY_FAV_COINS : 0), at: now }], await db.game_events.toArray());
  const r = await mochitoDo("fbday");
  return { ...r, fav };
}

// ── Guardería ───────────────────────────────────────────────────────

/** Regresaron las familias: paga por cada cachorrito y un extra si no hubo errores. */
export async function finishDaycare(names: string[], mistakes: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_daycare?.last === d) return null;
  await updateProfile({ mochito_daycare: { last: d, perfect: (p.mochito_daycare?.perfect ?? 0) + (mistakes ? 0 : 1) }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "daycare", names })) });
  const coins = names.length * DAYCARE_COINS + (mistakes ? 0 : DAYCARE_PERFECT);
  await writeAwards([{ id: `mochito-guarderia:${d}`, kind: "mochito", label: "Guardería de cachorritos", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("daycare");
  return { ...r, coins };
}

// ── Teatro ──────────────────────────────────────────────────────────

/** Presentaron una obra: se guarda en la lista. La primera del día da monedas. */
export async function presentPlay(title: string) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  const first = p.mochito_theater?.last !== d;
  await updateProfile({ mochito_theater: { last: d, plays: [...(p.mochito_theater?.plays ?? []), { d, title }].slice(-20) }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "theater", title })) });
  if (first) await writeAwards([{ id: `mochito-teatro:${d}`, kind: "mochito", label: `Obra de títeres: ${title}`, xp: 0, coins: PLAY_COINS, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("theater");
  return { ...r, first };
}

// ── Limpiar el parque ───────────────────────────────────────────────

/** Terminó de limpiar el parque (una vez al día): una moneda por cada cosa bien reciclada. */
export async function finishClean(ok: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_clean?.last === d) return null;
  await updateProfile({ mochito_clean: { last: d, total: (p.mochito_clean?.total ?? 0) + ok }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "clean", ok })) });
  if (ok > 0) await writeAwards([{ id: `mochito-parque:${d}`, kind: "mochito", label: "Limpiaron el parque", xp: 0, coins: ok, at: now }], await db.game_events.toArray());
  return mochitoDo("clean");
}

// ── Taller de juguetes ──────────────────────────────────────────────

/** Arreglaron el juguete del día: el amigo queda más contento. */
export async function finishRepair(toy: Toy, friendId: string) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_workshop?.last === d) return null;
  const friend = FRIENDS.find((f) => f.id === friendId);
  await updateProfile({
    mochito_workshop: { last: d, fixed: { ...p.mochito_workshop?.fixed, [toy]: (p.mochito_workshop?.fixed?.[toy] ?? 0) + 1 } },
    mochito_friends: { ...p.mochito_friends, [friendId]: (p.mochito_friends?.[friendId] ?? 0) + 1 },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "repair", toy: `su ${TOYS[toy].name.toLowerCase()}`, friend: friend?.name ?? friendId })),
  });
  await writeAwards([{ id: `mochito-taller:${d}`, kind: "mochito", label: `Taller: ${TOYS[toy].name}`, xp: 0, coins: WORKSHOP_COINS, at: now }], await db.game_events.toArray());
  return mochitoDo("repair");
}

// ── Barrilete ───────────────────────────────────────────────────────

/** Bajaron el barrilete: se guarda la altura. El primer vuelo del día da monedas según lo alto que llegó. */
export async function finishKite(height: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  const first = p.mochito_kite?.last !== d;
  const best = Math.max(p.mochito_kite?.best ?? 0, height);
  await updateProfile({ mochito_kite: { last: d, best, flights: (p.mochito_kite?.flights ?? 0) + 1 }, mochito_log: first ? appendLog(p.mochito_log, now, logLine({ kind: "kite", height })) : p.mochito_log });
  const coins = first ? kiteCoins(height) : 0;
  if (coins > 0) await writeAwards([{ id: `mochito-barrilete:${d}`, kind: "mochito", label: `Barrilete a ${height} m`, xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("kite");
  return { ...r, coins, record: height > (p.mochito_kite?.best ?? 0) };
}

// ── Playa ───────────────────────────────────────────────────────────

/** Se acabó el día de playa (uno al día): guarda las conchas y paga una moneda por cada una, más por las raras. */
export async function finishBeach(found: Shell[]) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_beach?.last === d) return null;
  const shells = { ...p.mochito_beach?.shells };
  for (const s of found) shells[s] = (shells[s] ?? 0) + 1;
  const rare = [...new Set(found.filter((s) => SHELLS[s].rare))].map((s) => `una ${SHELLS[s].name}`);
  await updateProfile({ mochito_beach: { last: d, shells, castles: (p.mochito_beach?.castles ?? 0) + 1 }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "beach", shells: found.length, rare })) });
  const coins = beachCoins(found);
  if (coins > 0) await writeAwards([{ id: `mochito-playa:${d}`, kind: "mochito", label: "Día de playa", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("beach");
  return { ...r, coins };
}

// ── Pijamada ────────────────────────────────────────────────────────

/** Se durmieron: el amigo queda más amigo. Una pijamada al día. */
export async function finishSleepover(friendId: string, snack: string) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_sleep?.last === d) return null;
  const friend = FRIENDS.find((f) => f.id === friendId);
  await updateProfile({
    mochito_sleep: { last: d, friends: { ...p.mochito_sleep?.friends, [friendId]: (p.mochito_sleep?.friends?.[friendId] ?? 0) + 1 } },
    mochito_friends: { ...p.mochito_friends, [friendId]: (p.mochito_friends?.[friendId] ?? 0) + SLEEP_HEARTS },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "sleepover", friend: friend?.name ?? friendId, snack })),
  });
  await writeAwards([{ id: `mochito-pijamada:${d}`, kind: "mochito", label: `Pijamada con ${friend?.name ?? friendId}`, xp: 0, coins: SLEEP_COINS, at: now }], await db.game_events.toArray());
  return mochitoDo("sleepover");
}

// ── Ayudar en casa ──────────────────────────────────────────────────

/** Terminó una tarea de hoy: una estrella y una moneda. Si ya hizo las cuatro, un extra y queda en el diario. */
export async function finishChore(chore: ChoreId) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  const today = choresOf(d);
  const prev = p.mochito_chores?.day === d ? p.mochito_chores.done ?? [] : [];
  if (!today.includes(chore) || prev.includes(chore)) return null;
  const done = [...prev, chore];
  const all = today.every((c) => done.includes(c));
  await updateProfile({
    mochito_chores: { day: d, done, stars: (p.mochito_chores?.stars ?? 0) + 1 },
    mochito_log: all ? appendLog(p.mochito_log, now, logLine({ kind: "chores", did: today.map((c) => CHORES[c].did) })) : p.mochito_log,
  });
  await writeAwards([
    { id: `mochito-casa:${d}:${chore}`, kind: "mochito", label: CHORES[chore].name, xp: 0, coins: CHORE_COIN, at: now },
    ...(all ? [{ id: `mochito-casa:${d}:todas`, kind: "mochito" as const, label: "Ayudó en todo en casa", xp: 0, coins: CHORES_ALL_COINS, at: now }] : []),
  ], await db.game_events.toArray());
  const r = await mochitoDo("chores");
  return { ...r, all };
}

// ── Mercado ─────────────────────────────────────────────────────────

/** Volvieron del mercado (una vez al día). Si eligió bien el vuelto, hay extra. */
export async function finishMarket(items: string[], rightChange: boolean) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_market?.last === d) return null;
  await updateProfile({ mochito_market: { last: d, trips: (p.mochito_market?.trips ?? 0) + 1, exact: (p.mochito_market?.exact ?? 0) + (rightChange ? 1 : 0) }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "market", items })) });
  const coins = MARKET_COINS + (rightChange ? CHANGE_BONUS : 0);
  await writeAwards([{ id: `mochito-mercado:${d}`, kind: "mochito", label: "Compras en el mercado", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("market");
  return { ...r, coins };
}

// ── Fósiles ─────────────────────────────────────────────────────────

/** Desenterraron la pieza del día: va al museo. Si completa el dinosaurio, premio extra. */
export async function finishDig(cracks: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_dig?.last === d) return null;
  const found = p.mochito_dig?.found ?? 0;
  const np = nextPart(found);
  if (np.done || !np.dino) return null;
  const done = np.part === DINO_PARTS.length - 1;
  await updateProfile({ mochito_dig: { last: d, found: found + 1, careful: (p.mochito_dig?.careful ?? 0) + (cracks ? 0 : 1) }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "dig", part: DINO_PARTS[np.part], dino: np.dino.name, done })) });
  const coins = digCoins(cracks) + (done ? DINO_DONE_COINS : 0);
  await writeAwards([{ id: `mochito-fosil:${d}`, kind: "mochito", label: `Fósil: ${DINO_PARTS[np.part]} de ${np.dino.name}`, xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("dig");
  return { ...r, coins, done, dino: np.dino.name, part: DINO_PARTS[np.part] };
}

// ── Picnic ──────────────────────────────────────────────────────────

/** Terminó el picnic (uno al día): monedas por la comida que se salvó y los amigos quedan más unidos. */
export async function finishPicnic(friendIds: string[], left: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_picnic?.last === d) return null;
  const friends = { ...p.mochito_friends };
  for (const id of friendIds) friends[id] = (friends[id] ?? 0) + PICNIC_HEART;
  const names = friendIds.map((id) => FRIENDS.find((f) => f.id === id)?.name ?? id);
  await updateProfile({
    mochito_picnic: { last: d, perfect: (p.mochito_picnic?.perfect ?? 0) + (left >= 4 ? 1 : 0), total: (p.mochito_picnic?.total ?? 0) + 1 },
    mochito_friends: friends,
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "picnic", friends: names, left })),
  });
  await writeAwards([{ id: `mochito-picnic:${d}`, kind: "mochito", label: "Picnic en el parque", xp: 0, coins: picnicCoins(left), at: now }], await db.game_events.toArray());
  const r = await mochitoDo("picnic");
  return { ...r, coins: picnicCoins(left) };
}

// ── Carrera de carritos ─────────────────────────────────────────────

/** Llegó a la meta. La primera carrera de la semana da monedas según el lugar y cuenta para las victorias. */
export async function finishRace(week: string, place: number, time: number, cart: NonNullable<Derby["cart"]>) {
  const now = Date.now();
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  const first = p.mochito_derby?.week !== week;
  const best = Math.min(p.mochito_derby?.best ?? Infinity, time);
  await updateProfile({
    mochito_derby: { week, races: (p.mochito_derby?.races ?? 0) + 1, wins: (p.mochito_derby?.wins ?? 0) + (first && place === 1 ? 1 : 0), best, cart },
    mochito_log: first ? appendLog(p.mochito_log, now, logLine({ kind: "race", place, time })) : p.mochito_log,
  });
  const coins = first ? RACE_COINS[place - 1] ?? 2 : 0;
  if (coins) await writeAwards([{ id: `mochito-carrera:${week}`, kind: "mochito", label: `Carrera de carritos: ${place}.º lugar`, xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("race");
  return { ...r, coins, first, record: time < (p.mochito_derby?.best ?? Infinity) };
}

// ── Granja ──────────────────────────────────────────────────────────

/** Terminaron en la granja (una vez al día): monedas, más si todos comieron a la primera, y cada huevo cuenta. */
export async function finishFarm(eggs: number, golden: boolean, perfect: boolean) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_farm?.last === d) return null;
  const f = p.mochito_farm;
  await updateProfile({
    mochito_farm: { last: d, visits: (f?.visits ?? 0) + 1, eggs: (f?.eggs ?? 0) + eggs, golden: (f?.golden ?? 0) + (golden ? 1 : 0), perfect: (f?.perfect ?? 0) + (perfect ? 1 : 0) },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "farm", eggs, golden })),
  });
  const coins = FARM_COINS + eggs + (golden ? 3 : 0) + (perfect ? FARM_PERFECT_COINS : 0);
  await writeAwards([{ id: `mochito-granja:${d}`, kind: "mochito", label: "Un día en la granja", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("farm");
  return { ...r, coins };
}

// ── Noche de estrellas ──────────────────────────────────────────────

/** Terminó la noche de estrellas (una al día): lo encontrado va al cuaderno del cielo. */
export async function finishNight(found: SkyThing[], wishes: number, phase: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_sky?.last === d) return null;
  const sky = p.mochito_sky;
  const seen = { ...sky?.seen };
  for (const id of found) seen[id] = (seen[id] ?? 0) + 1;
  const fresh = found.filter((id) => !sky?.seen?.[id]);
  await updateProfile({
    mochito_sky: { last: d, nights: (sky?.nights ?? 0) + 1, seen, wishes: (sky?.wishes ?? 0) + wishes, moons: [...new Set([...(sky?.moons ?? []), phase])] },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "night", moon: MOON_PHASES[phase], found: found.map(skyName), wishes })),
  });
  const coins = STARS_COINS + wishes * WISH_COIN + fresh.length;
  await writeAwards([{ id: `mochito-estrellas:${d}`, kind: "mochito", label: "Noche de estrellas", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("night");
  return { ...r, coins, fresh };
}

// ── Piscina ─────────────────────────────────────────────────────────

/** Salió de la piscina (una vez al día): monedas por los aros y el clavado. */
export async function finishPool(rings: number, stars: number, floatie: Floatie) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_pool?.last === d) return null;
  const pl = p.mochito_pool;
  await updateProfile({
    mochito_pool: { last: d, swims: (pl?.swims ?? 0) + 1, best: Math.max(pl?.best ?? 0, rings), allRings: (pl?.allRings ?? 0) + (rings >= RINGS ? 1 : 0), floatie },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "pool", rings, floatie: FLOATIES[floatie] })),
  });
  const coins = poolCoins(rings, stars);
  await writeAwards([{ id: `mochito-piscina:${d}`, kind: "mochito", label: "Día de piscina", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("pool");
  return { ...r, coins };
}

// ── Lavar el carro ──────────────────────────────────────────────────

/** El carro quedó brillante (una vez al día): monedas, más si no hubo ni un error. */
export async function finishCarWash(spots: number, mistakes: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_carwash?.last === d) return null;
  const c = p.mochito_carwash;
  await updateProfile({
    mochito_carwash: { last: d, washes: (c?.washes ?? 0) + 1, perfect: (c?.perfect ?? 0) + (mistakes ? 0 : 1) },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "carwash", spots })),
  });
  const coins = CAR_COINS + (mistakes ? 0 : CAR_PERFECT);
  await writeAwards([{ id: `mochito-carro:${d}`, kind: "mochito", label: "Lavamos el carro", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("carwash");
  return { ...r, coins };
}

// ── Zoológico ───────────────────────────────────────────────────────

/** Terminó la visita al zoológico (una al día): los animales van al álbum y los nuevos dan una moneda más. */
export async function finishZoo(ids: ZooAnimal[]) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_zoo?.last === d) return null;
  const seen = { ...p.mochito_zoo?.seen };
  const fresh = ids.filter((id) => !seen[id]);
  for (const id of ids) seen[id] = (seen[id] ?? 0) + 1;
  await updateProfile({
    mochito_zoo: { last: d, visits: (p.mochito_zoo?.visits ?? 0) + 1, seen },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "zoo", animals: ids.map((id) => ZOO_ANIMALS.find((a) => a.id === id)!.name) })),
  });
  const coins = ZOO_COINS + fresh.length;
  await writeAwards([{ id: `mochito-zoo:${d}`, kind: "mochito", label: "Visita al zoológico", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("zoo");
  return { ...r, coins, fresh: fresh.length };
}

// ── Cine ────────────────────────────────────────────────────────────

/** Salieron del cine (una función al día): monedas por la película y por cada respuesta buena. */
export async function finishCinema(movie: MovieId, right: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_cinema?.last === d) return null;
  const c = p.mochito_cinema;
  const m = MOVIES.find((x) => x.id === movie)!;
  await updateProfile({
    mochito_cinema: { last: d, movies: (c?.movies ?? 0) + 1, perfect: (c?.perfect ?? 0) + (right >= m.quiz.length ? 1 : 0), seen: [...new Set([...(c?.seen ?? []), movie])] },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "cinema", movie: m.name, right })),
  });
  const coins = CINEMA_COINS + right * QUIZ_COIN;
  await writeAwards([{ id: `mochito-cine:${d}`, kind: "mochito", label: `Cine: ${m.name}`, xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("cinema");
  return { ...r, coins };
}

// ── Bomberos ────────────────────────────────────────────────────────

/** Volvieron a la estación (una llamada al día): monedas, más si ningún fuego se puso grandote, y el gatito cuenta. */
export async function finishFire(perfect: boolean, cat: boolean) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_fire?.last === d) return null;
  const f = p.mochito_fire;
  await updateProfile({
    mochito_fire: { last: d, calls: (f?.calls ?? 0) + 1, perfect: (f?.perfect ?? 0) + (perfect ? 1 : 0), cats: (f?.cats ?? 0) + (cat ? 1 : 0) },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "fire", cat })),
  });
  const coins = FIRE_COINS + (perfect ? FIRE_PERFECT : 0) + (cat ? 2 : 0);
  await writeAwards([{ id: `mochito-bomberos:${d}`, kind: "mochito", label: "Día con los bomberos", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("fire");
  return { ...r, coins };
}

// ── Paseo en globo ──────────────────────────────────────────────────

/** Aterrizó el globo (un paseo al día): cada foto de un lugar pedido da monedas y va al álbum. */
export async function finishBalloon(photos: PlaceUp[]) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_balloon?.last === d) return null;
  const b = p.mochito_balloon;
  const all = { ...b?.photos };
  for (const id of photos) all[id] = (all[id] ?? 0) + 1;
  await updateProfile({
    mochito_balloon: { last: d, flights: (b?.flights ?? 0) + 1, photos: all },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "balloon", photos: photos.map((id) => PLACES_UP[id].name) })),
  });
  const coins = BALLOON_COINS + photos.length * PHOTO_COINS;
  await writeAwards([{ id: `mochito-globo:${d}`, kind: "mochito", label: "Paseo en globo", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("balloon");
  return { ...r, coins };
}

// ── Biblioteca ──────────────────────────────────────────────────────

/** Salieron de la biblioteca (una visita al día): el libro va al librero y cada libro bien regresado da una moneda. */
export async function finishLibrary(book: BookId, neat: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_library?.last === d) return null;
  const l = p.mochito_library;
  const read = { ...l?.read, [book]: (l?.read?.[book] ?? 0) + 1 };
  const b = BOOKS.find((x) => x.id === book)!;
  await updateProfile({
    mochito_library: { last: d, visits: (l?.visits ?? 0) + 1, read, neat: (l?.neat ?? 0) + neat },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "library", book: b.title, neat })),
  });
  const coins = LIBRARY_COINS + neat;
  await writeAwards([{ id: `mochito-biblioteca:${d}`, kind: "mochito", label: "Visita a la biblioteca", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("library");
  return { ...r, coins };
}

// ── Museo de dinosaurios ────────────────────────────────────────────

/** Terminaron el recorrido del museo (uno al día): monedas, y una más por cada esqueleto reconocido al primer intento. */
export async function finishMuseum(ids: DinoId[], firstTry: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_museum?.last === d) return null;
  const m = p.mochito_museum;
  const seen = { ...m?.seen };
  for (const id of ids) seen[id] = (seen[id] ?? 0) + 1;
  await updateProfile({
    mochito_museum: { last: d, visits: (m?.visits ?? 0) + 1, seen },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "museum", dinos: ids.map((id) => `al ${dinoOf(id).name.toLowerCase()}`) })),
  });
  const coins = MUSEUM_COINS + firstTry;
  await writeAwards([{ id: `mochito-museo:${d}`, kind: "mochito", label: "Museo de dinosaurios", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("museum");
  return { ...r, coins };
}

// ── Acuario ─────────────────────────────────────────────────────────

/** Salieron del acuario (una visita al día): cada animal nuevo da una moneda y comer justo lo necesario, dos. */
export async function finishAquarium(ids: FishId[], fedWell: boolean) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_aquarium?.last === d) return null;
  const a = p.mochito_aquarium;
  const seen = { ...a?.seen };
  const fresh = ids.filter((id) => !seen[id]);
  for (const id of ids) seen[id] = (seen[id] ?? 0) + 1;
  await updateProfile({
    mochito_aquarium: { last: d, visits: (a?.visits ?? 0) + 1, seen, fed: (a?.fed ?? 0) + (fedWell ? 1 : 0) },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "aquarium", fish: ids.map((id) => FISH.find((f) => f.id === id)!.name), fed: fedWell })),
  });
  const coins = AQUA_COINS + fresh.length + (fedWell ? 2 : 0);
  await writeAwards([{ id: `mochito-acuario:${d}`, kind: "mochito", label: "Visita al acuario", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("aquarium");
  return { ...r, coins, fresh: fresh.length };
}

// ── Día de nieve ────────────────────────────────────────────────────

/** Terminó el día de nieve (uno al día): monedas por el muñeco y por la puntería en la guerrita. */
export async function finishSnow(hits: number, hat: string) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_snow?.last === d) return null;
  const s = p.mochito_snow;
  await updateProfile({
    mochito_snow: { last: d, days: (s?.days ?? 0) + 1, best: Math.max(s?.best ?? 0, hits) },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "snow", hits, hat })),
  });
  const coins = snowCoins(hits);
  await writeAwards([{ id: `mochito-nieve:${d}`, kind: "mochito", label: "Día de nieve", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("snow");
  return { ...r, coins };
}

// ── Tienda de ropa ──────────────────────────────────────────────────

/** Salieron de la tienda (una compra al día): la prenda va a la bolsa y pagar exacto da una moneda más. */
export async function finishShop(item: StoreItem, exact: boolean) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_shop?.last === d) return null;
  const sh = p.mochito_shop;
  await updateProfile({
    mochito_shop: { last: d, visits: (sh?.visits ?? 0) + 1, bought: { ...sh?.bought, [item]: (sh?.bought?.[item] ?? 0) + 1 }, exact: (sh?.exact ?? 0) + (exact ? 1 : 0) },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "shop", item: STORE.find((x) => x.id === item)!.name, exact })),
  });
  const coins = SHOP_COINS + (exact ? 1 : 0);
  await writeAwards([{ id: `mochito-tienda:${d}`, kind: "mochito", label: "Tienda de ropa", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("shop");
  return { ...r, coins };
}

// ── Viaje en tren ───────────────────────────────────────────────────

/** Llegó el tren (un viaje al día): monedas, una más por cada estación adivinada al primer intento. */
export async function finishTrain(ids: StationId[], right: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_train?.last === d) return null;
  const t = p.mochito_train;
  const seen = { ...t?.seen };
  for (const id of ids) seen[id] = (seen[id] ?? 0) + 1;
  await updateProfile({
    mochito_train: { last: d, trips: (t?.trips ?? 0) + 1, seen },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "train", stations: ids.map((id) => stationOf(id).name) })),
  });
  const coins = TRAIN_COINS + right;
  await writeAwards([{ id: `mochito-tren:${d}`, kind: "mochito", label: "Viaje en tren", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("train");
  return { ...r, coins };
}

// ── Clase de música ─────────────────────────────────────────────────

/** Terminó la clase (una al día): la canción queda aprendida y sin errores da dos monedas más. */
export async function finishMusic(song: SongId, perfect: boolean) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_music?.last === d) return null;
  const m = p.mochito_music;
  await updateProfile({
    mochito_music: { last: d, lessons: (m?.lessons ?? 0) + 1, learned: { ...m?.learned, [song]: (m?.learned?.[song] ?? 0) + 1 }, perfect: (m?.perfect ?? 0) + (perfect ? 1 : 0) },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "music", song: SONGS.find((x) => x.id === song)!.name, perfect })),
  });
  const coins = MUSIC_COINS + (perfect ? 2 : 0);
  await writeAwards([{ id: `mochito-musica:${d}`, kind: "mochito", label: "Clase de música", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("music");
  return { ...r, coins };
}

// ── Fuerte de cojines ───────────────────────────────────────────────

/** Terminó el cuento en el fuerte (uno al día): monedas, más si ningún cojín se cayó. */
export async function finishFort(who: string, noFalls: boolean) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_fort?.last === d) return null;
  const f = p.mochito_fort;
  await updateProfile({
    mochito_fort: { last: d, forts: (f?.forts ?? 0) + 1, perfect: (f?.perfect ?? 0) + (noFalls ? 1 : 0) },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "fort", who })),
  });
  const coins = FORT_COINS + (noFalls ? 2 : 0);
  await writeAwards([{ id: `mochito-fuerte:${d}`, kind: "mochito", label: "Fuerte de cojines", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("fort");
  return { ...r, coins };
}

// ── Circo ───────────────────────────────────────────────────────────

/** Terminó la función (una al día): monedas por cada estrella. */
export async function finishCircus(stars: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_circus?.last === d) return null;
  const c = p.mochito_circus;
  await updateProfile({
    mochito_circus: { last: d, shows: (c?.shows ?? 0) + 1, stars: (c?.stars ?? 0) + stars, perfect: (c?.perfect ?? 0) + (stars >= 3 ? 1 : 0) },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "circus", stars })),
  });
  const coins = CIRCUS_COINS + stars;
  await writeAwards([{ id: `mochito-circo:${d}`, kind: "mochito", label: "Función de circo", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("circus");
  return { ...r, coins };
}

// ── Feria de ciencias ───────────────────────────────────────────────

/** Terminó el experimento (uno al día): monedas por cada predicción buena y su listón. */
export async function finishScience(id: ExperimentId, right: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_science?.last === d) return null;
  const s = p.mochito_science;
  const e = EXPERIMENTS.find((x) => x.id === id)!;
  await updateProfile({
    mochito_science: { last: d, fairs: (s?.fairs ?? 0) + 1, done: { ...s?.done, [id]: (s?.done?.[id] ?? 0) + 1 }, blue: (s?.blue ?? 0) + (right >= 3 ? 1 : 0) },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "science", name: e.name, ribbon: ribbonOf(right).name })),
  });
  const coins = SCIENCE_COINS + right;
  await writeAwards([{ id: `mochito-ciencia:${d}`, kind: "mochito", label: "Feria de ciencias", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("science");
  return { ...r, coins };
}

// ── Mural ───────────────────────────────────────────────────────────

/** Pintaron un panel (uno al día). Con la pared llena, el siguiente empieza una pared nueva. */
export async function finishMural(panel: MuralPanel) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_mural?.last === d) return null;
  const m = p.mochito_mural;
  const full = (m?.panels?.length ?? 0) >= MURAL_PANELS;
  await updateProfile({
    mochito_mural: { last: d, panels: full ? [panel] : [...(m?.panels ?? []), panel], walls: (m?.walls ?? 0) + (full ? 1 : 0) },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "mural", name: TEMPLATES.find((t) => t.id === panel.tpl)!.name })),
  });
  const coins = MURAL_COINS;
  await writeAwards([{ id: `mochito-mural:${d}`, kind: "mochito", label: "Mural", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("mural");
  return { ...r, coins };
}

// ── Circuito de agilidad ────────────────────────────────────────────

/** Terminó el circuito (uno al día): monedas, más sin tropezones y si rompió su récord. */
export async function finishAgility(time: number, clean: boolean) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_agility?.last === d) return null;
  const a = p.mochito_agility;
  const record = a?.best === undefined || time < a.best;
  await updateProfile({
    mochito_agility: { last: d, runs: (a?.runs ?? 0) + 1, best: record ? time : a!.best, clean: (a?.clean ?? 0) + (clean ? 1 : 0) },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "agility", time, clean })),
  });
  const coins = AGILITY_COINS + (clean ? 2 : 0) + (record && a?.best !== undefined ? 1 : 0);
  await writeAwards([{ id: `mochito-agilidad:${d}`, kind: "mochito", label: "Circuito de agilidad", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("agility");
  return { ...r, coins, record: record && a?.best !== undefined };
}

// ── Paseo en bote ───────────────────────────────────────────────────

/** Terminó el paseo (uno al día): monedas por los animales que vio y por no chocar. */
export async function finishBoat(seen: LakeAnimal[], bumps: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_boat?.last === d) return null;
  const b = p.mochito_boat;
  const counts = { ...b?.seen };
  for (const a of seen) counts[a] = (counts[a] ?? 0) + 1;
  await updateProfile({
    mochito_boat: { last: d, trips: (b?.trips ?? 0) + 1, seen: counts, clean: (b?.clean ?? 0) + (bumps === 0 ? 1 : 0) },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "boat", animals: seen.map((a) => LAKE_ANIMALS.find((x) => x.id === a)!.name), bumps })),
  });
  const coins = BOAT_COINS + seen.length + (bumps === 0 ? 2 : 0);
  await writeAwards([{ id: `mochito-bote:${d}`, kind: "mochito", label: "Paseo en bote", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("boat");
  return { ...r, coins };
}

// ── Día de lluvia ───────────────────────────────────────────────────

/** Terminó el día de lluvia (uno al día): monedas por los charcos saltados a tiempo. */
export async function finishRain(splashes: number, perfect: boolean, drink: string) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_rain?.last === d) return null;
  const r0 = p.mochito_rain;
  const name = RAIN_DRINKS.find((x) => x.id === drink)?.name ?? drink;
  await updateProfile({
    mochito_rain: { last: d, days: (r0?.days ?? 0) + 1, perfect: (r0?.perfect ?? 0) + (perfect ? 1 : 0) },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "rain", splashes, drink: name })),
  });
  const coins = rainCoins(splashes) + (perfect ? 2 : 0);
  await writeAwards([{ id: `mochito-lluvia:${d}`, kind: "mochito", label: "Día de lluvia", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("rain");
  return { ...r, coins };
}

// ── Jardín de mariposas ─────────────────────────────────────────────

/** Llegaron las mariposas (una vez al día): monedas por cada una y extra por las nuevas. */
export async function finishButterflies(came: ButterflyId[]) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_butterfly?.last === d) return null;
  const g = p.mochito_butterfly;
  const seen = { ...g?.seen };
  const fresh = came.filter((b) => !(seen[b] ?? 0)).length;
  for (const b of came) seen[b] = (seen[b] ?? 0) + 1;
  await updateProfile({
    mochito_butterfly: { last: d, visits: (g?.visits ?? 0) + 1, seen },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "butterfly", names: came.map((b) => BUTTERFLIES.find((x) => x.id === b)!.name) })),
  });
  const coins = butterflyCoins(came.length, fresh);
  await writeAwards([{ id: `mochito-mariposas:${d}`, kind: "mochito", label: "Jardín de mariposas", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("butterfly");
  return { ...r, coins, fresh };
}

// ── Fiesta de disfraces ─────────────────────────────────────────────

/** Terminó la fiesta (una al día): monedas por el disfraz completo y por adivinar los de los invitados. */
export async function finishCostume(costume: CostumeId | null, right: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_costume?.last === d) return null;
  const c = p.mochito_costume;
  const worn = { ...c?.worn };
  if (costume) worn[costume] = (worn[costume] ?? 0) + 1;
  await updateProfile({
    mochito_costume: { last: d, parties: (c?.parties ?? 0) + 1, worn },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "costume", costume: costume ? COSTUMES.find((x) => x.id === costume)!.a : null, right })),
  });
  const coins = costumeCoins(!!costume, right);
  await writeAwards([{ id: `mochito-disfraces:${d}`, kind: "mochito", label: "Fiesta de disfraces", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("costume");
  return { ...r, coins };
}

// ── Abuelos, cerámica, pizzería y yoga ──────────────────────────────

/** Terminó la visita a los abuelos (una al día). */
export async function finishGrand(recipe: GrandRecipe, perfectWater: boolean, perfectRecipe: boolean) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_grand?.last === d) return null;
  const g = p.mochito_grand;
  await updateProfile({
    mochito_grand: { last: d, visits: (g?.visits ?? 0) + 1, baked: { ...g?.baked, [recipe]: (g?.baked?.[recipe] ?? 0) + 1 } },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "grand", recipe: RECIPES_GRAND.find((x) => x.id === recipe)!.name })),
  });
  const coins = grandCoins(perfectWater, perfectRecipe);
  await writeAwards([{ id: `mochito-abuelos:${d}`, kind: "mochito", label: "Visita a los abuelos", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("grand");
  return { ...r, coins };
}

/** Salió la pieza del horno (una al día): va al estante. */
export async function finishPottery(piece: PotPiece) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_pottery?.last === d) return null;
  const t = p.mochito_pottery;
  await updateProfile({
    mochito_pottery: { last: d, made: (t?.made ?? 0) + 1, shelf: [...(t?.shelf ?? []), piece].slice(-SHELF_MAX), kinds: { ...t?.kinds, [piece.kind]: (t?.kinds?.[piece.kind] ?? 0) + 1 } },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "pottery", piece: `un${piece.kind === "taza" || piece.kind === "maceta" ? "a" : ""} ${POTTERY.find((x) => x.id === piece.kind)!.name}`, stars: piece.stars })),
  });
  const coins = POTTERY_COINS + piece.stars;
  await writeAwards([{ id: `mochito-ceramica:${d}`, kind: "mochito", label: "Taller de cerámica", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("pottery");
  return { ...r, coins };
}

/** Terminó el turno en la pizzería (uno al día). */
export async function finishPizza(right: number, golden: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_pizza?.last === d) return null;
  const z = p.mochito_pizza;
  await updateProfile({
    mochito_pizza: { last: d, shifts: (z?.shifts ?? 0) + 1, served: (z?.served ?? 0) + right, perfect: (z?.perfect ?? 0) + (right === 3 && golden === 3 ? 1 : 0) },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "pizza", right, golden })),
  });
  const coins = pizzaCoins(right, golden);
  await writeAwards([{ id: `mochito-pizza:${d}`, kind: "mochito", label: "Pizzería", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("pizza");
  return { ...r, coins };
}

/** Terminó la clase de yoga (una al día). */
export async function finishYoga(poses: number, breaths: number, calm: boolean) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_yoga?.last === d) return null;
  const y = p.mochito_yoga;
  await updateProfile({
    mochito_yoga: { last: d, classes: (y?.classes ?? 0) + 1, calm: (y?.calm ?? 0) + (calm ? 1 : 0) },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "yoga", poses, calm })),
  });
  const coins = yogaCoins(poses, breaths);
  await writeAwards([{ id: `mochito-yoga:${d}`, kind: "mochito", label: "Clase de yoga", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("yoga");
  return { ...r, coins };
}

// ── Heladería, bicicleta, baile y casita para pájaros ───────────────

/** Terminó el turno en la heladería (uno al día). */
export async function finishIceCream(right: number, cold: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_icecream?.last === d) return null;
  const h = p.mochito_icecream;
  await updateProfile({
    mochito_icecream: { last: d, shifts: (h?.shifts ?? 0) + 1, perfect: (h?.perfect ?? 0) + (right === ICE_ORDERS && cold === ICE_ORDERS ? 1 : 0) },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "icecream", right, cold })),
  });
  const coins = iceCoins(right, cold);
  await writeAwards([{ id: `mochito-helados:${d}`, kind: "mochito", label: "Heladería", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("icecream");
  return { ...r, coins };
}

/** Terminó el paseo en bicicleta (uno al día). */
export async function finishBike(right: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_bike?.last === d) return null;
  const b = p.mochito_bike;
  await updateProfile({
    mochito_bike: { last: d, rides: (b?.rides ?? 0) + 1, safe: (b?.safe ?? 0) + (right === BIKE_STOPS ? 1 : 0) },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "bike", right })),
  });
  const coins = bikeCoins(right);
  await writeAwards([{ id: `mochito-bici:${d}`, kind: "mochito", label: "Paseo en bicicleta", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("bike");
  return { ...r, coins };
}

/** Terminó la clase de baile (una al día): sin errores, el baile queda aprendido. */
export async function finishDance(dance: DanceId, right: number, perfect: boolean) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_dance?.last === d) return null;
  const c = p.mochito_dance;
  await updateProfile({
    mochito_dance: { last: d, classes: (c?.classes ?? 0) + 1, learned: perfect ? { ...c?.learned, [dance]: (c?.learned?.[dance] ?? 0) + 1 } : { ...c?.learned } },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "dance", name: DANCES.find((x) => x.id === dance)!.name, perfect })),
  });
  const coins = danceCoins(right);
  await writeAwards([{ id: `mochito-baile:${d}`, kind: "mochito", label: "Clase de baile", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("dance");
  return { ...r, coins };
}

/** Llegaron los pájaros a la casita (una al día). */
export async function finishBirdhouse(birds: BirdId[], color: HouseColor, perfect: boolean) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_birdhouse?.last === d) return null;
  const h = p.mochito_birdhouse;
  const seen = { ...h?.seen };
  const fresh = birds.filter((b) => !(seen[b] ?? 0)).length;
  for (const b of birds) seen[b] = (seen[b] ?? 0) + 1;
  await updateProfile({
    mochito_birdhouse: { last: d, built: (h?.built ?? 0) + 1, seen, color },
    mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "birdhouse", birds: birds.map((b) => BIRDS.find((x) => x.id === b)!.name) })),
  });
  const coins = birdCoins(fresh, perfect);
  await writeAwards([{ id: `mochito-pajaros:${d}`, kind: "mochito", label: "Casita para pájaros", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("birdhouse");
  return { ...r, coins, fresh };
}

// ── Magia, robots, pesca y planetario ───────────────────────────────

/** Terminó el show de magia (uno al día): una moneda por estrella. */
export async function finishMagic(stars: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_magic?.last === d) return null;
  const m = p.mochito_magic;
  await updateProfile({ mochito_magic: { last: d, shows: (m?.shows ?? 0) + 1, perfect: (m?.perfect ?? 0) + (stars === 3 ? 1 : 0) }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "magic", stars })) });
  const coins = MAGIC_COINS + stars;
  await writeAwards([{ id: `mochito-magia:${d}`, kind: "mochito", label: "Clase de magia", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("magic");
  return { ...r, coins };
}

/** Probaron el robot (uno al día): va al estante. */
export async function finishRobot(robot: Robot, tasks: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_robot?.last === d) return null;
  const t = p.mochito_robot;
  await updateProfile({ mochito_robot: { last: d, built: (t?.built ?? 0) + 1, perfect: (t?.perfect ?? 0) + (tasks === 3 ? 1 : 0), shelf: [...(t?.shelf ?? []), robot].slice(-SHELF_ROBOTS) }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "robot", tasks })) });
  const coins = ROBOT_COINS + tasks;
  await writeAwards([{ id: `mochito-robot:${d}`, kind: "mochito", label: "Taller de robots", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("robot");
  return { ...r, coins };
}

/** Terminó el día de pesca: guarda el récord de cada pez. */
export async function finishFishing(caught: { id: CatchId; size: number }[]) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_fishing?.last === d) return null;
  const f = p.mochito_fishing;
  const best = { ...f?.best };
  let fresh = 0;
  for (const c of caught) { if (!(best[c.id] ?? 0)) fresh++; best[c.id] = Math.max(best[c.id] ?? 0, c.size); }
  await updateProfile({ mochito_fishing: { last: d, trips: (f?.trips ?? 0) + 1, best }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "fishing", fish: caught.map((c) => CATCH_FISH.find((x) => x.id === c.id)!.name) })) });
  const coins = fishCoins(caught.length, fresh);
  await writeAwards([{ id: `mochito-pesca:${d}`, kind: "mochito", label: "Día de pesca", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("fishing");
  return { ...r, coins, fresh };
}

/** Terminó la visita al planetario. */
export async function finishPlanet(visited: PlanetId[], right: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_planet?.last === d) return null;
  const pl = p.mochito_planet;
  const seen = { ...pl?.seen };
  const fresh = visited.filter((v) => !(seen[v] ?? 0)).length;
  for (const v of visited) seen[v] = (seen[v] ?? 0) + 1;
  await updateProfile({ mochito_planet: { last: d, visits: (pl?.visits ?? 0) + 1, seen }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "planet", planets: visited.map((v) => PLANETS.find((x) => x.id === v)!.name) })) });
  const coins = planetCoins(right, fresh);
  await writeAwards([{ id: `mochito-planetario:${d}`, kind: "mochito", label: "Planetario", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("planet");
  return { ...r, coins };
}

// ── Caminata, lavandería, desfile y apicultor ───────────────────────

/** Llegaron al final del sendero (uno al día). */
export async function finishHike(trail: TrailId, packed: number, missing: number, tracks: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_hike?.last === d) return null;
  const h = p.mochito_hike;
  const peaks = { ...h?.peaks, [trail]: (h?.peaks?.[trail] ?? 0) + 1 };
  await updateProfile({ mochito_hike: { last: d, hikes: (h?.hikes ?? 0) + 1, peaks }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "hike", peak: TRAILS.find((t) => t.id === trail)!.peak, missing })) });
  const coins = hikeCoins(packed, tracks);
  await writeAwards([{ id: `mochito-caminata:${d}`, kind: "mochito", label: "Caminata en la montaña", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("hike");
  return { ...r, coins };
}

/** Terminó la carga de ropa (una al día). */
export async function finishLaundry(stars: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_laundry?.last === d) return null;
  const l = p.mochito_laundry;
  await updateProfile({ mochito_laundry: { last: d, loads: (l?.loads ?? 0) + 1, perfect: (l?.perfect ?? 0) + (stars === 3 ? 1 : 0) }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "laundry", stars })) });
  const coins = LAUNDRY_COINS + stars;
  await writeAwards([{ id: `mochito-lavanderia:${d}`, kind: "mochito", label: "Lavandería", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("laundry");
  return { ...r, coins };
}

/** Terminó el desfile (uno al día): la carroza se guarda. */
export async function finishParade(float: Float, hits: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_parade?.last === d) return null;
  const m = p.mochito_parade;
  await updateProfile({ mochito_parade: { last: d, parades: (m?.parades ?? 0) + 1, perfect: (m?.perfect ?? 0) + (hits === BEATS ? 1 : 0), floats: [...(m?.floats ?? []), float].slice(-SHELF_FLOATS) }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "parade", shape: FLOAT_SHAPES.find((s) => s.id === float.shape)!.name, hits })) });
  const coins = paradeCoins(hits);
  await writeAwards([{ id: `mochito-desfile:${d}`, kind: "mochito", label: "Desfile de carnaval", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("parade");
  return { ...r, coins };
}

/** Terminó la visita al apicultor (una al día): los frascos van a la despensa. */
export async function finishBees(honey: HoneyId, calm: number, jars: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_bees?.last === d) return null;
  const b = p.mochito_bees;
  const all = { ...b?.jars };
  if (jars) all[honey] = (all[honey] ?? 0) + jars;
  await updateProfile({ mochito_bees: { last: d, visits: (b?.visits ?? 0) + 1, jars: all }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "bees", honey: HONEYS.find((h) => h.id === honey)!.name, jars })) });
  const coins = beeCoins(calm, jars);
  await writeAwards([{ id: `mochito-apicultor:${d}`, kind: "mochito", label: "Visita al apicultor", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("bees");
  return { ...r, coins };
}

// ── Carpintería, malvaviscos en el volcán y tortillería ─────────────

/** Terminó el mueble de la carpintería (uno al día). */
export async function finishCarpentry(project: ProjectId, exact: number, pieces: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_carpentry?.last === d) return null;
  const c = p.mochito_carpentry;
  const built = { ...c?.built, [project]: (c?.built?.[project] ?? 0) + 1 };
  await updateProfile({ mochito_carpentry: { last: d, built, exact: (c?.exact ?? 0) + (exact === pieces ? 1 : 0) }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "carpentry", project: PROJECTS.find((x) => x.id === project)!.lo, exact, pieces })) });
  const coins = CARPENTRY_COINS + exact;
  await writeAwards([{ id: `mochito-carpinteria:${d}`, kind: "mochito", label: "Carpintería", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("carpentry");
  return { ...r, coins };
}

/** Terminó la tarde de malvaviscos en el volcán. */
export async function finishMarsh(right: number, burnt: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_marsh?.last === d) return null;
  const m = p.mochito_marsh;
  await updateProfile({ mochito_marsh: { last: d, trips: (m?.trips ?? 0) + 1, perfect: (m?.perfect ?? 0) + (right === 4 ? 1 : 0) }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "marsh", right, burnt })) });
  const coins = MARSH_COINS + right;
  await writeAwards([{ id: `mochito-malvaviscos:${d}`, kind: "mochito", label: "Malvaviscos en el volcán", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("marsh");
  return { ...r, coins };
}

/** Cerró la tortillería del día. */
export async function finishTortilla(good: number, burnt: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_tortilla?.last === d) return null;
  const t = p.mochito_tortilla;
  await updateProfile({ mochito_tortilla: { last: d, days: (t?.days ?? 0) + 1, perfect: (t?.perfect ?? 0) + (burnt === 0 ? 1 : 0), made: (t?.made ?? 0) + good }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "tortilla", good, burnt })) });
  const coins = tortillaCoins(good, burnt);
  await writeAwards([{ id: `mochito-tortilleria:${d}`, kind: "mochito", label: "Tortillería", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("tortilla");
  return { ...r, coins };
}

// ── Faro, hospital de peluches, mudanza y radio ─────────────────────

/** Terminó la noche en el faro (una al día). */
export async function finishLighthouse(saved: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_lighthouse?.last === d) return null;
  const h = p.mochito_lighthouse;
  await updateProfile({ mochito_lighthouse: { last: d, nights: (h?.nights ?? 0) + 1, saved: (h?.saved ?? 0) + saved }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "lighthouse", saved })) });
  const coins = LIGHTHOUSE_COINS + saved;
  await writeAwards([{ id: `mochito-faro:${d}`, kind: "mochito", label: "Visita al faro", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("lighthouse");
  return { ...r, coins };
}

/** Terminó el turno en el hospital de peluches (uno al día). */
export async function finishPlush(patients: PlushId[], cured: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_plushie?.last === d) return null;
  const h = p.mochito_plushie;
  const healed = { ...h?.healed };
  const fresh = patients.filter((x) => !(healed[x] ?? 0)).length;
  for (const x of patients) healed[x] = (healed[x] ?? 0) + 1;
  await updateProfile({ mochito_plushie: { last: d, days: (h?.days ?? 0) + 1, healed }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "plushie", names: patients.map((x) => PLUSHIES.find((y) => y.id === x)!.name), cured })) });
  const coins = PLUSH_COINS + cured + fresh;
  await writeAwards([{ id: `mochito-peluches:${d}`, kind: "mochito", label: "Hospital de peluches", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("plushie");
  return { ...r, coins };
}

/** Terminó la mudanza (una al día). */
export async function finishMoving(stars: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_moving?.last === d) return null;
  const m = p.mochito_moving;
  await updateProfile({ mochito_moving: { last: d, moves: (m?.moves ?? 0) + 1, perfect: (m?.perfect ?? 0) + (stars === 3 ? 1 : 0) }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "moving", stars })) });
  const coins = MOVING_COINS + stars;
  await writeAwards([{ id: `mochito-mudanza:${d}`, kind: "mochito", label: "Día de mudanza", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("moving");
  return { ...r, coins };
}

/** Terminó el programa de radio (uno al día): la canción queda en la lista. */
export async function finishRadio(song: RadioSongId, total: number) {
  const now = Date.now();
  const d = dayKey(now);
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_radio?.last === d) return null;
  const m = p.mochito_radio;
  const played = { ...m?.played, [song]: (m?.played?.[song] ?? 0) + 1 };
  await updateProfile({ mochito_radio: { last: d, shows: (m?.shows ?? 0) + 1, played }, mochito_log: appendLog(p.mochito_log, now, logLine({ kind: "radio", song: RADIO_SONGS.find((s) => s.id === song)!.name, total })) });
  const coins = RADIO_COINS + total;
  await writeAwards([{ id: `mochito-radio:${d}`, kind: "mochito", label: "Estudio de radio", xp: 0, coins, at: now }], await db.game_events.toArray());
  const r = await mochitoDo("radio");
  return { ...r, coins };
}

// ── Sueños y cartas de Mochito ──────────────────────────────────────

/** Guarda el sueño que te contó (una vez por día). */
export async function keepDream(d: { id: string; text: string }) {
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_dreams?.some((x) => x.id === d.id)) return false;
  await updateProfile({ mochito_dreams: addDream(p.mochito_dreams, d) });
  return true;
}

/** Guarda la carta que te escribió, tal como la leíste. */
export async function keepLetter(l: { id: string; title: string; body: string[] }) {
  const p = { ...DEFAULT_PROFILE, ...(await db.profile.get(PROFILE_ID)) };
  if (p.mochito_letters?.some((x) => x.id === l.id)) return false;
  await updateProfile({ mochito_letters: [l, ...(p.mochito_letters ?? [])].slice(0, 40) });
  return true;
}
