"use client";

import { useEffect, useState } from "react";

import { playSound } from "../audio/audioPlayer";
import { PIXEL_FONT_FAMILY } from "../ui/pixelFont";
import { bookCopy } from "../i18n/book";
import {
  BOOK_HEIGHT,
  BOOK_WIDTH,
  buildBookSections,
  type BookSpread,
  type BookTarget,
} from "./bookPages";
import { PREPARATION_INDEX_ID, type BookContext } from "./dynamicPages";
import styles from "./BookOverlay.module.css";
import { useFitScale } from "./useFitScale";

// BOOK SHELL: the physical book, its tabs, the page-turn arrows, the dimmed
// backdrop and the scale. SECTION CONTENT lives in bookPages.ts: each section
// decides what its spreads contain; the shell only draws them.

// The tabs stick out above the book, so the stage is taller than the art.
const BOOK_TOP = 36;
const STAGE_HEIGHT = BOOK_TOP + BOOK_HEIGHT;
// Fraction of the window the stage may occupy. V1 used 0.85; the book is now
// ~25% smaller (0.85 * 0.75).
const VIEWPORT_FRACTION = 0.68;

const TAB_WIDTH = 140;
const TAB_GAP = 10;
// The book always has four tabs (PACIENTES, DOLENCIAS, INGREDIENTES, PREPARADOS).
const TAB_COUNT = 4;
const TAB_GROUP_WIDTH = TAB_COUNT * TAB_WIDTH + (TAB_COUNT - 1) * TAB_GAP;
// Centered as a group over the book (not stretched across it).
const TABS_LEFT = (BOOK_WIDTH - TAB_GROUP_WIDTH) / 2;

// Screen-space Compendium. The parent mounts it only while open, so every
// opening starts from the cover (the book is a physical object: it does not
// remember its page). It lays out a fixed 688x406 stage in book pixels and
// scales that whole stage, so nothing inside depends on the viewport and
// nothing deforms. The page-turn arrows sit OUTSIDE the book art, beside it.
// What the PACIENTES / PREPARADOS pages need to draw themselves. Without it
// (the /dev/book preview) the book shows the empty state in Spanish.
const EMPTY_CONTEXT: BookContext = {
  language: "es",
  patients: {},
  inventory: { capacity: 0, slots: [] },
  knownRecipeIds: new Set(),
};

