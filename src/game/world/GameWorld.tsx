"use client";

import { getPatientDefinitions } from "../patients/patientRegistry";
import { canAnalyzeFarmerSample, FARMER_ANALYSIS_ID, FARMER_RECIPE_IDS } from "../patients/farmerInvestigation";
import { farmerAnalysisResult } from "../dialogue/chapter2AnalysisDialogues";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { ApothecaryScene } from "../apothecary/ApothecaryScene";
import { BARTENDER_CALL_ID, BARTENDER_INSTANCE_ID, bartenderCall } from "../dialogue/chapter1TavernDialogues";
import { INJURED_MINER_ID, TAVERN_PATIENT_ID } from "../patients/chapter1Patients";
import { INJURED_MINER_COAL_CALL_ID, INJURED_MINER_INSTANCE_ID, injuredMinerCoalHint } from "../dialogue/chapter1Patient3Dialogues";
import { getSceneInteractionZones } from "../interactions/sceneInteractions";
import { playSound } from "../audio/audioPlayer";
import { useLoopMusic } from "../audio/useLoopMusic";
import { BookOverlay } from "../book/BookOverlay";
import { bookTargetForItem, type BookTarget } from "../book/bookPages";
import { DiagnosisOverlay } from "../patients/DiagnosisOverlay";
import { DIAGNOSIS_SYMPTOMS, checkDiagnosis, diagnosisConversation, type DiagnosisSession } from "../patients/diagnosis";
import { CompendiumNotice } from "../book/CompendiumNotice";
import {
  markCollected,
  NO_COLLECTED,
  type CollectedInstanceIds,
} from "../collectibles/collectibles";
import { useBookHotkeys } from "../book/useBookHotkeys";
import { PlayerBark } from "../bark/PlayerBark";
import { useRunBark } from "../bark/useRunBark";
import { CraftingOverlay } from "../crafting/CraftingOverlay";
import { craftingCopy } from "../i18n/crafting";
import { moneyCopy } from "../i18n/money";
import { useMarketTestOverrides } from "../dev/marketTestOverrides";
import { HudScale } from "../ui/HudScale";
import { CoinHud, resetCoinHudMemory } from "../money/CoinHud";
import { getObjectives } from "../objectives/objectives";
import { getActiveErrandNeeds } from "../dialogue/npcTrades";
import { ObjectivesPanel } from "../objectives/ObjectivesPanel";
import { addCoins, canAfford, spendCoins, STARTING_COINS } from "../money/money";
import { getPatientPayment } from "../money/payments";
import { ShopOverlay } from "../shop/ShopOverlay";
import { buyEffects, getShop, shopForChapter, type ShopDefinition, type ShopEntry } from "../shop/shops";
import { CRAFT_STATION_BY_INTERACTION_ID } from "../crafting/crafting";
import type { CraftStation } from "../crafting/recipes";
import { learnRecipesFromItems } from "../crafting/recipeDiscovery";
import { recipeDiscoveryCopy } from "../i18n/recipeDiscovery";
import { DialogueBubble } from "../dialogue/DialogueBubble";
import {
  buildMissingIngredientConversation,
  getExaminationConversation,
  resolveStoryInteraction,
  type StoryEffect,
} from "../dialogue/storyInteractions";
import { day1Closing } from "../dialogue/chapter1Day1Dialogues";
import { day2Closing } from "../dialogue/chapter2ClosingDialogues";
import { day3Closing } from "../dialogue/chapter3ClosingDialogues";
import { createSave, writeSave } from "../save/saveGame";
import { saveCopy } from "../i18n/saveCopy";
import { NOTE_PREFIX, getNoteConversation } from "../dialogue/chapter3Notes";
import { TOOLS_NOTICED_ID, day3OpeningCopy, toolsNoticeCopy } from "../dialogue/toolsRenewal";
import { APOTHECARY_NIGHT_BACKGROUND, NIGHT_CHAPTER_ID, sceneForChapter } from "./nightScenes";
import { EndCard } from "../ui/EndCard";
import { DAY4_COMPLETED_ID, DAY4_WAKE_ID, day4Wake, DAY4_COTTAGE_DOOR_TARGET, DAY4_COTTAGE_SCENE, WITCH_FINAL_ID, WITCH_OUTSIDE_ID, WITCH_OUTSIDE_INSTANCE_ID, day4Closing, getDay4HiddenInstanceIds, witchDoorCall } from "../dialogue/chapter4Dialogues";
import { DAY2_COMPLETED_ID } from "../patients/day2";
import { DAY3_COMPLETED_ID } from "../patients/day3";
import { messengerOpening } from "../dialogue/chapter2OpeningDialogues";
import { day2OpeningCopy } from "../i18n/day2Opening";
import { DOCTOR_SPEAKER } from "../dialogue/dialogueTypes";
import { localizeConversation } from "../dialogue/localizedConversation";
import {
  resolveChapterIntro,
  resolveInteractionConversation,
} from "../dialogue/interactionDialogues";
import { useDialogue } from "../dialogue/useDialogue";
import {
  collectBarkCopy,
  formatObtainedNotice,
  itemFeedbackCopy,
} from "../i18n/items";
import { SYMBOLS_HINT_FLAG, symbolsHintCopy, tutorialContinueCopy, tutorialCopy, tutorialExitBlockedCopy } from "../i18n/tutorial";
import type { Language } from "../i18n/types";
import {
  addItem,
  removeItem,
  canAddItem,
  countItem,
  createEmptyInventory,
  growInventory,
  type InventoryState,
} from "../inventory/inventory";
import {
  createChapter1Inventory,
  createChapter1Storage,
} from "../inventory/initialInventory";
import { noRunLines } from "../i18n/noRun";
import { runBarkLines } from "../i18n/runBarks";
import { ControlsPanel } from "../controls/ControlsPanel";
import { PauseMenu } from "../controls/PauseMenu";
import { BriefcaseChip, BriefcaseOverlay } from "../inventory/BriefcaseOverlay";
import { moveSlot } from "../inventory/inventory";
import { useInventoryHotkey } from "../inventory/useInventoryHotkey";
import { useBindings } from "../controls/controlsStore";
import { keyLabel } from "../controls/keybindings";
import { isInventoryHudVisible } from "../inventory/inventoryHudVisibility";
import { storageCopy } from "../i18n/storage";
import { STORAGE_INTERACTION_ID, transferStack } from "../storage/storage";
import { StorageOverlay, type StorageSide } from "../storage/StorageOverlay";
import { getItemName } from "../items/items";
import { MapOverlay } from "../map/MapOverlay";
import { getAttentionMarks } from "../patients/attentionMarks";
import { getComposition } from "../compositions";
import {
  BAKER_HUSBAND_ID,
  CHAPTER1_INITIAL_PATIENTS,
} from "../patients/chapter1Patients";
import {
  advancePatient,
  treatPatient,
  type PatientCasesState,
} from "../patients/patientCases";
import { getChapterTreatments, getPatientMissingIngredients } from "../patients/patientNeeds";
import { getCraftingTargets } from "../crafting/needs";
import { SCENE_TO_MAP_LOCATION } from "../map/mapLocations";
import { getMapMarkers } from "../map/mapMarkers";
import { useMapToggle } from "../map/useMapToggle";
import { useDirectionInput } from "../protagonist/useDirectionInput";
import { NarrativeInterlude } from "../narrative/NarrativeInterlude";
import { getLockedDoorNotice } from "./lockedDoors";
import { FLOUR_SACK_MARK, shouldMarkFlourSack } from "../dialogue/chapter2Supplies";
import { NARRATIVE_ILLUSTRATIONS } from "../narrative/illustrations";
import { TutorialHint } from "../tutorial/TutorialHint";
import { ACK_STEPS, isRoomExitBlocked, isTutorialHudUnlocked } from "../tutorial/tutorialFlow";
import { useTutorial } from "../tutorial/useTutorial";
import { fastTravelCopy } from "../i18n/fastTravel";
import { FastTravelButton, TravelCaption } from "../ui/FastTravelButton";
import { ItemFeedback } from "../ui/ItemFeedback";
import { DAY1_COMPLETED_ID } from "../patients/day1";
import { BED_INTERACTION_ID, DAY_END_SCENES, DAY_WIND_DOWN_FLAGS, isDayWindingDown, pendingErrandsToday, shouldAnnounceDayEnd, shouldCloseDayNow } from "./dayEnd";
import { dayEndCopy } from "../i18n/dayEnd";
import { DayEndSign } from "../ui/DayEndSign";
import { doctorThought } from "../dialogue/doctorThought";
import { INITIAL_CHAPTER_ID } from "./currentChapter";
import dayClosingStyles from "./DayClosing.module.css";
import { ExteriorScene, type SceneOverlayContext } from "./ExteriorScene";
import {
  FAST_TRAVEL_CAPTION_MS,
  FAST_TRAVEL_DESTINATION,
  canFastTravel,
  FAST_TRAVEL_COOLDOWN_MS,
  fastTravelProgress,
} from "./fastTravel";
import { getChapterStart, getNextChapterId } from "./chapterStart";
import {
  getNarrativeHiddenInstanceIds,
  getMessengerArrivalSpawn,
  isMessengerEncounterReady,
  MESSENGER_INSTANCE_ID,
  MESSENGER_LEFT_ID,
  MESSENGER_MET_ID,
  MESSENGER_CAPTION_ID,
  shouldShowMessengerCaption,
  shouldStartMessengerEncounter,
  type Arrival,
} from "./day2Opening";
import type { GameDevStart } from "./devStart";
import { isRunAllowed } from "./worldNoRun";
import { WORLD_SCENES } from "./worldScenes";
import { BACKGROUND_PRELOAD_TIMEOUT_MS, preloadSceneBackground, withTimeout } from "./sceneBackgroundPreload";

// The two crafting stations the tutorial points at in the Botica.
const CRAFT_STATION_INTERACTIONS = ["craft.manual", "craft.fire"] as const;
import type { SceneId } from "./worldScenes";

// Scene changes fade to black and back. The scene swap happens while the
// screen is completely covered.
const SCENE_FADE_MS = 450;
// Small margin so the swap never happens before the overlay is fully opaque.
const COVER_MARGIN_MS = 50;
// How long an item notice stays on screen (display time only, not gameplay).
const ITEM_NOTICE_MS = 2600;
// 2026-12-01 (Kilian): the end of a day's closing stays 2 s longer on black before the next day shows.
const DAY_CLOSING_EXTRA_BLACK_MS = 2000;
// Where the chapter begins: its first scene and, if it has one, its opening.
const CHAPTER_START = getChapterStart(INITIAL_CHAPTER_ID);

