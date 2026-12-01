// The map (2026-11-26): opened with its key, the new engravings, and the yellow / blue symbols of what waits in each place.
//   node tests/map-markers.test.mjs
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
  const js = ts.transpileModule(fs.readFileSync(file, "utf8"), { compilerOptions: { module: "commonjs", target: "es2022" } }).outputText;
  const mod = new Module(file);
  mod.paths = Module._nodeModulePaths(root);
  cache.set(file, mod);
  mod.require = (id) => {
    if (id.startsWith(".")) {
      const base = path.resolve(path.dirname(file), id);
      for (const c of [base + ".ts", path.join(base, "index.ts")]) if (fs.existsSync(c)) return load(c);
      throw new Error(`Cannot resolve ${id} from ${file}`);
    }
    if (id.includes("useProtagonistController")) return { PROTAGONIST_FEET_HITBOX: {} };
    return require(id);
  };
  mod._compile(js, file);
  return mod.exports;
}
const at = (rel) => load(path.join(root, rel));

// 2026-12-01 (Kilian): the ingredients an examined patient still lacks are errands of their own in the objectives panel.
//   node tests/story-errands.test.mjs
const { getObjectives, INGREDIENT_SOURCES, STORY_ERRAND_PREFIX } = at("src/game/objectives/objectives.ts");
const inv = at("src/game/inventory/inventory.ts");
const { getRequiredIngredients } = at("src/game/crafting/needs.ts");
const { getPatientDefinitions } = at("src/game/patients/patientRegistry.ts");

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log("ok -", name); };
const empty = inv.createEmptyInventory(15);
const ctx = (inventory, chapterId = "chapter-2") => ({ chapterId, claimed: new Set(), inventory });
const stories = (list) => list.filter((o) => o.id.startsWith(STORY_ERRAND_PREFIX));

test("an examined patient's missing ingredients become one 'Get X: where' line each, in both languages", () => {
  const patients = { "chapter2-woodcutter": "examined" };
  const es = stories(getObjectives(patients, "es", ctx(empty)));
  const en = stories(getObjectives(patients, "en", ctx(empty)));
  assert.ok(es.length > 0 && es.length === en.length);
  for (const line of es) {
    assert.ok(line.itemId && line.text.startsWith("Conseguir "), line.text);
    assert.ok(line.text.includes(":"), `${line.itemId} has a place to look`);
  }
  for (const line of en) assert.ok(line.text.startsWith("Get "), line.text);
});

test("a patient not examined yet gives none; an ingredient already in the case stops being asked", () => {
  assert.equal(stories(getObjectives({ "chapter2-woodcutter": "discovered" }, "es", ctx(empty))).length, 0);
  assert.equal(stories(getObjectives({}, "es", ctx(empty))).length, 0);
  const patients = { "chapter2-woodcutter": "examined" };
  const need = getRequiredIngredients(getPatientDefinitions(new Set())["chapter2-woodcutter"].requiredTreatments, empty);
  let full = empty;
  for (const { itemId, quantity } of need) full = inv.addItem(full, itemId, quantity);
  assert.equal(stories(getObjectives(patients, "es", ctx(full))).length, 0);
});

test("every ingredient a day's cases can need has a place to look in the table, and the place can differ by day", () => {
  const defs = getPatientDefinitions(new Set());
  const { PATIENT_IDS_BY_CHAPTER } = at("src/game/patients/chapterPatients.ts");
  for (const ids of Object.values(PATIENT_IDS_BY_CHAPTER)) {
    for (const id of ids) {
      for (const { itemId } of getRequiredIngredients(defs[id].requiredTreatments, empty)) {
        assert.ok(INGREDIENT_SOURCES[itemId], `${itemId} has no source`);
      }
    }
  }
  assert.notEqual(INGREDIENT_SOURCES["medicinal-herb"].byChapter["chapter-1"].es, INGREDIENT_SOURCES["medicinal-herb"].any.es);
});

console.log(`${passed} tests passed`);
