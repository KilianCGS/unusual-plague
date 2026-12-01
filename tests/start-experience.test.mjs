// Start Experience V2: a new game begins with the Doctor-writing interlude, then
// the Doctor's Room, then the event-driven Tutorial V2. Pure state and data.
//   node tests/start-experience.test.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import Module, { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const ts = require("typescript");

const cache = new Map();
function load(file) {
  if (cache.has(file)) return cache.get(file).exports;
  const src = fs.readFileSync(file, "utf8");
  const js = ts.transpileModule(src, {
    compilerOptions: { module: "commonjs", target: "es2022" },
  }).outputText;
  const mod = new Module(file);
  mod.paths = Module._nodeModulePaths(root);
  cache.set(file, mod);
  mod.require = (id) => {
    if (id.startsWith(".")) {
      const base = path.resolve(path.dirname(file), id);
      for (const candidate of [base + ".ts", path.join(base, "index.ts")]) {
        if (fs.existsSync(candidate)) return load(candidate);
      }
      throw new Error(`Cannot resolve ${id} from ${file}`);
    }
    if (id.includes("useProtagonistController"))
      return { PROTAGONIST_FEET_HITBOX: {} };
    return require(id);
  };
  mod._compile(js, file);
  return mod.exports;
}
const at = (rel) => load(path.join(root, rel));

const { getChapterStart } = at("src/game/world/chapterStart.ts");
const { WORLD_SCENES } = at("src/game/world/worldScenes.ts");
const {
  doctorRoomRedesignColliders: doctorRoomColliders,
  doctorRoomRedesignTransitions: doctorRoomTransitions,
  doctorRoomRedesignSpawns: doctorRoomSpawns,
} = at("src/game/doctor-room/doctorRoomRedesignGeometry.ts");
const { rectsIntersect } = at("src/game/collision.ts");
const flow = at("src/game/narrative/interludeFlow.ts");
const { NARRATIVE_ILLUSTRATIONS } = at("src/game/narrative/illustrations.ts");
const { advanceTutorial, INITIAL_TUTORIAL_STEP } = at(
  "src/game/tutorial/tutorialFlow.ts",
);
const { tutorialCopy } = at("src/game/i18n/tutorial.ts");
const { narrativeCopy } = at("src/game/i18n/narrative.ts");
const { resolveChapterIntro } = at("src/game/dialogue/interactionDialogues.ts");
const { createChapter1Inventory, createChapter1Storage } = at(
  "src/game/inventory/initialInventory.ts",
);
const { transferStack, STORAGE_INTERACTION_ID, doctorRoomStorageInteractions } =
  at("src/game/storage/storage.ts");
const { getSceneInteractionZones } = at(
  "src/game/interactions/sceneInteractions.ts",
);
const { findAvailableInteraction } = at(
  "src/game/interactions/interactionZone.ts",
);
const inv = at("src/game/inventory/inventory.ts");
const { buildBookSections } = at("src/game/book/bookPages.ts");
const ch1 = at("src/game/patients/chapter1Patients.ts");

let passed = 0;
const test = (name, fn) => {
  fn();
  passed++;
  console.log("ok -", name);
};

const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const feet = ({ x, y }) => ({ x: x - 6, y: y - 19, width: 12, height: 12 });

test("a fresh Chapter 1 begins with the writing interlude, then the Doctor's Room", () => {
  const start = getChapterStart("chapter-1");
  assert.equal(start.sceneId, "doctor-room");
  assert.equal(start.spawnName, "chapter-start");
  assert.equal(start.opening.illustration, "doctor-writing");
  assert.throws(() => getChapterStart("no-such-chapter"));
  // the start scene and arrival really exist
  assert.ok(WORLD_SCENES[start.sceneId].arrivals[start.spawnName]);
  // nothing else in the game still claims to be "the" start
  assert.ok(
    !/START_SCENE|START_SPAWN/.test(read("src/game/world/GameWorld.tsx")),
  );
  assert.ok(
    !/START_SCENE|START_SPAWN/.test(read("src/game/world/worldScenes.ts")),
  );
});

