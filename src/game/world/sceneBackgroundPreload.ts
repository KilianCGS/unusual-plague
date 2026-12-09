import { APOTHECARY_NIGHT_BACKGROUND, NIGHT_CHAPTER_ID, sceneForChapter } from "./nightScenes";
import { WORLD_SCENES, type SceneId } from "./worldScenes";

// The Botica's day painting is set in its stylesheet (ApothecaryScene.module.css), not in its data.
const APOTHECARY_DAY_BACKGROUND = "/game/areas/apothecary/apothecary-main-zone-background.png";
// If the image has not loaded after this long the scene is shown anyway (the player is never kept on black).
export const BACKGROUND_PRELOAD_TIMEOUT_MS = 6000;

// 2026-12-09: a player saw the characters appear before the background after a zone change. The scene used to be
// swapped after a fixed fade time and its background (a CSS background-image) only started loading when the new scene
// mounted. Now the destination's painting is fetched AND decoded during the fade-out, and the swap waits for it.
const pending = new Map<string, Promise<void>>();

function preloadImage(src: string): Promise<void> {
  const cached = pending.get(src);
  if (cached) return cached;

  const promise = new Promise<void>((resolve) => {
    if (typeof Image === "undefined") {
      resolve();
      return;
    }

    const image = new Image();
    image.src = src;
    // decode() resolves once the image is decoded; a failure is not an error for the player: show the scene anyway.
    image.decode().then(
      () => resolve(),
      () => {
        pending.delete(src); // let a later visit try again
        resolve();
      },
    );
  });

  pending.set(src, promise);
  return promise;
}

// The painting the scene will be drawn with in this chapter (the occluders reuse the same image).
export function sceneBackgroundSrc(sceneId: SceneId, chapterId: string): string | null {
  const scene = WORLD_SCENES[sceneId];

  if (!scene) return null;
  if (scene.kind === "interior") {
    return chapterId === NIGHT_CHAPTER_ID ? APOTHECARY_NIGHT_BACKGROUND : APOTHECARY_DAY_BACKGROUND;
  }

  const themed = sceneForChapter(scene, chapterId);

  return themed.kind === "exterior" ? themed.visual.backgroundSrc : null;
}

// Starts loading the destination's background; the promise never rejects.
export function preloadSceneBackground(sceneId: SceneId, chapterId: string): Promise<void> {
  const src = sceneBackgroundSrc(sceneId, chapterId);

  return src ? preloadImage(src) : Promise.resolve();
}

// Resolves when the promise does, or after the timeout, whichever comes first.
export function withTimeout(promise: Promise<void>, ms: number): Promise<void> {
  return new Promise<void>((resolve) => {
    const id = window.setTimeout(resolve, ms);

    promise.then(() => {
      window.clearTimeout(id);
      resolve();
    });
  });
}
