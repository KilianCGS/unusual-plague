import type { CSSProperties } from "react";

import { PIXEL_FONT_FAMILY } from "./pixelFont";
import styles from "./DayEndSign.module.css";

// The wooden sign at the top centre that says the day is over ("Go to your room"), with a golden
// aura so it is not missed. It only draws and takes no input.
// 2026-12-01: under it, the summary of the day (patients, errands), smaller.
export function DayEndSign({ text, lines = [] }: { text: string; lines?: readonly string[] }) {
  return (
    <div
      className={styles.sign}
      style={{ ["--ui-font" as string]: PIXEL_FONT_FAMILY } as CSSProperties}
      data-day-end-sign
      role="status"
    >
      <span className={styles.text}>{text}</span>
      {lines.map((line) => (
        <span key={line} className={styles.line} data-day-end-summary>
          {line}
        </span>
      ))}
    </div>
  );
}
