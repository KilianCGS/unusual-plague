import type { Language } from "../i18n/types";
import { BAKER_HUSBAND_ID, INJURED_MINER_ID, TAVERN_PATIENT_ID } from "../patients/chapter1Patients";
import { BLACKSMITH_DAY2_ID, FARMER_DAY2_ID, WOODCUTTER_DAY2_ID } from "../patients/chapter2Patients";
import { PATH_MINER_DAY3_ID, STONECUTTER_DAY3_ID, DUSTER_DAY3_ID, INSOMNIAC_DAY3_ID } from "../patients/chapter3Patients";
import { errandAskedFlag, NPC_TRADES } from "../dialogue/npcTrades";
import { getPatientStatus, type PatientCasesState } from "../patients/patientCases";
import { getPatientDefinitions } from "../patients/patientRegistry";
import { getRequiredIngredients } from "../crafting/needs";
import { countItem, type InventoryState } from "../inventory/inventory";
import { getItemName } from "../items/items";
import { PATIENT_IDS_BY_CHAPTER } from "../patients/chapterPatients";
import { getActiveMissingIngredients } from "../patients/patientNeeds";

// THE ERRANDS PANEL: what the Doctor has pending, derived from the cases (never
// stored). A case becomes an errand the moment the Doctor knows about it (the
// case is "discovered": he has spoken with whoever asked) and is done once it
// is treated. Other kinds of errand (small favours) can be added as further
// sources of the same shape.
//
// Every text here is NEW and awaits Kilian's review.
// 2026-11-27 (Kilian): an EXAMINED patient also carries what his treatment needs, for the panel to unfold: each
// preparation (ticked when carried) and the ingredients still needed to make the ones not carried (ticked when the
// case + the chest hold enough). Never shown before the examination: the diagnosis would be given away.
export type TreatmentLine = { itemId: string; name: string; quantity: number; have: boolean };
export type Objective = {
  id: string;
  text: string;
  done: boolean;
  treatment?: { preparations: TreatmentLine[]; ingredients: TreatmentLine[] };
  // A story errand (2026-12-01): the ingredient to get; a click on the line opens the book on its page.
  itemId?: string;
  // An errand (a story one or a voluntary one), drawn in the blue of the errand "!" (2026-12-02).
  errand?: boolean;
};

// THE STORY ERRANDS (2026-12-01, Kilian: "los encargos de la historia"): once a patient of the day is examined, every
// ingredient his treatment still lacks becomes a line of its own, "Get X: where", and leaves when the Doctor has it
// (in his case or in the chest). Derived from the cases and the inventory like the rest, never stored. WHERE each
// ingredient is found, by day when it changes. NEW TEXT, awaiting Kilian's review.
type Where = Record<Language, string>;
export const INGREDIENT_SOURCES: Readonly<Record<string, { any: Where; byChapter?: Readonly<Record<string, Where>> }>> = {
  water: { any: { es: "el pozo de la plaza, con un frasco vacío", en: "the plaza well, with an empty flask" } },
  "medicinal-herb": {
    any: { es: "el bosque", en: "the forest" },
    byChapter: { "chapter-1": { es: "la Bruja de la taberna, a cambio de una seta", en: "the Witch in the tavern, in exchange for a mushroom" } },
  },
  mushroom: { any: { es: "la cámara natural de la mina", en: "the natural cave in the mine" } },
  cloth: { any: { es: "el puesto de telas y retales del mercado", en: "the cloth and scraps stall at the market" } },
  salt: { any: { es: "el mercader de la plaza, y a veces la panadería", en: "the plaza merchant, and sometimes the bakery" } },
  sugar: { any: { es: "el mercader de la plaza, y a veces la panadería", en: "the plaza merchant, and sometimes the bakery" } },
  milk: {
    any: { es: "la granjera", en: "the farm woman" },
    byChapter: { "chapter-1": { es: "la granjera, a cambio de una naranja y un tarro", en: "the farm woman, for an orange and a jar" } },
  },
  honey: { any: { es: "el apicultor del molino", en: "the beekeeper at the mill" } },
  alcohol: { any: { es: "el tabernero", en: "the bartender" } },
  coal: {
    any: { es: "el minero de la mina", en: "the miner in the mine" },
    byChapter: { "chapter-1": { es: "el hombre que descansa en la cantera", en: "the man resting at the quarry" } },
  },
  orange: { any: { es: "el puesto de fruta del mercado", en: "the fruit stall at the market" } },
  mint: { any: { es: "la casita del bosque", en: "the forest cottage" } },
  flour: { any: { es: "la panadería", en: "the bakery" } },
  "animal-fat": { any: { es: "el carnicero del mercado", en: "the butcher at the market" } },
  resin: { any: { es: "el vecino del molino", en: "the mill neighbour" } },
  garlic: { any: { es: "el puesto de fruta del mercado", en: "the fruit stall at the market" } },
  bone: { any: { es: "el carnicero del mercado", en: "the butcher at the market" } },
};

