import { notFound } from "next/navigation";
import type { ReactNode } from "react";

// The /dev/* pages are the author's TOOLS (Decorator, collisions, test starts...). In a PRODUCTION build (what gets published)
// they answer 404 (2026-12-07; before, they showed a short notice with status 200). `next dev` shows them as always; set
// NEXT_PUBLIC_SHOW_DEV=1 to keep them in a build (2026-11-20).
const HIDDEN = process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_SHOW_DEV !== "1";

export default function DevLayout({ children }: { children: ReactNode }) {
  if (HIDDEN) notFound();
  return <>{children}</>;
}
