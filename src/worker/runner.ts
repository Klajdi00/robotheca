import { type RequestHandler, runInChild } from "./sandbox";

// The tasks a sandboxed child can run (src/worker/child.ts): reading a
// repository, checking a robot with its 3D conversion, and reading a
// robot's guide files. All run with the default limits.

export type TaskName = "import.analyse" | "robot.check" | "robot.texts";

/** Runs a task somewhere safe; tests swap it for a failing one. */
export type Runner = <T>(
  task: TaskName,
  input: unknown,
  handle: RequestHandler,
) => Promise<T>;

export const childRunner: Runner = (task, input, handle) =>
  runInChild({ task, input, handle });
