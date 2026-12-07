"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { MutableRefObject } from "react";

import { getBindings } from "../controls/controlsStore";
import { matchesAction, type Bindings } from "../controls/keybindings";
import { createRunInput, type RunInput } from "./runInput";

export type Direction = "north" | "south" | "east" | "west";

// Physical state of the direction keys plus their press order (the most
// recently pressed held key wins). It knows nothing about scenes, fades,
// transitions or collisions.
export type DirectionInputHandle = {
  pressedRef: MutableRefObject<Record<Direction, boolean>>;
  priorityRef: MutableRefObject<Direction[]>;
  // The run key (Space), see runInput.ts. The protagonist controller reports
  // its `inputEnabled` to it. Optional: a handle without it (the editor's)
  // just never runs.
  run?: RunInput;
};

// The direction a key moves the Doctor in, by the player's bindings (null = none).
function directionOfKey(bindings: Bindings, key: string): Direction | null {
  if (matchesAction(bindings, "up", key)) return "north";
  if (matchesAction(bindings, "down", key)) return "south";
  if (matchesAction(bindings, "left", key)) return "west";
  if (matchesAction(bindings, "right", key)) return "east";
  return null;
}

function createPressedState(): Record<Direction, boolean> {
  return { north: false, south: false, east: false, west: false };
}

function createHeldKeys(): Record<Direction, Set<string>> {
  return { north: new Set(), south: new Set(), east: new Set(), west: new Set() };
}

// Registers the keyboard listeners once for as long as the caller stays
// mounted. Whoever owns the handle decides how long the input lives: a scene
// that is remounted keeps the keys that are still physically held as long as
// the handle is owned by a parent that outlives it.
// `listen: false` returns an idle handle (used when an external handle is
// supplied instead).
export function useDirectionInput({
  listen = true,
} = {}): DirectionInputHandle {
  const pressedRef = useRef<Record<Direction, boolean>>(createPressedState());
  const priorityRef = useRef<Direction[]>([]);
  // 2026-12-02: the keys held per direction (by physical code: Shift changes `key` between down and up). Two keys can mean the same direction (W and the up arrow): letting go of
  // one must not stop the Doctor while the other is still down.
  const heldKeysRef = useRef<Record<Direction, Set<string>>>(createHeldKeys());
  const [run] = useState(createRunInput);
  const handle = useMemo(() => ({ pressedRef, priorityRef, run }), [run]);

  useEffect(() => {
    if (!listen) {
      return;
    }

    function releaseAll() {
      pressedRef.current = createPressedState();
      priorityRef.current = [];
      heldKeysRef.current = createHeldKeys();
      run.reset();
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (matchesAction(getBindings(), "run", event.key)) {
        // Only while the game takes input: dialogues, books and the other
        // interfaces keep Space for themselves, with their own handlers.
        if (run.keyDown(event.repeat)) {
          event.preventDefault();
        }

        return;
      }

      const direction = directionOfKey(getBindings(), event.key);

      if (!direction) {
        return;
      }

      event.preventDefault();
      heldKeysRef.current[direction].add(event.code || event.key);
      pressedRef.current[direction] = true;
      priorityRef.current = [
        ...priorityRef.current.filter(
          (activeDirection) => activeDirection !== direction,
        ),
        direction,
      ];
    }

    function handleKeyUp(event: KeyboardEvent) {
      if (matchesAction(getBindings(), "run", event.key)) {
        run.keyUp();
        return;
      }

      const direction = directionOfKey(getBindings(), event.key);

      if (!direction) {
        return;
      }

      event.preventDefault();
      heldKeysRef.current[direction].delete(event.code || event.key);

      // Another key of the same direction is still down: the direction stays.
      if (heldKeysRef.current[direction].size > 0) {
        return;
      }

      pressedRef.current[direction] = false;
      priorityRef.current = priorityRef.current.filter(
        (activeDirection) => activeDirection !== direction,
      );
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    // A key released while the window is not focused never sends a keyup:
    // drop every key so none stays stuck.
    window.addEventListener("blur", releaseAll);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", releaseAll);
      releaseAll();
    };
  }, [run, listen]);

  return handle;
}
