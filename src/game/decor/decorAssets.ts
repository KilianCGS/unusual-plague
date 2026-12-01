import type { AnchorHitbox, SceneCollider } from "../collision";
import { PROTAGONIST_FEET_HITBOX } from "../protagonist/useProtagonistController";
import type { DecorAsset, DecorCategory, DecorInstance } from "./decorTypes";

// Asset library V1. Only REAL assets that already exist in the project; new
// assets (animals, ambient, resources...) get registered here when they exist.
export const DOCTOR_NARRATIVE_ASSET_ID = "doctor-narrative";

const BASE_DECOR_ASSETS: DecorAsset[] = [
  {
    // The approved pilot villager, static.
    id: "villager-pilot",
    label: "Villager (pilot)",
    category: "people",
    sprite: {
      frames: ["/game/npcs/villager-pilot/idle-south.png"],
      frameWidth: 96,
      frameHeight: 96,
      fps: 0,
      loop: false,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Same approved body collider as the pilot NPC.
    defaultCollider: { offsetX: -24, offsetY: -80, width: 48, height: 66 },
  },
  // First real population batch (PixelLab, style-matched to villager-pilot).
  // Every animated one is a 5-frame in-place idle loop: frame 0 is the base
  // pose, 1-4 are the generated motion (per animate_image's own convention:
  // "index 0 is your input frame unchanged, then the generated ones, play in
  // order"). None of them walk or change position.
  {
    id: "farmer-old",
    label: "Farmer (old)",
    category: "people",
    sprite: {
      // 4-frame near-static breathing loop (arms stay down the whole time);
      // slower fps than the other idles reads as calmer, not gesturing.
      frames: [0, 1, 2, 3].map((i) => `/game/npcs/farmer-old/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 4,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Body occupancy (profile pose, facing west as generated): visible
    // silhouette x28-56 y15-80 of the 96x96 frame.
    defaultCollider: { offsetX: -28, offsetY: -81, width: 45, height: 66 },
  },
  {
    id: "villager-young",
    label: "Villager (young)",
    category: "people",
    sprite: {
      // 4-frame near-static breathing loop (arms stay down the whole time).
      frames: [0, 1, 2, 3].map(
        (i) => `/game/npcs/villager-young/idle/${i}.png`,
      ),
      frameWidth: 96,
      frameHeight: 96,
      fps: 4,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Visible silhouette x35-54 y15-80 of the 96x96 frame (facing east).
    defaultCollider: { offsetX: -21, offsetY: -81, width: 36, height: 66 },
  },
  {
    id: "merchant",
    label: "Merchant",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3, 4].map((i) => `/game/npcs/merchant/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 6,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Visible silhouette x26-71 y13-80 of the 96x96 frame (facing south).
    defaultCollider: { offsetX: -30, offsetY: -83, width: 62, height: 68 },
  },
  {
    id: "woman-washing-clothes",
    label: "Woman washing clothes",
    category: "people",
    sprite: {
      // Single composite asset on purpose: woman + washtub + laundry are one
      // inseparable action, not three independently reusable entities.
      frames: [0, 1, 2, 3, 4].map(
        (i) => `/game/npcs/woman-washing-clothes/idle/${i}.png`,
      ),
      frameWidth: 112,
      frameHeight: 96,
      fps: 6,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Visible silhouette x26-85 y17-81 of the 112x96 frame.
    defaultCollider: { offsetX: -38, offsetY: -79, width: 76, height: 65 },
  },
  // Second population batch. Unlike the first batch's near-static idles,
  // woman-sweeping and child-wooden-sword perform a clearly readable action
  // (idle does not have to mean "almost no motion" when the character is
  // doing something) - only dog stays discreet, like cat. Every collider
  // below is sized to the RESTING pose (frame 0), not the widest reach of the
  // action (the broom's swing / the raised sword), so the action never turns
  // into an oversized wall.
  {
    id: "blacksmith",
    label: "Blacksmith",
    category: "people",
    sprite: {
      // Upper body only (no legs), like baker/bartender: meant to stand
      // behind the forge/anvil work surface. Frames are a lossless top crop
      // (96x96 -> 96x64) of the original approved full-body hammering loop,
      // not a regeneration - same face, clothes, colors, hammer, motion.
      frames: [0, 1, 2, 3].map((i) => `/game/npcs/blacksmith/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 64,
      fps: 6,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Body-only silhouette (x33-66 y12-64 of the 96x64 frame): same x-range
    // as the original full-body collider (the torso didn't move when the
    // legs were cropped away), deliberately excludes the raised hammer/arm
    // reaching further left (down to x21 in some frames). The hammer itself
    // is part of this character, not a separate asset - the anvil/forge is
    // not: it stays scenery (map) or a future ambient asset.
    defaultCollider: { offsetX: -15, offsetY: -52, width: 34, height: 52 },
  },
  {
    id: "baker",
    label: "Baker",
    category: "people",
    sprite: {
      // Upper body only (no legs): meant to stand at a counter. Anchor stays
      // bottom-center like every other asset; Kilian positions the instance
      // so this bottom edge lines up with the counter's height on each map.
      frames: [0, 1, 2, 3].map((i) => `/game/npcs/baker/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 64,
      fps: 5,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Visible silhouette x28-64 y3-58 of the 96x64 frame. Modest by
    // construction (half-body, no legs) - the counter itself is expected to
    // supply most of the real blocking in a real composition.
    defaultCollider: { offsetX: -20, offsetY: -61, width: 37, height: 56 },
  },
  {
    id: "bartender",
    label: "Bartender",
    category: "people",
    sprite: {
      // Upper body only (no legs): meant to stand behind a bar counter.
      frames: [0, 1, 2, 3].map((i) => `/game/npcs/bartender/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 64,
      fps: 5,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Visible silhouette x28-65 y4-59 of the 96x64 frame.
    defaultCollider: { offsetX: -20, offsetY: -60, width: 38, height: 56 },
  },
  {
    id: "woman-sweeping",
    label: "Woman sweeping",
    category: "people",
    sprite: {
      // Single composite asset on purpose, like woman-washing-clothes: woman
      // + broom is one inseparable action.
      frames: [0, 1, 2, 3].map(
        (i) => `/game/npcs/woman-sweeping/idle/${i}.png`,
      ),
      frameWidth: 112,
      frameHeight: 96,
      fps: 6,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Resting-pose silhouette (frame 0) x29-70 y15-81 of the 112x96 frame;
    // the broom's mid-swing reach in frames 1-3 is intentionally NOT included.
    defaultCollider: { offsetX: -27, offsetY: -81, width: 42, height: 67 },
  },
  {
    id: "child-wooden-sword",
    label: "Child (wooden sword)",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3].map(
        (i) => `/game/npcs/child-wooden-sword/idle/${i}.png`,
      ),
      frameWidth: 72,
      frameHeight: 84,
      fps: 6,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Resting-pose silhouette (frame 0) x16-51 y21-71 of the 72x84 frame; the
    // sword raised overhead in frames 1-3 is intentionally NOT included.
    defaultCollider: { offsetX: -20, offsetY: -63, width: 36, height: 51 },
  },
  {
    id: "dog",
    label: "Dog",
    category: "animals",
    sprite: {
      frames: [0, 1, 2, 3].map((i) => `/game/npcs/dog/idle/${i}.png`),
      frameWidth: 72,
      frameHeight: 48,
      fps: 4,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Visible silhouette x20-51 y11-46 of the 72x48 frame, no extra padding -
    // same reasoning as cat: a small animal should not be an oversized wall.
    defaultCollider: { offsetX: -16, offsetY: -37, width: 32, height: 36 },
  },
  {
    id: "cat",
    label: "Cat",
    category: "animals",
    sprite: {
      frames: [0, 1, 2, 3, 4].map((i) => `/game/npcs/cat/idle/${i}.png`),
      frameWidth: 64,
      frameHeight: 64,
      fps: 6,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Deliberately just the visible silhouette (x15-46 y16-52 of the 64x64
    // frame), no extra padding: a small animal should not become an oversized
    // wall. Each instance can still switch colliderEnabled off.
    defaultCollider: { offsetX: -17, offsetY: -48, width: 32, height: 37 },
  },
  {
    id: "merchant-cart",
    label: "Merchant cart",
    category: "ambient",
    sprite: {
      frames: ["/game/npcs/merchant-cart/static.png"],
      frameWidth: 144,
      frameHeight: 112,
      fps: 0,
      loop: false,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Visible silhouette x16-117 y19-89 of the 144x112 frame.
    defaultCollider: { offsetX: -56, offsetY: -93, width: 102, height: 71 },
  },
  {
    id: "merchant-table",
    label: "Merchant table",
    category: "ambient",
    sprite: {
      frames: ["/game/npcs/merchant-table/static.png"],
      frameWidth: 96,
      frameHeight: 64,
      fps: 0,
      loop: false,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Visible silhouette x19-71 y9-55 of the 96x64 frame.
    defaultCollider: { offsetX: -29, offsetY: -55, width: 53, height: 47 },
  },
  // Fourth population batch (PixelLab, style-matched to villager-pilot /
  // dog). Miner is a full-body worker reusable in Mountain Path / Mine
  // Interior; chicken and sheep are small ambient farm animals, in-place
  // idle only, like cat and dog.
  {
    id: "miner",
    label: "Miner",
    category: "people",
    sprite: {
      // Pick-swinging loop: rest -> raise -> strike -> recover. Feet stay
      // planted at y80 in every frame; only the torso/arms/pickaxe move.
      frames: [0, 1, 2, 3].map((i) => `/game/npcs/miner/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 6,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Body-only silhouette (x32-56 y15-80 of the 96x96 frame): deliberately
    // excludes the pickaxe's swing, which reaches much further left/right in
    // different frames (down to x19 / up to x79) - same principle as
    // blacksmith's hammer. The pickaxe is part of this character, not a
    // separate asset; the rock/wall/minecart stay scenery.
    defaultCollider: { offsetX: -16, offsetY: -81, width: 25, height: 66 },
  },
  {
    id: "chicken",
    label: "Chicken",
    category: "animals",
    sprite: {
      // Single subtle head-tilt/peck loop, feet stationary.
      frames: [0, 1, 2, 3].map((i) => `/game/npcs/chicken/idle/${i}.png`),
      frameWidth: 64,
      frameHeight: 64,
      fps: 4,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Resting-pose silhouette (frame 0) x14-44 y16-48 of the 64x64 frame,
    // deliberately smaller than cat (32x37) / dog (32x36) - a chicken should
    // not block the Doctor like a person or even like the approved pets.
    defaultCollider: { offsetX: -18, offsetY: -48, width: 31, height: 33 },
  },
  {
    id: "sheep",
    label: "Sheep",
    category: "animals",
    sprite: {
      // Very discreet loop: subtle breathing / head turn, feet stationary.
      frames: [0, 1, 2, 3].map((i) => `/game/npcs/sheep/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 64,
      fps: 4,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Resting-pose silhouette (frame 0) x28-65 y20-53 of the 96x64 frame -
    // clearly bigger than cat/dog/chicken, still clearly smaller than a
    // human. Not wrapped around every wisp of wool, just the stable body.
    defaultCollider: { offsetX: -20, offsetY: -44, width: 38, height: 34 },
  },
  // Seventh population batch (PixelLab, text-only prompt, no style_image so
  // sheep/dog anatomy cannot leak in). Cow is a single lateral view facing
  // EAST as generated; use flipX for west. In-place idle only, it never walks.
  {
    id: "cow",
    label: "Cow",
    category: "animals",
    sprite: {
      // Very discreet loop: breathing, tiny head nod, ear twitch, tail sway.
      // Rows y>=45 (hooves and lower legs) are pixel-identical in every frame.
      // Cropped to 88x54 so the bottom-center anchor sits 3px under the hooves.
      frames: [0, 1, 2, 3].map((i) => `/game/npcs/cow/idle/${i}.png`),
      frameWidth: 88,
      frameHeight: 54,
      fps: 4,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Stable body (frame 0) x18-62 y15-50 of the 88x54 frame: torso, neck base
    // and legs down to the hooves. Deliberately excludes the hanging tail
    // (x<18, swings further out), the head/ears/muzzle (x>62, y9-27 while
    // nodding). 45x36 vs sheep 38x34: clearly bigger, not a wall.
    defaultCollider: { offsetX: -26, offsetY: -39, width: 45, height: 36 },
  },
  // Fifth population batch (PixelLab, style-matched to villager-pilot; no
  // style_image reused for any of these three - after the sheep/dog identity
  // mix-up in batch 4, kept purely to description-driven prompts here).
  // villager-sitting is deliberately drawn without any bench/chair/stool (a
  // person "sitting on an invisible surface"): Kilian places it on top of
  // real furniture instances via Decorator. fisherman and woodcutter are
  // person + tool only, no environment (river/tree) baked in.
  {
    id: "villager-sitting",
    label: "Villager (sitting)",
    category: "people",
    sprite: {
      // Very subtle seated idle: breathing / tiny head movement, legs and
      // feet never move. Frame 3 carries a faint (near-invisible, alpha
      // barely above zero) generation ghosting artifact near the head; it
      // does not affect the collider (based on the clean frame 0) and is
      // not visible in normal play.
      frames: [0, 1, 2, 3].map(
        (i) => `/game/npcs/villager-sitting/idle/${i}.png`,
      ),
      frameWidth: 96,
      frameHeight: 96,
      fps: 4,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Resting-pose silhouette (frame 0) x32-58 y33-78 of the 96x96 frame:
    // deliberately SHORTER than a standing human (44 vs 66) because the body
    // is compact/seated - this is not the opaque bbox of a standing pose,
    // it reflects the real folded-up silhouette. No bench is drawn or
    // implied in the collider; Kilian aligns it with real furniture
    // manually in Decorator.
    defaultCollider: { offsetX: -16, offsetY: -63, width: 27, height: 46 },
  },
  {
    id: "fisherman",
    label: "Fisherman",
    category: "people",
    sprite: {
      // Very calm "already fishing" idle: breathing / tiny rod sway, same
      // silhouette bounding box in all 4 frames (feet and rod tip never
      // move enough to change it), verified to actually cycle (frames are
      // not byte-identical).
      frames: [0, 1, 2, 3].map((i) => `/game/npcs/fisherman/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 4,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Body-only silhouette (x19-45 y15-80 of the 96x96 frame): deliberately
    // excludes the fishing rod and line, which reach all the way to x77 -
    // same principle as miner's pickaxe. The rod/line are part of this
    // character, not a separate asset; the river/water is not.
    defaultCollider: { offsetX: -29, offsetY: -81, width: 27, height: 66 },
  },
  {
    id: "woodcutter",
    label: "Woodcutter",
    category: "people",
    sprite: {
      // Clearly visible chopping loop (real physical work, unlike the
      // near-static sitting/fishing idles), feet planted at y80 throughout.
      frames: [0, 1, 2, 3].map((i) => `/game/npcs/woodcutter/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 6,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Body-only silhouette (x29-53 y15-80 of the 96x96 frame): deliberately
    // excludes the axe's swing arc, which reaches out to x75 in some frames
    // - same principle as miner/blacksmith. The axe is part of this
    // character, not a separate asset; the tree/log/stump are not.
    defaultCollider: { offsetX: -19, offsetY: -81, width: 25, height: 66 },
  },
  // Sixth population batch: five generic ambient villagers (no profession, no
  // tools, no narrative role - just people who live here). Generated purely
  // from descriptive prompts, no style_image reused from an existing NPC, to
  // avoid the identity/silhouette overfitting seen when a small animal was
  // used as a style reference in an earlier batch. Idle is intentionally
  // near-static ("breathing"): first/last-frame pinned, feet never move a
  // single pixel across any frame in any of the five.
  {
    id: "villager-man-01",
    label: "Villager man (1)",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3].map(
        (i) => `/game/npcs/villager-man-01/idle/${i}.png`,
      ),
      frameWidth: 96,
      frameHeight: 96,
      fps: 4,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Resting-pose silhouette (frame 0) x31-58 y17-82 of the 96x96 frame.
    defaultCollider: { offsetX: -17, offsetY: -79, width: 28, height: 66 },
  },
  {
    id: "villager-man-02",
    label: "Villager man (2)",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3].map(
        (i) => `/game/npcs/villager-man-02/idle/${i}.png`,
      ),
      frameWidth: 96,
      frameHeight: 96,
      fps: 4,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Resting-pose silhouette (frame 0) x28-59 y16-83 of the 96x96 frame.
    defaultCollider: { offsetX: -20, offsetY: -80, width: 32, height: 68 },
  },
  {
    id: "villager-woman-01",
    label: "Villager woman (1)",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3].map(
        (i) => `/game/npcs/villager-woman-01/idle/${i}.png`,
      ),
      frameWidth: 96,
      frameHeight: 96,
      fps: 4,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Resting-pose silhouette (frame 0) x33-56 y17-81 of the 96x96 frame.
    defaultCollider: { offsetX: -15, offsetY: -79, width: 24, height: 65 },
  },
  {
    id: "villager-woman-02",
    label: "Villager woman (2)",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3].map(
        (i) => `/game/npcs/villager-woman-02/idle/${i}.png`,
      ),
      frameWidth: 96,
      frameHeight: 96,
      fps: 4,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Resting-pose silhouette (frame 0) x28-59 y17-80 of the 96x96 frame.
    defaultCollider: { offsetX: -20, offsetY: -79, width: 32, height: 64 },
  },
  {
    id: "villager-child-01",
    label: "Villager child (1)",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3].map(
        (i) => `/game/npcs/villager-child-01/idle/${i}.png`,
      ),
      frameWidth: 72,
      frameHeight: 84,
      fps: 4,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Resting-pose silhouette (frame 0) x19-52 y18-73 of the 72x84 frame -
    // genuinely smaller base art (regenerated once: the first attempt came
    // out too tall, 60px vs child-wooden-sword's approved 51px; this version
    // is 56px, in line with the approved child scale), not scaled down via
    // defaultScale.
    defaultCollider: { offsetX: -17, offsetY: -66, width: 34, height: 56 },
  },
  {
    // The protagonist's real walk cycle, used only to test animated in-place
    // previews. Not a decoration to ship.
    id: "doctor-walk-south-test",
    label: "Doctor walk cycle (animation test)",
    category: "test",
    sprite: {
      frames: [0, 1, 2, 3].map(
        (index) => `/game/characters/protagonist/walk/south/${index}.png`,
      ),
      frameWidth: 96,
      frameHeight: 96,
      fps: 8,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultCollider: { ...PROTAGONIST_FEET_HITBOX },
  },
  // Chapter I patients (PixelLab, see art/patients/chapter-1). Visual review
  // assets only: no collider yet, not placed in any composition. Each is a
  // 4-frame breathing loop at 2 fps. The anchor is the visual base of the
  // drawing (bottom of the union silhouette over the 4 frames, horizontal
  // centre of that silhouette), not the frame bottom, so dragging sits it on
  // the floor.
  {
    // Bed included in the sprite.
    id: "bakers-husband-sick",
    label: "Baker's Husband - Sick (in bed)",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3].map(
        (i) => `/game/npcs/bakers-husband-sick/idle/${i}.png`,
      ),
      frameWidth: 128,
      frameHeight: 80,
      fps: 2,
      loop: true,
    },
    // Silhouette x11-119 y5-73 of the 128x80 frame (2026-11-17: redrawn from a slightly
    // higher camera, same anchor point). The bed is pixel-identical in the 4 pictures; only
    // the blanket and the man rise one pixel (breathing).
    anchor: { x: 0.512, y: 0.912 },
    defaultScale: 1,
    // Lying down: his lines hang under the bed instead of over his head.
    dialoguePlacement: "below",
  },
  {
    id: "tavern-patient-sick",
    label: "Tavern Patient - Sick (on the floor)",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3].map(
        (i) => `/game/npcs/tavern-patient-sick/idle/${i}.png`,
      ),
      frameWidth: 96,
      frameHeight: 64,
      fps: 2,
      loop: true,
    },
    // Union silhouette x2-82 y8-54 of the 96x64 frame.
    anchor: { x: 0.443, y: 0.859 },
    defaultScale: 1,
  },
  {
    id: "injured-miner",
    label: "Miner - Injured (sitting)",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3].map((i) => `/game/npcs/injured-miner/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 2,
      loop: true,
    },
    // Union silhouette x3-90 y12-83 of the 96x96 frame.
    anchor: { x: 0.49, y: 0.875 },
    defaultScale: 1,
  },
  {
    // The baker as a full-body standing figure, for narrative scenes (the Baker's
    // Bedroom). The one in the bakery (id "baker") is the half-body kneading
    // her dough; both are the same character. The PNG is the hand-adjusted
    // 114x257 drawing, used exactly as delivered (source copy in
    // art/population-batch-8). Its RESOLUTION is not its SIZE IN THE WORLD:
    // frameWidth/frameHeight below are the size it is drawn at, 0.3 world
    // units per image pixel, so the figure (242 px tall) stands ~72 units
    // high, just under the Doctor. Change an instance's scale to resize it;
    // the pixels are never touched.
    id: "baker-standing",
    label: "Baker (standing, full body)",
    category: "people",
    sprite: {
      frames: ["/game/npcs/baker-standing/static.png"],
      frameWidth: 34.2,
      frameHeight: 77.1,
      fps: 0,
      loop: false,
    },
    // Feet at the bottom of the figure (image y 251 of 257) and its horizontal
    // centre (x 61 of 114).
    anchor: { x: 0.54, y: 0.98 },
    // Figure top at image y 10: (252 - 10) * 0.3.
    headHeight: 72.6,
    defaultScale: 1,
  },
  {
    // The Doctor for NARRATIVE scenes only (e.g. the Baker's Bedroom): a static
    // picture placed like any other instance. It is exactly the frame the game
    // draws when the protagonist stands still facing south (ProtagonistSprite
    // with idle/south.png, 96x96, feet at the bottom centre). In gameplay the
    // Doctor is still the controllable protagonist, never this asset.
    id: DOCTOR_NARRATIVE_ASSET_ID,
    label: "Doctor - narrative position (idle, south)",
    category: "narrative",
    sprite: {
      frames: ["/game/characters/protagonist/idle/south.png"],
      frameWidth: 96,
      frameHeight: 96,
      fps: 0,
      loop: false,
    },
    anchor: { x: 0.5, y: 1 },
    // Same head point the Doctor's own speech bubble uses (14 transparent rows).
    headHeight: 82,
    defaultScale: 1,
  },
  // FIRST WORLD COLLECTIBLE. The id keeps its historical "-dev" suffix on
  // purpose: the placed instance (forest-medicinal-herb-dev-01) references it, and
  // renaming it would orphan that instance. Only the art is final now: the wild
  // plant growing from the soil (48x48), not the harvested bundle of the
  // inventory icon.
  {
    id: "medicinal-herb-dev",
    label: "Medicinal herb (world)",
    category: "resources",
    sprite: {
      frames: ["/game/resources/medicinal-herb/world.png"],
      frameWidth: 48,
      frameHeight: 48,
      fps: 0,
      loop: false,
    },
    // The soil patch ends at y38 of the 48 px frame and the plant is centred on
    // x23: the instance position is where it is rooted in the ground.
    anchor: { x: 0.48, y: 0.81 },
    // The plant is ~22x29 px at 1:1, about as tall as a chicken; 0.75 keeps it
    // a small ground plant next to the 66 px people.
    defaultScale: 0.75,
    collectibleItemId: "medicinal-herb",
  },
  // WORLD LEECH (art only for now): a living resource for a shallow cave pool.
  // Transparent on purpose, so it can be placed over the pool of the map. It is
  // NOT placed in any composition and NOT collectible yet.
  {
    id: "leech-world",
    label: "Leech (world, animated)",
    category: "resources",
    sprite: {
      frames: [0, 1, 2, 3].map((i) => `/game/resources/leech/idle/${i}.png`),
      frameWidth: 32,
      frameHeight: 32,
      fps: 3,
      loop: true,
    },
    anchor: { x: 0.5, y: 0.8 },
    defaultScale: 1,
  },
  // WORLD RESOURCES prepared for later placement (art only for now): the same
  // model as the Medicinal herb. Each declares the item it will give
  // (`collectibleItemId`), has no blocking collider, and is NOT placed in any
  // chapter. Placing one in the Decorator is what will make it collectible with
  // the existing collectible mechanism; nothing here adds a pick-up of its own.
  {
    id: "mint-world",
    label: "Mint (world)",
    category: "resources",
    sprite: {
      frames: ["/game/resources/mint/world.png"],
      frameWidth: 48,
      frameHeight: 48,
      fps: 0,
      loop: false,
    },
    // Soil patch ends at y39 of the 48 px frame; plant centred on x23.
    anchor: { x: 0.48, y: 0.81 },
    defaultScale: 0.75,
    collectibleItemId: "mint",
  },
  {
    id: "mushroom-world",
    label: "Mushroom (world)",
    category: "resources",
    sprite: {
      frames: ["/game/resources/mushroom/world.png"],
      frameWidth: 48,
      frameHeight: 48,
      fps: 0,
      loop: false,
    },
    // Cluster base ends at y39; centred on x22.
    anchor: { x: 0.46, y: 0.81 },
    defaultScale: 0.75,
    collectibleItemId: "mushroom",
  },
  {
    id: "stonecutter-stool",
    label: "Stonecutter on a stool",
    category: "people",
    sprite: {
      // 2026-11-12 (PixelLab idle). Seated on a stool, facing the viewer: breathes and nods slowly (quarry).
      // Five pictures played back and forth (0 1 2 3 4 3 2 1) so the loop has no jump.
      frames: [0, 1, 2, 3, 4, 3, 2, 1].map((i) => `/game/npcs/stonecutter-stool/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 6,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Silhouette of frame 0 (x24-65 y15-81 of the 96x96 frame).
    defaultCollider: { offsetX: -24, offsetY: -81, width: 42, height: 67 },
  },
  {
    id: "stonecutter-bench-back",
    label: "Stonecutter seen from behind (on a bench)",
    category: "people",
    sprite: {
      // 2026-11-12 (PixelLab idle). Seen from behind to the waist, placed by hand on the bench by the fire: the bench hides the rest, no feet (quarry).
      // Five pictures played back and forth (0 1 2 3 4 3 2 1) so the loop has no jump.
      frames: [0, 1, 2, 3, 4, 3, 2, 1].map((i) => `/game/npcs/stonecutter-bench-back/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 6,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Silhouette of frame 0 (x27-63 y43-79 of the 96x96 frame).
    defaultCollider: { offsetX: -21, offsetY: -53, width: 37, height: 37 },
  },
  {
    id: "villager-back-man-seated",
    label: "Villager man seen from behind, seated (waist and one knee)",
    category: "people",
    sprite: {
      // 2026-11-14 (PixelLab: stonecutter-bench-back re-dressed like villager-back-man, plus a knee
      // at his left side, then animated). Sits on a bench seen from behind: the bench hides the rest.
      // Eight pictures of a slow breath, first = last, so the loop has no jump.
      frames: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `/game/npcs/villager-back-man-seated/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 5,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Silhouette of frame 0 (x23-62 y43-91 of the 96x96 frame). 2026-11-17: leaned left,
    // with the rear trousers and one leg drawn; head and shoulders stay where they were.
    defaultCollider: { offsetX: -25, offsetY: -53, width: 40, height: 49 },
  },
  {
    id: "stonecutter-shovel",
    label: "Stonecutter leaning on a shovel",
    category: "people",
    sprite: {
      // 2026-11-12 (PixelLab idle). Arms crossed, leaning on a shovel (quarry).
      // Five pictures played back and forth (0 1 2 3 4 3 2 1) so the loop has no jump.
      frames: [0, 1, 2, 3, 4, 3, 2, 1].map((i) => `/game/npcs/stonecutter-shovel/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 6,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Silhouette of frame 0 (x26-60 y9-83 of the 96x96 frame).
    defaultCollider: { offsetX: -22, offsetY: -87, width: 35, height: 75 },
  },
  {
    id: "woman-dusting",
    label: "Woman dusting (feather duster, cloth over her mouth)",
    category: "people",
    sprite: {
      // 2026-11-12 (PixelLab idle). Dusts with a feather duster, a cloth over her mouth: the Day 3 patient with the chest cough (the sweeper of Day 1 comes back on Day 4).
      // Five pictures played back and forth (0 1 2 3 4 3 2 1) so the loop has no jump.
      frames: [0, 1, 2, 3, 4, 3, 2, 1].map((i) => `/game/npcs/woman-dusting/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 6,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Silhouette of frame 0 (x22-61 y10-86 of the 96x96 frame).
    defaultCollider: { offsetX: -26, offsetY: -86, width: 40, height: 77 },
  },
  {
    id: "priest-praying",
    label: "Priest praying",
    category: "people",
    sprite: {
      // 2026-11-12 (PixelLab idle). The priest who prays in front of the fountain on Day 4.
      // Five pictures played back and forth (0 1 2 3 4 3 2 1) so the loop has no jump.
      frames: [0, 1, 2, 3, 4, 3, 2, 1].map((i) => `/game/npcs/priest-praying/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 6,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Silhouette of frame 0 (x32-57 y16-83 of the 96x96 frame).
    defaultCollider: { offsetX: -16, offsetY: -80, width: 26, height: 68 },
  },
  {
    id: "villager-back-man",
    label: "Villager man from behind",
    category: "people",
    sprite: {
      // 2026-11-12 (PixelLab idle). Listening to the prayer, seen from behind (Day 4 decor).
      // Five pictures played back and forth (0 1 2 3 4 3 2 1) so the loop has no jump.
      frames: [0, 1, 2, 3, 4, 3, 2, 1].map((i) => `/game/npcs/villager-back-man/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 6,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Silhouette of frame 0 (x33-59 y16-82 of the 96x96 frame).
    defaultCollider: { offsetX: -15, offsetY: -80, width: 27, height: 67 },
  },
  {
    id: "stonecutter-resting",
    label: "Stonecutter resting on the ground",
    category: "people",
    sprite: {
      // 2026-11-16 (PixelLab, from the stool stonecutter): sits on the bare ground resting, eyes closed.
      // Replaces the man seen from behind at the quarry camp (he gives the coal). Five pictures played
      // back and forth (0 1 2 3 4 3 2 1): a slow breath, the head lifts a little.
      frames: [0, 1, 2, 3, 4, 3, 2, 1].map((i) => `/game/npcs/stonecutter-resting/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 4,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Silhouette of frame 0 (x22-73 y22-79 of the 96x96 frame).
    defaultCollider: { offsetX: -26, offsetY: -74, width: 52, height: 58 },
  },
  {
    id: "villager-back-woman",
    label: "Villager woman from behind",
    category: "people",
    sprite: {
      // 2026-11-12 (PixelLab idle). Listening to the prayer, seen from behind (Day 4 decor).
      // Five pictures played back and forth (0 1 2 3 4 3 2 1) so the loop has no jump.
      frames: [0, 1, 2, 3, 4, 3, 2, 1].map((i) => `/game/npcs/villager-back-woman/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 6,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Silhouette of frame 0 (x33-58 y20-82 of the 96x96 frame).
    defaultCollider: { offsetX: -15, offsetY: -76, width: 26, height: 63 },
  },
  {
    id: "villager-back-old",
    label: "Old villager from behind",
    category: "people",
    sprite: {
      // 2026-11-12 (PixelLab idle). Listening to the prayer, seen from behind, on a stick (Day 4 decor).
      // Five pictures played back and forth (0 1 2 3 4 3 2 1) so the loop has no jump.
      frames: [0, 1, 2, 3, 4, 3, 2, 1].map((i) => `/game/npcs/villager-back-old/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 6,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Silhouette of frame 0 (x28-60 y20-82 of the 96x96 frame).
    defaultCollider: { offsetX: -20, offsetY: -76, width: 33, height: 63 },
  },
  {
    // 2026-11-11: gathered in the mushroom glade (any time). Placed by Kilian in the Decorator.
    id: "pine-mushroom-world",
    label: "Pine mushroom (world)",
    category: "resources",
    sprite: {
      frames: ["/game/resources/pine-mushroom/world.png"],
      frameWidth: 48,
      frameHeight: 48,
      fps: 0,
      loop: false,
    },
    // Soil patch ends at y39 of the 48 px frame; two caps centred on x23.
    anchor: { x: 0.48, y: 0.81 },
    defaultScale: 0.75,
    collectibleItemId: "pine-mushroom",
  },
  {
    id: "resin-world",
    label: "Resin (world, on bark)",
    category: "resources",
    sprite: {
      frames: ["/game/resources/resin/world.png"],
      frameWidth: 48,
      frameHeight: 48,
      fps: 0,
      loop: false,
    },
    // Meant to be overlaid on an existing trunk or log, so it is anchored at
    // the middle of the patch rather than at a ground line.
    anchor: { x: 0.48, y: 0.49 },
    defaultScale: 1,
    collectibleItemId: "resin",
  },
  {
    id: "orange-world",
    label: "Orange (world, on branch)",
    category: "resources",
    sprite: {
      frames: ["/game/resources/orange/world.png"],
      frameWidth: 48,
      frameHeight: 48,
      fps: 0,
      loop: false,
    },
    // Meant to be overlaid on an existing fruit tree: anchored at the middle of
    // the branch.
    anchor: { x: 0.46, y: 0.5 },
    defaultScale: 1,
    collectibleItemId: "orange",
    // The sprite is a branch with THREE fallen oranges: one pick-up gives all.
    collectibleQuantity: 3,
  },
  {
    id: "orange-world-ambient",
    label: "Orange (world, on branch) - decoration only",
    category: "resources",
    // The same art as orange-world, but NOT collectible: the second branch of
    // Mill Farmland stays in the scene without giving any more oranges.
    sprite: {
      frames: ["/game/resources/orange/world.png"],
      frameWidth: 48,
      frameHeight: 48,
      fps: 0,
      loop: false,
    },
    anchor: { x: 0.46, y: 0.5 },
    defaultScale: 1,
  },
  // Reusable town population, PixelLab, style-matched to the existing NPCs.
  // Available in the Decorator only: none of them is placed in a chapter.
  {
    id: "elderly-man-with-jug",
    label: "Elderly man with jug",
    category: "people",
    sprite: {
      // 4-frame subtle idle (breathing, jug hand), calm cadence.
      frames: [0, 1, 2, 3].map(
        (i) => `/game/npcs/elderly-man-with-jug/idle/${i}.png`,
      ),
      frameWidth: 96,
      frameHeight: 96,
      fps: 3,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    headHeight: 80,
    defaultScale: 1,
    // Visible silhouette x27-58 y16-81 of the 96x96 frame (resting pose).
    defaultCollider: { offsetX: -21, offsetY: -80, width: 32, height: 66 },
  },
  {
    id: "elderly-woman-with-cane",
    label: "Elderly woman with cane",
    category: "people",
    sprite: {
      // 4-frame subtle idle (breathing, head); the cane stays planted.
      frames: [0, 1, 2, 3].map(
        (i) => `/game/npcs/elderly-woman-with-cane/idle/${i}.png`,
      ),
      frameWidth: 96,
      frameHeight: 96,
      fps: 3,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    headHeight: 77,
    defaultScale: 1,
    // Visible silhouette x31-57 y19-79 of the 96x96 frame.
    defaultCollider: { offsetX: -17, offsetY: -77, width: 27, height: 61 },
  },
  {
    id: "fruit-vegetable-seller-stall",
    label: "Fruit & vegetable seller (with stall)",
    category: "people",
    sprite: {
      // Static, seen from the front. One combined asset on purpose: the seller
      // stands behind her counter, so they are placed (and overlap) as one.
      frames: ["/game/npcs/fruit-vegetable-seller-stall/static.png"],
      frameWidth: 128,
      frameHeight: 96,
      fps: 0,
      loop: false,
    },
    anchor: { x: 0.5, y: 1 },
    headHeight: 81,
    defaultScale: 1,
    // Silhouette x20-106 y15-83; only the counter and crates block, not her.
    defaultCollider: { offsetX: -44, offsetY: -48, width: 87, height: 36 },
  },
  {
    id: "horse",
    label: "Horse",
    category: "animals",
    sprite: {
      // 4-frame calm idle (head, ear and tail), front-facing, never walks.
      frames: [0, 1, 2, 3].map((i) => `/game/npcs/horse/idle/${i}.png`),
      frameWidth: 128,
      frameHeight: 96,
      fps: 3,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Visible silhouette x44-76 y11-81 of the 128x96 frame.
    defaultCollider: { offsetX: -20, offsetY: -85, width: 33, height: 71 },
  },
  {
    id: "squirrel",
    label: "Squirrel",
    category: "animals",
    sprite: {
      // 2-frame tail idle.
      frames: [0, 1].map((i) => `/game/npcs/squirrel/idle/${i}.png`),
      frameWidth: 64,
      frameHeight: 64,
      fps: 2,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Visible silhouette x18-45 y17-50 of the 64x64 frame.
    defaultCollider: { offsetX: -14, offsetY: -47, width: 28, height: 34 },
  },
  // Two reusable working NPCs (PixelLab, style-matched to the existing ones).
  // Available in the Decorator only: neither is placed by code.
  {
    id: "beekeeper",
    label: "Beekeeper",
    category: "people",
    sprite: {
      // 4-frame work idle: the stick arm reaches toward the hive and the pale
      // smoke wisp (no flame) shifts. Slow on purpose.
      frames: [0, 1, 2, 3].map((i) => `/game/npcs/beekeeper/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 3,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    // Hood top is at y18 of the 96x96 frame (the smoke is not counted).
    headHeight: 78,
    defaultScale: 1,
    // Resting body x22-58 y18-80. Excludes the smoking stick and its smoke,
    // which reach out to x64-66 in some frames.
    defaultCollider: { offsetX: -26, offsetY: -78, width: 37, height: 63 },
  },
  {
    id: "farmer-hoeing",
    label: "Farmer (hoeing)",
    category: "people",
    sprite: {
      // 4-frame hoeing stroke: hoe raised, swinging down, at the soil, lifting.
      frames: [0, 1, 2, 3].map((i) => `/game/npcs/farmer-hoeing/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 4,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    // Head top is at y16 of the 96x96 frame.
    headHeight: 80,
    defaultScale: 1,
    // Body x30-59 y16-78. Excludes the hoe, which swings out to x67 and down
    // to y87 below his feet.
    defaultCollider: { offsetX: -18, offsetY: -80, width: 30, height: 63 },
  },
  {
    // Witch, seated at the bar of the tavern (PixelLab, approved). The stool is
    // NOT part of the sprite: it is already in the background, so the figure
    // is placed over it by hand. Three-quarter view facing screen-left, cloak
    // down behind her, a small mug in hand, hood shadowing the whole upper
    // face. Very slow breathing loop (the four files are already ordered so the
    // cycle has no jump).
    // Authoring asset: no collider and no interaction until she is placed.
    id: "witch-tavern-sitting",
    label: "Witch (sitting, drinking)",
    category: "people",
    sprite: {
      // The files already hold the loop: 0, 1, 2, then 1 again.
      frames: [0, 1, 2, 3].map(
        (i) => `/game/characters/witch/sit/tavern/${i}.png`,
      ),
      frameWidth: 96,
      frameHeight: 96,
      // ~550 ms per frame.
      fps: 1.8,
      loop: true,
    },
    // Union silhouette x20-70 y11-86 of the 96x96 frame: bottom-center of the
    // figure (the boots), like the other seated character.
    anchor: { x: 0.469, y: 0.896 },
    headHeight: 75,
    defaultScale: 1,
  },
  {
    // 2026-11-16 (Kilian): the Witch sitting with her BACK to us, cross-legged and slightly turned, to be
    // placed on the log of the mushroom glade (the log is the background's: it is NOT in the sprite). PixelLab
    // state "Sitting crossed-legs back B" of the same Witch, its north-west rotation; use flipX on the
    // instance to turn her the other way. Static. Silhouette x21-79 y12-83 of the 96x96 frame.
    // Authoring asset: no collider and no interaction until she is placed.
    id: "witch-sitting-back",
    label: "Witch (sitting on the log, from behind)",
    category: "people",
    sprite: {
      // 2026-11-17: slow breathing, the hood and shoulders rise one pixel (6 pictures, 0 and 5
      // are the still pose).
      frames: [0, 1, 2, 3, 4, 5].map((i) => `/game/characters/witch/sit/back-idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 2.5,
      loop: true,
    },
    anchor: { x: 0.521, y: 0.865 },
    headHeight: 71,
    defaultScale: 1,
  },
  {
    // 2026-11-16 (Kilian's new people): Seated with no bench, turned slightly toward the right to face the old woman. PixelLab character, idle of 9 frames
    // (ping-pong). Silhouette x35-77 y16-92 of the 108x108 frame.
    // Authoring asset: no collider and no interaction until placed.
    id: "elderly-man-seated",
    label: "Elderly man (seated, chatting; turned right)",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((i) => `/game/npcs/elderly-man-seated/idle/${i}.png`),
      frameWidth: 108,
      frameHeight: 108,
      fps: 5,
      loop: true,
    },
    anchor: { x: 0.519, y: 0.852 },
    headHeight: 76,
    defaultScale: 1,
  },
  {
    // 2026-11-16 (Kilian's new people): Seated with no bench, turned slightly toward the left to face the old man. PixelLab character, idle of 9 frames
    // (ping-pong). Silhouette x37-74 y17-95 of the 112x112 frame.
    // Authoring asset: no collider and no interaction until placed.
    id: "elderly-woman-seated",
    label: "Elderly woman (seated, chatting; turned left)",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((i) => `/game/npcs/elderly-woman-seated/idle/${i}.png`),
      frameWidth: 112,
      frameHeight: 112,
      fps: 5,
      loop: true,
    },
    anchor: { x: 0.496, y: 0.848 },
    headHeight: 78,
    defaultScale: 1,
  },
  {
    // 2026-11-16 (Kilian's new people): Crouching boy, realistic child proportions; the top is on the ground. PixelLab character, idle of 9 frames
    // (ping-pong). Silhouette x15-63 y16-81 of the 96x96 frame.
    // Authoring asset: no collider and no interaction until placed.
    id: "boy-spinning-top",
    label: "Boy playing with a spinning top",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((i) => `/game/npcs/boy-spinning-top/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 6,
      loop: true,
    },
    anchor: { x: 0.406, y: 0.844 },
    headHeight: 65,
    defaultScale: 1,
  },
  {
    // 2026-11-16 (Kilian's new people): Realistic child proportions; the rope swings in a loop. PixelLab character, idle of 9 frames
    // (plain loop). Silhouette x35-89 y17-107 of the 124x124 frame.
    // Authoring asset: no collider and no interaction until placed.
    id: "girl-jump-rope",
    label: "Girl jumping rope",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `/game/npcs/girl-jump-rope/idle/${i}.png`),
      frameWidth: 124,
      frameHeight: 124,
      fps: 9,
      loop: true,
    },
    anchor: { x: 0.5, y: 0.863 },
    headHeight: 90,
    defaultScale: 1,
  },
  {
    // 2026-11-16 (Kilian's new people): Young bell-ringer in a linen robe. PixelLab character, idle of 9 frames
    // (ping-pong). Silhouette x34-75 y22-99 of the 116x116 frame.
    // Authoring asset: no collider and no interaction until placed.
    id: "acolyte-bell",
    label: "Acolyte with a hand bell",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((i) => `/game/npcs/acolyte-bell/idle/${i}.png`),
      frameWidth: 116,
      frameHeight: 116,
      fps: 5,
      loop: true,
    },
    anchor: { x: 0.47, y: 0.853 },
    headHeight: 77,
    defaultScale: 1,
  },
  {
    // 2026-11-16 (Kilian's new people): Kneeling, back view. PixelLab character, idle of 9 frames
    // (ping-pong). Silhouette x34-70 y17-88 of the 104x104 frame.
    // Authoring asset: no collider and no interaction until placed.
    id: "praying-old-woman-back",
    label: "Old woman kneeling in prayer (from behind)",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((i) => `/game/npcs/praying-old-woman-back/idle/${i}.png`),
      frameWidth: 104,
      frameHeight: 104,
      fps: 4,
      loop: true,
    },
    anchor: { x: 0.5, y: 0.846 },
    headHeight: 71,
    defaultScale: 1,
  },
  {
    // 2026-11-16 (Kilian's new people): Kneeling, profile facing left. PixelLab character, idle of 9 frames
    // (ping-pong). Silhouette x31-72 y22-92 of the 108x108 frame.
    // Authoring asset: no collider and no interaction until placed.
    id: "praying-man-side",
    label: "Man kneeling in prayer (side view)",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((i) => `/game/npcs/praying-man-side/idle/${i}.png`),
      frameWidth: 108,
      frameHeight: 108,
      fps: 4,
      loop: true,
    },
    anchor: { x: 0.477, y: 0.852 },
    headHeight: 70,
    defaultScale: 1,
  },
  {
    // 2026-11-16 (Kilian's new people): Kneeling, three-quarter view facing left. PixelLab character, idle of 9 frames
    // (ping-pong). Silhouette x35-69 y20-88 of the 104x104 frame.
    // Authoring asset: no collider and no interaction until placed.
    id: "praying-young-woman",
    label: "Young woman kneeling in prayer (three-quarter)",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((i) => `/game/npcs/praying-young-woman/idle/${i}.png`),
      frameWidth: 104,
      frameHeight: 104,
      fps: 4,
      loop: true,
    },
    anchor: { x: 0.5, y: 0.846 },
    headHeight: 68,
    defaultScale: 1,
  },
  {
    // 2026-11-16 (Kilian's new people): Standing guard, humble chainmail; a spear planted on the ground (replaces the sword). PixelLab, idle of 9 frames
    // (ping-pong). Silhouette x43-89 y20-108 of the 136x136 frame.
    // Authoring asset: no collider and no interaction until placed.
    id: "knight-spear-shield",
    label: "Knight (spear and shield, on guard)",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((i) => `/game/npcs/knight-spear-shield/idle/${i}.png`),
      frameWidth: 136,
      frameHeight: 136,
      fps: 4,
      loop: true,
    },
    anchor: { x: 0.485, y: 0.794 },
    headHeight: 88,
    defaultScale: 1,
  },
  {
    // 2026-11-16 (Kilian's new people): Carpenter at a workbench sawing a plank (the bench is part of the sprite), front view. PixelLab, idle of 9 frames
    // (ping-pong). Silhouette x21-106 y7-89 of the 128x96 frame.
    // Authoring asset: no collider and no interaction until placed.
    id: "carpenter-workbench",
    label: "Carpenter sawing at his workbench",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((i) => `/game/npcs/carpenter-workbench/idle/${i}.png`),
      frameWidth: 128,
      frameHeight: 96,
      fps: 6,
      loop: true,
    },
    anchor: { x: 0.496, y: 0.927 },
    headHeight: 82,
    defaultScale: 1,
  },
  {
    // 2026-11-17 (Kilian's NPC improvements): A boy in the style of child-wooden-sword, now an archer: bow, quiver and an arrow held low; calm idle (he does not shoot). PixelLab, idle of 9 frames
    // (ping-pong of the calm frames 3-8). Silhouette x25-19 y59-71 of the 84x84 frame.
    // Authoring asset next to the original: no collider and no interaction until placed.
    id: "child-bow-archer",
    label: "Boy with a bow and arrows",
    category: "people",
    sprite: {
      frames: [3, 4, 5, 6, 7, 8, 7, 6, 5, 4].map((i) => `/game/npcs/child-bow-archer/idle/${i}.png`),
      frameWidth: 84,
      frameHeight: 84,
      fps: 5,
      loop: true,
    },
    anchor: { x: 0.5, y: 0.845 },
    headHeight: 52,
    defaultScale: 1,
  },
  {
    // 2026-11-17 (Kilian's NPC improvements): Villager man 1 with a satchel and a straw hat in his hand, a livelier face and idle. PixelLab, idle of 9 frames
    // (ping-pong). Silhouette x28-65 y15-85 of the 100x100 frame.
    // Authoring asset next to the original: no collider and no interaction until placed.
    id: "villager-man-01-v2",
    label: "Villager man 1 (improved)",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((i) => `/game/npcs/villager-man-01-v2/idle/${i}.png`),
      frameWidth: 100,
      frameHeight: 100,
      fps: 5,
      loop: true,
    },
    anchor: { x: 0.465, y: 0.85 },
    headHeight: 70,
    defaultScale: 1,
  },
  {
    // 2026-11-17 (Kilian's NPC improvements): Villager man 2 with a walking stick and a coin purse, bushier beard, strokes his beard. PixelLab, idle of 9 frames
    // (ping-pong). Silhouette x28-66 y17-85 of the 100x100 frame.
    // Authoring asset next to the original: no collider and no interaction until placed.
    id: "villager-man-02-v2",
    label: "Villager man 2 (improved)",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((i) => `/game/npcs/villager-man-02-v2/idle/${i}.png`),
      frameWidth: 100,
      frameHeight: 100,
      fps: 5,
      loop: true,
    },
    anchor: { x: 0.47, y: 0.85 },
    headHeight: 68,
    defaultScale: 1,
  },
  {
    // 2026-11-17 (Kilian's NPC improvements): Villager woman 1 with a basket of eggs and bread and a flower in her bun. PixelLab, idle of 9 frames
    // (ping-pong). Silhouette x28-61 y16-82 of the 96x96 frame.
    // Authoring asset next to the original: no collider and no interaction until placed.
    id: "villager-woman-01-v2",
    label: "Villager woman 1 (improved)",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((i) => `/game/npcs/villager-woman-01-v2/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 5,
      loop: true,
    },
    anchor: { x: 0.464, y: 0.854 },
    headHeight: 66,
    defaultScale: 1,
  },
  {
    // 2026-11-17 (Kilian's NPC improvements): Villager woman 2 with a red shawl and a clay jug on her hip. PixelLab, idle of 9 frames
    // (ping-pong). Silhouette x25-64 y15-80 of the 96x96 frame.
    // Authoring asset next to the original: no collider and no interaction until placed.
    id: "villager-woman-02-v2",
    label: "Villager woman 2 (improved)",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((i) => `/game/npcs/villager-woman-02-v2/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 5,
      loop: true,
    },
    anchor: { x: 0.464, y: 0.833 },
    headHeight: 65,
    defaultScale: 1,
  },
  {
    // 2026-11-17 (Kilian): the Witch's cat seen from behind, sitting and turned a little to the
    // left, to sit beside the Witch on the glade log. PixelLab edit of the sitting cat, then a
    // hand-made idle of 6 pictures: it breathes (head and shoulders 1 px) and the tail tip lifts.
    // Silhouette x17-49 y11-49 of the 64x64 frame. Use flipX to turn it the other way.
    // Authoring asset: no collider and no interaction until placed.
    id: "witch-cat-sitting-back",
    label: "Witch's cat (sitting, from behind)",
    category: "animals",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5].map((i) => `/game/characters/witch-cat/sit-back/${i}.png`),
      frameWidth: 64,
      frameHeight: 64,
      fps: 2,
      loop: true,
    },
    anchor: { x: 0.523, y: 0.781 },
    headHeight: 39,
    defaultScale: 1,
  },
  {
    // 2026-11-17 (Kilian, for Day 4): a wooden cart loaded with burning straw, thick smoke rising. 2026-11-18: the two
    // horses are gone (PixelLab edit of the first picture, then animated: 9 frames of fire and smoke, ping-pong).
    // Silhouette x19-171 y0-121 of the 192x128 frame. Authoring asset: no interaction until placed.
    id: "ch4-burning-cart",
    label: "Cart with burning straw (Day 4 roadblock)",
    category: "ambient",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((i) => `/game/ambient/ch4-burning-cart/${i}.png`),
      frameWidth: 192,
      frameHeight: 128,
      fps: 8,
      loop: true,
    },
    anchor: { x: 0.495, y: 0.945 },
    defaultScale: 1,
    defaultCollider: { offsetX: -68, offsetY: -36, width: 137, height: 36 },
  },
  {
    // 2026-11-17 (Kilian, for Day 4 and the glade): Tall stack of cut logs. Static. PixelLab, silhouette
    // x18-106 y11-85 of the 128x96 frame. Authoring asset: no interaction and not
    // placed in any scene until Kilian places it in the Decorator.
    id: "ch4-log-pile",
    label: "Pile of logs (Day 4 roadblock)",
    category: "ambient",
    sprite: {
      frames: ["/game/ambient/ch4-log-pile/0.png"],
      frameWidth: 128,
      frameHeight: 96,
      fps: 0,
      loop: false,
    },
    anchor: { x: 0.484, y: 0.885 },
    defaultScale: 1,
    defaultCollider: { offsetX: -40, offsetY: -22, width: 79, height: 22 },
  },
  {
    // 2026-11-17 (Kilian, for Day 4 and the glade): Huge fallen tree across the path, with its roots. Static. PixelLab, silhouette
    // x4-156 y2-93 of the 160x96 frame. Authoring asset: no interaction and not
    // placed in any scene until Kilian places it in the Decorator.
    id: "ch4-fallen-tree",
    label: "Fallen tree (Day 4 roadblock)",
    category: "ambient",
    sprite: {
      frames: ["/game/ambient/ch4-fallen-tree/0.png"],
      frameWidth: 160,
      frameHeight: 96,
      fps: 0,
      loop: false,
    },
    anchor: { x: 0.5, y: 0.969 },
    defaultScale: 1,
    defaultCollider: { offsetX: -68, offsetY: -27, width: 137, height: 27 },
  },
  {
    // 2026-11-17 (Kilian, for Day 4 and the glade): Heap of rough-cut stone blocks. Static. PixelLab, silhouette
    // x12-81 y6-59 of the 96x64 frame. Authoring asset: no interaction and not
    // placed in any scene until Kilian places it in the Decorator.
    id: "ch4-stone-blocks",
    label: "Stone blocks (Day 4 roadblock)",
    category: "ambient",
    sprite: {
      frames: ["/game/ambient/ch4-stone-blocks/0.png"],
      frameWidth: 96,
      frameHeight: 64,
      fps: 0,
      loop: false,
    },
    anchor: { x: 0.484, y: 0.922 },
    defaultScale: 1,
    defaultCollider: { offsetX: -31, offsetY: -16, width: 62, height: 16 },
  },
  {
    // 2026-11-17 (Kilian, for Day 4): the violet magic barrier. 2026-11-18: now an OVAL MAGIC CIRCLE on the ground, with runes
    // and symbols all around the ring, same violet colours (PixelLab, animated: the runes pulse; ping-pong).
    // Silhouette x9-151 y8-80 of the 160x96 frame. Its collider covers the ring.
    id: "ch4-barrier-horizontal",
    label: "Magic circle, wide oval (Day 4 barrier)",
    category: "ambient",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((i) => `/game/ambient/ch4-barrier-horizontal/${i}.png`),
      frameWidth: 160,
      frameHeight: 96,
      fps: 6,
      loop: true,
    },
    anchor: { x: 0.5, y: 0.458 },
    defaultScale: 1,
    defaultCollider: { offsetX: -64, offsetY: -22, width: 128, height: 43 },
  },
  {
    // 2026-11-17 (Kilian, for Day 4): the violet magic barrier. 2026-11-18: the same OVAL MAGIC CIRCLE as the horizontal
    // one turned a quarter, so it stands tall (the oval is seen from above, so turning it is exact).
    // Silhouette x8-80 y9-151 of the 96x160 frame. Its collider covers the ring.
    id: "ch4-barrier-vertical",
    label: "Magic circle, tall oval (Day 4 barrier)",
    category: "ambient",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((i) => `/game/ambient/ch4-barrier-vertical/${i}.png`),
      frameWidth: 96,
      frameHeight: 160,
      fps: 6,
      loop: true,
    },
    anchor: { x: 0.458, y: 0.5 },
    defaultScale: 1,
    defaultCollider: { offsetX: -22, offsetY: -64, width: 43, height: 128 },
  },
  {
    // 2026-11-17 (Kilian, for Day 4 and the glade): Crow with a blue sheen, faces left: stands still, then pecks the ground twice (the loop holds the still pose 6 beats). PixelLab, silhouette
    // x2-31 y3-29 of the 32x32 frame. Authoring asset: no interaction and not
    // placed in any scene until Kilian places it in the Decorator.
    id: "witch-crow-pecking",
    label: "Crow (pecking the ground)",
    category: "animals",
    sprite: {
      frames: [0, 0, 0, 0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `/game/animals/witch-crow-pecking/${i}.png`),
      frameWidth: 32,
      frameHeight: 32,
      fps: 6,
      loop: true,
    },
    anchor: { x: 0.516, y: 0.906 },
    defaultScale: 1,
  },
  {
    // 2026-11-17 (Kilian, for Day 4 and the glade): Raven with amber eyes, faces right: still, then raises its head, caws with an open beak and ruffles its feathers. PixelLab, silhouette
    // x4-26 y3-29 of the 32x32 frame. Authoring asset: no interaction and not
    // placed in any scene until Kilian places it in the Decorator.
    id: "witch-crow-cawing",
    label: "Raven (shakes and caws)",
    category: "animals",
    sprite: {
      frames: [0, 0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `/game/animals/witch-crow-cawing/${i}.png`),
      frameWidth: 32,
      frameHeight: 32,
      fps: 5,
      loop: true,
    },
    anchor: { x: 0.469, y: 0.906 },
    defaultScale: 1,
  },
  {
    // 2026-11-17 (Kilian, for Day 4 and the glade): Small ruffled crow seen from the front: still, then tilts its head curiously to each side. PixelLab, silhouette
    // x7-24 y2-29 of the 32x32 frame. Authoring asset: no interaction and not
    // placed in any scene until Kilian places it in the Decorator.
    id: "witch-crow-head-tilt",
    label: "Young crow (tilts its head)",
    category: "animals",
    sprite: {
      frames: [0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `/game/animals/witch-crow-head-tilt/${i}.png`),
      frameWidth: 32,
      frameHeight: 32,
      fps: 5,
      loop: true,
    },
    anchor: { x: 0.484, y: 0.906 },
    defaultScale: 1,
  },
  {
    // 2026-11-18 (Kilian: more life, no new NPCs): Orange butterfly seen from above, slow wing flap (ping-pong). PixelLab. Flaps in place: place it over flowers.
    // Silhouette x1-23 y3-21 of the 24x24 frame. Authoring asset: no collider, no interaction.
    id: "butterfly",
    label: "Butterfly (flapping)",
    category: "animals",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((i) => `/game/animals/butterfly/${i}.png`),
      frameWidth: 24,
      frameHeight: 24,
      fps: 6,
      loop: true,
    },
    anchor: { x: 0.5, y: 0.5 },
    defaultScale: 1,
  },
  {
    // 2026-11-18 (Kilian: more life, no new NPCs): Bee seen from above, buzzing wings and a small bob. PixelLab. For the mill, the apiary and the flowers.
    // Silhouette x1-23 y2-22 of the 24x24 frame. Authoring asset: no collider, no interaction.
    id: "bee",
    label: "Bee (hovering)",
    category: "animals",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `/game/animals/bee/${i}.png`),
      frameWidth: 24,
      frameHeight: 24,
      fps: 12,
      loop: true,
    },
    anchor: { x: 0.5, y: 0.5 },
    defaultScale: 1,
  },
  {
    // 2026-11-18 (Kilian: more life, no new NPCs): Pigeon facing left with a bobbing head and a peck (ping-pong). PixelLab. flipX turns it. For the plaza and rooftops.
    // Silhouette x4-28 y2-30 of the 32x32 frame. Authoring asset: no collider, no interaction.
    id: "pigeon",
    label: "Pigeon (pecking)",
    category: "animals",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((i) => `/game/animals/pigeon/${i}.png`),
      frameWidth: 32,
      frameHeight: 32,
      fps: 5,
      loop: true,
    },
    anchor: { x: 0.5, y: 0.938 },
    defaultScale: 1,
  },
  {
    // 2026-11-18 (Kilian: smaller, fluttering around, less detail): a tiny silhouette bat that flaps and circles
    // inside its 32x32 frame (it moves about 8 px, so place it with room around). Hand-made (art/ambient-life-v2.py
    // --bat); it replaces the detailed PixelLab one. For the night (Day 4): forest, cottage, streets.
    id: "bat",
    label: "Bat (small, fluttering around)",
    category: "animals",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `/game/animals/bat/${i}.png`),
      frameWidth: 32,
      frameHeight: 32,
      fps: 8,
      loop: true,
    },
    anchor: { x: 0.5, y: 0.5 },
    defaultScale: 1,
  },
  {
    // 2026-11-18 (Kilian: more life, no new NPCs): Three fireflies that blink out of step and drift a pixel. Hand-made (art/ambient-life-v2.py). For Day 4 and the glade.
    // Silhouette x6-26 y5-26 of the 32x32 frame. Authoring asset: no collider, no interaction.
    id: "fireflies",
    label: "Fireflies (three, blinking)",
    category: "ambient",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `/game/ambient/fireflies/${i}.png`),
      frameWidth: 32,
      frameHeight: 32,
      fps: 5,
      loop: true,
    },
    anchor: { x: 0.5, y: 0.484 },
    defaultScale: 1,
  },
  {
    // 2026-11-18 (Kilian: more life, no new NPCs): Translucent dark fish silhouette swimming sideways with a tail wiggle. Hand-made. For the river; flipX for the other way.
    // Silhouette x4-31 y2-14 of the 32x16 frame. Authoring asset: no collider, no interaction.
    id: "fish-shadow-horizontal",
    label: "Fish shadow, horizontal",
    category: "ambient",
    sprite: {
      frames: [0, 1, 2, 3].map((i) => `/game/ambient/fish-shadow-horizontal/${i}.png`),
      frameWidth: 32,
      frameHeight: 16,
      fps: 4,
      loop: true,
    },
    anchor: { x: 0.547, y: 0.5 },
    defaultScale: 1,
  },
  {
    // 2026-11-18 (Kilian: more life, no new NPCs): The same fish seen swimming up/down the screen. Hand-made. For the river.
    // Silhouette x2-14 y1-28 of the 16x32 frame. Authoring asset: no collider, no interaction.
    id: "fish-shadow-vertical",
    label: "Fish shadow, vertical",
    category: "ambient",
    sprite: {
      frames: [0, 1, 2, 3].map((i) => `/game/ambient/fish-shadow-vertical/${i}.png`),
      frameWidth: 16,
      frameHeight: 32,
      fps: 4,
      loop: true,
    },
    anchor: { x: 0.5, y: 0.453 },
    defaultScale: 1,
  },
  {
    // 2026-11-18 (Kilian: more life, no new NPCs): Light streaks of current and bubbles carried along (left to right, flipX for the other way). Hand-made. For the river.
    // Silhouette x0-64 y4-28 of the 64x32 frame. Authoring asset: no collider, no interaction.
    id: "river-current",
    label: "River current and bubbles",
    category: "ambient",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `/game/ambient/river-current/${i}.png`),
      frameWidth: 64,
      frameHeight: 32,
      fps: 5,
      loop: true,
    },
    anchor: { x: 0.5, y: 0.5 },
    defaultScale: 1,
  },
  {
    // 2026-11-18 (Kilian: more life, no new NPCs): Four tiny bees buzzing around each other, like the fireflies. Hand-made (art/ambient-life-v2.py). For the mill, flowers and the apiary.
    // Silhouette x6-31 y7-26 of the 32x32 frame. Authoring asset: no collider, no interaction.
    id: "bee-swarm",
    label: "Small swarm of bees (four)",
    category: "animals",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `/game/ambient/bee-swarm/${i}.png`),
      frameWidth: 32,
      frameHeight: 32,
      fps: 8,
      loop: true,
    },
    anchor: { x: 0.578, y: 0.516 },
    defaultScale: 1,
  },
  {
    // 2026-11-18 (Kilian: more life, no new NPCs): A second pigeon, turned three-quarters toward the viewer, tilting its head and pecking (ping-pong). PixelLab. flipX turns it. Use it next to the side-view one.
    // Silhouette x4-24 y3-29 of the 32x32 frame. Authoring asset: no collider, no interaction.
    id: "pigeon-turned",
    label: "Pigeon, turned (three-quarter, head tilting)",
    category: "animals",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((i) => `/game/animals/pigeon-turned/${i}.png`),
      frameWidth: 32,
      frameHeight: 32,
      fps: 5,
      loop: true,
    },
    anchor: { x: 0.438, y: 0.906 },
    defaultScale: 1,
  },
  {
    // 2026-11-18 (Kilian, Day 4): Child sitting cross-legged, thumbs tapping slowly, face lit by the device. PixelLab (style anchored on villager-sitting-smartphone),
    // idle of 9 frames (ping-pong, very slow). Silhouette x33-62 y34-77 of the 96x96 frame.
    // Authoring asset: no collider; Day 4 gives it a thought of the Doctor by itself (artifacts.interactions.ts).
    id: "child-sitting-smartphone",
    label: "Child sitting on the ground with a smartphone (crossed legs)",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((i) => `/game/npcs/child-sitting-smartphone/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 3,
      loop: true,
    },
    anchor: { x: 0.495, y: 0.802 },
    defaultScale: 1,
  },
  {
    // 2026-11-18 (Kilian, Day 4): A second child, legs stretched forward, ragged clothes, thumbs tapping. PixelLab (style anchored on villager-sitting-smartphone),
    // idle of 9 frames (ping-pong, very slow). Silhouette x26-60 y32-80 of the 96x96 frame.
    // Authoring asset: no collider; Day 4 gives it a thought of the Doctor by itself (artifacts.interactions.ts).
    id: "child-sitting-legs-smartphone",
    label: "Child sitting on the ground with a smartphone (legs forward)",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((i) => `/game/npcs/child-sitting-legs-smartphone/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 3,
      loop: true,
    },
    anchor: { x: 0.448, y: 0.833 },
    defaultScale: 1,
  },
  {
    // 2026-11-18 (Kilian, Day 4): man fainted ON HIS BACK with his arms open like a cross, as if he had fallen backwards
    // after walking into something; breathing slowly, the phone beside his hand flickers blue. PixelLab (9 frames, ping-pong).
    // Silhouette x8-90 y19-79 of the 96x96 frame. Authoring asset: no collider.
    id: "fainted-man-smartphone",
    label: "Man fainted on his back, smartphone beside his hand",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((i) => `/game/npcs/fainted-man-smartphone/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 3,
      loop: true,
    },
    anchor: { x: 0.51, y: 0.823 },
    defaultScale: 1,
  },
  {
    // 2026-11-18 (Kilian, Day 4): Woman lying unconscious on her back, breathing slowly; the phone on the ground flickers blue. PixelLab (style anchored on villager-sitting-smartphone),
    // idle of 9 frames (ping-pong, very slow). Silhouette x21-72 y24-76 of the 96x96 frame.
    // Authoring asset: no collider; Day 4 gives it a thought of the Doctor by itself (artifacts.interactions.ts).
    id: "fainted-woman-smartphone",
    label: "Woman fainted on the ground, smartphone beside her hand",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((i) => `/game/npcs/fainted-woman-smartphone/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 3,
      loop: true,
    },
    anchor: { x: 0.484, y: 0.792 },
    defaultScale: 1,
  },
  {
    // 2026-11-18 (Kilian, Day 4): Old man seated on a low stool in profile facing LEFT, cane against his knee, thumb tapping. PixelLab (style anchored on villager-sitting-smartphone),
    // idle of 9 frames (ping-pong, very slow). Silhouette x28-62 y26-79 of the 96x96 frame.
    // Authoring asset: no collider; Day 4 gives it a thought of the Doctor by itself (artifacts.interactions.ts).
    id: "old-man-stool-smartphone",
    label: "Old man on a stool with a smartphone, facing left",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((i) => `/game/npcs/old-man-stool-smartphone/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 3,
      loop: true,
    },
    anchor: { x: 0.469, y: 0.823 },
    defaultScale: 1,
  },
  {
    // 2026-11-18 (Kilian, Day 4): Old man seated as if on a bench (no bench drawn: long legs, boots flat on the ground), in profile facing LEFT, stick against his knee, thumb tapping. PixelLab (style anchored on villager-sitting-smartphone),
    // idle of 9 frames (ping-pong, very slow). Silhouette x20-65 y16-82 of the 96x96 frame.
    // Authoring asset: no collider; Day 4 gives it a thought of the Doctor by itself (artifacts.interactions.ts).
    id: "old-man-bench-smartphone",
    label: "Old man seated as on a bench with a smartphone, facing left",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((i) => `/game/npcs/old-man-bench-smartphone/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 3,
      loop: true,
    },
    anchor: { x: 0.443, y: 0.854 },
    defaultScale: 1,
  },
  {
    // 2026-11-18 (Kilian, Day 4): Man seen from the front, waist up, a smartphone in one hand and a wooden tankard in the other. PixelLab (style anchored on villager-sitting-smartphone),
    // idle of 9 frames (ping-pong, very slow). Silhouette x24-67 y29-79 of the 96x96 frame.
    // Authoring asset: no collider; Day 4 gives it a thought of the Doctor by itself (artifacts.interactions.ts).
    id: "man-tankard-bust-smartphone",
    label: "Man, waist up from the front, smartphone in one hand and a tankard in the other",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((i) => `/game/npcs/man-tankard-bust-smartphone/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 3,
      loop: true,
    },
    anchor: { x: 0.474, y: 0.823 },
    defaultScale: 1,
  },
  {
    // 2026-11-18 (Kilian, Day 4): Woman seen from the front, waist up, a smartphone in one hand and a clay jug in the other. PixelLab (style anchored on villager-sitting-smartphone),
    // idle of 9 frames (ping-pong, very slow). Silhouette x26-68 y23-79 of the 96x96 frame.
    // Authoring asset: no collider; Day 4 gives it a thought of the Doctor by itself (artifacts.interactions.ts).
    id: "woman-jug-bust-smartphone",
    label: "Woman, waist up from the front, smartphone in one hand and a jug in the other",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((i) => `/game/npcs/woman-jug-bust-smartphone/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 3,
      loop: true,
    },
    anchor: { x: 0.49, y: 0.823 },
    defaultScale: 1,
  },
  {
    // 2026-11-19 (Kilian: no more PixelLab, "we make do with what we have"): the Witch FACING US, conjuring. It is her
    // existing standing front pose (characters/witch/idle/south.png) with a scripted violet orb of light floating between
    // her hands, four sparks orbiting it and three runes rising (the Day 4 violet of the magic circle), and a one-pixel
    // breath. 8 frames, loop. Silhouette x28-68 y11-87 of the 96x96 frame. Authoring asset: no collider; placed in
    // her cottage on Day 4 she becomes chapter4.cottage.witch (artifacts.interactions.ts: any "witch..." asset there).
    id: "witch-conjuring-front",
    label: "Witch facing us, conjuring a light (Day 4)",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `/game/npcs/witch-conjuring-front/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 5,
      loop: true,
    },
    anchor: { x: 0.5, y: 0.906 },
    headHeight: 75,
    defaultScale: 1,
  },
  {
    // 2026-11-20 (Kilian): a scroll tied with a BLACK ribbon (a pick-up note, Day 3, in front of the Botica). Picking it up
    // makes the Doctor read it (dialogue/chapter3Notes.ts); it has the usual pick-up aura. TEMPORARY ART: redrawn by hand
    // (24x24) from Kilian's red-ribbon scroll; replace public/game/ambient/note-scroll/note.png with his file recoloured.
    id: "note-scroll",
    label: "Note: scroll with a black ribbon (pick-up, Day 3)",
    category: "resources",
    sprite: {
      frames: ["/game/ambient/note-scroll/note.png"],
      frameWidth: 24,
      frameHeight: 24,
      fps: 0,
      loop: false,
    },
    anchor: { x: 0.5, y: 0.9 },
    defaultScale: 1.5,
    collectibleItemId: "note:day3-botica",
  },
  {
    // Witch's black cat, sitting. An asset of its own, independent of Witch:
    // it can be placed next to her, alone or elsewhere. Drawn facing screen-
    // right; use flipX on the instance to make it face left (the anchor is the
    // silhouette centre, so flipping does not move it).
    id: "witch-cat-sitting",
    label: "Witch's cat (sitting)",
    category: "animals",
    sprite: {
      // The files already hold the loop: 0, 1, 2, then 1 again.
      frames: [0, 1, 2, 3].map(
        (i) => `/game/characters/witch-cat/sit-idle/east/${i}.png`,
      ),
      frameWidth: 64,
      frameHeight: 64,
      // ~550 ms per frame.
      fps: 1.8,
      loop: true,
    },
    // Union silhouette x7-44 y9-50 of the 64x64 frame.
    anchor: { x: 0.398, y: 0.781 },
    headHeight: 41,
    defaultScale: 1,
  },
  // DAY 2 POSES (PixelLab, same identities as their Day 1 sprites). Authoring
  // assets: no collider, no interaction, not placed in any scene yet. Each is
  // drawn facing ONE side; use flipX on the instance for the other. The idles
  // are 1-px shifts of the approved pose (the file order 0,1,2,3 is the loop),
  // so the identity is the exact one of the still.
  {
    // The woodcutter, exhausted on a stump, axe on the ground. The stump and
    // the axe are part of the pose. Faces screen-right. Breathing + a tired
    // nod.
    id: "woodcutter-day2-tired",
    label: "Woodcutter (Day 2, tired on stump)",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3].map(
        (i) => `/game/npcs/woodcutter-day2-tired/idle/${i}.png`,
      ),
      frameWidth: 96,
      frameHeight: 96,
      // ~500 ms per frame.
      fps: 2,
      loop: true,
    },
    // Union silhouette x18-71 y25-80 of the 96x96 frame.
    anchor: { x: 0.469, y: 0.844 },
    headHeight: 55,
    defaultScale: 1,
  },
  {
    // The blacksmith, seated on a stool, holding his hurt hand. The stool is
    // part of the pose. Three-quarter front view, symmetric enough for flipX.
    // Breathing + a slight tremor of the held hand.
    id: "blacksmith-day2-hurt-hand",
    label: "Blacksmith (Day 2, seated, hurt hand)",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3].map(
        (i) => `/game/npcs/blacksmith-day2-hurt-hand/idle/${i}.png`,
      ),
      frameWidth: 96,
      frameHeight: 96,
      fps: 2,
      loop: true,
    },
    // Union silhouette x25-69 y20-84 of the 96x96 frame.
    anchor: { x: 0.495, y: 0.885 },
    headHeight: 64,
    defaultScale: 1,
  },
  {
    // The hoeing farmer, gravely ill, lying flat on his back seen from above:
    // head at the top of the frame, feet at the bottom, to lie along the
    // vertical bed of the granary. NO bed, straw or pillow: it goes over the
    // bed drawn in the background. Barefoot, legs relaxed and not symmetric,
    // one hand on his abdomen, head slightly tilted. Very slight breathing
    // (head and chest only; the legs never move).
    id: "farmer-hoeing-sick-lying",
    label: "Farmer (Day 2, sick, lying on his back)",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3].map(
        (i) => `/game/npcs/farmer-hoeing-sick-lying/idle/${i}.png`,
      ),
      frameWidth: 96,
      frameHeight: 128,
      // ~670 ms per frame: almost motionless.
      fps: 1.5,
      loop: true,
    },
    // Union silhouette x32-66 y22-118 of the 96x128 frame (2026-11-17: 14 rows of
    // leg removed, feet unchanged); the anchor is the centre of the old body.
    anchor: { x: 0.516, y: 0.5 },
    defaultScale: 1,
  },
  {
    // Witch in the Natural Cave: standing, pensive, a lit lantern in hand.
    // Side view facing screen-right, hood shadowing the whole face. Breathing,
    // a barely moving cloak and a lantern that sways one pixel.
    id: "witch-cave-lantern",
    label: "Witch (cave, lantern)",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3].map(
        (i) => `/game/characters/witch/cave-lantern/idle/${i}.png`,
      ),
      frameWidth: 96,
      frameHeight: 96,
      fps: 2,
      loop: true,
    },
    // Union silhouette x30-58 y13-82 of the 96x96 frame.
    anchor: { x: 0.464, y: 0.865 },
    headHeight: 69,
    defaultScale: 1,
  },
  {
    // The same child as villager-child-01, sitting on the ground and playing
    // with a small cloth doll (the doll is part of the pose). Breathing + a
    // nod over the doll.
    id: "villager-child-01-doll",
    label: "Villager child (1), sitting with a doll",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3].map(
        (i) => `/game/npcs/villager-child-01-doll/idle/${i}.png`,
      ),
      frameWidth: 96,
      frameHeight: 96,
      fps: 2,
      loop: true,
    },
    // Union silhouette x29-64 y24-78 of the 96x96 frame.
    anchor: { x: 0.49, y: 0.823 },
    headHeight: 55,
    defaultScale: 1,
  },
  {
    // The miner of Day 1 (injured-miner: headband, grey shirt, dark trousers),
    // recovered and back at work with the pickaxe. The bandage on his lower
    // leg is kept on purpose: the continuity between days. Loop: rest, raise,
    // strike, rest. Feet planted at y90 in every frame.
    id: "miner-recovering-working",
    label: "Miner (recovering, working, bandaged leg)",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3].map(
        (i) => `/game/npcs/miner-recovering-working/idle/${i}.png`,
      ),
      frameWidth: 128,
      frameHeight: 96,
      fps: 5,
      loop: true,
    },
    // Boots of the resting frame: x33-80, bottom y90 of the 128x96 frame.
    anchor: { x: 0.445, y: 0.948 },
    headHeight: 87,
    defaultScale: 1,
  },
  {
    // A wooden bucket full of fish, a prop for the fisherman. Static.
    id: "wooden-fish-bucket",
    label: "Wooden bucket with fish",
    category: "ambient",
    sprite: {
      frames: ["/game/npcs/wooden-fish-bucket/idle/0.png"],
      frameWidth: 48,
      frameHeight: 48,
      fps: 1,
      loop: false,
    },
    // Silhouette x14-34 y11-37 of the 48x48 frame.
    anchor: { x: 0.51, y: 0.79 },
    defaultScale: 1,
  },
  // AMBIENT LIFE PACK (PixelLab, art/ambient-life-pack). Registered so they can
  // be composed in the Decorator; NOTHING is placed in any composition. None has
  // a defaultCollider on purpose: collisions are authored later, and a visual
  // rectangle is not a physical one. Frames are listed in PLAYBACK order and may
  // repeat a file (one PNG per distinct pose).
  {
    // Seated man drinking, BUST ONLY (waist up): meant to sit behind a table
    // placed by the Decorator, which hides the cut. No table/stool drawn.
    // Review status: bucle v2 pending Kilian's final visual approval.
    id: "seated-man-tankard-bust",
    label: "Seated man with tankard (bust, behind a table)",
    category: "people",
    sprite: {
      // idle x5, blink, idle x4, tankard half way, up, drinking x2, down, idle.
      // Head and lower torso are identical in every frame.
      frames: [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 2, 3, 4, 4, 3, 2, 0, 0].map(
        (i) => `/game/npcs/seated-man-tankard-bust/idle/${i}.png`,
      ),
      frameWidth: 48,
      frameHeight: 36,
      fps: 4,
      loop: true,
    },
    // Bottom edge = the waist cut; the body is centred on x22 of the 48 px frame.
    anchor: { x: 0.46, y: 1 },
    defaultScale: 1,
    // Head top is 33 px above the waist cut.
    headHeight: 33,
  },
  {
    // Adult woman mending a garment on a stool (stool and cloth are part of the
    // pose). Alternative to villager-sitting, which stays as it is. Only the
    // needle hand moves; head, torso, stool and cloth are identical per frame.
    id: "seamstress-sitting",
    label: "Seamstress (sitting, mending)",
    category: "people",
    sprite: {
      // rest x3, pull, pull, rest x2, push, push, rest x3
      frames: [0, 0, 0, 1, 1, 0, 0, 2, 2, 0, 0, 0].map(
        (i) => `/game/npcs/seamstress-sitting/idle/${i}.png`,
      ),
      frameWidth: 48,
      frameHeight: 72,
      fps: 3,
      loop: true,
    },
    // Feet / stool legs at y70 of the 72 px frame, body centred on x24.5.
    anchor: { x: 0.51, y: 0.97 },
    defaultScale: 1,
    headHeight: 67,
  },
  {
    // A small field mouse, static for now (idle sniffing is a later variant).
    id: "field-mouse",
    label: "Field mouse",
    category: "animals",
    sprite: {
      frames: ["/game/npcs/field-mouse/idle/0.png"],
      frameWidth: 48,
      frameHeight: 48,
      fps: 0,
      loop: false,
    },
    // Silhouette x11-37 y13-39 of the 48x48 frame (feet at y39).
    anchor: { x: 0.5, y: 0.81 },
    defaultScale: 1,
  },
  // Wind-swayed vegetation: 3 frames played 0,1,0,2. The lower ~40% of every
  // frame is pixel-identical, so the roots never move; only the upper leaves
  // shift by 1-2 px. Default scales keep them near the vegetation of the scene
  // backgrounds (a 60 px bush at 1:1 is almost as tall as a villager); change
  // the scale per instance in the Decorator if needed.
  {
    id: "bush-round",
    label: "Bush (round, wind)",
    category: "ambient",
    sprite: {
      frames: [0, 1, 0, 2].map((i) => `/game/ambient/bush-round/${i}.png`),
      frameWidth: 64,
      frameHeight: 64,
      fps: 2,
      loop: true,
    },
    // Silhouette x2-62 y5-62 of the 64x64 frame.
    anchor: { x: 0.5, y: 0.97 },
    defaultScale: 0.6,
  },
  {
    id: "bush-tall",
    label: "Bush (tall, wind)",
    category: "ambient",
    sprite: {
      frames: [0, 1, 0, 2].map((i) => `/game/ambient/bush-tall/${i}.png`),
      frameWidth: 64,
      frameHeight: 64,
      fps: 2,
      loop: true,
    },
    // Silhouette x15-48 of the 64x64 frame; it reaches both the top and bottom
    // edges (a known trait of this first version).
    anchor: { x: 0.49, y: 1 },
    defaultScale: 0.75,
  },
  {
    id: "grass-tuft",
    label: "Grass tuft (wind)",
    category: "ambient",
    sprite: {
      frames: [0, 1, 0, 2].map((i) => `/game/ambient/grass-tuft/${i}.png`),
      frameWidth: 32,
      frameHeight: 32,
      fps: 2,
      loop: true,
    },
    // Silhouette x3-28 y5-29 of the 32x32 frame.
    anchor: { x: 0.48, y: 0.9 },
    defaultScale: 1,
  },
  {
    id: "fern-weed",
    label: "Fern (wind)",
    category: "ambient",
    sprite: {
      frames: [0, 1, 0, 2].map((i) => `/game/ambient/fern-weed/${i}.png`),
      frameWidth: 32,
      frameHeight: 32,
      fps: 2,
      loop: true,
    },
    // Silhouette x1-31 y3-31 of the 32x32 frame; rooted in the lower middle.
    anchor: { x: 0.5, y: 0.88 },
    defaultScale: 1,
  },
  // FIRE (art/ambient-life-pack/L-fire). Colours sampled from the tavern's own
  // fireplace and candles. Neither blocks the Doctor (no defaultCollider) and
  // neither emits light: any glow is authored separately.
  {
    // Small campfire: stones and logs are identical in every frame (rows >= 31),
    // only the flame moves. 7 frames, played in order.
    id: "campfire",
    label: "Campfire (animated)",
    category: "ambient",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6].map(
        (i) => `/game/ambient/campfire/${i}.png`,
      ),
      frameWidth: 48,
      frameHeight: 48,
      fps: 8,
      loop: true,
    },
    // Silhouette x9-39 y5-42 of the 48x48 frame; anchored at the stone ring.
    anchor: { x: 0.5, y: 0.88 },
    defaultScale: 1,
  },
  {
    // Candle flame ONLY (the candle itself is part of the scene or of another
    // prop): 8x8, 4 shapes played upright, left, upright, tall, right, upright,
    // tall, left. Anchored on the wick.
    id: "candle-flame",
    label: "Candle flame (animated)",
    category: "ambient",
    sprite: {
      frames: [0, 1, 0, 2, 3, 0, 2, 1].map(
        (i) => `/game/ambient/candle-flame/${i}.png`,
      ),
      frameWidth: 8,
      frameHeight: 8,
      fps: 8,
      loop: true,
    },
    // The flame is x2-4 y0-6 of the 8x8 frame; the wick is just below it.
    anchor: { x: 0.44, y: 0.88 },
    defaultScale: 1,
  },
  // NPC PASS (art/npc-pass, approved by Kilian). New ids: the originals
  // (blacksmith, miner, merchant, merchant-table, miner-recovering-working)
  // are untouched. No colliders and no placements: both are authored in the
  // Decorator.
  {
    // Blacksmith bust WITHOUT anvil (the anvil is scenery). Hammer up, strike
    // down in front of the apron, back up: [high, high, up, strike, strike, up].
    id: "blacksmith-hammer",
    label: "Blacksmith - hammer (no anvil)",
    category: "people",
    sprite: {
      frames: [0, 0, 1, 2, 2, 1].map((i) => `/game/npcs/blacksmith-hammer/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 64,
      fps: 6,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
  },
  {
    // Miner swing that ends at knee height (no rock, no ground hit): the
    // rock is placed separately. Ready, wind-up, up, up, strike, strike, wind-up.
    id: "miner-pick-swing",
    label: "Miner - pick swing (knee height)",
    category: "people",
    sprite: {
      // 12 in-betweens (PixelLab, pinned on the four original poses): ready, lift, overhead,
      // swing down, strike, recover. The original four poses stay in /idle.
      frames: Array.from({ length: 12 }, (_, i) => `/game/npcs/miner-pick-swing/smooth/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 10,
      loop: true,
    },
    // Boots at y80/81 of the 96x96 frame, like the original miner.
    anchor: { x: 0.5, y: 0.85 },
    defaultScale: 1,
  },
  {
    // The recovering miner (grey headband and shirt, bandaged lower leg)
    // seated on a three-legged stool with the pickaxe on his shoulder. Two
    // frames only: slow breathing, [0,0,0,1,1].
    id: "miner-recovering-seated-stool",
    label: "Miner (recovering, seated on stool, pick on shoulder)",
    category: "people",
    sprite: {
      frames: [0, 0, 0, 1, 1].map(
        (i) => `/game/npcs/miner-recovering-seated-stool/idle/${i}.png`,
      ),
      frameWidth: 128,
      frameHeight: 96,
      fps: 3,
      loop: true,
    },
    // Stool/boots of the 128x96 frame (silhouette x19-80 y19-91; 2026-11-17 legs and
    // stool scaled to 0.8 so he matches the other NPCs).
    anchor: { x: 0.4, y: 0.94 },
    defaultScale: 1,
  },
  {
    // Humbler merchant: cloth cap, brown wool vest, linen shirt, no gold.
    // Same face and pose as the original; 7-frame gesture loop.
    id: "merchant-humble",
    label: "Merchant - humble",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6].map((i) => `/game/npcs/merchant-humble/idle/${i}.png`),
      frameWidth: 96,
      frameHeight: 96,
      fps: 6,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
  },
  {
    // Draper's table: folded linen and wool, bolt of cloth, thread basket,
    // measuring stick. Static.
    id: "merchant-table-draper",
    label: "Merchant table - draper",
    category: "ambient",
    sprite: {
      frames: ["/game/npcs/merchant-table-draper/static.png"],
      frameWidth: 96,
      frameHeight: 64,
      fps: 0,
      loop: false,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // Same silhouette (x19-71 y9-55) and collider as the table it replaces.
    defaultCollider: { offsetX: -29, offsetY: -55, width: 53, height: 47 },
  },
  // 2026-11-16: the three stalls of the market street (between the apothecary and the farm). Each is
  // ONE piece: the seller behind the counter, seen from the front, meant to sit under the awnings of
  // the street's background. 128x96, with a light breathing idle. No default collider: Kilian paints it in /dev/collisions.
  ...(
    [
      ["market-stall-produce", "Market stall - fruit and vegetables"],
      ["market-stall-draper", "Market stall - cloth and leather"],
      ["market-stall-butcher", "Market stall - butcher"],
    ] as const
  ).map(([id, label]) => ({
    id,
    label,
    category: "ambient" as const,
    // 9-frame breathing idle (static.png stays next to it as the still version).
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `/game/npcs/${id}/idle/${i}.png`),
      frameWidth: 128,
      frameHeight: 96,
      fps: 6,
      loop: true,
    },
    anchor: { x: 0.5, y: 1 },
    defaultScale: 1,
    // The counter (2026-11-16, Kilian: "activate the default collider"): the lower 26 units of the sprite,
    // 116 wide, so the Doctor cannot walk through it. A default sized from the sprite; adjust it in the Decorator.
    defaultCollider: { offsetX: -58, offsetY: -26, width: 116, height: 26 },
  })),
  {
    // Day 2: the forest herb is a small pile; one pick-up gives TWO herbs (the
    // blacksmith's paste and the farmer's infusion). Same art and anchor as
    // medicinal-herb-dev, whose Day 1 pick-up still gives one.
    id: "medicinal-herb-pile",
    label: "Medicinal herb (world, pile of 2)",
    category: "resources",
    sprite: {
      frames: ["/game/resources/medicinal-herb/world.png"],
      frameWidth: 48,
      frameHeight: 48,
      fps: 0,
      loop: false,
    },
    anchor: { x: 0.48, y: 0.81 },
    defaultScale: 0.75,
    collectibleItemId: "medicinal-herb",
    collectibleQuantity: 2,
  },
  {
    // Village girl flying a kite. ONE composite on purpose: the string, kite
    // and tail are drawn from her hands (hand-built over the girl, 8 frames).
    id: "kite-girl",
    label: "Girl with a kite",
    category: "people",
    sprite: {
      frames: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `/game/npcs/kite-girl/idle/${i}.png`),
      frameWidth: 120,
      frameHeight: 136,
      fps: 6,
      loop: true,
    },
    // Her shoes: about x28, y120 of the 120x136 frame.
    anchor: { x: 0.24, y: 0.88 },
    defaultScale: 1,
  },
];

// FINAL-DAY (smartphone) VARIANTS of existing characters. They are ASSETS ONLY:
// nothing in the chapters uses them yet and they never replace the normal NPC.
// Each one is derived from its original definition, so the anchor, scale,
// collider and head height cannot drift apart, and only the art and the very
// slow two-frame cadence (a thumb tap, a head tilt) are its own. Frames live in
// /game/npcs/<id>-smartphone/idle/{0,1}.png at the same size as the original.
export const SMARTPHONE_VARIANT_BASE_IDS = [
  "woman-sweeping",
  "fisherman",
  "bartender",
  "baker",
  "villager-sitting",
  "woodcutter",
  "blacksmith",
  "woman-washing-clothes",
] as const;

const SMARTPHONE_FPS = 1.5;

const SMARTPHONE_VARIANTS: DecorAsset[] = SMARTPHONE_VARIANT_BASE_IDS.map(
  (baseId) => {
    const base = BASE_DECOR_ASSETS.find((asset) => asset.id === baseId);

    if (!base) {
      throw new Error(`Smartphone variant of an unknown asset: ${baseId}`);
    }

    return {
      ...base,
      id: `${baseId}-smartphone`,
      label: `${base.label} (smartphone)`,
      sprite: {
        ...base.sprite,
        frames: [0, 1].map(
          (i) => `/game/npcs/${baseId}-smartphone/idle/${i}.png`,
        ),
        fps: SMARTPHONE_FPS,
        loop: true,
      },
    };
  },
);

export const DECOR_ASSETS: DecorAsset[] = [
  ...BASE_DECOR_ASSETS,
  ...SMARTPHONE_VARIANTS,
];

export const DECOR_CATEGORY_ORDER: DecorCategory[] = [
  "people",
  "animals",
  "ambient",
  "resources",
  "narrative",
  "test",
];

// THE BODY BOX OF EVERY PERSON (2026-12-01, Kilian: "que el Doctor no pueda pisarlos ni caminar encima de ellos, pero el
// mínimo posible para que no bloqueen zonas"). Measured from each person's first frame: the width of the lowest 30% of
// the silhouette (legs, feet, skirt, or the body of one who sits or lies), 10% narrower on each side, and a shallow depth
// (about a third of the width, 6 to 22 units) ending at the silhouette's bottom. Unscaled units relative to the anchor,
// like AnchorHitbox. getInstanceCollider (above) uses it for a person with no collider of his own; a collider placed by hand
// (colliderEnabled + defaultCollider) still wins. Regenerate it only if a person's art changes.
export const NPC_FOOTPRINTS: Readonly<Record<string, AnchorHitbox>> = {
  "villager-pilot": { offsetX: -10, offsetY: -21, width: 21, height: 7 },
  "farmer-old": { offsetX: -16, offsetY: -21, width: 17, height: 6 },
  "villager-young": { offsetX: -10, offsetY: -21, width: 14, height: 6 },
  "merchant": { offsetX: -17, offsetY: -23, width: 24, height: 8 },
  "woman-washing-clothes": { offsetX: -23, offsetY: -31, width: 47, height: 17 },
  "blacksmith": { offsetX: -12, offsetY: -10, width: 28, height: 10 },
  "baker": { offsetX: -16, offsetY: -15, width: 28, height: 10 },
  "bartender": { offsetX: -14, offsetY: -14, width: 28, height: 10 },
  "woman-sweeping": { offsetX: -23, offsetY: -26, width: 34, height: 12 },
  "child-wooden-sword": { offsetX: -11, offsetY: -20, width: 23, height: 8 },
  "miner": { offsetX: -15, offsetY: -23, width: 24, height: 8 },
  "villager-sitting": { offsetX: -13, offsetY: -25, width: 22, height: 8 },
  "fisherman": { offsetX: -20, offsetY: -31, width: 45, height: 16 },
  "woodcutter": { offsetX: -22, offsetY: -25, width: 28, height: 10 },
  "villager-man-01": { offsetX: -13, offsetY: -21, width: 22, height: 8 },
  "villager-man-02": { offsetX: -14, offsetY: -20, width: 22, height: 8 },
  "villager-woman-01": { offsetX: -13, offsetY: -20, width: 18, height: 6 },
  "villager-woman-02": { offsetX: -17, offsetY: -24, width: 26, height: 9 },
  "villager-child-01": { offsetX: -10, offsetY: -17, width: 21, height: 7 },
  "bakers-husband-sick": { offsetX: -44, offsetY: -22, width: 86, height: 22 },
  "tavern-patient-sick": { offsetX: -3, offsetY: -13, width: 38, height: 13 },
  "injured-miner": { offsetX: -35, offsetY: -22, width: 70, height: 22 },
  "baker-standing": { offsetX: -10, offsetY: -7, width: 20, height: 7 },
  "stonecutter-stool": { offsetX: -20, offsetY: -26, width: 34, height: 12 },
  "stonecutter-bench-back": { offsetX: -17, offsetY: -26, width: 30, height: 10 },
  "villager-back-man-seated": { offsetX: -22, offsetY: -14, width: 27, height: 10 },
  "stonecutter-shovel": { offsetX: -18, offsetY: -22, width: 28, height: 10 },
  "woman-dusting": { offsetX: -12, offsetY: -17, width: 23, height: 8 },
  "priest-praying": { offsetX: -14, offsetY: -19, width: 19, height: 7 },
  "villager-back-man": { offsetX: -12, offsetY: -21, width: 22, height: 8 },
  "stonecutter-resting": { offsetX: -21, offsetY: -31, width: 42, height: 15 },
  "villager-back-woman": { offsetX: -12, offsetY: -20, width: 21, height: 7 },
  "villager-back-old": { offsetX: -14, offsetY: -21, width: 24, height: 8 },
  "elderly-man-with-jug": { offsetX: -16, offsetY: -22, width: 24, height: 8 },
  "elderly-woman-with-cane": { offsetX: -13, offsetY: -23, width: 21, height: 7 },
  "fruit-vegetable-seller-stall": { offsetX: -34, offsetY: -34, width: 68, height: 22 },
  "beekeeper": { offsetX: -22, offsetY: -24, width: 26, height: 9 },
  "farmer-hoeing": { offsetX: -15, offsetY: -27, width: 30, height: 10 },
  "witch-tavern-sitting": { offsetX: -20, offsetY: -14, width: 40, height: 14 },
  "witch-sitting-back": { offsetX: -23, offsetY: -16, width: 46, height: 16 },
  "elderly-man-seated": { offsetX: -9, offsetY: -8, width: 23, height: 8 },
  "elderly-woman-seated": { offsetX: -15, offsetY: -10, width: 30, height: 10 },
  "boy-spinning-top": { offsetX: -20, offsetY: -12, width: 33, height: 11 },
  "girl-jump-rope": { offsetX: -16, offsetY: -13, width: 34, height: 12 },
  "acolyte-bell": { offsetX: -12, offsetY: -8, width: 24, height: 8 },
  "praying-old-woman-back": { offsetX: -13, offsetY: -9, width: 25, height: 9 },
  "praying-man-side": { offsetX: -9, offsetY: -9, width: 26, height: 9 },
  "praying-young-woman": { offsetX: -14, offsetY: -9, width: 26, height: 9 },
  "knight-spear-shield": { offsetX: -15, offsetY: -11, width: 30, height: 11 },
  "carpenter-workbench": { offsetX: -34, offsetY: -22, width: 68, height: 22 },
  "child-bow-archer": { offsetX: -11, offsetY: -8, width: 22, height: 8 },
  "villager-man-01-v2": { offsetX: -11, offsetY: -8, width: 23, height: 8 },
  "villager-man-02-v2": { offsetX: -15, offsetY: -9, width: 26, height: 9 },
  "villager-woman-01-v2": { offsetX: -8, offsetY: -7, width: 19, height: 7 },
  "villager-woman-02-v2": { offsetX: -14, offsetY: -8, width: 24, height: 8 },
  "child-sitting-smartphone": { offsetX: -12, offsetY: -8, width: 22, height: 8 },
  "child-sitting-legs-smartphone": { offsetX: -14, offsetY: -9, width: 27, height: 10 },
  "fainted-man-smartphone": { offsetX: -36, offsetY: -14, width: 40, height: 14 },
  "fainted-woman-smartphone": { offsetX: -19, offsetY: -14, width: 39, height: 14 },
  "old-man-stool-smartphone": { offsetX: -14, offsetY: -10, width: 27, height: 10 },
  "old-man-bench-smartphone": { offsetX: -19, offsetY: -9, width: 25, height: 9 },
  "man-tankard-bust-smartphone": { offsetX: -17, offsetY: -11, width: 31, height: 11 },
  "woman-jug-bust-smartphone": { offsetX: -16, offsetY: -11, width: 32, height: 11 },
  "witch-conjuring-front": { offsetX: -16, offsetY: -11, width: 32, height: 11 },
  "woodcutter-day2-tired": { offsetX: -22, offsetY: -15, width: 43, height: 15 },
  "blacksmith-day2-hurt-hand": { offsetX: -18, offsetY: -13, width: 36, height: 13 },
  "farmer-hoeing-sick-lying": { offsetX: -12, offsetY: -6, width: 22, height: 8 },
  "witch-cave-lantern": { offsetX: -12, offsetY: -8, width: 23, height: 8 },
  "villager-child-01-doll": { offsetX: -14, offsetY: -10, width: 29, height: 10 },
  "miner-recovering-working": { offsetX: -19, offsetY: -13, width: 38, height: 13 },
  "seated-man-tankard-bust": { offsetX: -13, offsetY: -9, width: 25, height: 9 },
  "seamstress-sitting": { offsetX: -14, offsetY: -10, width: 28, height: 10 },
  "blacksmith-hammer": { offsetX: -13, offsetY: -10, width: 27, height: 10 },
  "miner-pick-swing": { offsetX: -15, offsetY: -9, width: 24, height: 8 },
  "miner-recovering-seated-stool": { offsetX: -19, offsetY: -14, width: 42, height: 15 },
  "merchant-humble": { offsetX: -17, offsetY: -23, width: 24, height: 8 },
  "kite-girl": { offsetX: -10, offsetY: -6, width: 18, height: 6 },
  "woman-sweeping-smartphone": { offsetX: -21, offsetY: -29, width: 58, height: 20 },
  "fisherman-smartphone": { offsetX: -20, offsetY: -30, width: 50, height: 17 },
  "bartender-smartphone": { offsetX: -13, offsetY: -12, width: 24, height: 8 },
  "baker-smartphone": { offsetX: -15, offsetY: -14, width: 26, height: 9 },
  "villager-sitting-smartphone": { offsetX: -13, offsetY: -25, width: 22, height: 8 },
  "woodcutter-smartphone": { offsetX: -20, offsetY: -26, width: 44, height: 15 },
  "blacksmith-smartphone": { offsetX: -16, offsetY: -10, width: 27, height: 10 },
  "woman-washing-clothes-smartphone": { offsetX: -23, offsetY: -31, width: 47, height: 17 },
};

const ASSETS_BY_ID = new Map(DECOR_ASSETS.map((asset) => [asset.id, asset]));

export function getDecorAsset(assetId: string): DecorAsset | undefined {
  return ASSETS_BY_ID.get(assetId);
}

// World collider of an instance (null when it has none or it is switched off).
// `instance.scale` is the size of this entity, sprite AND collider alike: the
// asset's defaultCollider (its shape at scale 1) is scaled around the anchor,
// same as the sprite. Flipping mirrors the scaled box around the anchor.
export function getInstanceCollider(
  instance: DecorInstance,
  asset: DecorAsset,
  ignoreEnabled = false,
): SceneCollider | null {
  // 2026-12-01 (Kilian): a person always has a body the Doctor cannot walk over. A collider placed by hand
  // (colliderEnabled + defaultCollider) wins; otherwise the minimal box of npcFootprints.ts. Not in the editors
  // (ignoreEnabled), which keep showing only what was authored, nor for animals and ambient decor.
  const manual = instance.colliderEnabled || ignoreEnabled ? asset.defaultCollider : undefined;
  const collider = manual ?? (!ignoreEnabled && asset.category === "people" ? NPC_FOOTPRINTS[asset.id] : undefined);

  if (!collider) {
    return null;
  }

  const width = collider.width * instance.scale;
  const height = collider.height * instance.scale;
  const offsetX = instance.flipX
    ? -(collider.offsetX * instance.scale + width)
    : collider.offsetX * instance.scale;

  return {
    id: `${instance.instanceId}-collider`,
    x: instance.x + offsetX,
    y: instance.y + collider.offsetY * instance.scale,
    width,
    height,
  };
}
