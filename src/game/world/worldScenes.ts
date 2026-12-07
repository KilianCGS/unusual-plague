import {
  apothecaryMainZoneColliders,
  apothecaryMainZoneSpawns,
  apothecaryMainZoneTransitions,
} from "../apothecary/apothecaryMainZoneGeometry";
import {
  apothecaryStreetColliders,
  apothecaryStreetSpawns,
  apothecaryStreetTransitions,
} from "../apothecary-street/apothecaryStreetGeometry";
import {
  bakeryInteriorColliders,
  bakeryInteriorSpawns,
  bakeryInteriorTransitions,
} from "../bakery-interior/bakeryInteriorGeometry";
import {
  bakeryStreetColliders,
  bakeryStreetSpawns,
  bakeryStreetTransitions,
} from "../bakery-street/bakeryStreetGeometry";
import type {
  LogicalRect,
  PolygonCollider,
  SceneCollider,
} from "../collision";
import type { OcclusionShape } from "../occlusion";
import {
  doctorRoomRedesignColliders,
  doctorRoomRedesignSpawns,
  doctorRoomRedesignTransitions,
} from "../doctor-room/doctorRoomRedesignGeometry";
import {
  farmColliders,
  farmSpawns,
  farmTransitions,
} from "../farm/farmGeometry";
import {
  forestColliders,
  forestSpawns,
  forestTransitions,
} from "../forest/forestGeometry";
import {
  millFarmlandColliders,
  millFarmlandSpawns,
  millFarmlandTransitions,
} from "../mill-farmland/millFarmlandGeometry";
import {
  mineInteriorColliders,
  mineInteriorOccluders,
  mineInteriorPolygonColliders,
  mineInteriorSpawns,
  mineInteriorTransitions,
} from "../mine-interior/mineInteriorGeometry";
import {
  mineNaturalCaveColliders,
  mineNaturalCavePolygonColliders,
  mineNaturalCaveSpawns,
  mineNaturalCaveTransitions,
} from "../mine-natural-cave/mineNaturalCaveGeometry";
import {
  mountainPathColliders,
  mountainPathSpawns,
  mountainPathTransitions,
} from "../mountain-path/mountainPathGeometry";
import {
  outskirtsColliders,
  outskirtsSpawns,
  outskirtsTransitions,
} from "../outskirts/outskirtsGeometry";
import {
  plazaColliders,
  plazaSpawns,
  plazaTransitions,
} from "../plaza/plazaGeometry";
import { NEW_WORLD_SCENES } from "../new-world-map/newWorldScenes";
import type { Direction } from "../protagonist/useProtagonistController";
import {
  smithyInteriorColliders,
  smithyInteriorSpawns,
  smithyInteriorTransitions,
} from "../smithy-interior/smithyInteriorGeometry";
import {
  smithyStreetColliders,
  smithyStreetSpawns,
  smithyStreetTransitions,
} from "../smithy-street/smithyStreetGeometry";
import {
  tavernInteriorColliders,
  tavernInteriorOccluders,
  tavernInteriorSpawns,
  tavernInteriorTransitions,
} from "../tavern-interior/tavernInteriorGeometry";
import {
  tavernStreetColliders,
  tavernStreetSpawns,
  tavernStreetTransitions,
} from "../tavern-street/tavernStreetGeometry";
// Exterior visuals (background, asset size, zoom) are reused from the
// /dev/scene definitions so the game looks exactly like what was tested
// there. They will move together with camera.ts in the camera refactor.
import { DEV_SCENES, type DevScene } from "../../app/dev/scene/scenes";

// World map (V1). Raw geometry ids stay untouched in the geometry files; the
// semantic names live here: exits are `to-<scene>`, arrivals `from-<scene>`.
//
//   Doctor Room <-> Botica interior <-> Calle Botica <-> Plaza <-> Calle Taberna <-> Afueras <-> Bosque
//                                                         Calle Taberna <-> Taberna interior
//                                                         Plaza <-> Calle Panaderia <-> Panaderia interior
//                                                         Plaza <-> Calle Herreria <-> Herreria interior
//                                                                    Calle Herreria <-> Mountain Path <-> Mina Principal <-> Camara Natural
//   Afueras <-> Farm <-> Tierras del Molino (Mill Farmland)
//
// Geometry zones that are deliberately NOT listed as exits stay inactive (a
// zone that is not an exit does nothing):
//   mill-farmland-transition-1  (Barn door, future Barn interior)
// Their reserved spawns are not registered as arrivals either:
//   mill-farmland-spawn-2 (future barn exit).
// doctor-room-redesign-spawn-2 is deliberately never used as a walk-in arrival: it
// is the chapter-start / narrative wake spawn.

