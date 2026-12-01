import { shouldCloseDay1 } from "../patients/day1";
import { shouldCloseDay2 } from "../patients/day2";
import { shouldCloseDay3 } from "../patients/day3";
import type { PatientCasesState } from "../patients/patientCases";
import type { SceneId } from "./worldScenes";
import { errandAskedFlag, NPC_TRADES } from "../dialogue/npcTrades";

// THE END OF A DAY (2026-11-13, Kilian): the player must KNOW when the day is over. When the
// last patient of a day is treated the Doctor says he has done enough for today and should rest
// (once), a sign at the top right asks him to go to the Botica, the fast travel is off, and when
// he steps into the Botica the screen fades to black and the next day begins (the closing
// interlude of each day, see GameWorld). Day 4 has its own ending (the Witch) and is not here.
//
// Everything is DERIVED from the cases plus one claimed flag per day ("the Doctor has said it"),
// like the rest of the story state: there is no second source of truth.
export const DAY_WIND_DOWN_FLAGS: Readonly<Record<string, string>> = {
  "chapter-1": "chapter1.day1.windDown",
  "chapter-2": "chapter2.day2.windDown",
  "chapter-3": "chapter3.day3.windDown",
};

// The bed in the Doctor's Room (2026-11-15): an interaction zone Kilian paints in /dev/collisions
// (scene "doctor-room") with this interactionId. With the day's work done it asks "sleep now?".
export const BED_INTERACTION_ID = "doctor-room.bed";

// The scenes where the day ends once the Doctor is "home": the Botica and the room above it.
export const DAY_END_SCENES: readonly SceneId[] = ["apothecary-interior", "doctor-room"];

function lastCaseTreated(
  chapterId: string,
  patients: PatientCasesState,
  claimed: ReadonlySet<string>,
): boolean {
  if (chapterId === "chapter-1") return shouldCloseDay1(patients, claimed);
  if (chapterId === "chapter-2") return shouldCloseDay2(patients, claimed);
  if (chapterId === "chapter-3") return shouldCloseDay3(patients, claimed);
  return false;
}

// The day's cases are all treated and the day has not been closed yet.
export function isDayWindingDown(
  chapterId: string,
  patients: PatientCasesState,
  claimed: ReadonlySet<string>,
): boolean {
  return lastCaseTreated(chapterId, patients, claimed);
}

// The Doctor still has to say "I should rest" (he says it once per day).
export function shouldAnnounceDayEnd(
  chapterId: string,
  patients: PatientCasesState,
  claimed: ReadonlySet<string>,
): boolean {
  const flag = DAY_WIND_DOWN_FLAGS[chapterId];
  return !!flag && !claimed.has(flag) && lastCaseTreated(chapterId, patients, claimed);
}

// 2026-12-01 (Kilian): the sign confirms the day's work: every patient treated (always true once it shows) and how
// many errands asked for that day are still undelivered (0 = all done). The errands stay voluntary: the day ends anyway.
export function pendingErrandsToday(chapterId: string, claimed: ReadonlySet<string>): number {
  return Object.values(NPC_TRADES).filter(
    (trade) =>
      trade.objective &&
      (!trade.chapters || trade.chapters.includes(chapterId)) &&
      claimed.has(errandAskedFlag(trade)) &&
      !claimed.has(trade.rewardId),
  ).length;
}

// The day closes when he has said it AND he is home.
export function shouldCloseDayNow(
  chapterId: string,
  patients: PatientCasesState,
  claimed: ReadonlySet<string>,
  sceneId: SceneId,
): boolean {
  const flag = DAY_WIND_DOWN_FLAGS[chapterId];
  return (
    !!flag &&
    claimed.has(flag) &&
    lastCaseTreated(chapterId, patients, claimed) &&
    DAY_END_SCENES.includes(sceneId)
  );
}