test("the game starts at doctor-room-redesign-spawn-2 (236,263,south), clear of furniture and the exit; spawn-1 is the arrival from the Apothecary", () => {
  const arrival = WORLD_SCENES["doctor-room"].arrivals["chapter-start"];
  const spawn1 = doctorRoomSpawns.find(
    (s) => s.id === "doctor-room-redesign-spawn-2",
  );
  assert.deepEqual(arrival, { x: 236, y: 263, direction: "south" });
  assert.deepEqual(arrival, { x: spawn1.x, y: spawn1.y, direction: "south" });
  assert.equal(arrival.direction, "south");
  for (const collider of doctorRoomColliders) {
    assert.ok(
      !rectsIntersect(feet(arrival), collider),
      `touches ${collider.id}`,
    );
  }
  for (const zone of doctorRoomTransitions) {
    assert.ok(!rectsIntersect(feet(arrival), zone), "not on the exit");
  }
  // the walk-in arrival from the Apothecary and the exit are unchanged
  assert.deepEqual(
    WORLD_SCENES["doctor-room"].arrivals["from-apothecary-interior"],
    { x: 233, y: 366, direction: "north" },
  );
  assert.deepEqual(doctorRoomSpawns[0], {
    id: "doctor-room-redesign-spawn-1",
    x: 233,
    y: 366,
    direction: "north",
  });
  // the two are different spawns, not an alias
  assert.notDeepEqual(
    WORLD_SCENES["doctor-room"].arrivals["from-apothecary-interior"],
    arrival,
  );
  const exit = WORLD_SCENES["doctor-room"].exits[0];
  assert.equal(exit.targetScene, "apothecary-interior");
  assert.equal(exit.targetSpawn, "from-doctor-room");
  assert.ok(WORLD_SCENES["apothecary-interior"].arrivals["from-doctor-room"]);
});

test("leaving the Doctor's Room: the Doctor arrives in the Apothecary at the approved spot, facing SOUTH", () => {
  const { apothecaryMainZoneSpawns } = at(
    "src/game/apothecary/apothecaryMainZoneGeometry.ts",
  );
  const arrivals = WORLD_SCENES["apothecary-interior"].arrivals;
  // the new Botica: below the arch, where the Doctor comes down from his room
  const painted = apothecaryMainZoneSpawns.find(
    (spawn) => spawn.id === "apothecary-main-zone-spawn-2",
  );
  // the exit really leads to this arrival
  const exit = WORLD_SCENES["doctor-room"].exits[0];
  assert.equal(exit.targetScene, "apothecary-interior");
  assert.equal(arrivals[exit.targetSpawn], arrivals["from-doctor-room"]);
  // the hand-drawn spawn of the new Botica, facing south into the room
  assert.deepEqual(arrivals["from-doctor-room"], {
    x: 240,
    y: 100,
    direction: "south",
  });
  assert.equal(arrivals["from-doctor-room"].x, painted.x);
  assert.equal(arrivals["from-doctor-room"].y, painted.y);
  assert.equal(painted.direction, "south");
  // the other arrival: in front of the bottom exit
  assert.deepEqual(arrivals["from-apothecary-street"], {
    x: 240,
    y: 238,
    direction: "north",
  });
  // nothing in the scene overrides the arrival's facing
  assert.ok(
    read("src/game/apothecary/ApothecaryScene.tsx").includes(
      "initialDirection: spawn.direction",
    ),
  );
});

test("the opening uses writing, Day 1 closes at the fireplace and Day 2 closes over supper", () => {
  for (const [id, illustration] of Object.entries(NARRATIVE_ILLUSTRATIONS)) {
    const file = path.join(root, "public", illustration.src);
    assert.ok(fs.existsSync(file), id);
    const header = fs.readFileSync(file).subarray(0, 24);
    assert.equal(header.subarray(1, 4).toString(), "PNG");
    assert.equal(header.readUInt32BE(16), illustration.width, id);
    assert.equal(header.readUInt32BE(20), illustration.height, id);
  }
  // doctor-writing-night is the ending of Day 4 (a night grade of doctor-writing until painted)
  assert.deepEqual(Object.keys(NARRATIVE_ILLUSTRATIONS).sort(), [
    "doctor-cooking",
    "doctor-eating",
    "doctor-fireplace",
    "doctor-in-bed",
    "doctor-writing",
    "doctor-writing-night",
  ]);
  const gameWorld = read("src/game/world/GameWorld.tsx");
  // Supper closes Day 1 (the bridge into Day 2); the fireplace closes Day 2.
  // Chapter 1 still starts with writing.
  assert.match(gameWorld, /closingChapter === "chapter-2"\s*\? NARRATIVE_ILLUSTRATIONS\["doctor-cooking"\]\s*: NARRATIVE_ILLUSTRATIONS\["doctor-eating"\]/);
  assert.ok(
    !/doctor-eating|doctor-fireplace/.test(
      read("src/game/world/chapterStart.ts"),
    ),
  );
});