export type SceneId =
  | "apothecary-interior"
  | "apothecary-street"
  | "plaza"
  | "tavern-street"
  | "tavern-interior"
  | "outskirts"
  | "forest"
  | "forest-cottage"
  | "forest-cottage-interior"
  | "granary-interior"
  | "farm"
  | "mill-farmland"
  | "bakery-street"
  | "bakery-interior"
  | "bakers-bedroom"
  | "smithy-street"
  | "smithy-interior"
  | "mountain-path"
  | "quarry"
  | "forest-deep"
  | "forest-glade"
  | "market-street"
  | "mine-interior"
  | "mine-natural-cave"
  | "doctor-room";

export type SpawnPoint = { x: number; y: number; direction: Direction };

export type SceneExit = {
  // Semantic name of the exit, e.g. "to-plaza".
  name: string;
  zone: LogicalRect;
  targetScene: SceneId;
  // Semantic name of an arrival in the target scene, e.g. "from-apothecary-street".
  targetSpawn: string;
};

type WorldSceneBase = {
  id: SceneId;
  colliders: SceneCollider[];
  // Free-hand red shapes drawn in /dev/collisions (optional).
  polygonColliders?: PolygonCollider[];
  // Violet depth shapes drawn in /dev/collisions (optional): parts of the
  // background that cover the Doctor when he is north of their depth line.
  occluders?: OcclusionShape[];
  exits: SceneExit[];
  arrivals: Record<string, SpawnPoint>;
};

export type ExteriorWorldScene = WorldSceneBase & {
  kind: "exterior";
  visual: DevScene;
  // A narrative microscene: drawn from its composition only. The Doctor is not
  // the controllable protagonist there (he is a placed picture) and there is no
  // spawn, movement, collision or exit.
  narrative?: true;
};
export type InteriorWorldScene = WorldSceneBase & { kind: "interior" };
export type WorldScene = ExteriorWorldScene | InteriorWorldScene;

function pick<T extends { id: string }>(items: T[], id: string): T {
  const item = items.find((candidate) => candidate.id === id);

  if (!item) {
    throw new Error(`Missing geometry id: ${id}`);
  }

  return item;
}

function spawnAt(
  spawns: { id: string; x: number; y: number; direction: Direction }[],
  id: string,
): SpawnPoint {
  const { x, y, direction } = pick(spawns, id);

  return { x, y, direction };
}

function visualOf(devSceneId: string): DevScene {
  return pick(DEV_SCENES, devSceneId);
}

// The OLD exterior world (default). The new one lives in src/game/new-world-map.
export const OLD_WORLD_SCENES: Record<
  Exclude<
    SceneId,
    | "forest-cottage"
    | "forest-cottage-interior"
    | "granary-interior"
    | "quarry"
    | "forest-deep"
    | "forest-glade"
    | "market-street"
  >,
  WorldScene
