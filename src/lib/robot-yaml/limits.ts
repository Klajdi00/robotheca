// robot.yaml files come from repositories we do not control: keep every
// resource bounded. A real robot.yaml is a few kilobytes.

/** Largest accepted file, in UTF-8 bytes. */
export const MAX_BYTES = 64 * 1024;

/** Alias expansions allowed while building the data (stops "billion laughs"). */
export const MAX_ALIAS_COUNT = 50;

/** Nested lists/mappings allowed. A valid robot.yaml needs 3 (build_steps → item). */
export const MAX_DEPTH = 32;

/** Errors reported per file; only the first ones are kept. */
export const MAX_ERRORS = 50;