test("the opening monologue is the approved Chapter 1 intro, in both languages", () => {
  const es = resolveChapterIntro("chapter-1", "es");
  const en = resolveChapterIntro("chapter-1", "en");
  assert.equal(es.lines.length, 10);
  assert.equal(en.lines.length, 10);
  assert.equal(es.lines[0].text, "Otro día más. Y qué suerte tenerlo.");
  assert.ok(es.lines.some((l) => l.text.includes("frasco vacío")));
  assert.ok(en.lines.some((l) => l.text.toLowerCase().includes("flask")));
  for (const line of [...es.lines, ...en.lines]) assert.ok(line.text.trim());
  // the hints under the text are localized
  for (const lang of ["es", "en"]) {
    assert.ok(narrativeCopy[lang].continue && narrativeCopy[lang].skip);
  }
  assert.ok(narrativeCopy.es.skip.startsWith("Esc"));
});

test("interlude: the phases run fade-in > reading > fade-out > reveal > done", () => {
  let phase = flow.INITIAL_INTERLUDE_PHASE;
  assert.equal(phase, "fade-in");
  for (const [event, next] of [
    ["illustration-visible", "reading"],
    ["text-finished", "fade-out"],
    ["faded-out", "reveal"],
    ["revealed", "done"],
  ]) {
    phase = flow.advanceInterlude(phase, event);
    assert.equal(phase, next);
  }
  assert.equal(flow.advanceInterlude("done", "skip"), "done");
});

test("interlude: text cannot finish before it starts; Esc skips from fade-in or reading only, never twice", () => {
  assert.equal(flow.advanceInterlude("fade-in", "text-finished"), "fade-in");
  assert.equal(flow.advanceInterlude("fade-in", "skip"), "fade-out");
  assert.equal(flow.advanceInterlude("reading", "skip"), "fade-out");
  assert.equal(flow.canSkipInterlude("fade-in"), true);
  assert.equal(flow.canSkipInterlude("reading"), true);
  for (const phase of ["fade-out", "reveal", "done"]) {
    assert.equal(flow.canSkipInterlude(phase), false, phase);
    assert.equal(flow.advanceInterlude(phase, "skip"), phase, phase);
  }
  // a skipped interlude still ends in "done" (so the tutorial still starts)
  let phase = flow.advanceInterlude("reading", "skip");
  for (const event of ["faded-out", "revealed"])
    phase = flow.advanceInterlude(phase, event);
  assert.equal(phase, "done");
});

test("gameplay is blocked while the opening runs, and its end starts the tutorial", () => {
  const source = read("src/game/world/GameWorld.tsx");
  // both the controls and every interface check the opening
  const canOpen = source.slice(
    source.indexOf("const canOpenInterface ="),
    source.indexOf("const mapVisible"),
  );
  const playing = source.slice(
    source.indexOf("const isPlaying ="),
    source.indexOf("useBookHotkeys({"),
  );
  // (the opening and the closing of the day are both "interludes")
  assert.ok(
    source.includes("const interludeActive = openingActive || closingActive || endVisible;"),
  );
  assert.ok(canOpen.includes("!interludeActive"));
  assert.ok(playing.includes("!interludeActive"));
  assert.ok(source.includes('notifyTutorial("intro-finished")'));
  // the old world-space monologue is gone
  assert.ok(!/introPlayedRef|introActiveRef|INTRO_DELAY_MS/.test(source));
  // the tutorial waits for the opening
  assert.equal(INITIAL_TUTORIAL_STEP, "intro");
  assert.equal(advanceTutorial("intro", "book-opened"), "intro");
  assert.equal(advanceTutorial("intro", "player-moved"), "intro");
});

