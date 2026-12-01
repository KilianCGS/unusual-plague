// Content of the Medical Compendium as DATA. The component only renders this.
//
// Coordinates are in BOOK-IMAGE pixels (the open book art is 688x384).
// A spread is drawn as stacked image layers plus optional text blocks. A
// finished spread painted by hand is just ONE full-size layer (that is how the
// Ingredientes spreads work). The image is the visual source of truth: text
// blocks only exist where a section writes its pages in code (Dolencias, the
// placeholders), and never duplicate text that an image already contains.

import { bookCopy } from "../i18n/book";
import type { Language } from "../i18n/types";
import { AILMENTS, type Ailment } from "./ailments";
import { AILMENTS_EN } from "./ailmentsEn";
import {
  buildPatientSpreads,
  buildPreparationSpreads,
  preparationSpreadIdOf,
  type BookContext,
} from "./dynamicPages";
import type { BookTextBlock } from "./bookText";
import { INGREDIENT_CIRCLES } from "./ingredientCircles";
import { countItem } from "../inventory/inventory";

export const BOOK_WIDTH = 688;
export const BOOK_HEIGHT = 384;

const UI_DIR = "/game/ui/book";

export type BookLayer = {
  src: string;
  x: number;
  y: number;
  width: number;
  height: number;
  // Short description for assistive technology (decorative layers have none).
  alt?: string;
  // A high-resolution picture shown smaller than it is (the Ingredientes
  // spreads): scaled smoothly instead of the pixel-art nearest-neighbour.
  smooth?: boolean;
  fit?: "contain";
  blend?: "multiply";
};

export type BookSpread = {
  id: string;
  layers: BookLayer[];
  texts?: BookTextBlock[];
};

export type BookSectionId =
  "patients" | "ailments" | "ingredients" | "preparations";

export type BookSection = {
  id: BookSectionId;
  label: string;
  spreads: BookSpread[];
};

// The physical open book, shared by PACIENTES, DOLENCIAS and PREPARADOS (the
// same one in every language: the React text on top is what changes): empty
// paper pages, nothing printed inside. It is the empty counterpart of the
// painted INGREDIENTES spreads, which bring their own paper and take no base.
// A high-resolution picture shown smaller than it is, so it is scaled smoothly.
export const BOOK_BASE_V2_SRC = `${UI_DIR}/medical-book-base-v2.png`;

export const PLAIN_BASE_LAYER: BookLayer = {
  src: BOOK_BASE_V2_SRC,
  smooth: true,
  x: 0,
  y: 0,
  width: BOOK_WIDTH,
  height: BOOK_HEIGHT,
};

// Page centres of the open book art (left page x48-341, right page x345-638).
const LEFT_PAGE_CENTER_X = 194;

function placeholderSpread(
  id: string,
  title: string,
  note: string,
): BookSpread {
  return {
    id,
    layers: [PLAIN_BASE_LAYER],
    texts: [
      {
        id: `${id}-title`,
        role: "name",
        x: LEFT_PAGE_CENTER_X - 110,
        y: 60,
        width: 220,
        align: "center",
        content: [title],
      },
      {
        id: `${id}-note`,
        role: "note",
        x: LEFT_PAGE_CENTER_X - 110,
        y: 96,
        width: 220,
        align: "center",
        content: [note],
      },
    ],
  };
}

// DOLENCIAS layout (specific to this section, not a template for the others):
//   left page  -> the illustration and, under it, the ailment's name;
//   right page -> SÍNTOMAS, its text, TRATAMIENTO, its text, in one column
//                 (x 375-609) on the empty page of the shared base.
const AILMENT_NAME_Y = 224;
const RIGHT_COLUMN_X = 375;
const RIGHT_COLUMN_WIDTH = 234;
const SYMPTOMS_HEADING_Y = 46;
const SYMPTOMS_BODY_Y = 68;
const TREATMENT_HEADING_Y = 200;
const TREATMENT_BODY_Y = 222;

function ailmentSpread(ailment: Ailment, language: Language = "es"): BookSpread {
  const { id, name, illustration } = ailment;

  return {
    id: `ailment-${id}`,
    layers: [
      PLAIN_BASE_LAYER,
      {
        src: `${UI_DIR}/ailments/${illustration.file}.png`,
        x: illustration.x,
        y: illustration.y,
        width: 176,
        height: 176,
        smooth: true,
        fit: "contain",
        blend: "multiply",
      },
    ],
    texts: [
      {
        id: `${id}-name`,
        role: "name",
        x: LEFT_PAGE_CENTER_X - 120,
        y: AILMENT_NAME_Y,
        width: 240,
        align: "center",
        content: [name],
      },
      {
        id: `${id}-symptoms-heading`,
        role: "heading",
        x: RIGHT_COLUMN_X,
        y: SYMPTOMS_HEADING_Y,
        width: RIGHT_COLUMN_WIDTH,
        content: [language === "es" ? "Síntomas" : "Symptoms"],
      },
      {
        id: `${id}-symptoms`,
        role: "body",
        x: RIGHT_COLUMN_X,
        y: SYMPTOMS_BODY_Y,
        width: RIGHT_COLUMN_WIDTH,
        content: ailment.symptoms,
      },
      {
        id: `${id}-treatment-heading`,
        role: "heading",
        x: RIGHT_COLUMN_X,
        y: TREATMENT_HEADING_Y,
        width: RIGHT_COLUMN_WIDTH,
        content: [language === "es" ? "Tratamiento" : "Treatment"],
      },
      {
        id: `${id}-treatment`,
        role: "body",
        x: RIGHT_COLUMN_X,
        y: TREATMENT_BODY_Y,
        width: RIGHT_COLUMN_WIDTH,
        content: ailment.treatment,
      },
    ],
  };
}

