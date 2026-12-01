import type { LogicalRect, PolygonCollider, SceneCollider } from "../collision";
import type { OcclusionShape } from "../occlusion";
import type { Direction } from "../protagonist/useProtagonistController";

// 2026-12-01 (Kilian): the whole mine was made 20% bigger: every coordinate below was multiplied by 1.2 (with the
// world, see logicalUnitsPerAssetPixel in /dev/scene, and the people and flames placed in it).

// COLLIDERS (red): floor the feet cannot occupy.
export const mineInteriorColliders: SceneCollider[] = [
  { id: "mine-interior-1", x: 540, y: 0, width: 47, height: 193 },
  { id: "mine-interior-2", x: 206, y: 1, width: 331, height: 125 },
  { id: "mine-interior-3", x: 137, y: 1, width: 41, height: 122 },
  { id: "mine-interior-4", x: 174, y: 0, width: 43, height: 104 },
];

// FREE-HAND COLLIDERS (red shapes): same job as the colliders above,
// drawn point by point. The shape closes itself; it may be concave.
export const mineInteriorPolygonColliders: PolygonCollider[] = [
  { id: "mine-interior-poly-1", points: [{ x: 205, y: 126 }, { x: 214, y: 132 }, { x: 240, y: 130 }, { x: 247, y: 137 }, { x: 263, y: 138 }, { x: 263, y: 142 }, { x: 272, y: 143 }, { x: 275, y: 146 }, { x: 295, y: 146 }, { x: 306, y: 139 }, { x: 318, y: 142 }, { x: 359, y: 138 }, { x: 384, y: 143 }, { x: 398, y: 137 }, { x: 402, y: 142 }, { x: 409, y: 143 }, { x: 412, y: 139 }, { x: 422, y: 138 }, { x: 424, y: 142 }, { x: 436, y: 143 }, { x: 449, y: 151 }, { x: 481, y: 152 }, { x: 488, y: 146 }, { x: 522, y: 143 }, { x: 529, y: 146 }, { x: 536, y: 170 }, { x: 541, y: 170 }, { x: 552, y: 145 }, { x: 552, y: 114 }, { x: 542, y: 103 }, { x: 509, y: 84 }, { x: 473, y: 70 }, { x: 364, y: 52 }, { x: 181, y: 54 }, { x: 127, y: 46 }, { x: 55, y: 77 }, { x: 22, y: 128 }, { x: 13, y: 155 }, { x: 7, y: 202 }, { x: 17, y: 262 }, { x: 17, y: 288 }, { x: 36, y: 344 }, { x: 58, y: 364 }, { x: 90, y: 374 }, { x: 114, y: 374 }, { x: 139, y: 367 }, { x: 205, y: 368 }, { x: 274, y: 379 }, { x: 307, y: 389 }, { x: 325, y: 389 }, { x: 316, y: 374 }, { x: 300, y: 373 }, { x: 299, y: 366 }, { x: 274, y: 347 }, { x: 266, y: 349 }, { x: 254, y: 344 }, { x: 230, y: 344 }, { x: 214, y: 349 }, { x: 209, y: 343 }, { x: 187, y: 338 }, { x: 178, y: 348 }, { x: 162, y: 349 }, { x: 148, y: 346 }, { x: 140, y: 349 }, { x: 109, y: 337 }, { x: 91, y: 338 }, { x: 82, y: 330 }, { x: 56, y: 325 }, { x: 59, y: 318 }, { x: 66, y: 316 }, { x: 89, y: 314 }, { x: 100, y: 307 }, { x: 120, y: 307 }, { x: 121, y: 304 }, { x: 128, y: 302 }, { x: 132, y: 295 }, { x: 124, y: 294 }, { x: 116, y: 284 }, { x: 106, y: 284 }, { x: 100, y: 277 }, { x: 83, y: 281 }, { x: 80, y: 277 }, { x: 84, y: 274 }, { x: 80, y: 271 }, { x: 78, y: 275 }, { x: 71, y: 275 }, { x: 67, y: 272 }, { x: 67, y: 265 }, { x: 54, y: 264 }, { x: 40, y: 257 }, { x: 30, y: 236 }, { x: 28, y: 192 }, { x: 32, y: 185 }, { x: 79, y: 155 }, { x: 88, y: 154 }, { x: 89, y: 161 }, { x: 96, y: 164 }, { x: 114, y: 163 }, { x: 108, y: 138 }, { x: 94, y: 136 }, { x: 91, y: 128 }, { x: 82, y: 122 }, { x: 83, y: 119 }, { x: 121, y: 107 }, { x: 125, y: 100 }, { x: 136, y: 96 }, { x: 146, y: 85 }, { x: 193, y: 86 }, { x: 204, y: 90 }, { x: 210, y: 101 }, { x: 208, y: 126 }] },
  { id: "mine-interior-poly-2", points: [{ x: 125, y: 233 }, { x: 85, y: 234 }, { x: 79, y: 239 }, { x: 85, y: 257 }, { x: 113, y: 263 }, { x: 122, y: 252 }, { x: 125, y: 234 }] },
  { id: "mine-interior-poly-3", points: [{ x: 54, y: 262 }, { x: 64, y: 253 }, { x: 58, y: 235 }, { x: 64, y: 223 }, { x: 62, y: 209 }, { x: 72, y: 198 }, { x: 68, y: 175 }, { x: 76, y: 164 }, { x: 62, y: 162 }, { x: 44, y: 170 }, { x: 38, y: 179 }, { x: 29, y: 216 }, { x: 36, y: 248 }, { x: 46, y: 259 }, { x: 55, y: 260 }] },
  { id: "mine-interior-poly-4", points: [{ x: 308, y: 209 }, { x: 316, y: 204 }, { x: 334, y: 206 }, { x: 341, y: 200 }, { x: 385, y: 203 }, { x: 391, y: 233 }, { x: 370, y: 236 }, { x: 347, y: 230 }, { x: 329, y: 233 }, { x: 319, y: 226 }, { x: 308, y: 227 }, { x: 300, y: 220 }, { x: 310, y: 206 }] },
  { id: "mine-interior-poly-5", points: [{ x: 407, y: 378 }, { x: 425, y: 359 }, { x: 448, y: 355 }, { x: 462, y: 344 }, { x: 472, y: 343 }, { x: 496, y: 353 }, { x: 512, y: 341 }, { x: 532, y: 338 }, { x: 539, y: 325 }, { x: 550, y: 320 }, { x: 556, y: 312 }, { x: 557, y: 304 }, { x: 553, y: 296 }, { x: 563, y: 283 }, { x: 563, y: 258 }, { x: 566, y: 251 }, { x: 559, y: 239 }, { x: 572, y: 229 }, { x: 580, y: 229 }, { x: 582, y: 233 }, { x: 577, y: 244 }, { x: 580, y: 301 }, { x: 574, y: 316 }, { x: 570, y: 343 }, { x: 560, y: 362 }, { x: 542, y: 372 }, { x: 451, y: 382 }, { x: 416, y: 392 }, { x: 409, y: 392 }, { x: 407, y: 377 }] },
  { id: "mine-interior-poly-6", points: [{ x: 206, y: 107 }, { x: 199, y: 112 }, { x: 199, y: 124 }, { x: 211, y: 132 }, { x: 214, y: 106 }, { x: 206, y: 106 }, { x: 205, y: 109 }] },
];