test("a new game: no Empty flask in the pocket, ONE in the Storage chest", () => {
  const pocket = createChapter1Inventory();
  const chest = createChapter1Storage();
  assert.equal(pocket.capacity, 15);
  assert.equal(chest.capacity, 10);
  assert.equal(inv.countItem(pocket, "empty-flask"), 0);
  assert.equal(inv.countOccupiedSlots(pocket), 0);
  // 2026-11-27 (Kilian): THREE flasks, one stack (one is filled per use of the river)
  assert.equal(inv.countItem(chest, "empty-flask"), 3);
  assert.equal(inv.countOccupiedSlots(chest), 1);
  // exactly three between the two (since 2026-11-27)
  assert.equal(
    inv.countItem(pocket, "empty-flask") + inv.countItem(chest, "empty-flask"),
    3,
  );
  // taking it is the normal transfer, nothing special
  const taken = transferStack(chest, pocket, "empty-flask");
  assert.equal(inv.countItem(taken.destination, "empty-flask"), 3);
  assert.equal(inv.countItem(taken.source, "empty-flask"), 0);
});

test("Tutorial V2: open book > page > tab > close > map > move > approach chest > open it > take flask > done", () => {
  const sequence = [
    ["intro-finished", "goal"],
    ["continue", "book"],
    ["book-opened", "book-cover"],
    ["book-cover-opened", "book-page"],
    ["book-page-changed", "book-preparations"],
    ["book-section-preparations", "book-ailments"],
    ["book-section-ailments", "book-patients"],
    ["book-section-patients", "book-close"],
    ["book-closed", "map"],
    ["map-opened", "move"],
    ["player-moved", "chest-approach"],
    ["chest-in-range", "chest-interact"],
    ["chest-opened", "take-flask"],
    ["flask-taken", "bar"],
    ["continue", "eye"],
    ["continue", "exit-room"],
    ["botica-entered", "botica"],
    ["continue", "exit-botica"],
    ["street-entered", "fast-travel"],
    ["continue", "run"],
    ["run-started", "done"],
  ];
  let step = INITIAL_TUTORIAL_STEP;
  for (const [event, next] of sequence) {
    step = advanceTutorial(step, event);
    assert.equal(step, next, event);
  }
  assert.equal(advanceTutorial("done", "book-opened"), "done");
});

test("running is taught when leaving the apothecary (its own step), not in the room", () => {
  assert.equal(tutorialCopy.es.move.body, "Echa un vistazo a tu habitación.");
  assert.equal(tutorialCopy.en.move.body, "Have a look around your room.");
  // the title still names the movement keys
  for (const lang of ["es", "en"]) {
    assert.deepEqual(
      tutorialCopy[lang].move.title.filter((p) => typeof p === "object"),
      [{ move: 0 }, { move: 1 }],
    );
    assert.deepEqual(Object.keys(tutorialCopy[lang]), [
      "goal",
      "book",
      "book-cover",
      "book-page",
      "book-preparations",
      "book-ailments",
      "book-patients",
      "book-close",
      "map",
      "move",
      "chest-approach",
      "chest-interact",
      "take-flask",
      "bar",
      "eye",
      "exit-room",
      "botica",
      "exit-botica",
      "fast-travel",
      "run",
    ]);
  }
  // moving is still the only thing "move" waits for: running is never required there
  assert.equal(advanceTutorial("move", "player-moved"), "chest-approach");
  assert.equal(advanceTutorial("move", "run-started"), "move");
  assert.equal(advanceTutorial("run", "run-started"), "done");
});

test("the Doctor is drawn ~40% larger in his room by a per-scene VISUAL scale only", () => {
  assert.equal(WORLD_SCENES["doctor-room"].visual.protagonistScale, 1.4);
  // no other scene changes size: the override is per sceneId, not global
  for (const [id, scene] of Object.entries(WORLD_SCENES)) {
    if (id !== "doctor-room") {
      assert.equal(scene.visual?.protagonistScale, undefined, id);
    }
  }
  // the scale reaches the sprite only as a CSS scale around the feet anchor
  const sprite = read("src/game/protagonist/ProtagonistSprite.tsx");
  assert.ok(sprite.includes('transformOrigin: "50% 100%"'));
  assert.ok(
    read("src/game/world/ExteriorScene.tsx").includes(
      "scale={scene.visual.protagonistScale}",
    ),
  );
  // physics never read it: hitbox, speed and collisions are unscaled
  for (const file of [
    "src/game/protagonist/useProtagonistController.ts",
    "src/game/collision.ts",
    "src/game/interactions/interactionZone.ts",
  ]) {
    assert.ok(!read(file).includes("protagonistScale"), file);
  }
});