export const STORY_ERRAND_PREFIX = "story.";

function getStoryErrands(
  patients: PatientCasesState,
  language: Language,
  chapterId: string,
  claimed: ReadonlySet<string>,
  inventory: InventoryState,
  storage?: InventoryState,
): Objective[] {
  const all = getPatientDefinitions(claimed);
  const today = Object.fromEntries(
    (PATIENT_IDS_BY_CHAPTER[chapterId] ?? []).filter((id) => all[id]).map((id) => [id, all[id]]),
  );

  return getActiveMissingIngredients(patients, today, inventory).flatMap(({ itemId, quantity }) => {
    const still = quantity - (storage ? countItem(storage, itemId) : 0);
    if (still <= 0) return [];
    const source = INGREDIENT_SOURCES[itemId];
    const where = source ? (source.byChapter?.[chapterId] ?? source.any)[language] : null;
    const name = `${getItemName(itemId, language)}${still > 1 ? ` ×${still}` : ""}`;
    const verb = language === "es" ? "Conseguir" : "Get";
    return [{ id: `${STORY_ERRAND_PREFIX}${itemId}`, text: where ? `${verb} ${name}: ${where}` : `${verb} ${name}`, done: false, itemId, errand: true }];
  });
}

export const PATIENT_OBJECTIVES: Readonly<Record<string, Record<Language, string>>> = {
  [BAKER_HUSBAND_ID]: { es: "Tratar al marido de la panadera", en: "Treat the baker's husband" },
  [TAVERN_PATIENT_ID]: { es: "Tratar al hombre de la taberna", en: "Treat the man in the tavern" },
  [INJURED_MINER_ID]: { es: "Tratar al minero herido", en: "Treat the injured miner" },
  [WOODCUTTER_DAY2_ID]: { es: "Tratar al leñador", en: "Treat the woodcutter" },
  [BLACKSMITH_DAY2_ID]: { es: "Tratar al herrero herido", en: "Treat the injured blacksmith" },
  [FARMER_DAY2_ID]: { es: "Tratar al agricultor del molino", en: "Treat the mill farmer" },
  [DUSTER_DAY3_ID]: { es: "Tratar a la mujer del plumero", en: "Treat the woman with the duster" },
  [PATH_MINER_DAY3_ID]: { es: "Tratar al minero de la cantera", en: "Treat the quarry miner" },
  [STONECUTTER_DAY3_ID]: { es: "Tratar al picapedrero de la cantera", en: "Treat the quarry stonecutter" },
  [INSOMNIAC_DAY3_ID]: { es: "Tratar al anciano del cántaro", en: "Treat the old man with the jug" },
};

