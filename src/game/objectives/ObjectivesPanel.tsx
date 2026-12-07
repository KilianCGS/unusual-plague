"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";

import { playSound } from "../audio/audioPlayer";
import { getBindings, useBindings } from "../controls/controlsStore";
import { keyLabel, matchesAction } from "../controls/keybindings";
import type { Language } from "../i18n/types";
import { EyeIcon } from "../ui/EyeToggle";
import { PIXEL_FONT_FAMILY } from "../ui/pixelFont";
import { objectivesCopy, type Objective } from "./objectives";
import styles from "./ObjectivesPanel.module.css";

// How long a finished errand stays on the list with its tick before it goes.
export const DONE_VISIBLE_MS = 6000;

// A small fold-out list at the top left of the game frame: one line per pending
// errand with an empty box, which gets a tick when it is done and then leaves
// by itself. R (or a click on the title) folds it. It owns no rules: the list
// comes from objectives.ts; this only draws and remembers what was just done.
export function ObjectivesPanel({
  objectives,
  language,
  keyboardActive,
  onOpenItem,
  open,
  onOpenChange,
  picked,
  onPickedChange,
}: {
  objectives: readonly Objective[];
  language: Language;
  // Whether the R key is listened to (only while the Doctor is walking about).
  keyboardActive: boolean;
  // 2026-12-01 (Kilian): a click on an ingredient or a preparation of a treatment opens the book on its page.
  onOpenItem?: (itemId: string) => void;
  // 2026-12-02 (Kilian): whether the list is unfolded and which patient's treatment is open live in the game, not here:
  // the panel is unmounted while a scene changes and must come back as the player left it.
  open: boolean;
  onOpenChange: (open: boolean) => void;
  picked: string | null | undefined;
  onPickedChange: (picked: string | null | undefined) => void;
}) {
  const copy = objectivesCopy[language];
  const toggleHint = `[${keyLabel(useBindings().objectives[0], language)}]`;
  // The errands that were open and have just been completed (shown ticked).
  const [justDone, setJustDone] = useState<readonly string[]>([]);
  const previousOpen = useRef<ReadonlySet<string> | null>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const openNow = new Set(objectives.filter((o) => !o.done).map((o) => o.id));
    const before = previousOpen.current;

    previousOpen.current = openNow;

    if (!before) {
      return;
    }

    // 2026-11-20 (Kilian): a soft sound when something NEW appears in the panel (a new errand, or the rumours of a new day).
    if ([...openNow].some((id) => !before.has(id))) {
      playSound("ui.bookTab");
    }

    const completed = objectives.filter((o) => o.done && before.has(o.id)).map((o) => o.id);

    if (completed.length === 0) {
      return;
    }

    setJustDone((current) => [...current, ...completed]);
    timers.current.push(
      window.setTimeout(
        () => setJustDone((current) => current.filter((id) => !completed.includes(id))),
        DONE_VISIBLE_MS,
      ),
    );
  }, [objectives]);

  useEffect(() => {
    const pending = timers.current;

    return () => pending.forEach((id) => window.clearTimeout(id));
  }, []);

  useEffect(() => {
    if (!keyboardActive) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (matchesAction(getBindings(), "objectives", event.key) && !event.repeat && !event.ctrlKey && !event.metaKey) {
        onOpenChange(!open);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [keyboardActive, open, onOpenChange]);

  const shown = objectives.filter((o) => !o.done || justDone.includes(o.id));
  // The patient whose treatment is unfolded: the first open one that has a treatment, until the player picks another
  // (a click on a patient's line) or folds it (a click on the same line).
  // A pick of an earlier day (that patient is gone) counts as no pick.
  const pickStands = picked === null || (picked !== undefined && shown.some((o) => o.id === picked));
  const unfolded = pickStands ? picked : shown.find((o) => o.treatment && !o.done)?.id ?? null;

  if (shown.length === 0) {
    return null;
  }

  return (
    <aside
      className={styles.panel}
      style={{ ["--ui-font" as string]: PIXEL_FONT_FAMILY } as CSSProperties}
      data-objectives-panel
    >
      <button
        type="button"
        className={styles.header}
        aria-expanded={open}
        onClick={() => onOpenChange(!open)}
      >
        <EyeIcon shown={open} />
        <span className={styles.title}>{copy.title}</span>
        <span className={styles.hint}>{open ? toggleHint : `${shown.length} ${toggleHint}`}</span>
      </button>
      {open ? (
        <ul className={styles.list}>
          {shown.map((objective) => (
            <li
              key={objective.id}
              // 2026-12-01 (Kilian): the active errand (the one unfolded) is written in bold.
              className={`${styles.item}${objective.done ? ` ${styles.done}` : ""}${unfolded === objective.id ? ` ${styles.active}` : ""}${objective.errand && !objective.done ? ` ${styles.errand}` : ""}`}
              data-objective={objective.id}
              data-done={objective.done}
            >
              <span className={styles.box} aria-hidden="true">
                {objective.done ? "✓" : ""}
              </span>
              {objective.treatment ? (
                <div className={styles.body}>
                  <button
                    type="button"
                    className={styles.toggle}
                    aria-expanded={unfolded === objective.id}
                    onClick={() => onPickedChange(unfolded === objective.id ? null : objective.id)}
                  >
                    <span className={styles.text}>{objective.text}</span>
                    <span className={styles.caret} aria-hidden="true">{unfolded === objective.id ? "▾" : "▸"}</span>
                  </button>
                  {unfolded === objective.id ? (
                    <div className={styles.treatment} data-objective-treatment>
                      <span className={styles.sub}>{copy.treatment}</span>
                      {objective.treatment.preparations.map((line) => (
                        <ItemLine key={line.itemId} itemId={line.itemId} have={line.have} onOpen={onOpenItem}>
                          {line.have ? "✓" : "□"} {line.name}{line.quantity > 1 ? ` ×${line.quantity}` : ""}
                        </ItemLine>
                      ))}
                      {objective.treatment.ingredients.length > 0 ? (
                        <>
                          <span className={styles.sub}>{copy.ingredients}</span>
                          {objective.treatment.ingredients.map((line) => (
                            <ItemLine key={line.itemId} itemId={line.itemId} have={line.have} onOpen={onOpenItem}>
                              {line.have ? "✓" : "✗"} {line.name} ×{line.quantity}
                            </ItemLine>
                          ))}
                        </>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              ) : objective.itemId && onOpenItem ? (
                // a story errand: its ingredient's page opens with a click (2026-12-01)
                <button type="button" className={`${styles.text} ${styles.lineLink}`} onClick={() => onOpenItem(objective.itemId!)}>
                  {objective.text}
                </button>
              ) : (
                <span className={styles.text}>{objective.text}</span>
              )}
            </li>
          ))}
        </ul>
      ) : null}
    </aside>
  );
}

// One ingredient or preparation of a treatment: a button that opens the book on its page when the game can do it.
function ItemLine({
  itemId,
  have,
  onOpen,
  children,
}: {
  itemId: string;
  have: boolean;
  onOpen?: (itemId: string) => void;
  children: ReactNode;
}) {
  if (!onOpen) {
    return (
      <span className={styles.line} data-have={have}>
        {children}
      </span>
    );
  }

  return (
    <button type="button" className={`${styles.line} ${styles.lineLink}`} data-have={have} onClick={() => onOpen(itemId)}>
      {children}
    </button>
  );
}