// "holding" is the black screen of a trip that shows a line (fast travel): the
// scene change waits there, fully covered, until the line has been read.
type Phase = "playing" | "fading-out" | "holding" | "fading-in";
type WorldState = { sceneId: SceneId; spawnName: string; arrival: number };
// Owns the current scene, the navigation and the fade. The keyboard input
// lives here (not in the scenes), so keys that stay physically held survive a
// scene change and keep walking once the fade ends.
export function GameWorld({
  language,
  devStart: devStartProp,
  resume,
  autosave = false,
  onQuit,
}: {
  language: Language;
  // Back to the title screen (from the pause menu). Absent = no such option.
  onQuit?: () => void;
  // A development start (see /dev/day2). The real game never passes it.
  devStart?: GameDevStart;
  // A saved game to continue (the title screen's Continue): it starts like a development start, from the Doctor's room.
  resume?: GameDevStart;
  // Write a save when each new day begins (the real game only; the dev pages never overwrite the player's save).
  autosave?: boolean;
}) {
  const devStart = devStartProp ?? resume;
  const input = useDirectionInput();
  const [world, setWorld] = useState<WorldState>(() => {
    const start = devStart
      ? (devStart.scene ?? getChapterStart(devStart.chapterId))
      : CHAPTER_START;

    return {
      sceneId: start.sceneId,
      spawnName: start.spawnName,
      arrival: 0,
    };
  });
  const dialogue = useDialogue();
  const startDialogue = dialogue.start;
  const [phase, setPhase] = useState<Phase>("playing");
  // The active chapter (= the day). It starts at the initial one and only
  // moves when a closing says so (Day 1 > Day 2, see the closing below).
  const [chapterId, setChapterId] = useState(
    devStart?.chapterId ?? INITIAL_CHAPTER_ID,
  );
  const phaseRef = useRef<Phase>("playing");
  // The chapter's opening (illustration + monologue over black) runs once per
  // GameWorld (= per game session) and never again on scene changes or
  // re-renders. There is no persistent game state yet. While it runs, the first
  // scene is already loaded behind it, but nothing can be done in it.
  const openingConversation = useMemo(
    () => resolveChapterIntro(INITIAL_CHAPTER_ID, language),
    [language],
  );
  const [openingActive, setOpeningActive] = useState(
    () =>
      devStart === undefined &&
      CHAPTER_START.opening !== undefined &&
      openingConversation !== null,
  );
  // The closing of Day 1 (a narrative interlude, like the opening) blocks the
  // world exactly as the opening does.
  const [closingActive, setClosingActive] = useState(false);
  // The pause menu (Esc) and the controls screen opened from it.
  const [pauseOpen, setPauseOpen] = useState(false);
  // Day 1's ambient music starts when the Doctor first leaves the Botica and loops until the day closes.
  const [leftBotica, setLeftBotica] = useState(false);
  // The player used the bed (E) with the day's work done: the day closes.
  const [sleepRequested, setSleepRequested] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [closingChapter, setClosingChapter] = useState("chapter-1");
  // The end card after the closing of Day 4 (the last screen of the game).
  const [endVisible, setEndVisible] = useState(false);
  // the player pressed the button of the end card: the music fades out before the game starts over
  const [endLeaving, setEndLeaving] = useState(false);
  const interludeActive = openingActive || closingActive || endVisible;

  // Main interfaces. They never open on top of each other, of a conversation
  // or during a scene fade, and each one blocks the Doctor while it is up.
  const [bookOpen, setBookOpen] = useState(false);
  // 2026-12-01: the page the book opens on when it was opened from an item of the objectives panel (null otherwise).
  const [bookTarget, setBookTarget] = useState<BookTarget | null>(null);
  // 2026-12-02 (Kilian): the Objetivos panel keeps how the player left it (folded, which treatment open) across scenes.
  const [objectivesOpen, setObjectivesOpen] = useState(true);
  const [objectivesPicked, setObjectivesPicked] = useState<string | null | undefined>(undefined);
  if (!bookOpen && bookTarget) setBookTarget(null);
  const [diagnosis, setDiagnosis] = useState<DiagnosisSession | null>(null);
  const diagnosisRef = useRef<DiagnosisSession | null>(null);
  const updateDiagnosis = useCallback((next: DiagnosisSession | null) => {
    diagnosisRef.current = next;
    setDiagnosis(next);
  }, []);
  // Whether the Doctor is running, as the scene reports it (for his remarks).
  const [doctorRunning, setDoctorRunning] = useState(false);
  // The Apothecary storage chest interface (another main interface).
  const [storageOpen, setStorageOpen] = useState(false);
  // The Doctor's open case (his carried inventory), opened with its key (I by default).
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const bindings = useBindings();
  // The crafting station being used (null = none). Another main interface.
  // The kitchen is cooking (the Botica draws steam over the pot).
  const [cooking, setCooking] = useState(false);
  const [craftingStation, setCraftingStation] = useState<CraftStation | null>(
    null,
  );
  // The map is opened and closed with its key (M by default).
  const [mapOpen, setMapOpen] = useState(false);
  // STORY STATE (session only). The status of each patient case is the only
  // thing stored about a case; "can he be treated", the ticks in the Book and
  // the "!" over the baker are derived from it and the inventory. The recipes
  // the Doctor has been shown (PREPARADOS) are stored as ids. Refs mirror both
  // so effects and event handlers never read a stale value.
  const [patients, setPatients] = useState<PatientCasesState>(
    devStart?.patients ?? CHAPTER1_INITIAL_PATIENTS,
  );
  const patientsRef = useRef(patients);
  // One-time narrative rewards already received (session only). Kept apart
  // from the patients: a case is "treated" with or without its thank-you.
  const [claimedRewards, setClaimedRewards] = useState<ReadonlySet<string>>(
    new Set(devStart?.claimedRewards),
  );
  const claimedRewardsRef = useRef(claimedRewards);
  const [learnedRecipeIds, setKnownRecipeIds] = useState<ReadonlySet<string>>(
    new Set(),
  );
  const learnedRecipesRef = useRef<ReadonlySet<string>>(new Set(devStart?.knownRecipeIds));
  const rememberRecipes = useCallback((nextInventory: InventoryState): boolean => {
    const current = learnedRecipesRef.current;
    const next = learnRecipesFromItems(current,
      nextInventory.slots.flatMap(slot => slot ? [slot.itemId] : []));
    if (next === current) return false;
    learnedRecipesRef.current = next;
    setKnownRecipeIds(next);
    return true;
  }, []);
  // What the Book shows: what was learned in this game, plus (only for a dev
  // start) the recipes its finished Day 1 would have shown.
  const knownRecipeIds = useMemo(
    () =>
      devStart
        ? new Set([...devStart.knownRecipeIds, ...learnedRecipeIds])
        : learnedRecipeIds,
    [devStart, learnedRecipeIds],
  );
  // Effects a conversation hands over when it ends (2026-11-27: the Witch's leech), see StoryOutcome.effectsAtEnd.
  const pendingEffectsRef = useRef<StoryEffect[] | null>(null);
  // What happens when the conversation on screen ends (a scripted flow).
  const afterDialogueRef = useRef<
    | "go-to-examination"
    | "examination-finished"
    | "leave-bedroom"
    | "leave-messenger"
    | "diagnosis-retry"
    | "diagnosis-confirmed"
    | null
  >(null);
  const examinationStartedRef = useRef(false);
  // The closing moves the story to the next chapter once (never twice).
  const chapterAdvancedRef = useRef(false);
  // The case whose examination is under way (the baker's husband unless a
  // conversation says otherwise).
  const examiningPatientRef = useRef<string>(BAKER_HUSBAND_ID);
  // A one-off remark of the Doctor after a pick-up (not a conversation).
  const [pickupBark, setPickupBark] = useState<{
    id: number;
    text: string;
  } | null>(null);
  // What the Doctor carries and which world collectibles he has picked up.
  // Both live here, above the scenes, so they survive scene changes; they last
  // for the session (no saving yet). The ref mirrors the inventory so two
  // pickups in the same frame cannot both read a stale one.
  const [inventory, setInventory] = useState<InventoryState>(
    () => devStart?.inventory ?? createChapter1Inventory(),
  );
  const inventoryRef = useRef(inventory);
  // The Apothecary storage: another InventoryState owned here, above the
  // scenes, for the session. Crafting never reads it.
  const [storage, setStorage] = useState<InventoryState>(
    () => devStart?.storage ?? createChapter1Storage(),
  );
  const storageRef = useRef(storage);
  // The copper coins in the Doctor's purse (a counter, not items). The ref
  // mirrors it for the same reason as the inventory's.
  const [coins, setCoins] = useState<number>(() => devStart?.coins ?? STARTING_COINS);
  // leaving the game forgets what the coin HUD last drew (see CoinHud)
  useEffect(() => resetCoinHudMemory, []);
  const coinsRef = useRef(coins);
  // The shop interface that is open (the merchant's counter) and its last line.
  const [openShop, setOpenShop] = useState<ShopDefinition | null>(null);
  const [shopMessage, setShopMessage] = useState<string | null>(null);
  const [collected, setCollected] = useState<CollectedInstanceIds>(() =>
    devStart ? new Set(devStart.collected) : NO_COLLECTED,
  );
  const [notice, setNotice] = useState<{ id: number; text: string } | null>(
    null,
  );
  const noticeId = notice?.id;
  // The tutorial only OBSERVES: the pieces below report what really happened.
  const tutorial = useTutorial(devStart?.tutorialStep);
  const notifyTutorial = tutorial.notify;
  // Which interaction the [E] prompt is for right now (null = none).
  // The word after the E over the Doctor's head: only the crafting stations have
  // one for now ("Preparar" at the table, "Cocinar" at the stove).
  const promptLabelFor = useCallback(
    (interactionId: string) => {
      if (interactionId === BED_INTERACTION_ID) return dayEndCopy[language].sleep;
      // A seller (the market stalls, the plaza merchant): "[E] Comprar" (2026-11-16, Kilian)
      if (getShop(interactionId)) return moneyCopy[language].shop.buy;
      const station = CRAFT_STATION_BY_INTERACTION_ID[interactionId];

      if (!station) return undefined;

      const word = craftingCopy[language].action[station];

      return word.charAt(0) + word.slice(1).toLowerCase();
    },
    [language],
  );
  const [availableInteractionId, setAvailableInteractionId] = useState<
    string | null
  >(null);
  // The Baker's Bedroom is a narrative scene: nothing opens and the Doctor does
  // not walk while the story is there.
  const inNarrativeScene = world.sceneId === "bakers-bedroom";
  const canOpenInterface =
    diagnosis === null &&
    phase === "playing" &&
    !interludeActive &&
    !dialogue.active &&
    craftingStation === null &&
    !storageOpen &&
    !inventoryOpen &&
    openShop === null &&
    !pauseOpen &&
    !inNarrativeScene;
  const mapVisible = mapOpen && canOpenInterface && !bookOpen;
  // Anything that takes the screen closes the map for good (it does not come back by itself afterwards).
  if (mapOpen && !(canOpenInterface && !bookOpen)) setMapOpen(false);
  useMapToggle({ open: mapOpen, canOpen: canOpenInterface && !bookOpen, setOpen: setMapOpen });
  const pendingRef = useRef<{
    sceneId: SceneId;
    spawnName: string;
    // A line to show over the black screen before arriving (fast travel).
    caption?: string;
    captionDurationMs?: number;
    // A fade that STAYS in the scene: nothing is swapped or re-mounted, the
    // Doctor keeps his place, and `whileBlack` runs while the screen is black.
    stay?: boolean;
    whileBlack?: () => void;
    // The destination's background, loading and decoding while the screen fades out (never rejects).
    ready?: Promise<void>;
  } | null>(null);
  // The arrival the last transition completed. The Day 2 encounter belongs to
  // that arrival: it is read once, when control is back, and then forgotten.
  const arrivalRef = useRef<Arrival | null>(null);
  const [travelCaption, setTravelCaption] = useState<string | null>(null);
  // Day 4 is at night: its scenes are drawn with their night paintings (or a night grade).
  const marketTest = useMarketTestOverrides();
  const scene = useMemo(() => {
    const base = sceneForChapter(WORLD_SCENES[world.sceneId], chapterId);

    // /dev/market-test: live values for the market street (null in the real game)
    if (marketTest && base.id === "market-street" && base.kind === "exterior") {
      return { ...base, visual: { ...base.visual, ...marketTest } };
    }

    return base;
  }, [world.sceneId, chapterId, marketTest]);
  const spawn = getMessengerArrivalSpawn(
    chapterId,
    world,
    scene.arrivals[world.spawnName],
    claimedRewards,
  );
  // The Doctor is blocked (and nothing else can trigger) during a fade and
  // while a conversation is open; control returns when its last line closes.
  const isPlaying =
    phase === "playing" &&
    diagnosis === null &&
    !interludeActive &&
    !dialogue.active &&
    !bookOpen &&
    !mapVisible &&
    craftingStation === null &&
    !storageOpen &&
    !inventoryOpen &&
    openShop === null &&
    !pauseOpen &&
    !inNarrativeScene;

  // Esc opens the pause menu when nothing else is open (Esc closes the other
  // interfaces first: they are the ones that are open when it is pressed).
  const canPause = isPlaying;
  useEffect(() => {
    if (!canPause) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !event.repeat) setPauseOpen(true);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [canPause]);

  // A scene change takes the input away for a moment. Tell the run key that
  // THIS pause is a transition (so whoever was running and keeps Space held
  // gets the run back when control returns, with no new press); a dialogue or
  // an interface is any other pause and drops the run as before. It is a
  // layout effect so the mark is set before the scenes report "no input".
  useLayoutEffect(() => {
    if (phase === "playing") {
      input.run?.endTransition(isPlaying);
    } else {
      input.run?.beginTransition();
    }
  }, [phase, isPlaying, input]);

  // The Doctor's remarks while he keeps running: not a conversation, they
  // never block anything and go away the moment plain play stops.
  const runBark = useRunBark({ running: doctorRunning, enabled: isPlaying });

  useBookHotkeys({
    open: bookOpen,
    setOpen: (open) => {
      if (!open) {
        setBookOpen(false);
        const current = diagnosisRef.current;
        if (current?.stage === "book") updateDiagnosis({ ...current, stage: "choose" });
      } else if (diagnosisRef.current?.stage === "choose") {
        updateDiagnosis({ ...diagnosisRef.current, stage: "book" });
        setBookOpen(true);
      } else if (canOpenInterface && !mapVisible) {
        setBookOpen(true);
      }
    },
  });

  // The case key opens and closes the open case, only in plain play (once the tutorial has shown the HUD).
  useInventoryHotkey({
    open: inventoryOpen,
    canOpen: canOpenInterface && !bookOpen && !mapVisible && isTutorialHudUnlocked(tutorial.step),
    setOpen: setInventoryOpen,
  });

  const changePhase = useCallback((nextPhase: Phase) => {
    phaseRef.current = nextPhase;
    setPhase(nextPhase);
  }, []);

  // A transition only starts while the game is playable; while a fade or a
  // scene change is running nothing else can trigger.
  const startTransition = useCallback(
    (sceneId: SceneId, spawnName: string, caption?: string, captionDurationMs?: number) => {
      if (phaseRef.current !== "playing" || diagnosisRef.current !== null) {
        return;
      }

      pendingRef.current = {
        sceneId,
        spawnName,
        caption,
        captionDurationMs,
        ready: preloadSceneBackground(sceneId, chapterId),
      };
      changePhase("fading-out");
    },
    [changePhase, chapterId],
  );

  // A short fade that does not move the Doctor or change the scene: something
  // in the scene changes while the screen is black.
  const startStayFade = useCallback(
    (whileBlack: () => void) => {
      if (phaseRef.current !== "playing") {
        return;
      }

      pendingRef.current = {
        sceneId: world.sceneId,
        spawnName: world.spawnName,
        stay: true,
        whileBlack,
      };
      changePhase("fading-out");
    },
    [changePhase, world.sceneId, world.spawnName],
  );

  // Fast travel to the apothecary: only while plain exploration is available
  // (a pure rule), through the very same fade and the arrival of the street
  // door. It moves the Doctor and nothing else.
  // The day is over: the Doctor has said he should rest, and he has not gone home yet.
  const dayOver =
    claimedRewards.has(DAY_WIND_DOWN_FLAGS[chapterId] ?? "") &&
    isDayWindingDown(chapterId, patients, claimedRewards);
  const fastTravelAvailable = canFastTravel({
    sceneId: world.sceneId,
    phase,
    openingActive: interludeActive,
    tutorialStep: tutorial.step,
    dialogueActive: dialogue.active,
    bookOpen,
    mapVisible,
    storageOpen: storageOpen || openShop !== null || inventoryOpen,
    craftingOpen: craftingStation !== null,
    inNarrativeScene,
  });
  // Recharge: 120 s after each trip. `now` only ticks while the bar is filling.
  const [fastTravelReadyAt, setFastTravelReadyAt] = useState(0);
  const [fastTravelNow, setFastTravelNow] = useState(() => Date.now());
  useEffect(() => {
    if (fastTravelReadyAt <= Date.now()) return;
    const id = window.setInterval(() => {
      setFastTravelNow(Date.now());
      if (Date.now() >= fastTravelReadyAt) window.clearInterval(id);
    }, 200);
    return () => window.clearInterval(id);
  }, [fastTravelReadyAt]);
  const fastTravelFill = fastTravelProgress(fastTravelReadyAt, fastTravelNow);
  const handleFastTravel = useCallback(() => {
    if (!fastTravelAvailable || fastTravelProgress(fastTravelReadyAt, Date.now()) < 1) {
      return;
    }
    setFastTravelReadyAt(Date.now() + FAST_TRAVEL_COOLDOWN_MS);
    setFastTravelNow(Date.now());

    startTransition(
      FAST_TRAVEL_DESTINATION.sceneId,
      FAST_TRAVEL_DESTINATION.spawnName,
      fastTravelCopy[language].caption,
    );
  }, [fastTravelAvailable, fastTravelReadyAt, language, startTransition]);

  // Space where running is not allowed (interiors): the Doctor says why, one of
  // several lines, never the same twice running.
  const lastNoRunLineRef = useRef(-1);
  // Day 3: he has just worked at the table or the stove and has not yet remarked on his worn tools.
  const toolsNoticePendingRef = useRef(false);
  const handleRunBlocked = useCallback(() => {
    const count = noRunLines[language].length;
    let pick = Math.floor(Math.random() * count);
    if (pick === lastNoRunLineRef.current) pick = (pick + 1) % count;
    lastNoRunLineRef.current = pick;
    setPickupBark((current) => ({
      id: (current?.id ?? 0) + 1,
      text: noRunLines[language][pick],
    }));
  }, [language]);

  const showNotice = useCallback(
    (text: string) =>
      setNotice((current) => ({ id: (current?.id ?? 0) + 1, text })),
    [],
  );

  // Applies what a story interaction decided, all or nothing: every effect is
  // checked first and nothing changes if one cannot be done. Returns whether
  // it was applied.
  const applyStoryEffects = useCallback(
    (effects: readonly StoryEffect[]): boolean => {
      let nextInventory = inventoryRef.current;
      let nextPatients = patientsRef.current;
      let nextRewards = claimedRewardsRef.current;
      let nextCoins = coinsRef.current;
      const coinsBefore = coinsRef.current;
      let earned = 0;
      const obtained: { itemId: string; quantity: number }[] = [];

      for (const effect of effects) {
        if (effect.type === "give-item") {
          const added = addItem(nextInventory, effect.itemId, effect.quantity);

          if (!added) {
            return false;
          }

          nextInventory = added;
          obtained.push({ itemId: effect.itemId, quantity: effect.quantity });
        } else if (effect.type === "take-item") {
          const removed = removeItem(
            nextInventory,
            effect.itemId,
            effect.quantity,
          );

          if (!removed) {
            return false;
          }

          nextInventory = removed;
        } else if (effect.type === "grow-inventory") {
          nextInventory = growInventory(nextInventory, effect.slots);
        } else if (effect.type === "give-coins") {
          nextCoins = addCoins(nextCoins, effect.amount);
          earned += effect.amount;
        } else if (effect.type === "take-coins") {
          const paid = spendCoins(nextCoins, effect.amount);

          if (paid === null) {
            return false;
          }

          nextCoins = paid;
        } else if (effect.type === "claim-reward") {
          nextRewards = new Set([...nextRewards, effect.rewardId]);
        } else if (effect.type === "advance-patient") {
          nextPatients = advancePatient(
            nextPatients,
            effect.patientId,
            effect.to,
          );
        } else {
          const definition = getPatientDefinitions(nextRewards)[effect.patientId];
          const treated = treatPatient(nextPatients, definition, nextInventory);

          if (!treated) {
            return false;
          }

          nextPatients = treated.state;
          nextInventory = treated.inventory;

          // Patients pay once treated (Kilian's economy): a rule keyed by the
          // patient, so every conversation that treats one pays the same.
          const payment = getPatientPayment(effect.patientId);

          nextCoins = addCoins(nextCoins, payment);
          earned += payment;
        }
      }

      const recipesDiscovered = nextInventory !== inventoryRef.current && rememberRecipes(nextInventory);
      if (nextInventory !== inventoryRef.current) {
        inventoryRef.current = nextInventory;
        setInventory(nextInventory);
      }

      if (nextPatients !== patientsRef.current) {
        patientsRef.current = nextPatients;
        setPatients(nextPatients);
      }

      if (nextRewards !== claimedRewardsRef.current) {
        claimedRewardsRef.current = nextRewards;
        setClaimedRewards(nextRewards);
      }

      if (nextCoins !== coinsRef.current) {
        coinsRef.current = nextCoins;
        setCoins(nextCoins);
      }

      if (earned > 0) {
        showNotice(moneyCopy[language].received(earned));
      }

      // Money changing hands has its own sound; otherwise receiving an item does.
      if (nextCoins !== coinsBefore) playSound("ui.coins");
      else if (obtained.length > 0) playSound("ui.itemObtained");

      for (const { itemId, quantity } of obtained) {
        showNotice(
          formatObtainedNotice(
            language,
            getItemName(itemId, language),
            quantity,
          ) + (recipesDiscovered ? ` ${recipeDiscoveryCopy[language]}` : ""),
        );
      }

      return true;
    },
    [language, showNotice, rememberRecipes],
  );

  // The Buy button of a shop: pay, receive and remember, all or nothing.
  const handleBuy = useCallback(
    (shop: ShopDefinition, entry: ShopEntry) => {
      const copy = moneyCopy[language];

      if (!canAfford(coinsRef.current, entry.price)) {
        setShopMessage(copy.notEnough);
        return;
      }

      const applied = applyStoryEffects(
        buyEffects(claimedRewardsRef.current, shop, entry),
      );

      setShopMessage(applied ? copy.spent(entry.price) : copy.noRoom);
    },
    [language, applyStoryEffects],
  );

  // Dragging (or click, click) in the open case: the contents of one place go to another, or swap.
  const handleInventoryMove = useCallback((from: number, to: number) => {
    const next = moveSlot(inventoryRef.current, from, to);

    if (next === inventoryRef.current) return;

    inventoryRef.current = next;
    setInventory(next);
    playSound("ui.itemClickDrop");
  }, []);

  // Click on a stack in the storage interface: the whole stack goes to the
  // other side, or nothing moves and a short notice says why.
  const handleStorageTransfer = useCallback(
    (from: StorageSide, itemId: string, half: boolean) => {
      const toStorage = from === "inventory";
      const result = transferStack(
        toStorage ? inventoryRef.current : storageRef.current,
        toStorage ? storageRef.current : inventoryRef.current,
        itemId,
        half,
      );

      if (!result) {
        const copy = storageCopy[language];

        showNotice(toStorage ? copy.noRoomInStorage : copy.noRoomInInventory);
        return;
      }

      const nextInventory = toStorage ? result.source : result.destination;
      const nextStorage = toStorage ? result.destination : result.source;

      inventoryRef.current = nextInventory;
      storageRef.current = nextStorage;
      setInventory(nextInventory);
      setStorage(nextStorage);
      playSound("ui.itemClickDrop");
      if (!toStorage && rememberRecipes(nextInventory)) {
        showNotice(recipeDiscoveryCopy[language]);
      }
    },
    [language, showNotice, rememberRecipes],
  );

  // The scene only reports WHICH interaction was activated (and the decor
  // instance it belongs to); a data table turns the id into a conversation in
  // the current language. Nothing here knows what an interactionId means.
  const handleInteract = useCallback(
    (
      interactionId: string,
      source: { instanceId?: string; itemId?: string; quantity?: number },
    ) => {
      if (phaseRef.current !== "playing" || diagnosisRef.current !== null) {
        return;
      }

      // The bed: with the day's work done he goes to sleep (the day closes), otherwise he is not sleepy.
      if (interactionId === BED_INTERACTION_ID) {
        const ready =
          getNextChapterId(chapterId) !== null &&
          claimedRewardsRef.current.has(DAY_WIND_DOWN_FLAGS[chapterId] ?? "") &&
          isDayWindingDown(chapterId, patientsRef.current, claimedRewardsRef.current);
        if (ready) {
          setSleepRequested(true);
        } else {
          startDialogue(
            localizeConversation(
              {
                id: `${chapterId}.bed.notYet`,
                lines: [doctorThought(dayEndCopy.es.notYetSleepy, dayEndCopy.en.notYetSleepy)],
              },
              language,
              "doctor",
            ),
          );
        }
        return;
      }

      // The Doctor's Storage chest: open its interface.
      if (interactionId === STORAGE_INTERACTION_ID) {
        playSound("ui.chestOpen");
        setStorageOpen(true);
        return;
      }

      // A crafting station: open its interface.
      const station = CRAFT_STATION_BY_INTERACTION_ID[interactionId];

      if (station) {
        // Using the table or the stove is what the "two places" note asks for: it counts as read,
        // so it does not come back every time the interface is closed.
        if (tutorial.step === "botica") notifyTutorial("continue");
        // Day 3 (2026-11-18): the first time he works, his worn tools come up (said when he closes the table)
        if (chapterId === "chapter-3" && !claimedRewardsRef.current.has(TOOLS_NOTICED_ID)) {
          toolsNoticePendingRef.current = true;
        }
        setCraftingStation(station);
        return;
      }

      // A seller: open the buying interface.
      const shop = getShop(interactionId);

      if (shop) {
        setShopMessage(null);
        setOpenShop(shop);
        return;
      }

      // A NOTE (Day 3): picking it up makes the Doctor read it; nothing goes to the bag.
      if (source.itemId?.startsWith(NOTE_PREFIX) && source.instanceId) {
        const note = getNoteConversation(source.itemId);
        if (note) {
          setCollected((current) => markCollected(current, source.instanceId!));
          playSound("ui.pageTurn");
          startDialogue(localizeConversation(note, language, DOCTOR_SPEAKER));
        }
        return;
      }

      // A collectible: pick it up if it fits, otherwise leave it where it is.
      if (source.itemId && source.instanceId) {
        const quantity = source.quantity ?? 1;
        const next = canAddItem(inventoryRef.current, source.itemId)
          ? addItem(inventoryRef.current, source.itemId, quantity)
          : null;
        const copy = itemFeedbackCopy[language];
        const showNotice = (text: string) =>
          setNotice((current) => ({ id: (current?.id ?? 0) + 1, text }));

        if (next) {
          const recipesDiscovered = rememberRecipes(next);
          inventoryRef.current = next;
          setInventory(next);
          setCollected((current) => markCollected(current, source.instanceId!));
          playSound("ui.itemObtained");
          showNotice(
            formatObtainedNotice(
              language,
              getItemName(source.itemId, language),
              quantity,
            ) + (recipesDiscovered ? ` ${recipeDiscoveryCopy[language]}` : ""),
          );

          // A group (a branch of oranges) earns a remark; a single one does not.
          const bark =
            quantity > 1 ? collectBarkCopy[language][source.itemId] : undefined;

          if (bark) {
            setPickupBark((current) => ({
              id: (current?.id ?? 0) + 1,
              text: bark,
            }));
          }
        } else {
          showNotice(copy.inventoryFull);
          // the Doctor says it out loud, too
          setPickupBark((current) => ({
            id: (current?.id ?? 0) + 1,
            text: copy.inventoryFull,
          }));
        }

        return;
      }

      // Interactions whose result depends on the story and on what the Doctor
      // carries (the baker, the merchant's cloth, the river).
      const outcome = resolveStoryInteraction(
        interactionId,
        {
          patients: patientsRef.current,
          inventory: inventoryRef.current,
          claimedRewards: claimedRewardsRef.current,
          coins: coinsRef.current,
        },
        language,
        source.instanceId ?? "",
      );

      if (outcome && !outcome.conversation) {
        // Light interaction (the river): effects and a short notice, no dialogue.
        if (applyStoryEffects(outcome.effects)) {
          if (outcome.notice) {
            showNotice(outcome.notice);
          }
        } else {
          showNotice(itemFeedbackCopy[language].inventoryFull);
        }

        return;
      }

      if (outcome?.conversation && (outcome.effectsAtEnd || applyStoryEffects(outcome.effects))) {
        // effects deferred to the end of the conversation (the Witch's leech)
        pendingEffectsRef.current = outcome.effectsAtEnd ? outcome.effects : null;
        if (outcome.patientId) {
          examiningPatientRef.current = outcome.patientId;
        }

        afterDialogueRef.current =
          outcome.after === "go-to-examination"
            ? "go-to-examination"
            : outcome.after === "examine-in-place"
              ? "examination-finished"
              : null;
        startDialogue(outcome.conversation);
        return;
      }

      const conversation = resolveInteractionConversation(
        interactionId,
        language,
        source.instanceId ?? "",
        chapterId,
      );

      if (conversation) {
        startDialogue(conversation);
      }
    },
    [language, chapterId, startDialogue, applyStoryEffects, showNotice, rememberRecipes, tutorial.step, notifyTutorial],
  );

  // The notice only needs to disappear after a while.
  useEffect(() => {
    if (noticeId === undefined) {
      return;
    }

    const timeoutId = window.setTimeout(() => setNotice(null), ITEM_NOTICE_MS);

    return () => window.clearTimeout(timeoutId);
  }, [noticeId]);

  // The opening is over (it ended or was skipped): the Doctor's Room is
  // revealed and the tutorial begins.
  const finishOpening = useCallback(() => {
    setOpeningActive(false);
    notifyTutorial("intro-finished");
  }, [notifyTutorial]);

  // THE END OF DAY 1, derived from the cases and one claimed flag (see
  // patients/day1.ts). Everything reads the refs, never a stale render, so a
  // remount or a double effect cannot close the day twice.
  const claimFlag = useCallback((flag: string) => {
    const next = new Set([...claimedRewardsRef.current, flag]);

    claimedRewardsRef.current = next;
    setClaimedRewards(next);
  }, []);

  // Day 3 (2026-11-18): when he closes the work table or the stove for the first time, he remarks that his
  // tools are very worn (the blacksmith renews them once the day's cases are treated, see toolsRenewal.ts).
  useEffect(() => {
    if (craftingStation !== null || !toolsNoticePendingRef.current) return;
    toolsNoticePendingRef.current = false;
    claimFlag(TOOLS_NOTICED_ID);
    setPickupBark((current) => ({ id: (current?.id ?? 0) + 1, text: toolsNoticeCopy[language] }));
  }, [craftingStation, claimFlag, language]);

  // Day 3 (2026-11-18): the opening thought, once, the first time he is out of the Botica.
  const day3OpeningShownRef = useRef(false);
  useEffect(() => {
    if (chapterId !== "chapter-3" || day3OpeningShownRef.current || !leftBotica) return;
    if (DAY_END_SCENES.includes(world.sceneId) || !isPlaying) return;
    const id = window.setTimeout(() => {
      day3OpeningShownRef.current = true;
      setPickupBark((current) => ({ id: (current?.id ?? 0) + 1, text: day3OpeningCopy[language] }));
    }, 600);
    return () => window.clearTimeout(id);
  }, [chapterId, leftBotica, world.sceneId, isPlaying, language]);

  // AUTOSAVE (2026-11-18): when a new day begins (the chapter changes), the state is written once. Read through the
  // refs/state at that moment: the closing has already finished, so nothing is in the middle of a scene.
  const savedChapterRef = useRef(chapterId);
  useEffect(() => {
    if (savedChapterRef.current === chapterId) return;
    savedChapterRef.current = chapterId;
    if (!autosave) return;
    const saved = writeSave(
      createSave({
        chapterId,
        patients: patientsRef.current,
        claimedRewards: claimedRewardsRef.current,
        knownRecipeIds: knownRecipeIds,
        inventory: inventoryRef.current,
        storage: storageRef.current,
        collected,
        coins: coinsRef.current,
      }),
    );
    // a short notice once the new day has begun, so the player knows he can stop here (2026-11-20)
    // (no cleanup on purpose: a later change of these deps must not cancel the notice)
    if (saved) window.setTimeout(() => showNotice(saveCopy[language].saved), 2500);
  }, [chapterId, autosave, knownRecipeIds, collected, language, showNotice]);

  const witchCallUntilRef = useRef(0);
  const handleExit = useCallback(
    (exitName: string) => {
      const exit = WORLD_SCENES[world.sceneId].exits.find(
        (candidate) => candidate.name === exitName,
      );

      if (exit) {
        // The way out of the Doctor's room: shut until the tutorial allows it.
        if (world.sceneId === "doctor-room" && isRoomExitBlocked(tutorial.step)) {
          const lines = tutorialExitBlockedCopy[language];
          const text = lines[Math.floor(Math.random() * lines.length)];
          setPickupBark((current) => ({ id: (current?.id ?? 0) + 1, text }));
          return;
        }
        // Day 4: the door of the Witch's house stays shut until she has spoken to him outside; touching it makes her
        // call him over (a short dialogue, not more than once every few seconds while he stands on the zone).
        if (
          chapterId === "chapter-4" &&
          world.sceneId === DAY4_COTTAGE_SCENE &&
          exit.targetScene === DAY4_COTTAGE_DOOR_TARGET &&
          !claimedRewardsRef.current.has(WITCH_OUTSIDE_ID)
        ) {
          const now = Date.now();
          if (now >= witchCallUntilRef.current) {
            witchCallUntilRef.current = now + 7000;
            startDialogue(localizeConversation(witchDoorCall, language, WITCH_OUTSIDE_INSTANCE_ID));
          }
          return;
        }
        // A shut door (the Witch's house): a short notice, no transition.
        const locked = getLockedDoorNotice(world.sceneId, exit.targetScene, chapterId, language);
        if (locked) {
          showNotice(locked);
          return;
        }
        const showMessengerCaption =
          world.sceneId === "apothecary-interior" &&
          shouldShowMessengerCaption(
            chapterId,
            { sceneId: exit.targetScene, spawnName: exit.targetSpawn },
            claimedRewardsRef.current,
          );
        if (showMessengerCaption && phaseRef.current === "playing") {
          claimFlag(MESSENGER_CAPTION_ID);
        }
        startTransition(
          exit.targetScene,
          exit.targetSpawn,
          showMessengerCaption ? day2OpeningCopy[language].caption : undefined,
          showMessengerCaption ? 4000 : undefined,
        );
      }
    },
    [world.sceneId, chapterId, language, claimFlag, startTransition, showNotice, startDialogue, tutorial.step],
  );

  // The closing is ONE sequence: the narrative interlude over the supper
  // picture for Day 1 and the fireplace picture for Day 2 (its first line is
  // the caption about going home), and
  // while the picture covers the game the next chapter becomes the active one
  // and the Doctor wakes in the Doctor's Room. Nothing of Day 1 (inventory,
  // storage, recipes, cases, flags, collected things) is touched.
  const startNextChapter = useCallback(() => {
    // Every closing (Day 1, 2 and 3) leads to the next chapter (2026-11-12: Day 3
    // and Day 4 exist now).
    const nextChapterId = getNextChapterId(chapterId);

    if (nextChapterId === null || chapterAdvancedRef.current) {
      return;
    }

    chapterAdvancedRef.current = true;

    const start = getChapterStart(nextChapterId);

    pendingRef.current = null;
    setChapterId(nextChapterId);
    setWorld((current) => ({
      sceneId: start.sceneId,
      spawnName: start.spawnName,
      arrival: current.arrival + 1,
    }));
  }, [chapterId]);
  const finishClosing = useCallback(() => {
    // Covered already when the interlude ended early (Esc); harmless otherwise.
    startNextChapter();
    setClosingActive(false);
    // Day 4 is the last day: after its closing comes the end card.
    if (closingChapter === "chapter-4") setEndVisible(true);
  }, [startNextChapter, closingChapter]);
  const closingConversation = useMemo(
    () => localizeConversation(
      closingChapter === "chapter-4"
        ? day4Closing
        : closingChapter === "chapter-3" ? day3Closing : closingChapter === "chapter-2" ? day2Closing : day1Closing,
      language,
      DOCTOR_SPEAKER,
    ),
    [language, closingChapter],
  );

  // Real events for the tutorial: the Book was opened / closed, the Map was
  // actually shown.
  const bookWasOpenRef = useRef(false);

  useEffect(() => {
    if (bookOpen) {
      notifyTutorial("book-opened");
    } else if (bookWasOpenRef.current) {
      notifyTutorial("book-closed");
    }

    bookWasOpenRef.current = bookOpen;
  }, [bookOpen, notifyTutorial]);

  useEffect(() => {
    if (mapVisible) {
      playSound("ui.mapOpen");
      notifyTutorial("map-opened");
    }
  }, [mapVisible, notifyTutorial]);

  // The chest steps, from REAL state. Range: the interaction zone of the chest
  // is the one the [E] prompt is for (the scene already runs the proximity
  // test; only while the Doctor can act). Opened / closed: the Storage
  // interface itself. Flask: the carried inventory really holds it (a failed
  // transfer changes nothing, so it can never count).
  const tutorialStepNow = tutorial.step;

  useEffect(() => {
    if (!isPlaying) {
      return;
    }

    notifyTutorial(
      availableInteractionId === STORAGE_INTERACTION_ID
        ? "chest-in-range"
        : "chest-out-of-range",
    );
  }, [availableInteractionId, isPlaying, tutorialStepNow, notifyTutorial]);

  const storageWasOpenRef = useRef(false);

  useEffect(() => {
    if (storageOpen) {
      notifyTutorial("chest-opened");
    } else if (storageWasOpenRef.current) {
      notifyTutorial("storage-closed");
    }

    storageWasOpenRef.current = storageOpen;
  }, [storageOpen, notifyTutorial]);

  const carriesFlask = countItem(inventory, "empty-flask") > 0;

  useEffect(() => {
    if (carriesFlask) {
      notifyTutorial("flask-taken");
    }
  }, [carriesFlask, tutorialStepNow, notifyTutorial]);

  const handlePlayerMoved = useCallback(
    () => notifyTutorial("player-moved"),
    [notifyTutorial],
  );

  // The later steps, from REAL state: where the Doctor is, and whether he runs.
  const sceneIdNow = world.sceneId;
  useEffect(() => {
    if (!isPlaying) return;
    if (sceneIdNow === "apothecary-interior") notifyTutorial("botica-entered");
    // the street: an outdoor scene (the Doctor's room and the other interiors are painted
    // scenes too, but they are not "outside")
    if (isRunAllowed(sceneIdNow)) notifyTutorial("street-entered");
  }, [sceneIdNow, isPlaying, tutorialStepNow, notifyTutorial]);

  useEffect(() => {
    if (doctorRunning) notifyTutorial("run-started");
  }, [doctorRunning, notifyTutorial]);

  // The Book's cover is clicked / opened with Space: its own tutorial event.
  const [bookCoverOpen, setBookCoverOpen] = useState(false);
  if (!bookOpen && bookCoverOpen) setBookCoverOpen(false);
  const handleBookCoverOpened = useCallback(() => {
    setBookCoverOpen(true);
    notifyTutorial("book-cover-opened");
  }, [notifyTutorial]);
  // "Understood" (Enter or the button): it sounds like changing a tab of the book.
  const handleTutorialContinue = useCallback(() => {
    playSound("ui.bookTab");
    notifyTutorial("continue");
  }, [notifyTutorial]);

  // The patient flow of the baker's husband, driven by the end of each
  // conversation: the baker's invitation > fade to the bedroom > examination >
  // (Doctor's thoughts about what he still lacks) > fade back to the bakery.
  const finishExamination = useCallback(() => {
    const patientId = examiningPatientRef.current;
    const definition = getPatientDefinitions(claimedRewardsRef.current)[patientId];
    const inPlace = definition.examination === "in-place";
    // A case that was never announced is noticed by looking at him.
    const noticed = advancePatient(
      patientsRef.current,
      patientId,
      "discovered",
    );
    const examined = advancePatient(noticed, patientId, "examined");

    patientsRef.current = examined;
    setPatients(examined);
    const learned = new Set([...learnedRecipesRef.current, ...definition.revealsRecipeIds]);
    learnedRecipesRef.current = learned;
    setKnownRecipeIds(learned);

    // An in-place examination already said everything in its own conversation
    // and stays in the scene; the narrative one thinks out loud and goes back.
    const thoughts = inPlace
      ? null
      : buildMissingIngredientConversation(
          getPatientMissingIngredients(definition, inventoryRef.current),
          language,
        );

    if (thoughts) {
      afterDialogueRef.current = "leave-bedroom";
      startDialogue(thoughts);
    } else if (!inPlace) {
      startTransition("bakery-interior", "from-bakers-bedroom");
    } else if (patientId === TAVERN_PATIENT_ID && !claimedRewardsRef.current.has(BARTENDER_CALL_ID)) {
      // The bartender calls the Doctor over (she has heard he needs milk); once.
      claimFlag(BARTENDER_CALL_ID);
      startDialogue(localizeConversation(bartenderCall, language, BARTENDER_INSTANCE_ID));
    } else if (patientId === INJURED_MINER_ID && !claimedRewardsRef.current.has(INJURED_MINER_COAL_CALL_ID)) {
      // The miner points the Doctor to the quarry camp for coal; once.
      claimFlag(INJURED_MINER_COAL_CALL_ID);
      startDialogue(localizeConversation(injuredMinerCoalHint, language, INJURED_MINER_INSTANCE_ID));
    }
  }, [language, startDialogue, startTransition, claimFlag]);

  const beginDiagnosis = useCallback(() => {
    const patientId = examiningPatientRef.current;
    if (!DIAGNOSIS_SYMPTOMS[patientId]) { finishExamination(); return; }
    const noticed = advancePatient(patientsRef.current, patientId, "discovered");
    patientsRef.current = noticed;
    setPatients(noticed);
    updateDiagnosis({ patientId, stage: "choose" });
  }, [finishExamination, updateDiagnosis]);

  const chooseDiagnosis = useCallback((choice: string) => {
    const current = diagnosisRef.current;
    if (current?.stage !== "choose") return;
    const result = checkDiagnosis(current.patientId, choice);
    if (result === "invalid") return;
    const correct = result === "correct";
    updateDiagnosis({ ...current, stage: correct ? "confirm" : "review" });
    afterDialogueRef.current = correct ? "diagnosis-confirmed" : "diagnosis-retry";
    startDialogue(diagnosisConversation(current.patientId, language, correct));
  }, [language, startDialogue, updateDiagnosis]);

  const consultDiagnosis = useCallback(() => {
    const current = diagnosisRef.current;
    if (current?.stage !== "choose") return;
    updateDiagnosis({ ...current, stage: "book" });
    setBookOpen(true);
  }, [updateDiagnosis]);

  useEffect(() => {
    if (dialogue.active) {
      return;
    }

    // What a conversation hands over when it ends (see StoryOutcome.effectsAtEnd).
    const pendingEffects = pendingEffectsRef.current;
    pendingEffectsRef.current = null;
    if (pendingEffects && !applyStoryEffects(pendingEffects)) {
      showNotice(itemFeedbackCopy[language].inventoryFull);
    }

    const action = afterDialogueRef.current;

    afterDialogueRef.current = null;

    if (action === "go-to-examination") {
      startTransition("bakers-bedroom", "narrative");
    } else if (action === "examination-finished") {
      beginDiagnosis();
    } else if (action === "diagnosis-retry") {
      const current = diagnosisRef.current;
      if (current?.stage === "review") updateDiagnosis({ ...current, stage: "choose" });
    } else if (action === "diagnosis-confirmed") {
      if (diagnosisRef.current?.stage === "confirm") {
        updateDiagnosis(null);
        finishExamination();
      }
    } else if (action === "leave-bedroom") {
      startTransition("bakery-interior", "from-bakers-bedroom");
    } else if (action === "leave-messenger") {
      // The woman goes: a short fade, and her instance is out of the world
      // for the rest of the game (narrative flag, never the collected set).
      startStayFade(() => claimFlag(MESSENGER_LEFT_ID));
    }
  }, [
    dialogue.active,
    startTransition,
    finishExamination,
    beginDiagnosis,
    updateDiagnosis,
    startStayFade,
    claimFlag,
    applyStoryEffects,
    showNotice,
    language,
  ]);

  // The day closes by itself when the LAST case is done: only at a moment of
  // plain play, i.e. after the whole conversation of that treatment (its lines,
  // its goodbye and its effects) has closed, and never over a scripted step of
  // another flow or a fade. It is declared after the effect above so a flow
  // that just started a transition is seen here.
  // 1) The last case of the day is treated: the Doctor says he should rest (once). The fast
  //    travel goes off and the sign asks him to go to the Botica (see dayEnd.ts).
  useEffect(() => {
    if (
      isPlaying &&
      phaseRef.current === "playing" &&
      afterDialogueRef.current === null &&
      shouldAnnounceDayEnd(chapterId, patientsRef.current, claimedRewardsRef.current)
    ) {
      claimFlag(DAY_WIND_DOWN_FLAGS[chapterId]);
      const line = dayEndCopy.es.thoughts[chapterId];
      if (line) {
        startDialogue(
          localizeConversation(
            { id: `${chapterId}.dayEnd`, lines: [doctorThought(line, dayEndCopy.en.thoughts[chapterId])] },
            language,
            "doctor",
          ),
        );
      }
    }
  }, [chapterId, isPlaying, patients, claimedRewards, claimFlag, startDialogue, language]);

  // 2) When he steps into the Botica (or his room) after saying it, the day closes: the black
  //    veil and the closing of that day, then the next day (Days 1-3; Day 4 ends with the Witch).
  const closingChapterAvailable = getNextChapterId(chapterId) !== null;
  const dayCompletedIds: Record<string, string> = {
    "chapter-1": DAY1_COMPLETED_ID,
    "chapter-2": DAY2_COMPLETED_ID,
    "chapter-3": DAY3_COMPLETED_ID,
  };
  const sceneIdForClosing = world.sceneId;
  if (!leftBotica && !DAY_END_SCENES.includes(world.sceneId)) setLeftBotica(true);
  useLoopMusic("music.day1", chapterId === "chapter-1" && leftBotica && !closingActive);
  // Days 2, 3 and 4 have their own ambient track (files by Kilian, see soundManifest.ts)
  useLoopMusic("music.day2", chapterId === "chapter-2" && leftBotica && !closingActive);
  useLoopMusic("music.day3", chapterId === "chapter-3" && leftBotica && !closingActive);
  useLoopMusic("music.day4", chapterId === "chapter-4" && leftBotica && !closingActive);

  // The day closes when the Doctor sleeps (2026-11-16, Kilian): the sign sends him to his room, a
  // "Sleep" label floats over the bed and pressing E there closes the day (no modal). Until the bed
  // zone is painted in /dev/collisions, arriving in his room is enough.
  const bedZoneExists = getSceneInteractionZones("doctor-room").some((zone) => zone.interactionId === BED_INTERACTION_ID);
  const closeDayNow = () => {
    setSleepRequested(false);
    claimFlag(dayCompletedIds[chapterId]);
    setClosingChapter(chapterId);
    chapterAdvancedRef.current = false;
    setClosingActive(true);
  };
  useEffect(() => {
    if (
      isPlaying &&
      phaseRef.current === "playing" &&
      afterDialogueRef.current === null &&
      closingChapterAvailable &&
      shouldCloseDayNow(chapterId, patientsRef.current, claimedRewardsRef.current, "doctor-room") &&
      (sleepRequested || (!bedZoneExists && sceneIdForClosing === "doctor-room"))
    ) {
      closeDayNow();
    }
  }, [chapterId, isPlaying, patients, claimedRewards, closingChapterAvailable, sceneIdForClosing, sleepRequested, bedZoneExists]); // eslint-disable-line react-hooks/exhaustive-deps

  // The closing of Day 4 (the end of the game): once the Witch has spoken, when the
  // conversation is over.
  useEffect(() => {
    if (chapterId === "chapter-4" && isPlaying && phaseRef.current === "playing" &&
      afterDialogueRef.current === null && claimedRewardsRef.current.has(WITCH_FINAL_ID) &&
      !claimedRewardsRef.current.has(DAY4_COMPLETED_ID)) {
      claimFlag(DAY4_COMPLETED_ID);
      setClosingChapter("chapter-4");
      chapterAdvancedRef.current = false;
      setClosingActive(true);
    }
  }, [chapterId, isPlaying, claimedRewards, claimFlag]);

  // The end of the game (2026-11-20): from the Doctor writing in his book (the Day 4 closing) through the epilogue, until
  // the player leaves the end card.
  useLoopMusic("music.end", ((closingActive && closingChapter === "chapter-4") || endVisible) && !endLeaving, 1800);

  // THE OPENING ENCOUNTER OF DAY 2. It belongs to the arrival that follows the
  // Botica's street door: read once, when the transition is over and control is
  // back. If its data is not there (no placement or no approved text) it does
  // nothing, claims nothing and the arrival is simply forgotten. Declared after
  // the after-dialogue effect, like the closing, so a flow that just started a
  // transition is seen here.
  const messengerReady = isMessengerEncounterReady(chapterId);

  useEffect(() => {
    if (!isPlaying || phaseRef.current !== "playing") {
      return;
    }

    const arrival = arrivalRef.current;

    arrivalRef.current = null;

    if (
      afterDialogueRef.current === null &&
      MESSENGER_INSTANCE_ID !== null &&
      shouldStartMessengerEncounter({
        chapterId,
        arrival,
        claimedRewards: claimedRewardsRef.current,
        ready: messengerReady,
      })
    ) {
      claimFlag(MESSENGER_MET_ID);
      afterDialogueRef.current = "leave-messenger";
      startDialogue(
        localizeConversation(messengerOpening, language, MESSENGER_INSTANCE_ID),
      );
    }
  }, [
    isPlaying,
    chapterId,
    messengerReady,
    language,
    claimFlag,
    startDialogue,
  ]);

  // What the story keeps out of the world (the woman, once she has left).
  // Day 4 (2026-11-19): he wakes puzzled by a light and a noise (once, in the Doctor's room).
  useEffect(() => {
    if (chapterId !== "chapter-4" || world.sceneId !== "doctor-room" || !isPlaying) return;
    if (phaseRef.current !== "playing" || afterDialogueRef.current !== null || claimedRewardsRef.current.has(DAY4_WAKE_ID)) return;
    const id = window.setTimeout(() => {
      claimFlag(DAY4_WAKE_ID);
      startDialogue(localizeConversation(day4Wake, language, DOCTOR_SPEAKER));
    }, 900);
    return () => window.clearTimeout(id);
  }, [chapterId, world.sceneId, isPlaying, claimFlag, startDialogue, language]);

  // Day 4 (2026-11-19): the Witch outside her cottage leaves once she has asked him in (a fade, see below).
  const [day4WitchGone, setDay4WitchGone] = useState(false);
  const narrativeHiddenInstanceIds = useMemo(
    () => new Set([...getNarrativeHiddenInstanceIds(claimedRewards), ...getDay4HiddenInstanceIds(day4WitchGone)]),
    [claimedRewards, day4WitchGone],
  );
  useEffect(() => {
    if (chapterId !== "chapter-4" || day4WitchGone || !claimedRewards.has(WITCH_OUTSIDE_ID)) return;
    if (!isPlaying || phaseRef.current !== "playing" || afterDialogueRef.current !== null) return;
    // a short chime while she vanishes (an existing sound: the "recipe made" one, 2026-11-20)
    playSound("craft.recipeCrafted");
    startStayFade(() => setDay4WitchGone(true));
  }, [chapterId, day4WitchGone, claimedRewards, isPlaying, startStayFade]);

  // Once the fade into the bedroom is over, the examination starts (once).
  useEffect(() => {
    if (!inNarrativeScene) {
      examinationStartedRef.current = false;
      return;
    }

    if (phase !== "playing" || examinationStartedRef.current) {
      return;
    }

    const examination = getExaminationConversation(
      examiningPatientRef.current,
      language,
    );

    if (examination) {
      examinationStartedRef.current = true;
      afterDialogueRef.current = "examination-finished";
      startDialogue(examination);
    }
  }, [inNarrativeScene, phase, language, startDialogue]);

  useEffect(() => {
    if (phase === "fading-out") {
      let cancelled = false;
      const timeoutId = window.setTimeout(() => {
        const pending = pendingRef.current;

        // A fade that stays: the change happens under the black and the
        // scene, the arrival and the Doctor's place are left as they are.
        if (pending?.stay) {
          pendingRef.current = null;
          pending.whileBlack?.();
          changePhase("fading-in");
          return;
        }

        // A trip with a line waits on the black screen until it is read.
        if (pending?.caption) {
          setTravelCaption(pending.caption);
          changePhase("holding");
          return;
        }

        // The swap waits (still on black) until the destination's background is loaded and decoded;
        // when everything goes well it already is, so there is no extra pause.
        const ready = pending?.ready ? withTimeout(pending.ready, BACKGROUND_PRELOAD_TIMEOUT_MS) : Promise.resolve();

        void ready.then(() => {
          if (cancelled) return;

          pendingRef.current = null;

          if (!pending) {
            changePhase("playing");
            return;
          }

          arrivalRef.current = {
            sceneId: pending.sceneId,
            spawnName: pending.spawnName,
          };
          setWorld((current) => ({
            sceneId: pending.sceneId,
            spawnName: pending.spawnName,
            arrival: current.arrival + 1,
          }));
          changePhase("fading-in");
        });
      }, SCENE_FADE_MS + COVER_MARGIN_MS);

      return () => {
        cancelled = true;
        window.clearTimeout(timeoutId);
      };
    }

    if (phase === "holding") {
      let cancelled = false;
      const timeoutId = window.setTimeout(() => {
        const pending = pendingRef.current;

        setTravelCaption(null);

        const ready = pending?.ready ? withTimeout(pending.ready, BACKGROUND_PRELOAD_TIMEOUT_MS) : Promise.resolve();

        void ready.then(() => {
          if (cancelled) return;

          pendingRef.current = null;

          if (!pending) {
            changePhase("playing");
            return;
          }

          arrivalRef.current = {
            sceneId: pending.sceneId,
            spawnName: pending.spawnName,
          };
          setWorld((current) => ({
            sceneId: pending.sceneId,
            spawnName: pending.spawnName,
            arrival: current.arrival + 1,
          }));
          changePhase("fading-in");
        });
      }, pendingRef.current?.captionDurationMs ?? FAST_TRAVEL_CAPTION_MS);

      return () => {
        cancelled = true;
        window.clearTimeout(timeoutId);
      };
    }

    if (phase === "fading-in") {
      const timeoutId = window.setTimeout(() => {
        changePhase("playing");
      }, SCENE_FADE_MS);

      return () => {
        window.clearTimeout(timeoutId);
      };
    }
  }, [phase, changePhase]);

  // One bubble for every scene: anchored to whoever speaks, in the Doctor's
  // grey when the speaker is the Doctor.
  const renderDialogue = (context: SceneOverlayContext) => {
    if (!dialogue.line) {
      return null;
    }

    // A speaker that is not in the scene (e.g. the husband before he is placed)
    // speaks from the Doctor's anchor instead of silently vanishing.
    const anchor =
      context.getSpeakerAnchor(dialogue.line.speaker) ??
      context.getSpeakerAnchor(DOCTOR_SPEAKER);

    return anchor ? (
      <DialogueBubble
        anchorX={anchor.x}
        anchorY={anchor.y}
        placement={anchor.placement}
        frameWidth={context.frameWidth}
        frameHeight={context.frameHeight}
        visibleText={dialogue.visibleText}
        fullText={dialogue.fullText}
        isComplete={dialogue.isComplete}
        isDoctor={dialogue.line.speaker === DOCTOR_SPEAKER}
      />
    ) : null;
  };

  // The inventory bar lives in the scene overlay layer (the camera frame), next
  // to the dialogue bubble, so it is centred on the playable area. When it shows
  // is a pure rule (inventoryHudVisibility.ts).
  const inventoryHudVisible = isInventoryHudVisible({
    phase,
    openingActive: interludeActive,
    inNarrativeScene,
    tutorialDone: isTutorialHudUnlocked(tutorial.step),
    bookOpen,
    storageOpen: storageOpen || openShop !== null,
    craftingOpen: craftingStation !== null,
    mapVisible,
  });
  // A pick-up remark does not outlive plain play either.
  if (!isPlaying && pickupBark !== null) {
    setPickupBark(null);
  }

  const renderRunBark = (context: SceneOverlayContext) => {
    const anchor = context.getSpeakerAnchor(DOCTOR_SPEAKER);

    if (pickupBark && anchor) {
      return (
        <PlayerBark
          key={`pickup-${pickupBark.id}`}
          text={pickupBark.text}
          anchorX={anchor.x}
          anchorY={anchor.y}
          frameWidth={context.frameWidth}
          frameHeight={context.frameHeight}
          onDone={() => setPickupBark(null)}
        />
      );
    }

    return runBark.phraseIndex !== null && anchor ? (
      <PlayerBark
        key={runBark.phraseIndex}
        text={runBarkLines[language][runBark.phraseIndex]}
        anchorX={anchor.x}
        anchorY={anchor.y}
        frameWidth={context.frameWidth}
        frameHeight={context.frameHeight}
        onDone={runBark.dismiss}
      />
    ) : null;
  };
  // The errands panel's list: derived from the cases, never stored.
  const objectives = useMemo(
    () => getObjectives(patients, language, { chapterId, claimed: claimedRewards, inventory, storage }),
    [patients, language, chapterId, claimedRewards, inventory, storage],
  );
  // The size of the inventory bar and the coins in this scene (1 unless the scene sets its own).
  const hudScale = ("visual" in scene ? scene.visual.hudScale : undefined) ?? 1;
  const renderSceneOverlay = (context: SceneOverlayContext) => (
    <>
      {renderDialogue(context)}
      {renderRunBark(context)}
      {/* The fast travel chip lives INSIDE the game frame, in the picture (2026-11-16, Kilian), and glows
          while the tutorial is explaining it. */}
      {fastTravelAvailable ? (
        <FastTravelButton
          label={fastTravelCopy[language].label}
          onTravel={handleFastTravel}
          fill={fastTravelFill}
          glow={tutorialStepNow === "fast-travel"}
        />
      ) : null}
      {inventoryHudVisible && !inventoryOpen ? (
        <HudScale scale={hudScale} origin="bottom center">
          <BriefcaseChip
            language={language}
            keyLabel={keyLabel(bindings.inventory[0], language)}
            onOpen={() => setInventoryOpen(true)}
          />
        </HudScale>
      ) : null}
      {inventoryHudVisible ? (
        <HudScale scale={hudScale} origin="bottom right">
          <CoinHud coins={coins} language={language} />
        </HudScale>
      ) : null}
      {inventoryHudVisible ? (
        <ObjectivesPanel
          objectives={objectives}
          language={language}
          keyboardActive={isPlaying && !dialogue.active}
          open={objectivesOpen}
          onOpenChange={setObjectivesOpen}
          picked={objectivesPicked}
          onPickedChange={setObjectivesPicked}
          onOpenItem={(itemId) => {
            const target = bookTargetForItem(itemId, knownRecipeIds, language);
            if (!target || !canOpenInterface || bookOpen || mapVisible) return;
            setBookTarget(target);
            setBookOpen(true);
          }}
        />
      ) : null}
    </>
  );

  // The characters with news for the Doctor: derived from the cases (a case
  // that is only discovered still waits for its visit, a treated one may still
  // owe its thank-you).
  // 2026-11-27: which symbol (yellow / blue, ! / ?, with or without aura), see patients/attentionMarks.ts.
  const attentionMarks = useMemo(
    () => getAttentionMarks(patients, claimedRewards, inventory, chapterId),
    [patients, claimedRewards, inventory, chapterId],
  );

  // 2026-11-27: the first time (after the tutorial) a symbol is over somebody in the scene, a note explains them, once.
  const symbolOnScreen = useMemo(
    () =>
      attentionMarks.size > 0 &&
      (getComposition(world.sceneId, chapterId)?.instances.some((instance) => attentionMarks.has(instance.instanceId)) ?? false),
    [attentionMarks, world.sceneId, chapterId],
  );
  const [symbolsHintOpen, setSymbolsHintOpen] = useState(false);
  if (!symbolsHintOpen && symbolOnScreen && tutorial.step === "done" && isPlaying && !claimedRewards.has(SYMBOLS_HINT_FLAG)) {
    setSymbolsHintOpen(true);
  }
  const handleSymbolsHintContinue = useCallback(() => {
    playSound("ui.bookTab");
    setSymbolsHintOpen(false);
    claimFlag(SYMBOLS_HINT_FLAG);
  }, [claimFlag]);

  // What the known cases still need to be prepared; any other recipe is refused
  // in the crafting interface ("I don't need that right now").
  const activeTreatments = useMemo(
    () => [
      // (2026-11-16) what the DAY'S cases need, met or not yet: the cold cloth can be made before examining him
      ...getChapterTreatments(patients, getPatientDefinitions(claimedRewards), chapterId),
      // what the Doctor was asked for in a voluntary errand also counts as needed
      ...getActiveErrandNeeds(claimedRewards, chapterId),
    ],
    [patients, claimedRewards, chapterId],
  );
  const craftableOutputs = useMemo(
    () => getCraftingTargets(activeTreatments, inventory),
    [activeTreatments, inventory],
  );
  // Everything the day calls for, as if the Doctor carried nothing: tells "nobody needs that" apart from
  // "I already have as many as I need" in the crafting interface.
  const neededOutputs = useMemo(
    () => getCraftingTargets(activeTreatments, createEmptyInventory()),
    [activeTreatments],
  );

  // "!" over painted zones (not placed instances): today the baker's flour sack
  // in Day 2, once she has allowed it and flour is still missing.
  const attentionPoints = useMemo(
    () =>
      world.sceneId === FLOUR_SACK_MARK.sceneId &&
      shouldMarkFlourSack(patients, claimedRewards, inventory)
        ? [{ id: "chapter2-flour-sack-attention", x: FLOUR_SACK_MARK.x, y: FLOUR_SACK_MARK.y }]
        : [],
    [world.sceneId, patients, claimedRewards, inventory],
  );

  // "Sleep" over the bed once the day's work is done (only when the bed zone has been painted).
  const worldLabels = useMemo(() => {
    if (!dayOver || world.sceneId !== "doctor-room") return [];
    const bed = getSceneInteractionZones("doctor-room").find((zone) => zone.interactionId === BED_INTERACTION_ID);
    return bed ? [{ id: "bed-sleep", x: bed.x + bed.width / 2, y: bed.y - 4, text: dayEndCopy[language].sleep }] : [];
  }, [dayOver, world.sceneId, language]);

  // The hint of the current step. The interaction hint only shows while the
  // [E] prompt does; none shows over an open interface or a conversation.
  const tutorialStep = tutorial.step;
  // The Book steps only make sense with the Book open; if it is closed again
  // before they are done, the hint goes back to "open the book".
  const inBookStep =
    tutorialStep === "book-cover" ||
    tutorialStep === "book-page" ||
    tutorialStep === "book-preparations" ||
    tutorialStep === "book-ailments" ||
    tutorialStep === "book-patients" ||
    tutorialStep === "book-close";
  const hintStep =
    inBookStep && !bookOpen
      ? "book"
      : inBookStep && !bookCoverOpen
        ? "book-cover"
        : tutorialStep;
  // The Storage step is taught with the Storage open (and over it); the
  // "press E" step only while the chest's [E] prompt is showing.
  const hintOverStorage = storageOpen && tutorialStep === "take-flask";
  const hintOverBook = bookOpen && inBookStep;
  const hintCopy =
    hintStep === "goal" ||
    hintStep === "book" ||
    inBookStep ||
    hintStep === "map" ||
    hintStep === "move" ||
    hintStep === "chest-approach" ||
    hintStep === "bar" ||
    hintStep === "eye" ||
    hintStep === "exit-room" ||
    hintStep === "botica" ||
    hintStep === "exit-botica" ||
    hintStep === "fast-travel" ||
    hintStep === "run" ||
    (hintStep === "chest-interact" &&
      availableInteractionId === STORAGE_INTERACTION_ID) ||
    hintOverStorage
      ? tutorialCopy[language][hintStep as keyof (typeof tutorialCopy)["es"]]
      : null;
  const showHint =
    hintCopy !== null &&
    phase === "playing" &&
    !interludeActive &&
    !dialogue.active &&
    (!bookOpen || hintOverBook) &&
    !mapVisible &&
    craftingStation === null &&
    (!storageOpen || hintOverStorage) &&
    openShop === null &&
    !inNarrativeScene;

  return (
    <>
      {scene.kind === "interior" ? (
        <ApothecaryScene
          backgroundSrc={chapterId === NIGHT_CHAPTER_ID ? APOTHECARY_NIGHT_BACKGROUND : undefined}
          key={`${world.sceneId}-${world.arrival}`}
          spawn={spawn}
          input={input}
          isPlaying={isPlaying}
          exits={scene.exits}
          onExit={handleExit}
          renderOverlay={renderSceneOverlay}
          onPlayerMoved={handlePlayerMoved}
          onRunningChange={setDoctorRunning}
          onInteract={handleInteract}
          onInteractionAvailable={setAvailableInteractionId}
          promptLabelFor={promptLabelFor}
          onRunBlocked={handleRunBlocked}
          highlightInteractionIds={
            tutorial.step === "botica" ? CRAFT_STATION_INTERACTIONS : undefined
          }
          cooking={cooking}
        />
      ) : (
        <ExteriorScene
          key={`${world.sceneId}-${world.arrival}`}
          scene={scene}
          chapterId={chapterId}
          spawn={spawn}
          input={input}
          isPlaying={isPlaying}
          onExit={handleExit}
          onInteract={handleInteract}
          collectedInstanceIds={collected}
          hiddenInstanceIds={narrativeHiddenInstanceIds}
          attentionMarks={attentionMarks}
          attentionPoints={attentionPoints}
          worldLabels={worldLabels}
          renderOverlay={renderSceneOverlay}
          onPlayerMoved={handlePlayerMoved}
          onRunningChange={setDoctorRunning}
          onInteractionAvailable={setAvailableInteractionId}
          promptLabelFor={promptLabelFor}
          runDisabled={!isRunAllowed(world.sceneId)}
          onRunBlocked={handleRunBlocked}
        />
      )}
      {bookOpen ? (
        <BookOverlay
          context={{ language, patients, inventory, knownRecipeIds, storyFlags: claimedRewards, diagnosisPatientId: diagnosis?.patientId, chapterId, storage }}
          // While the tutorial teaches page turning, the book opens on a section
          // with several pages made of things the Doctor already knows
          // (PACIENTES has a single page at the start). INGREDIENTES, not
          // DOLENCIAS: its pages are plain descriptions, whereas the ailment
          // pages already spell out future treatments. Only the tab changes.
          initialTarget={bookTarget}
          initialSectionId={
            diagnosis !== null ? "ailments" : tutorialStep === "book" || tutorialStep === "book-cover" || tutorialStep === "book-page"
              ? "ingredients"
              : undefined
          }
          onOpened={handleBookCoverOpened}
          onPageChange={() => notifyTutorial("book-page-changed")}
          onSectionChange={(sectionId) => {
            if (sectionId === "preparations") notifyTutorial("book-section-preparations");
            else if (sectionId === "ailments") notifyTutorial("book-section-ailments");
            else if (sectionId === "patients") notifyTutorial("book-section-patients");
          }}
        />
      ) : null}
      {diagnosis?.stage === "choose" && !dialogue.active && !bookOpen ? (
        <DiagnosisOverlay patientId={diagnosis.patientId} language={language}
          onChoose={chooseDiagnosis} onConsult={consultDiagnosis} />
      ) : null}
      {mapVisible ? (
        <MapOverlay
          currentLocationId={SCENE_TO_MAP_LOCATION[world.sceneId]}
          language={language}
          markers={getMapMarkers(patients, claimedRewards, chapterId)}
        />
      ) : null}
      {craftingStation ? (
        <CraftingOverlay
          key={craftingStation}
          station={craftingStation}
          inventory={inventory}
          language={language}
          craftableOutputs={craftableOutputs}
          neededOutputs={neededOutputs}
          activeTreatments={activeTreatments}
          onOpenMortar={() => setCraftingStation("mortar")}
          onBackToTable={() => setCraftingStation("manual")}
          onOpenBoard={() => setCraftingStation("chop")}
          onBackToKitchen={() => setCraftingStation("fire")}
          onCookingChange={setCooking}
          knownRecipeIds={knownRecipeIds}
          onInventoryChange={(next) => {
            inventoryRef.current = next;
            setInventory(next);
            if (rememberRecipes(next)) showNotice(recipeDiscoveryCopy[language]);
          }}
          onAnalyzeSample={craftingStation === "manual" && canAnalyzeFarmerSample(patients, claimedRewards) ? () => {
            if (!canAnalyzeFarmerSample(patientsRef.current, claimedRewardsRef.current)) return;
            claimFlag(FARMER_ANALYSIS_ID);
            const learned = new Set([...learnedRecipesRef.current, ...FARMER_RECIPE_IDS]);
            learnedRecipesRef.current = learned;
            setKnownRecipeIds(learned);
            setCraftingStation(null);
            startDialogue(localizeConversation(farmerAnalysisResult, language, "doctor"));
          } : undefined}
          onClose={() => setCraftingStation(null)}
        />
      ) : null}
      {openShop ? (
        <ShopOverlay
          shop={shopForChapter(openShop, chapterId)}
          coins={coins}
          claimedRewards={claimedRewards}
          language={language}
          message={shopMessage}
          onBuy={(entry) => handleBuy(openShop, entry)}
          onClose={() => setOpenShop(null)}
        />
      ) : null}
      {inventoryOpen ? (
        <BriefcaseOverlay
          inventory={inventory}
          language={language}
          keyLabel={keyLabel(bindings.inventory[0], language)}
          onMove={handleInventoryMove}
          onClose={() => setInventoryOpen(false)}
        />
      ) : null}
      {storageOpen ? (
        <StorageOverlay
          storage={storage}
          inventory={inventory}
          language={language}
          onTransfer={handleStorageTransfer}
          onClose={() => setStorageOpen(false)}
        />
      ) : null}
      {showHint ? (
        <TutorialHint
          key={`${hintStep}-${language}`}
          copy={hintCopy}
          aboveOverlays={hintOverBook || hintOverStorage}
          // 2026-11-16 (Kilian): the Book and chest notes are centred (not at the left edge); the notes that point
          // at a door ("go down", "go out to the street") are at the top so they do not cover it
          placement={hintStep === "exit-room" || hintStep === "exit-botica" ? "top" : "bottom"}
          raised={isTutorialHudUnlocked(tutorialStep)}
          onContinue={ACK_STEPS.includes(tutorialStep) ? handleTutorialContinue : undefined}
          continueLabel={tutorialContinueCopy[language].label}
          language={language}
        />
      ) : null}
      {symbolsHintOpen && !showHint ? (
        <TutorialHint
          key={`symbols-${language}`}
          copy={symbolsHintCopy[language]}
          raised
          onContinue={handleSymbolsHintContinue}
          continueLabel={tutorialContinueCopy[language].label}
          language={language}
        />
      ) : null}
      {pauseOpen ? (
        <PauseMenu
          language={language}
          controlsOpen={controlsOpen}
          onResume={() => setPauseOpen(false)}
          onControls={() => setControlsOpen(true)}
          onQuit={onQuit}
          // 2026-11-27 (Kilian): save at any moment from the pause (the real game only; loading starts in the room)
          onSave={autosave ? () => writeSave(createSave({
            chapterId,
            patients: patientsRef.current,
            claimedRewards: claimedRewardsRef.current,
            knownRecipeIds,
            inventory: inventoryRef.current,
            storage: storageRef.current,
            collected,
            coins: coinsRef.current,
          })) : undefined}
        />
      ) : null}
      {controlsOpen ? (
        <ControlsPanel language={language} onClose={() => setControlsOpen(false)} />
      ) : null}
      {notice ? <ItemFeedback text={notice.text} /> : null}
      <CompendiumNotice context={{ language, patients, inventory, knownRecipeIds, storyFlags: claimedRewards, diagnosisPatientId: diagnosis?.patientId }} />
      {dayOver &&
      world.sceneId !== "doctor-room" &&
      !interludeActive &&
      phase === "playing" &&
      !inNarrativeScene ? (
        <DayEndSign
          text={dayEndCopy[language].sign}
          lines={(() => {
            const pending = pendingErrandsToday(chapterId, claimedRewards);
            const copy = dayEndCopy[language];
            return [copy.patientsDone, pending === 0 ? copy.errandsDone : copy.errandsPending(pending)];
          })()}
        />
      ) : null}
      {phase === "holding" && travelCaption ? (
        <TravelCaption text={travelCaption} />
      ) : null}
      <div
        className="title-screen-fade"
        data-scene={world.sceneId}
        data-phase={phase}
        style={{
          opacity: phase === "fading-out" || phase === "holding" ? 1 : 0,
          pointerEvents: isPlaying ? "none" : "auto",
          transitionDuration: `${SCENE_FADE_MS}ms`,
        }}
      />
      {endVisible ? (
        <EndCard
          language={language}
          onLeave={() => {
            setEndLeaving(true);
            window.setTimeout(() => window.location.reload(), 1900);
          }}
        />
      ) : null}
      {closingActive ? (
        <div className={dayClosingStyles.fadeIn}>
          <NarrativeInterlude
            illustration={closingChapter === "chapter-4"
              ? NARRATIVE_ILLUSTRATIONS["doctor-writing-night"]
              : closingChapter === "chapter-3"
              ? NARRATIVE_ILLUSTRATIONS["doctor-in-bed"]
              : closingChapter === "chapter-2"
                ? NARRATIVE_ILLUSTRATIONS["doctor-cooking"]
                : NARRATIVE_ILLUSTRATIONS["doctor-eating"]}
            conversation={closingConversation}
            language={language}
            onCovered={startNextChapter}
            onFinished={finishClosing}
            holdBlackMs={closingChapter === "chapter-4" ? 0 : DAY_CLOSING_EXTRA_BLACK_MS}
          />
        </div>
      ) : null}
      {openingActive && openingConversation && CHAPTER_START.opening ? (
        <NarrativeInterlude
          illustration={
            NARRATIVE_ILLUSTRATIONS[CHAPTER_START.opening.illustration]
          }
          conversation={openingConversation}
          language={language}
          onFinished={finishOpening}
        />
      ) : null}
    </>
  );
}
