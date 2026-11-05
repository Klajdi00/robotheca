// What "Try it in the browser" says before anything loads (the owner,
// 2026-11-04: MABEL's 65 MB took about 100 seconds with no warning): the
// size of the robot's files and the wait to expect, then a click to start.
// The waits come from the measurements in docs/SIM_LOAD_TIME.md (download
// and MuJoCo's build, on a fast connection and on the test computer).

/** Files over this size take minutes, not seconds. */
const LONG = 30e6;
const MEDIUM = 10e6;

export function loadingWait(bytes: number): string {
  if (bytes >= LONG) return "loading takes 1 to 2 minutes";
  if (bytes >= MEDIUM) return "loading takes up to a minute";
  return "loading takes a few seconds";
}

/** "This robot's files are about 65 MB: loading takes 1 to 2 minutes." */
export function loadingNote(bytes: number, atMost = false): string {
  const mb =
    bytes >= 1e6
      ? `${Math.round(bytes / 1e6)} MB`
      : `${Math.max(1, Math.round(bytes / 1e3))} KB`;
  return `This robot's files are ${atMost ? "at most" : "about"} ${mb}: ${loadingWait(bytes)}.`;
}
