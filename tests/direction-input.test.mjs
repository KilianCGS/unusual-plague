// The direction keys (2026-12-02): the most recently pressed held key wins; letting go of it hands control back to the
// older one. W and the up arrow are two keys of ONE direction: letting go of one must not stop the Doctor while the
// other is still down. Source-level, as the hook lives on window listeners.
//   node tests/direction-input.test.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const hook = fs.readFileSync(path.join(root, "src/game/protagonist/useDirectionInput.ts"), "utf8");
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log("ok -", name); };

test("the keys held per direction are counted by physical code, so a second key for the same direction keeps it", () => {
  assert.ok(hook.includes("heldKeysRef") && hook.includes("event.code || event.key"));
  assert.ok(/size > 0\)\s*\{\s*return;/.test(hook), "a keyup with another key of the direction still down returns early");
  assert.ok(hook.includes("heldKeysRef.current = createHeldKeys()"), "blur / unmount drop every held key");
});

test("no diagonal: the controller moves along ONE active direction (the last pressed one still held)", () => {
  const controller = fs.readFileSync(path.join(root, "src/game/protagonist/useProtagonistController.ts"), "utf8");
  assert.ok(controller.includes("[...priorityRef.current]") && controller.includes(".reverse()") && controller.includes(".find((direction) => pressedRef.current[direction])"));
});

console.log(`\n${passed} tests passed`);
