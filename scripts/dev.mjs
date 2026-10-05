// Usage: npm run dev
// The website (next dev on port 3100) and the worker together, as in
// production: imports are read and published by the worker. Stopping one
// stops both. `npm run dev:web` starts the website alone.

import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
let stopping = false;
const processes = [
  ["web", [require.resolve("next/dist/bin/next"), "dev", "-p", "3100"]],
  ["worker", [require.resolve("tsx/cli"), "scripts/worker.ts"]],
].map(([name, args]) => {
  const child = spawn(process.execPath, args, { stdio: "inherit" });
  child.on("exit", (code, signal) => {
    if (stopping) return;
    console.error(
      `\n${name} stopped (${signal ?? `exit ${code}`}): stopping the other one.`,
    );
    stop(code ?? 1);
  });
  return child;
});

function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of processes)
    if (child.exitCode === null) child.kill("SIGTERM");
  setTimeout(() => process.exit(code), 3000).unref();
}
process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));
