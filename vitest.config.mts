import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "src") },
  },
  test: {
    include: ["tests/unit/**/*.test.ts", "src/**/*.test.ts"],
    environment: "node",
    // On this computer with little free memory, tests that do real work
    // (50,000 log lines, a 217,800-triangle mesh) took up to 8 s beside the
    // other files, over the default 5 s (2026-11-05); a test that hangs
    // still fails.
    testTimeout: 20_000,
  },
});