test("opening the book is NOT enough: the page must really change, then the tab, then it must close", () => {
  assert.equal(advanceTutorial("book-page", "book-opened"), "book-page");
  assert.equal(advanceTutorial("book-cover", "book-page-changed"), "book-cover"); // the cover comes first
  assert.equal(advanceTutorial("book-page", "book-section-ailments"), "book-page"); // out of order
  assert.equal(advanceTutorial("book-page", "book-closed"), "book-page");
  assert.equal(advanceTutorial("book-page", "book-page-changed"), "book-preparations");
  assert.equal(advanceTutorial("book-preparations", "book-page-changed"), "book-preparations");
  assert.equal(advanceTutorial("book-preparations", "book-closed"), "book-preparations");
  // each section is asked for BY NAME: another tab does not count
  assert.equal(advanceTutorial("book-preparations", "book-section-ailments"), "book-preparations");
  assert.equal(advanceTutorial("book-preparations", "book-section-preparations"), "book-ailments");
  assert.equal(advanceTutorial("book-ailments", "book-section-ailments"), "book-patients");
  assert.equal(advanceTutorial("book-patients", "book-section-patients"), "book-close");
  assert.equal(advanceTutorial("book-close", "map-opened"), "book-close");
  assert.equal(advanceTutorial("book-close", "book-closed"), "map");
});

test("map and movement only count at their own step; the chest is only approached AFTER moving", () => {
  assert.equal(advanceTutorial("map", "player-moved"), "map");
  assert.equal(advanceTutorial("map", "map-opened"), "move");
  assert.equal(advanceTutorial("move", "chest-in-range"), "move");
  assert.equal(advanceTutorial("move", "player-moved"), "chest-approach");
  // unrelated movement does not skip the approach: only entering the chest's zone does
  assert.equal(
    advanceTutorial("chest-approach", "player-moved"),
    "chest-approach",
  );
  assert.equal(
    advanceTutorial("chest-approach", "chest-in-range"),
    "chest-interact",
  );
});

test("chest steps: a random E or another interaction cannot open it; only the chest's Storage counts", () => {
  // E presses and other interactions produce no tutorial event; only the
  // Storage opening does, and only at the right step
  assert.equal(
    advanceTutorial("chest-interact", "player-moved"),
    "chest-interact",
  );
  assert.equal(
    advanceTutorial("chest-approach", "chest-opened"),
    "chest-approach",
  );
  assert.equal(advanceTutorial("chest-interact", "chest-opened"), "take-flask");
  // walking away from the chest goes back to approaching it
  assert.equal(
    advanceTutorial("chest-interact", "chest-out-of-range"),
    "chest-approach",
  );
  assert.equal(
    advanceTutorial("chest-approach", "chest-in-range"),
    "chest-interact",
  );
});

test("merely opening the Storage, or closing it without the flask, does not finish the tutorial", () => {
  let step = advanceTutorial("chest-interact", "chest-opened");
  assert.equal(step, "take-flask"); // opening is NOT completion
  step = advanceTutorial(step, "storage-closed");
  assert.equal(step, "chest-interact"); // back to "open it"; Book/Map/movement are not repeated
  step = advanceTutorial(step, "chest-opened");
  assert.equal(step, "take-flask");
  assert.equal(advanceTutorial(step, "flask-taken"), "bar");
  // closing the Storage AFTER taking the flask changes nothing
  assert.equal(advanceTutorial("done", "storage-closed"), "done");
});

test("the flask is what counts: another item, a failed transfer or no change never completes it", () => {
  const chest = createChapter1Storage();
  const pocket = createChapter1Inventory();
  const carries = (inventory) => inv.countItem(inventory, "empty-flask") > 0;

  // another item moving does not give the flask
  const other = transferStack(inv.addItem(chest, "water", 2), pocket, "water");
  assert.equal(carries(other.destination), false);

  // a failed transfer (pocket full of OTHER things) leaves the pocket untouched
  const full = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l", "m", "n", "o"].reduce(
    (state, id) => inv.addItem(state, id, 1),
    pocket,
  );
  assert.equal(transferStack(chest, full, "empty-flask"), null);
  assert.equal(carries(full), false);

  // the real transfer is what completes it
  const taken = transferStack(chest, pocket, "empty-flask");
  assert.equal(carries(taken.destination), true);
  assert.equal(advanceTutorial("take-flask", "flask-taken"), "bar");

  // GameWorld derives that event from the carried inventory, not from the click
  const game = read("src/game/world/GameWorld.tsx");
  assert.ok(/countItem\(inventory, "empty-flask"\) > 0/.test(game));
  assert.ok(game.includes('notifyTutorial("flask-taken")'));
});