// DAY 3 LEADS (2026-11-18): until the Doctor has met a patient of Day 3 the panel only says WHERE to look, as a
// rumour (guided, but nothing is marked on the map). Once met, the normal "Treat ..." line takes its place.
// NEW TEXT, awaiting Kilian's review.
export const DAY3_LEADS: Readonly<Record<string, Record<Language, string>>> = {
  [DUSTER_DAY3_ID]: { es: "Alguien tose sin parar en la calle de la panadería", en: "Someone is coughing nonstop on the bakery street" },
  [PATH_MINER_DAY3_ID]: { es: "Un hombre descansa en la cantera, cansado y sin sonreír", en: "A man rests at the quarry, tired and not smiling" },
  [STONECUTTER_DAY3_ID]: { es: "Un picapedrero se sostiene el brazo en la cantera", en: "A stonecutter is holding his arm at the quarry" },
  [INSOMNIAC_DAY3_ID]: { es: "El anciano del cántaro lleva noches sin dormir", en: "The old man with the jug has gone nights without sleep" },
};

export const objectivesCopy: Record<Language, { title: string; toggleHint: string; treatment: string; ingredients: string }> = {
  es: { title: "Objetivos", toggleHint: "[R]", treatment: "Tratamiento", ingredients: "Ingredientes" },
  en: { title: "Objectives", toggleHint: "[R]", treatment: "Treatment", ingredients: "Ingredients" },
};

export function getObjectives(
  patients: PatientCasesState,
  language: Language,
  // Day 4 has no patients: its only errand is to see the Witch (2026-11-12).
  context?: { chapterId: string; claimed: ReadonlySet<string>; inventory?: InventoryState; storage?: InventoryState },
): Objective[] {
  const errands: Objective[] = Object.entries(PATIENT_OBJECTIVES).flatMap(([patientId, text]) => {
    const status = getPatientStatus(patients, patientId);

    if (status === "hidden") {
      const lead = context?.chapterId === "chapter-3" ? DAY3_LEADS[patientId] : undefined;
      return lead ? [{ id: patientId, text: lead[language], done: false }] : [];
    }
    const treatment =
      status === "examined" && context?.inventory
        ? getTreatment(patientId, language, context.claimed, context.inventory, context.storage)
        : undefined;
    return [{ id: patientId, text: text[language], done: status === "treated", ...(treatment ? { treatment } : {}) }];
  });

  // The story errands: what the examined patients of the day still lack.
  if (context?.inventory) {
    errands.push(...getStoryErrands(patients, language, context.chapterId, context.claimed, context.inventory, context.storage));
  }

  // The voluntary errands the Doctor has been asked for (2026-11-15), pending or done.
  if (context) {
    for (const trade of Object.values(NPC_TRADES)) {
      if (trade.chapters && !trade.chapters.includes(context.chapterId)) continue;
      if (trade.objective && context.claimed.has(errandAskedFlag(trade))) {
        errands.push({ id: trade.rewardId, text: trade.objective[language], done: context.claimed.has(trade.rewardId), errand: true });
      }
    }
  }

  // 2026-11-20 (Kilian): Day 4 has NO errand ("go and see the Witch" is gone): it is a narrative day, the player is
  // meant to be surprised and to find the way by themself. The panel stays empty (and hidden) that night.

  return errands;
}

// What an examined patient's treatment needs (see TreatmentLine). Same data as the patient's page of the Compendium:
// the preparations are ticked as there (carried); the ingredients add what the chest holds.
function getTreatment(
  patientId: string,
  language: Language,
  claimed: ReadonlySet<string>,
  inventory: InventoryState,
  storage?: InventoryState,
): Objective["treatment"] {
  const definition = getPatientDefinitions(claimed)[patientId];
  if (!definition || definition.requiredTreatments.length === 0) return undefined;
  const owned = (itemId: string) => countItem(inventory, itemId) + (storage ? countItem(storage, itemId) : 0);

  return {
    preparations: definition.requiredTreatments.map(({ itemId, quantity }) => ({
      itemId,
      name: getItemName(itemId, language),
      quantity,
      have: countItem(inventory, itemId) >= quantity,
    })),
    ingredients: getRequiredIngredients(definition.requiredTreatments, inventory).map(({ itemId, quantity }) => ({
      itemId,
      name: getItemName(itemId, language),
      quantity,
      have: owned(itemId) >= quantity,
    })),
  };
}
