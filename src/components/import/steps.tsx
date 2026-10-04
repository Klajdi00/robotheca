const STEPS = [
  "Paste the link",
  "Check the files",
  "Review the robot card",
  "Publish",
];

/** The four import steps (mockups/import.html); `current` is 1-based. */
export function ImportSteps({ current }: { current: 1 | 2 | 3 | 4 }) {
  return (
    <ol aria-label="Import steps" className="flex flex-wrap gap-x-3 gap-y-2">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const done = n < current;
        const now = n === current;
        return (
          <li
            key={label}
            aria-current={now ? "step" : undefined}
            className={`flex flex-[1_1_200px] items-center gap-2.5 rounded-button bg-panel px-4 py-3 text-[15px] ${
              now
                ? "border-2 border-accent font-semibold text-text"
                : "border border-border text-muted"
            }`}
          >
            <span
              className={`inline-flex size-7 flex-none items-center justify-center rounded-full font-mono text-[14px] ${
                done
                  ? "bg-link text-bg"
                  : now
                    ? "bg-accent text-white"
                    : "border border-border-strong"
              }`}
            >
              {done ? (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  role="img"
                  aria-label="Done"
                >
                  <path d="M5 12l5 5 9-10" />
                </svg>
              ) : (
                n
              )}
            </span>
            {label}
          </li>
        );
      })}
    </ol>
  );
}