test("a flask taken before the tutorial got there finishes the chest steps (next: the inventory bar)", () => {
  for (const step of ["chest-approach", "chest-interact", "take-flask"]) {
    assert.equal(advanceTutorial(step, "flask-taken"), "bar", step);
  }
  for (const step of [
    "intro",
    "book",
    "book-page",
    "book-preparations",
    "book-ailments",
    "book-patients",
    "book-close",
    "map",
    "move",
  ]) {
    assert.equal(advanceTutorial(step, "flask-taken"), step, step);
  }
});

test("the chest: proximity comes from the real interaction zone; opening reports the Storage", () => {
  const [zone] = doctorRoomStorageInteractions;
  assert.equal(zone.interactionId, STORAGE_INTERACTION_ID);
  assert.deepEqual(getSceneInteractionZones("doctor-room"), [zone]);
  const zones = getSceneInteractionZones("doctor-room");
  // standing on the zone makes the interaction available; standing away does not
  const feetAt = (x, y) => ({ x: x - 6, y: y - 19, width: 12, height: 12 });
  const near = findAvailableInteraction(
    zones,
    feetAt(zone.x + 4, zone.y + 40),
    "west",
  );
  const far = findAvailableInteraction(zones, feetAt(236, 263), "south");
  assert.equal(near?.interactionId, "storage.doctor-room");
  assert.equal(far, null);
  const game = read("src/game/world/GameWorld.tsx");
  assert.ok(game.includes("availableInteractionId === STORAGE_INTERACTION_ID"));
  assert.ok(
    game.includes('"chest-in-range"') && game.includes('"chest-out-of-range"'),
  );
  assert.ok(
    game.includes('notifyTutorial("chest-opened")') &&
      game.includes('notifyTutorial("storage-closed")'),
  );
  // the scenes report WHICH interaction is available
  for (const file of [
    "src/game/world/ExteriorScene.tsx",
    "src/game/apothecary/ApothecaryScene.tsx",
  ]) {
    assert.ok(
      read(file).includes(
        "onInteractionAvailable?: (interactionId: string | null) => void;",
      ),
      file,
    );
  }
});

test("the take-flask hint is drawn over the open Storage; no other hint is", () => {
  const game = read("src/game/world/GameWorld.tsx");
  assert.ok(game.includes('storageOpen && tutorialStep === "take-flask"'));
  assert.ok(/\(!storageOpen \|\| hintOverStorage\)/.test(game));
  assert.ok(game.includes("aboveOverlays={hintOverBook || hintOverStorage}"));
});

test("movement is a real event: only reported when the Doctor really changed position", () => {
  const game = read("src/game/world/GameWorld.tsx");
  assert.ok(read("src/game/protagonist/usePlayerMoved.ts").length > 0);
  assert.ok(game.includes('notifyTutorial("player-moved")'));
  // the old generic "an interaction started" event is gone
  assert.ok(!game.includes("interaction-started"));
  assert.ok(
    !read("src/game/tutorial/tutorialFlow.ts").includes("interaction-started"),
  );
});

