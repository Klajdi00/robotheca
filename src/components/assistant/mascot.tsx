import { cx } from "@/lib/cx";
import styles from "./mascot.module.css";

// The assistant's mascot, design B "the servo" (the owner's choice of
// 2026-11-04, mockups/mascot-b/): a hobby servo as a head, its mounting
// tabs as ears, its sticker holding two tall eyes, its cross horn on top.
// Drawn inline (no request, no image file); its four states are CSS only
// (mascot.module.css), still poses for visitors who turned off motion.
// Shown on its black tile, in the same colours in both themes.

export type MascotState = "idle" | "open" | "thinking" | "happy";

export function Mascot({
  state = "idle",
  className,
}: {
  state?: MascotState;
  className?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      focusable="false"
      data-state={state}
      className={cx(styles.m, className)}
    >
      <g className={styles.bob}>
        <rect x="29.5" y="11" width="5" height="6" fill="#A3A39D" />
        <g className={styles.horn}>
          <rect
            x="21"
            y="9.2"
            width="22"
            height="3.6"
            rx="1.8"
            fill="#F3F2EE"
          />
          <rect
            x="30.2"
            y="1"
            width="3.6"
            height="20"
            rx="1.8"
            fill="#F3F2EE"
          />
          <circle cx="32" cy="11" r="1.5" fill="#0B0B0C" />
        </g>
        <rect x="2" y="27" width="9" height="12" rx="1.5" fill="#1F6FEB" />
        <rect x="53" y="27" width="9" height="12" rx="1.5" fill="#1F6FEB" />
        <circle cx="6.3" cy="33" r="1.7" fill="#0B0B0C" />
        <circle cx="57.7" cy="33" r="1.7" fill="#0B0B0C" />
        <rect x="9" y="16" width="46" height="34" rx="3.5" fill="#1F6FEB" />
        <rect x="12.5" y="20" width="39" height="24" rx="2.5" fill="#F3F2EE" />
        <g className={styles.eye}>
          <rect
            x="16.5"
            y="22.5"
            width="13"
            height="19"
            rx="6.5"
            fill="#0B0B0C"
          />
          <g className={styles.pupil}>
            <circle cx="24.6" cy="28.6" r="2.8" fill="#F3F2EE" />
          </g>
          <rect
            x="34.5"
            y="22.5"
            width="13"
            height="19"
            rx="6.5"
            fill="#0B0B0C"
          />
          <g className={styles.pupil}>
            <circle cx="42.6" cy="28.6" r="2.8" fill="#F3F2EE" />
          </g>
        </g>
        <rect
          className={styles.lid}
          x="15.5"
          y="21.5"
          width="15"
          height="21"
          fill="#F3F2EE"
        />
        <rect
          className={styles.lid}
          x="33.5"
          y="21.5"
          width="15"
          height="21"
          fill="#F3F2EE"
        />
        <g
          className={styles.happy}
          stroke="#0B0B0C"
          strokeWidth="3.2"
          strokeLinecap="round"
        >
          <path d="M17 34q6-8.5 12 0M35 34q6-8.5 12 0" />
        </g>
        <path
          d="M28 50v6M32 50v6M36 50v6"
          strokeWidth="2.2"
          strokeLinecap="round"
          stroke="#F3F2EE"
        />
        <rect x="25.5" y="55" width="13" height="5" rx="1" fill="#A3A39D" />
      </g>
    </svg>
  );
}