> = {
  "apothecary-interior": {
    id: "apothecary-interior",
    kind: "interior",
    colliders: apothecaryMainZoneColliders,
    exits: [
      {
        // The arch at the top: to the Doctor's Room.
        name: "to-doctor-room",
        zone: pick(
          apothecaryMainZoneTransitions,
          "apothecary-main-zone-transition-2",
        ),
        targetScene: "doctor-room",
        targetSpawn: "from-apothecary-interior",
      },
      {
        // The bottom exit: to Calle Botica.
        name: "to-apothecary-street",
        zone: pick(
          apothecaryMainZoneTransitions,
          "apothecary-main-zone-transition-1",
        ),
        targetScene: "apothecary-street",
        targetSpawn: "from-apothecary-interior",
      },
    ],
    arrivals: {
      // The game's boot position: in front of the bottom exit, like arriving
      // from the street.
      start: spawnAt(apothecaryMainZoneSpawns, "apothecary-main-zone-spawn-1"),
      "from-apothecary-street": spawnAt(
        apothecaryMainZoneSpawns,
        "apothecary-main-zone-spawn-1",
      ),
      // Down from the Doctor's Room: below the arch, facing south into the
      // room.
      "from-doctor-room": spawnAt(
        apothecaryMainZoneSpawns,
        "apothecary-main-zone-spawn-2",
      ),
    },
  },
  "doctor-room": {
    id: "doctor-room",
    kind: "exterior",
    visual: visualOf("doctor-room"),
    colliders: doctorRoomRedesignColliders,
    exits: [
      {
        name: "to-apothecary-interior",
        zone: pick(doctorRoomRedesignTransitions, "doctor-room-redesign-transition-1"),
        targetScene: "apothecary-interior",
        targetSpawn: "from-doctor-room",
      },
    ],
    arrivals: {
      // Physical arrival from the Botica, facing into the room.
      "from-apothecary-interior": spawnAt(
        doctorRoomRedesignSpawns,
        "doctor-room-redesign-spawn-1",
      ),
      // The start of a chapter: the Doctor has just got up, facing south.
      // doctor-room-redesign-spawn-2 is deliberately NOT a walk-in arrival; only a
      // chapter start (see chapterStart.ts) uses it.
      "chapter-start": spawnAt(doctorRoomRedesignSpawns, "doctor-room-redesign-spawn-2"),
    },
  },
  "apothecary-street": {
    id: "apothecary-street",
    kind: "exterior",
    visual: visualOf("apothecary-street"),
    colliders: apothecaryStreetColliders,
    exits: [
      {
        // South end: to Plaza.
        name: "to-plaza",
        zone: pick(
          apothecaryStreetTransitions,
          "apothecary-street-transition-1",
        ),
        targetScene: "plaza",
        targetSpawn: "from-apothecary-street",
      },
      {
        // North end: the Apothecary door.
        name: "to-apothecary-interior",
        zone: pick(
          apothecaryStreetTransitions,
          "apothecary-street-transition-2",
        ),
        targetScene: "apothecary-interior",
        targetSpawn: "from-apothecary-street",
      },
    ],
    arrivals: {
      "from-apothecary-interior": spawnAt(
        apothecaryStreetSpawns,
        "apothecary-street-spawn-1",
      ),
      "from-plaza": spawnAt(
        apothecaryStreetSpawns,
        "apothecary-street-spawn-2",
      ),
    },
  },
  plaza: {
    id: "plaza",
    kind: "exterior",
    visual: visualOf("plaza"),
    colliders: plazaColliders,
    exits: [
      {
        // North.
        name: "to-apothecary-street",
        zone: pick(plazaTransitions, "plaza-transition-1"),
        targetScene: "apothecary-street",
        targetSpawn: "from-plaza",
      },
      {
        // East.
        name: "to-tavern-street",
        zone: pick(plazaTransitions, "plaza-transition-3"),
        targetScene: "tavern-street",
        targetSpawn: "from-plaza",
      },
      {
        // South: to Calle Panaderia.
        name: "to-bakery-street",
        zone: pick(plazaTransitions, "plaza-transition-4"),
        targetScene: "bakery-street",
        targetSpawn: "from-plaza",
      },
      {
        // West: to Calle Herreria.
        name: "to-smithy-street",
        zone: pick(plazaTransitions, "plaza-transition-2"),
        targetScene: "smithy-street",
        targetSpawn: "from-plaza",
      },
    ],
    arrivals: {
      "from-tavern-street": spawnAt(plazaSpawns, "plaza-spawn-1"),
      "from-apothecary-street": spawnAt(plazaSpawns, "plaza-spawn-2"),
      "from-bakery-street": spawnAt(plazaSpawns, "plaza-spawn-4"),
      "from-smithy-street": spawnAt(plazaSpawns, "plaza-spawn-3"),
    },
  },
  "tavern-street": {
    id: "tavern-street",
    kind: "exterior",
    visual: visualOf("calle-taberna"),
    colliders: tavernStreetColliders,
    exits: [
      {
        // Left end: to Plaza.
        name: "to-plaza",
        zone: pick(tavernStreetTransitions, "tavern-street-transition-1"),
        targetScene: "plaza",
        targetSpawn: "from-tavern-street",
      },
      {
        // Right end: to Afueras.
        name: "to-outskirts",
        zone: pick(tavernStreetTransitions, "tavern-street-transition-2"),
        targetScene: "outskirts",
        targetSpawn: "from-tavern-street",
      },
      {
        // The Tavern door.
        name: "to-tavern-interior",
        zone: pick(tavernStreetTransitions, "tavern-street-transition-3"),
        targetScene: "tavern-interior",
        targetSpawn: "from-tavern-street",
      },
    ],
    arrivals: {
      "from-outskirts": spawnAt(tavernStreetSpawns, "tavern-street-spawn-1"),
      "from-plaza": spawnAt(tavernStreetSpawns, "tavern-street-spawn-2"),
      "from-tavern-interior": spawnAt(
        tavernStreetSpawns,
        "tavern-street-spawn-3",
      ),
    },
  },
  // Asset-driven interior like bakery-interior / smithy-interior.
  "tavern-interior": {
    id: "tavern-interior",
    kind: "exterior",
    visual: visualOf("tavern-interior"),
    colliders: tavernInteriorColliders,
    occluders: tavernInteriorOccluders,
    exits: [
      {
        // The south doorway: back to Calle Taberna.
        name: "to-tavern-street",
        zone: pick(tavernInteriorTransitions, "tavern-interior-transition-1"),
        targetScene: "tavern-street",
        targetSpawn: "from-tavern-interior",
      },
    ],
    arrivals: {
      "from-tavern-street": spawnAt(
        tavernInteriorSpawns,
        "tavern-interior-spawn-1",
      ),
    },
  },
  outskirts: {
    id: "outskirts",
    kind: "exterior",
    visual: visualOf("outskirts-brook-provisional"),
    colliders: outskirtsColliders,
    exits: [
      {
        // Right edge: to the Forest.
        name: "to-forest",
        zone: pick(outskirtsTransitions, "outskirts-transition-1"),
        targetScene: "forest",
        targetSpawn: "from-outskirts",
      },
      {
        // North edge: to Farm.
        name: "to-farm",
        zone: pick(outskirtsTransitions, "outskirts-transition-2"),
        targetScene: "farm",
        targetSpawn: "from-outskirts",
      },
      {
        // Left edge: back to Calle Taberna.
        name: "to-tavern-street",
        zone: pick(outskirtsTransitions, "outskirts-transition-3"),
        targetScene: "tavern-street",
        targetSpawn: "from-outskirts",
      },
    ],
    arrivals: {
      "from-farm": spawnAt(outskirtsSpawns, "outskirts-spawn-1"),
      "from-tavern-street": spawnAt(outskirtsSpawns, "outskirts-spawn-2"),
      "from-forest": spawnAt(outskirtsSpawns, "outskirts-spawn-3"),
    },
  },
  forest: {
    id: "forest",
    kind: "exterior",
    visual: visualOf("forest-v1"),
    colliders: forestColliders,
    exits: [
      {
        name: "to-outskirts",
        zone: pick(forestTransitions, "forest-transition-1"),
        targetScene: "outskirts",
        targetSpawn: "from-forest",
      },
    ],
    arrivals: {
      "from-outskirts": spawnAt(forestSpawns, "forest-spawn-1"),
    },
  },
  farm: {
    id: "farm",
    kind: "exterior",
    visual: visualOf("farm"),
    colliders: farmColliders,
    exits: [
      {
        // Right end: to Tierras del Molino.
        name: "to-mill-farmland",
        zone: pick(farmTransitions, "farm-transition-1"),
        targetScene: "mill-farmland",
        targetSpawn: "from-farm",
      },
      {
        // Bottom edge: back to Afueras (its north edge).
        name: "to-outskirts",
        zone: pick(farmTransitions, "farm-transition-2"),
        targetScene: "outskirts",
        targetSpawn: "from-farm",
      },
    ],
    arrivals: {
      "from-mill-farmland": spawnAt(farmSpawns, "farm-spawn-1"),
      "from-outskirts": spawnAt(farmSpawns, "farm-spawn-2"),
    },
  },
  "mill-farmland": {
    id: "mill-farmland",
    kind: "exterior",
    visual: visualOf("mill-farmland"),
    colliders: millFarmlandColliders,
    exits: [
      {
        // Left end: back to Farm.
        name: "to-farm",
        zone: pick(millFarmlandTransitions, "mill-farmland-transition-2"),
        targetScene: "farm",
        targetSpawn: "from-mill-farmland",
      },
    ],
    arrivals: {
      "from-farm": spawnAt(millFarmlandSpawns, "mill-farmland-spawn-1"),
    },
  },
  "bakery-street": {
    id: "bakery-street",
    kind: "exterior",
    visual: visualOf("bakery-street"),
    colliders: bakeryStreetColliders,
    exits: [
      {
        // North end: back to Plaza.
        name: "to-plaza",
        zone: pick(bakeryStreetTransitions, "bakery-street-transition-2"),
        targetScene: "plaza",
        targetSpawn: "from-bakery-street",
      },
      {
        // The Bakery door.
        name: "to-bakery-interior",
        zone: pick(bakeryStreetTransitions, "bakery-street-transition-1"),
        targetScene: "bakery-interior",
        targetSpawn: "from-bakery-street",
      },
    ],
    arrivals: {
      "from-plaza": spawnAt(bakeryStreetSpawns, "bakery-street-spawn-1"),
      "from-bakery-interior": spawnAt(
        bakeryStreetSpawns,
        "bakery-street-spawn-2",
      ),
    },
  },
  // The Bakery interior is a 389x242 asset-backed scene, so it uses the same
  // asset-driven renderer as the exteriors (`kind: "exterior"`); the Botica
  // interior scene is hard-wired to its own 480x270 room.
  "bakery-interior": {
    id: "bakery-interior",
    kind: "exterior",
    visual: visualOf("bakery-interior"),
    colliders: bakeryInteriorColliders,
    exits: [
      {
        name: "to-bakery-street",
        zone: pick(bakeryInteriorTransitions, "bakery-interior-transition-1"),
        targetScene: "bakery-street",
        targetSpawn: "from-bakery-interior",
      },
    ],
    arrivals: {
      "from-bakery-street": spawnAt(
        bakeryInteriorSpawns,
        "bakery-interior-spawn-1",
      ),
      // Back from the narrative bedroom: the same floor spot as the door, but
      // standing still facing south. Only this arrival; the other spawns keep
      // their own direction.
      "from-bakers-bedroom": {
        ...spawnAt(bakeryInteriorSpawns, "bakery-interior-spawn-1"),
        direction: "south",
      },
    },
  },
  // The Baker's Bedroom is a NARRATIVE microscene: the story takes the Doctor
  // there and back (see GameWorld) and the player never moves in it, so it has
  // no colliders, exits or doors, and no place of its own on the map.
  "bakers-bedroom": {
    id: "bakers-bedroom",
    kind: "exterior",
    narrative: true,
    visual: visualOf("bakers-bedroom"),
    colliders: [],
    exits: [],
    // No arrival: nobody spawns here (see `narrative`).
    arrivals: {},
  },
  "smithy-street": {
    id: "smithy-street",
    kind: "exterior",
    visual: visualOf("smithy-street"),
    colliders: smithyStreetColliders,
    exits: [
      {
        // The Smithy door.
        name: "to-smithy-interior",
        zone: pick(smithyStreetTransitions, "smithy-street-transition-1"),
        targetScene: "smithy-interior",
        targetSpawn: "from-smithy-street",
      },
      {
        // East end: back to Plaza.
        name: "to-plaza",
        zone: pick(smithyStreetTransitions, "smithy-street-transition-2"),
        targetScene: "plaza",
        targetSpawn: "from-smithy-street",
      },
      {
        // West end: to the Mountain Path.
        name: "to-mountain-path",
        zone: pick(smithyStreetTransitions, "smithy-street-transition-3"),
        targetScene: "mountain-path",
        targetSpawn: "from-smithy-street",
      },
    ],
    arrivals: {
      "from-plaza": spawnAt(smithyStreetSpawns, "smithy-street-spawn-1"),
      "from-mountain-path": spawnAt(
        smithyStreetSpawns,
        "smithy-street-spawn-2",
      ),
      "from-smithy-interior": spawnAt(
        smithyStreetSpawns,
        "smithy-street-spawn-3",
      ),
    },
  },
  // Asset-driven scene like bakery-interior (not the hard-wired Botica room).
  "smithy-interior": {
    id: "smithy-interior",
    kind: "exterior",
    visual: visualOf("smithy-interior"),
    colliders: smithyInteriorColliders,
    exits: [
      {
        name: "to-smithy-street",
        zone: pick(smithyInteriorTransitions, "smithy-interior-transition-1"),
        targetScene: "smithy-street",
        targetSpawn: "from-smithy-interior",
      },
    ],
    arrivals: {
      "from-smithy-street": spawnAt(
        smithyInteriorSpawns,
        "smithy-interior-spawn-1",
      ),
    },
  },
  "mountain-path": {
    id: "mountain-path",
    kind: "exterior",
    visual: visualOf("mountain-path"),
    colliders: mountainPathColliders,
    exits: [
      {
        // East end: back to Calle Herreria.
        name: "to-smithy-street",
        zone: pick(mountainPathTransitions, "mountain-path-transition-1"),
        targetScene: "smithy-street",
        targetSpawn: "from-mountain-path",
      },
      {
        // West end: the mine entrance.
        name: "to-mine-interior",
        zone: pick(mountainPathTransitions, "mountain-path-transition-2"),
        targetScene: "mine-interior",
        targetSpawn: "from-mountain-path",
      },
    ],
    arrivals: {
      "from-smithy-street": spawnAt(
        mountainPathSpawns,
        "mountain-path-spawn-1",
      ),
      "from-mine-interior": spawnAt(
        mountainPathSpawns,
        "mountain-path-spawn-2",
      ),
    },
  },
  "mine-interior": {
    id: "mine-interior",
    kind: "exterior",
    visual: visualOf("mine-interior"),
    colliders: mineInteriorColliders,
    polygonColliders: mineInteriorPolygonColliders,
    occluders: mineInteriorOccluders,
    exits: [
      {
        // South exit: back to the Mountain Path.
        name: "to-mountain-path",
        zone: pick(mineInteriorTransitions, "mine-interior-transition-2"),
        targetScene: "mountain-path",
        targetSpawn: "from-mine-interior",
      },
      {
        // Passage on the natural-cave side, to the Camara Natural.
        name: "to-mine-natural-cave",
        zone: pick(mineInteriorTransitions, "mine-interior-transition-1"),
        targetScene: "mine-natural-cave",
        targetSpawn: "from-mine-interior",
      },
    ],
    arrivals: {
      // 2026-11-26 (the new mine): spawn-1 stands above the south exit, spawn-2 by the passage to the cave.
      "from-mountain-path": spawnAt(
        mineInteriorSpawns,
        "mine-interior-spawn-1",
      ),
      // 2026-12-02 (Kilian): coming out of the natural cave the Doctor faces west. Only this arrival; the spawn
      // keeps its own direction in the geometry.
      "from-mine-natural-cave": {
        ...spawnAt(mineInteriorSpawns, "mine-interior-spawn-2"),
        direction: "west",
      },
    },
  },
  "mine-natural-cave": {
    id: "mine-natural-cave",
    kind: "exterior",
    visual: visualOf("mine-natural-cave"),
    colliders: mineNaturalCaveColliders,
    polygonColliders: mineNaturalCavePolygonColliders,
    exits: [
      {
        name: "to-mine-interior",
        zone: pick(
          mineNaturalCaveTransitions,
          "mine-natural-cave-transition-1",
        ),
        targetScene: "mine-interior",
        targetSpawn: "from-mine-natural-cave",
      },
    ],
    arrivals: {
      "from-mine-interior": spawnAt(
        mineNaturalCaveSpawns,
        "mine-natural-cave-spawn-1",
      ),
    },
  },
};

// The world that is played: the new-world-map exteriors (and the two cottage
// scenes) over the old table, which still provides the interiors. The old
// exteriors in OLD_WORLD_SCENES are legacy and are no longer reachable.
export const WORLD_SCENES: Record<SceneId, WorldScene> = {
  ...OLD_WORLD_SCENES,
  ...NEW_WORLD_SCENES,
};
