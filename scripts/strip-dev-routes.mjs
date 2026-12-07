// Build step for the PUBLISHED site (see vercel.json). The /dev/* pages are the author's tools; the game itself only imports
// src/app/dev/scene/scenes.ts and camera.ts (not pages). On Vercel this removes the dev ROUTES (every page.tsx and the layout.tsx
// under src/app/dev) from the build checkout, so /dev/* is a real 404 and no tool code is bundled into _next/static.
// It does nothing outside Vercel (VERCEL=1) or when NEXT_PUBLIC_SHOW_DEV=1, so a local build never loses files.
import fs from "node:fs";
import path from "node:path";

if (process.env.VERCEL !== "1" || process.env.NEXT_PUBLIC_SHOW_DEV === "1") {
  console.log("strip-dev-routes: skipped (not a Vercel build, or NEXT_PUBLIC_SHOW_DEV=1)");
  process.exit(0);
}

const root = path.join(process.cwd(), "src", "app", "dev");
let removed = 0;
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name === "page.tsx" || (dir === root && entry.name === "layout.tsx")) {
      fs.rmSync(full);
      removed++;
    }
  }
}
if (fs.existsSync(root)) walk(root);
console.log(`strip-dev-routes: removed ${removed} dev route files from the build checkout`);