export function BookOverlay({
  context = EMPTY_CONTEXT,
  initialSectionId,
  initialTarget,
  onOpened,
  onPageChange,
  onSectionChange,
}: {
  context?: BookContext;
  // The section the book opens on (default: the first one, PACIENTES).
  initialSectionId?: string;
  // 2026-12-01: open straight on this page, the cover already open (a click on an item in the objectives panel).
  initialTarget?: BookTarget | null;
  // REPORT real navigation, nothing else: a page was turned / another section
  // was chosen. The owner (the tutorial) decides what that means.
  onPageChange?: () => void;
  onSectionChange?: (sectionId: string) => void;
  // The cover was opened (click or Space / Enter).
  onOpened?: () => void;
}) {
  const copy = bookCopy[context.language];
  const sections = buildBookSections(context);
  const scale = useFitScale(BOOK_WIDTH, STAGE_HEIGHT, VIEWPORT_FRACTION);
  const target = (() => {
    if (!initialTarget) return null;
    const section = sections.findIndex(({ id }) => id === initialTarget.sectionId);
    const spread = section < 0 ? -1 : sections[section].spreads.findIndex(({ id }) => id === initialTarget.spreadId);
    return spread < 0 ? null : { section, spread };
  })();
  const [isOpen, setIsOpenState] = useState(target !== null);
  const setIsOpen = (value: boolean) => {
    if (value && !isOpen) {
      // opening the cover into the pages sounds like turning a page too
      playSound("ui.pageTurn");
      onOpened?.();
    }
    setIsOpenState(value);
  };
  const [sectionIndex, setSectionIndex] = useState(() =>
    target?.section ??
    Math.max(
      0,
      sections.findIndex(({ id }) => id === initialSectionId),
    ),
  );
  const [spreadIndex, setSpreadIndex] = useState(target?.spread ?? 0);
  // 2026-11-27: the patient's page a recipe was opened from (its section and spread), for "← Patient"; any other
  // change of tab forgets it.
  const [returnTo, setReturnTo] = useState<{ section: number; spread: number } | null>(null);

  // Opening the book sounds like turning a page (the same sound).
  useEffect(() => {
    playSound("ui.pageTurn");
  }, []);

  const section = sections[sectionIndex];
  const spread = section.spreads[spreadIndex];
  const hasPrevious = spreadIndex > 0;
  const hasNext = spreadIndex < section.spreads.length - 1;

  function selectSection(index: number) {
    if (index !== sectionIndex) {
      onSectionChange?.(sections[index].id);
    }

    if (index !== sectionIndex) playSound("ui.bookTab");
    setSectionIndex(index);
    setSpreadIndex(0);
    setReturnTo(null);
  }

  function turnPage(delta: -1 | 1) {
    const next = spreadIndex + delta;

    if (next < 0 || next >= section.spreads.length) {
      return;
    }

    setSpreadIndex(next);
    playSound("ui.pageTurn");
    onPageChange?.();
  }

  // Keyboard: Space / Enter open the cover; Left / Right turn the pages of an
  // open book. (World movement is blocked while the book is up.)
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (!isOpen) {
        if (event.code === "Space" || event.code === "Enter") {
          event.preventDefault();

          if (!event.repeat) {
            setIsOpen(true);
          }
        }

        return;
      }

      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        turnPage(event.key === "ArrowLeft" ? -1 : 1);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  return (
    <div
      className={styles.backdrop}
      style={{ ["--ui-font" as string]: PIXEL_FONT_FAMILY }}
      data-book-overlay
    >
      <div
        className={styles.frame}
        style={{ width: BOOK_WIDTH * scale, height: STAGE_HEIGHT * scale }}
      >
        <div
          className={styles.stage}
          style={{
            width: BOOK_WIDTH,
            height: STAGE_HEIGHT,
            transform: `scale(${scale})`,
            ["--book-top" as string]: `${BOOK_TOP}px`,
            ["--book-height" as string]: `${BOOK_HEIGHT}px`,
          }}
        >
          {isOpen ? (
            <>
              <SpreadView
                spread={spread}
                onLink={(target) => {
                  // "<section>:<spread>" opens a spread of another tab (a patient's treatment > its recipe)
                  const [sectionId, spreadId] = target.includes(":") ? target.split(":") : [section.id, target];
                  const nextSection = sections.findIndex(({ id }) => id === sectionId);
                  if (nextSection < 0) return;
                  const next = sections[nextSection].spreads.findIndex(({ id }) => id === spreadId);
                  if (next < 0 || (nextSection === sectionIndex && next === spreadIndex)) return;
                  if (nextSection !== sectionIndex) {
                    setReturnTo(section.id === "patients" ? { section: sectionIndex, spread: spreadIndex } : null);
                    setSectionIndex(nextSection);
                    onSectionChange?.(sections[nextSection].id);
                  }
                  setSpreadIndex(next);
                  playSound("ui.pageTurn");
                  onPageChange?.();
                }}
              />
              {hasPrevious ? (
                <button
                  type="button"
                  className={`${styles.arrow} ${styles.arrowPrevious}`}
                  aria-label={copy.previousLabel}
                  onClick={() => turnPage(-1)}
                >
                  <span className={styles.arrowFace}>
                    <span className={styles.glyphLeft} />
                  </span>
                </button>
              ) : null}
              {hasNext ? (
                <button
                  type="button"
                  className={`${styles.arrow} ${styles.arrowNext}`}
                  aria-label={copy.nextLabel}
                  onClick={() => turnPage(1)}
                >
                  <span className={styles.arrowFace}>
                    <span className={styles.glyphRight} />
                  </span>
                </button>
              ) : null}
              {returnTo && sections[returnTo.section] ? (
                <button
                  type="button"
                  className={styles.returnLink}
                  data-book-return
                  onClick={() => {
                    setSectionIndex(returnTo.section);
                    setSpreadIndex(returnTo.spread);
                    setReturnTo(null);
                    playSound("ui.pageTurn");
                  }}
                >
                  {copy.backToPatient}
                </button>
              ) : null}
              {section.spreads.some(({ id }) => id === PREPARATION_INDEX_ID) && spread.id !== PREPARATION_INDEX_ID ? (
                // 2026-12-02 (Kilian): "Volver al índice", a button under the book (not a small link on the page).
                <button
                  type="button"
                  className={styles.backToIndex}
                  data-book-back-to-index
                  onClick={() => {
                    const index = section.spreads.findIndex(({ id }) => id === PREPARATION_INDEX_ID);
                    if (index < 0) return;
                    setSpreadIndex(index);
                    playSound("ui.pageTurn");
                    onPageChange?.();
                  }}
                >
                  {copy.backToIndex}
                </button>
              ) : null}
              {spread.id === PREPARATION_INDEX_ID ? (
                // 2026-11-26 (Kilian): what the green of the index means, in a plate under the book, not on the page
                <div className={styles.indexHint} data-book-index-hint>
                  <span className={styles.indexHintSwatch} aria-hidden="true" />
                  {copy.indexLegend}
                </div>
              ) : null}
              <div className={styles.tabs} role="tablist">
                {sections.map((candidate, index) => (
                  <button
                    key={candidate.id}
                    type="button"
                    role="tab"
                    aria-selected={index === sectionIndex}
                    className={
                      index === sectionIndex
                        ? `${styles.tab} ${styles.tabActive}`
                        : styles.tab
                    }
                    style={{
                      left: TABS_LEFT + index * (TAB_WIDTH + TAB_GAP),
                      width: TAB_WIDTH,
                    }}
                    onClick={() => selectSection(index)}
                  >
                    <span className={styles.tabFace}>{candidate.label}</span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <button
              type="button"
              className={styles.cover}
              onClick={() => setIsOpen(true)}
              aria-label={copy.openLabel}
            >
              <span className={styles.coverFrame}>
                <span className={styles.coverTitle}>{copy.coverTitle}</span>
                <span className={styles.coverRule} />
                <span className={styles.coverSubtitle}>
                  {copy.coverSubtitle}
                </span>
              </span>
              <span className={styles.coverHint}>{copy.coverHint}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function SpreadView({ spread, onLink }: { spread: BookSpread; onLink: (target: string) => void }) {
  return (
    <div className={styles.spread} data-spread={spread.id}>
      {spread.layers.map((layer) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={layer.src}
          src={layer.src}
          alt={layer.alt ?? ""}
          draggable={false}
          className={`${styles.layer} ${layer.smooth ? styles.smooth : ""}`}
          style={{
            left: layer.x,
            top: BOOK_TOP + layer.y,
            width: layer.width,
            height: layer.height,
            objectFit: layer.fit,
            mixBlendMode: layer.blend,
          }}
        />
      ))}
      {spread.texts?.map((block) => {
        const className = `${styles.text} ${styles[block.role]}${block.tone ? ` ${styles[block.tone]}` : ""}${block.link ? ` ${styles.link}` : ""}`;
        const style = {
          left: block.x,
          top: BOOK_TOP + block.y,
          width: block.width,
          textAlign: block.align ?? "left",
        } as const;
        const content = block.content.map((fragment, index) =>
          typeof fragment === "string" ? (
            fragment
          ) : (
            <em key={index} className={styles.emphasis}>
              {fragment.emphasis}
            </em>
          ),
        );

        return block.link ? (
          <button
            key={block.id}
            type="button"
            className={className}
            style={style}
            data-book-link={block.link}
            onClick={() => onLink(block.link!)}
          >
            {content}
          </button>
        ) : (
          <p key={block.id} className={className} style={style}>
            {content}
          </p>
        );
      })}
    </div>
  );
}
