import { errandAskedFlag, NPC_TRADES } from "../dialogue/npcTrades";
import { WITCH_HERB_REWARD_ID, WITCH_MET_ID } from "../patients/chapter1Patients";
import { PATIENT_IDS_BY_CHAPTER } from "../patients/chapterPatients";
import { getPatientStatus, type PatientCasesState } from "../patients/patientCases";
import type { MapLocationId } from "./mapLocations";

// WHAT THE MAP MARKS (2026-11-26, Kilian): a yellow "!" over each place where a patient waits for the Doctor,
// a blue one over each place where somebody has asked him for an errand, one symbol per patient or errand.
// Derived from the cases and the claimed flags (never stored), like the errands panel. A case the Doctor has not met
// (hidden: Day 3 only gives a rumour in the panel) is NOT marked: the map never reveals what the story has not shown.
// 2026-11-26 (Kilian): as in the world, a case already accepted glows with a soft aura: a patient examined (of the
// `patients`, `acceptedPatients` are examined) and every errand on the map (it is only marked once it was asked).
// 2026-12-01 (Kilian): EVERY "!" of the day shows from the moment the map is opened, so the player goes straight to
// the places to explore: the day's patients not met yet (yellow, no aura) and the errands of the day nobody has asked
// for yet (blue, no aura). Met / asked ones keep their aura as before. `acceptedErrands` counts the asked ones.
export type MapMarkers = Partial<Record<MapLocationId, { patients: number; acceptedPatients: number; errands: number; acceptedErrands: number }>>;

// The day an errand belongs to: its own list, else the day its character is placed on (the "chapterN." of its
// interaction id). Only used for an errand nobody has asked for yet.
function errandDays(trade: { chapters?: readonly string[]; interactionId: string }): readonly string[] {
  if (trade.chapters) return trade.chapters;
  const day = /^chapter(\d+)\./.exec(trade.interactionId)?.[1];
  return day ? [`chapter-${day}`] : [];
}

// Where each patient is found.
export const PATIENT_MAP_LOCATION: Readonly<Record<string, MapLocationId>> = {
  "baker-husband": "bakery",
  "tavern-patient": "tavern",
  "injured-miner": "mine",
  "chapter2-woodcutter": "forest",
  "chapter2-blacksmith": "smithy",
  "chapter2-farmer": "mill",
  "chapter3-duster": "bakery",
  "chapter3-path-miner": "quarry",
  "chapter3-stonecutter": "quarry",
  "chapter3-insomniac": "tavern",
};

// Where each voluntary errand is delivered (the person who asked for it).
export const ERRAND_MAP_LOCATION: Readonly<Record<string, MapLocationId>> = {
  "chapter1.outskirts.fisherman": "river",
  "chapter2.tavernStreet.elder": "tavern",
  "chapter2.bakeryStreet.woman": "bakery",
  "chapter2.tavernStreet.sitting": "tavern",
  "chapter2.quarry.miner": "quarry",
  "chapter3.smithyStreet.carpenter": "smithy",
  "chapter3.plaza.elderMan": "plaza",
};

export function getMapMarkers(
  patients: PatientCasesState,
  claimed: ReadonlySet<string>,
  chapterId: string,
): MapMarkers {
  const markers: MapMarkers = {};
  const add = (location: MapLocationId, kind: "patients" | "errands", accepted = false) => {
    const entry = markers[location] ?? { patients: 0, acceptedPatients: 0, errands: 0, acceptedErrands: 0 };
    entry[kind] += 1;
    if (accepted) entry[kind === "patients" ? "acceptedPatients" : "acceptedErrands"] += 1;
    markers[location] = entry;
  };
  const ofToday = new Set(PATIENT_IDS_BY_CHAPTER[chapterId] ?? []);

  // A patient of today not treated yet (met or not), or one met earlier and still waiting.
  for (const [patientId, location] of Object.entries(PATIENT_MAP_LOCATION)) {
    const status = getPatientStatus(patients, patientId);
    if (status === "discovered" || status === "examined") add(location, "patients", status === "examined");
    else if (status === "hidden" && ofToday.has(patientId)) add(location, "patients");
  }

  // An errand not delivered: asked for (any day it is alive), or of today and not asked yet.
  for (const trade of Object.values(NPC_TRADES)) {
    if (!trade.objective) continue;
    if (trade.chapters && !trade.chapters.includes(chapterId)) continue;
    if (claimed.has(trade.rewardId)) continue;
    const asked = claimed.has(errandAskedFlag(trade));
    if (!asked && !errandDays(trade).includes(chapterId)) continue;
    const location = ERRAND_MAP_LOCATION[trade.interactionId];
    if (location) add(location, "errands", asked);
  }

  // 2026-12-02 (Kilian): the Witch of Day 1 asks for a mushroom (not an `ask` errand: she has story states of her
  // own); she is marked at the tavern, with the aura once she has asked, until the herb swap is done.
  if (chapterId === "chapter-1" && !claimed.has(WITCH_HERB_REWARD_ID)) add("tavern", "errands", claimed.has(WITCH_MET_ID));

  return markers;
}