test("the Book edge case: Pacientes has one page at the start, so the tutorial opens it on a multi-page section the Doctor knows", () => {
  const sections = buildBookSections({
    language: "es",
    patients: ch1.CHAPTER1_INITIAL_PATIENTS,
    inventory: createChapter1Inventory(),
    knownRecipeIds: new Set(),
  });
  const bySection = Object.fromEntries(
    sections.map((s) => [s.id, s.spreads.length]),
  );
  assert.equal(bySection.patients, 1);
  assert.ok(bySection.ingredients > 1);
  assert.equal(sections[0].id, "patients"); // the default section is unchanged
  const game = read("src/game/world/GameWorld.tsx");
  assert.ok(
    /initialSectionId=\{[\s\S]*"ingredients"[\s\S]*undefined/.test(game),
  );
  // the book reports real navigation and supports the arrows it advertises
  const book = read("src/game/book/BookOverlay.tsx");
  assert.ok(book.includes("onPageChange") && book.includes("onSectionChange"));
  assert.ok(book.includes('"ArrowLeft"') && book.includes('"ArrowRight"'));
  assert.ok(game.includes('notifyTutorial("book-page-changed")'));
  assert.ok(game.includes('notifyTutorial("book-section-preparations")'));
  assert.ok(game.includes('notifyTutorial("book-section-ailments")'));
  assert.ok(game.includes('notifyTutorial("book-section-patients")'));
  assert.ok(game.includes('notifyTutorial("book-closed")'));
});

test("every tutorial hint exists in both languages and only names keys that do something", () => {
  for (const lang of ["es", "en"]) {
    for (const step of [
      "book",
      "book-page",
      "book-preparations",
      "book-ailments",
      "book-patients",
      "book-close",
      "map",
      "move",
      "chest-approach",
      "chest-interact",
      "take-flask",
    ]) {
      const copy = tutorialCopy[lang][step];
      assert.ok(
        copy && copy.title.length && copy.body.trim(),
        `${lang}/${step}`,
      );
    }
    const keys = (step) =>
      tutorialCopy[lang][step].title
        .filter((p) => typeof p === "object")
        .map((p) => p.key);
    assert.deepEqual(keys("book-page"), ["◄", "►"]);
    assert.deepEqual(keys("book-close"), [undefined, "Esc"]); // the book key is the player's own (action)
    assert.deepEqual(keys("chest-interact"), [undefined]); // the player's own interact key (action)
    // no hint advertises drag and drop
    for (const step of ["chest-approach", "chest-interact", "take-flask"]) {
      const text = JSON.stringify(tutorialCopy[lang][step]).toLowerCase();
      assert.ok(!/drag|arrastr/.test(text), `${lang}/${step}`);
    }
  }
});

test("starting the game unlocks nothing: only the baker's husband is known, no recipes, no other patient", () => {
  assert.deepEqual(Object.keys(ch1.CHAPTER1_INITIAL_PATIENTS), [
    ch1.BAKER_HUSBAND_ID,
  ]);
  assert.equal(
    ch1.CHAPTER1_INITIAL_PATIENTS[ch1.BAKER_HUSBAND_ID],
    "discovered",
  );
  // the tavern man exists as a case but starts HIDDEN (the bartender points him out)
  assert.deepEqual(Object.keys(ch1.CHAPTER1_PATIENTS), [
    ch1.BAKER_HUSBAND_ID,
    ch1.TAVERN_PATIENT_ID,
    ch1.INJURED_MINER_ID,
  ]);
  const game = read("src/game/world/GameWorld.tsx");
  assert.ok(
    /useState<ReadonlySet<string>>\(\s*new Set\(\)/.test(game),
    "no recipe is known at the start",
  );
});

console.log(`\n${passed} tests passed`);

test("the new Doctor's Room: exact hand-drawn geometry, the only runtime room, and the chest is reachable from the start", () => {
  const geo = at("src/game/doctor-room/doctorRoomRedesignGeometry.ts");
  assert.deepEqual(
    geo.doctorRoomRedesignColliders.map((c) => [c.x, c.y, c.width, c.height]),
    [
      [387, 13, 59, 212],
      [326, 9, 65, 138],
      [30, 17, 299, 151],
      [324, 155, 82, 41],
      [346, 187, 50, 31],
      [283, 373, 186, 51],
      [420, 225, 50, 178],
      [383, 267, 40, 96],
      [36, 303, 39, 68],
      [0, 373, 183, 57],
      [270, 379, 15, 49],
      [182, 383, 14, 45],
      [171, 168, 133, 15],
      [124, 168, 27, 23],
      [7, 168, 112, 129],
      [10, 295, 66, 9],
    ],
  );
  assert.deepEqual(geo.doctorRoomRedesignTransitions, [
    {
      id: "doctor-room-redesign-transition-1",
      x: 199,
      y: 392,
      width: 72,
      height: 39,
    },
  ]);
  // the lower exit still leads to the Apothecary
  const exit = WORLD_SCENES["doctor-room"].exits[0];
  assert.deepEqual(exit.zone, geo.doctorRoomRedesignTransitions[0]);
  assert.equal(exit.targetScene, "apothecary-interior");
  assert.equal(exit.targetSpawn, "from-doctor-room");
  // the world is the redesigned background, 1254x1254 asset pixels = 470x470 units
  const visual = WORLD_SCENES["doctor-room"].visual;
  assert.equal(visual.assetWidth * visual.logicalUnitsPerAssetPixel, 470.25);
  assert.equal(
    visual.backgroundSrc,
    "/game/areas/doctor-room/doctor-room-v2-background.png",
  );
  // old geometry and background are gone; no second runtime Doctor Room
  assert.ok(
    !fs.existsSync(
      path.join(root, "src/game/doctor-room/doctorRoomGeometry.ts"),
    ),
  );
  assert.ok(
    !fs.existsSync(
      path.join(
        root,
        "public/game/areas/doctor-room/doctor-room-background.png",
      ),
    ),
  );
  assert.deepEqual(
    Object.keys(WORLD_SCENES).filter((id) => /doctor-room/.test(id)),
    ["doctor-room"],
  );
  // BFS on a 1-unit grid: from the game start the feet reach the chest zone
  // and the exit, and from the Apothecary arrival too
  const [w, h] = [470, 470];
  const free = (x, y) => {
    const f = feet({ x, y });
    return (
      x >= 6 &&
      y >= 19 &&
      x <= w &&
      y <= h &&
      !geo.doctorRoomRedesignColliders.some((c) => rectsIntersect(f, c))
    );
  };
  const reach = (from) => {
    const seen = new Set([from.x + "," + from.y]);
    const queue = [[from.x, from.y]];
    while (queue.length) {
      const [x, y] = queue.pop();
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const k = x + dx + "," + (y + dy);
        if (!seen.has(k) && free(x + dx, y + dy)) {
          seen.add(k);
          queue.push([x + dx, y + dy]);
        }
      }
    }
    return seen;
  };
  const chest = doctorRoomStorageInteractions[0];
  for (const spawn of geo.doctorRoomRedesignSpawns) {
    const seen = reach(spawn);
    const inZone = (z) =>
      [...seen].some((k) => {
        const [x, y] = k.split(",").map(Number);
        return rectsIntersect(feet({ x, y }), z);
      });
    assert.ok(inZone(chest), spawn.id + " reaches the chest");
    assert.ok(
      inZone(geo.doctorRoomRedesignTransitions[0]),
      spawn.id + " reaches the exit",
    );
  }
});

// Regression (2026-11-13, found by the automated Day 1 run): the Doctor's room is a painted
// "exterior"-kind scene, so "street-entered" must NOT be derived from the scene kind: it
// skipped the botica steps straight to "run". It is derived from the no-run interiors list.
{
  const game = read("src/game/world/GameWorld.tsx");
  assert.ok(game.includes('if (isRunAllowed(sceneIdNow)) notifyTutorial("street-entered")'));
  assert.ok(!/kind === "exterior"\) notifyTutorial/.test(game));
  const noRun = read("src/game/world/worldNoRun.ts");
  assert.ok(noRun.includes('"doctor-room"') && noRun.includes('"apothecary-interior"'));
  console.log("ok - street-entered comes from the outdoor scenes, not the scene kind");
}