// The four INGREDIENTES spreads, as complete hand-painted images that already
// hold the paper, the edges, the drawings and the writing: one per language and
// in the same conceptual order in both, so the page the Doctor is on stays the
// same when the language changes:
//   1 Milk / Mushroom / Medicinal herb / Water
//   2 Alcohol / Charcoal / Flour / Cloth
//   3 Orange / Honey / Mint / Resin
//   4 Animal fat / Salt / Garlic / Leech
//   5 Bone / Sugar / Pine mushroom / Onion (the basic ingredients added later)
const INGREDIENT_SPREAD_COUNTS: Record<Language, number> = { es: 5, en: 5 };

function ingredientSpreads(language: Language, context?: BookContext): BookSpread[] {
  const alts = bookCopy[language].ingredientSpreadAlts;

  return Array.from({ length: INGREDIENT_SPREAD_COUNTS[language] }, (_, index) => {
    const number = String(index + 1).padStart(2, "0");
    const spread = fullSpread(
      `ingredients-${index + 1}`,
      `${UI_DIR}/ingredients/${language}/ingredients-${number}.png`,
      alts[index],
    );

    if (!context) return spread;

    // 2026-11-27: how many the Doctor has (his case + the chest), inside each painted circle: green, or red at zero.
    const texts: BookTextBlock[] = (INGREDIENT_CIRCLES[language][index] ?? []).map(({ itemId, x, y, r }) => {
      const units =
        countItem(context.inventory, itemId) + (context.storage ? countItem(context.storage, itemId) : 0);

      return {
        id: `ingredient-count-${itemId}`,
        role: "count",
        x: x - r,
        y: y - 13,
        width: r * 2,
        align: "center",
        tone: units > 0 ? "good" : "bad",
        content: [String(units)],
      };
    });

    return { ...spread, texts };
  });
}

// A spread that is one complete hand-painted image, shown as-is (Ingredientes).
function fullSpread(id: string, src: string, alt: string): BookSpread {
  return {
    id,
    layers: [
      {
        src,
        alt,
        smooth: true,
        x: 0,
        y: 0,
        width: BOOK_WIDTH,
        height: BOOK_HEIGHT,
      },
    ],
  };
}

export const BOOK_SECTIONS: BookSection[] = [
  {
    id: "patients",
    label: "Pacientes",
    spreads: [
      placeholderSpread(
        "patients-placeholder",
        "Pacientes",
        "Todavía no hay datos conectados.",
      ),
    ],
  },
  {
    id: "ailments",
    label: "Dolencias",
    spreads: AILMENTS.map(ailment => ailmentSpread(ailment)),
  },
  {
    id: "ingredients",
    label: "Ingredientes",
    // (Spanish here; buildBookSections picks the language of the game.)
    spreads: ingredientSpreads("es"),
  },
  {
    id: "preparations",
    label: "Preparados",
    spreads: [
      placeholderSpread(
        "preparations-placeholder",
        "Preparados",
        "Todavía no hay recetas conocidas.",
      ),
    ],
  },
];

// The sections of the book for the current game state. DOLENCIAS and
// INGREDIENTES are fixed content; PACIENTES and PREPARADOS are built from the
// patient cases, the inventory and the known recipes (see dynamicPages.ts).
export function buildBookSections(context: BookContext): BookSection[] {
  const tabs = bookCopy[context.language].tabs;
  const [, ailments, ingredients] = BOOK_SECTIONS;

  // 2026-11-26 (Kilian): Pacientes first, then the order the tutorial teaches them (Ingredientes, Preparados, Dolencias).
  return [
    {
      id: "patients",
      label: tabs.patients,
      spreads: buildPatientSpreads(context),
    },
    {
      ...ingredients,
      label: tabs.ingredients,
      spreads: ingredientSpreads(context.language, context),
    },
    {
      id: "preparations",
      label: tabs.preparations,
      spreads: buildPreparationSpreads(context),
    },
    { ...ailments, label: tabs.ailments, spreads: AILMENTS.map(ailment =>
      ailmentSpread(context.language === "en" ? { ...ailment, ...AILMENTS_EN[ailment.id] } : ailment, context.language)) },
  ];
}

// WHERE THE BOOK OPENS FOR AN ITEM (2026-12-01, Kilian): a click on an ingredient or a preparation in the objectives
// panel opens the book straight on its page. A preparation whose recipe is known opens its leaf in PREPARADOS; an
// ingredient opens the INGREDIENTES spread where it is painted. Anything else: null (the click does nothing).
export type BookTarget = { sectionId: string; spreadId: string };

export function bookTargetForItem(
  itemId: string,
  knownRecipeIds: ReadonlySet<string>,
  language: Language,
): BookTarget | null {
  const recipe = preparationSpreadIdOf(itemId, knownRecipeIds, language);
  if (recipe) return { sectionId: "preparations", spreadId: recipe };
  const spread = INGREDIENT_CIRCLES[language].findIndex((circles) => circles.some((c) => c.itemId === itemId));
  return spread < 0 ? null : { sectionId: "ingredients", spreadId: `ingredients-${spread + 1}` };
}
