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

// 2026-12-01 (Kilian): every person has a minimal body box the Doctor cannot walk over (npcFootprints in decorAssets.ts).
// Animals, ambient decor and the Decorator's own view are left as they were. And no box may close an entrance or an exit.
//   node tests/npc-body-colliders.test.mjs
const { getInstanceCollider, getDecorAsset, DECOR_ASSETS } = at("src/game/decor/decorAssets.ts");
const { getComposition } = at("src/game/compositions/index.ts");
const { WORLD_SCENES } = at("src/game/world/worldScenes.ts");

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log("ok -", name); };
const inside = (c, x, y) => x >= c.x && x <= c.x + c.width && y >= c.y && y <= c.y + c.height;
const person = (id) => ({ instanceId: "t", assetId: id, x: 100, y: 200, scale: 1, flipX: false, colliderEnabled: false, zOffset: 0 });

test("every person gets a small box at his feet, even with the collider switched off; animals and decor get none", () => {
  const people = DECOR_ASSETS.filter((a) => a.category === "people");
  assert.ok(people.length > 50);
  for (const asset of people) {
    const box = getInstanceCollider(person(asset.id), asset);
    assert.ok(box, asset.id);
    assert.ok(box.width >= 4 && box.width <= 100 && box.height >= 6 && box.height <= 22, `${asset.id} ${box.width}x${box.height}`);
    assert.ok(box.y + box.height <= 200 + 4, `${asset.id} ends at his feet`);
  }
  for (const asset of DECOR_ASSETS.filter((a) => a.category !== "people")) {
    if (!asset.defaultCollider) assert.equal(getInstanceCollider({ ...person(asset.id), assetId: asset.id }, asset), null, asset.id);
  }
});

test("a collider placed by hand still wins, and the Decorator's own view (ignoreEnabled) shows only what was authored", () => {
  const withManual = DECOR_ASSETS.find((a) => a.category === "people" && a.defaultCollider);
  const on = getInstanceCollider({ ...person(withManual.id), colliderEnabled: true }, withManual);
  assert.equal(on.width, withManual.defaultCollider.width);
  const without = DECOR_ASSETS.find((a) => a.category === "people" && !a.defaultCollider);
  assert.equal(getInstanceCollider(person(without.id), without, true), null);
});

test("no body box covers a place where the Doctor arrives or the middle of an exit, in any scene of any day", () => {
  for (const [sceneId, scene] of Object.entries(WORLD_SCENES)) {
    for (const chapter of ["chapter-1", "chapter-2", "chapter-3", "chapter-4"]) {
      const bodies = (getComposition(sceneId, chapter)?.instances ?? [])
        .filter((i) => getDecorAsset(i.assetId)?.category === "people")
        .map((i) => ({ id: i.instanceId, box: getInstanceCollider(i, getDecorAsset(i.assetId)) }))
        .filter((b) => b.box);
      for (const [name, spawn] of Object.entries(scene.arrivals ?? {})) {
        for (const b of bodies) assert.ok(!inside(b.box, spawn.x, spawn.y), `${sceneId}/${chapter}: ${b.id} covers the arrival ${name}`);
      }
      for (const exit of scene.exits ?? []) {
        const cx = exit.zone.x + exit.zone.width / 2, cy = exit.zone.y + exit.zone.height / 2;
        for (const b of bodies) assert.ok(!inside(b.box, cx, cy), `${sceneId}/${chapter}: ${b.id} covers the exit ${exit.name}`);
      }
    }
  }
});

console.log(`${passed} tests passed`);