// 2026-12-01 (Kilian): Ctrl + click on a stack moves HALF of it between the case and the chest (rounded down, a single unit
// moves whole), and the overlay says so in a note to its right, in both languages.
{
  const chest = inv.addItem(inv.createEmptyInventory(10), "water", 5);
  const pocket = inv.createEmptyInventory(10);
  const half = transferStack(chest, pocket, "water", true);
  assert.equal(inv.countItem(half.source, "water"), 3);
  assert.equal(inv.countItem(half.destination, "water"), 2);
  const again = transferStack(half.source, half.destination, "water", true);
  assert.equal(inv.countItem(again.destination, "water"), 3); // merges into the stack already there, never a second slot
  const one = transferStack(inv.addItem(inv.createEmptyInventory(10), "water", 1), pocket, "water", true);
  assert.equal(inv.countItem(one.source, "water"), 0);
  assert.equal(inv.countItem(one.destination, "water"), 1);
  assert.equal(inv.countItem(transferStack(chest, pocket, "water").destination, "water"), 5); // without it: the whole stack
  const overlay = read("src/game/storage/StorageOverlay.tsx");
  assert.ok(overlay.includes("event.ctrlKey") && overlay.includes("data-storage-move-help"));
  const copy = read("src/game/i18n/storage.ts");
  assert.ok(copy.includes("Ctrl + clic: mueve la mitad.") && copy.includes("Ctrl + click: moves half of it."));
  console.log("ok - Ctrl + click moves half of a stack, with the note beside the panels");
}