// DEPTH SHAPES (violet): part of the background that covers the Doctor
// while his feet are above depthY (a treetop, a roof).
export const mineInteriorOccluders: OcclusionShape[] = [
  { id: "mine-interior-depth-1", depthY: 212, points: [{ x: 319, y: 199 }, { x: 316, y: 194 }, { x: 323, y: 194 }, { x: 335, y: 203 }, { x: 344, y: 192 }, { x: 344, y: 185 }, { x: 360, y: 179 }, { x: 376, y: 185 }, { x: 377, y: 196 }, { x: 386, y: 202 }, { x: 385, y: 210 }, { x: 328, y: 212 }, { x: 316, y: 208 }, { x: 318, y: 199 }] },
  { id: "mine-interior-depth-2", depthY: 238, points: [{ x: 82, y: 235 }, { x: 80, y: 224 }, { x: 102, y: 214 }, { x: 126, y: 227 }, { x: 126, y: 238 }, { x: 83, y: 238 }, { x: 80, y: 233 }] },
];

// TRANSITIONS (yellow): activation zones. No destination yet.
export const mineInteriorTransitions: (LogicalRect & { id: string })[] = [
  { id: "mine-interior-transition-1", x: 545, y: 202, width: 28, height: 29 },
  { id: "mine-interior-transition-2", x: 325, y: 371, width: 78, height: 22 },
];

// SPAWNS (blue): exact feet position on arrival, plus facing.
export const mineInteriorSpawns: { id: string; x: number; y: number; direction: Direction }[] = [
  { id: "mine-interior-spawn-1", x: 360, y: 336, direction: "south" },
  { id: "mine-interior-spawn-2", x: 499, y: 221, direction: "south" },
];
