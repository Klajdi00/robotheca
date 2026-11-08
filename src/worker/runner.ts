import { type Limits, type RequestHandler, runInChild } from "./sandbox";

// The tasks a sandboxed child can run (src/worker/child.ts): reading a
// repository, checking a robot with its 3D conversion, and reading a
// robot's guide files with the default limits; converting STEP files with
// larger ones (STEP_LIMITS).

export type TaskName =
  | "import.analyse"
  | "robot.check"
  | "robot.texts"
  | "model.step"
  | "model.simulate"
  | "model.urdf";

/** Runs a task somewhere safe; tests swap it for a failing one. */
export type Runner = <T>(
  task: TaskName,
  input: unknown,
  handle: RequestHandler,
  limits?: Partial<Limits>,
) => Promise<T>;

export const childRunner: Runner = (task, input, handle, limits) =>
  runInChild({ task, input, handle, limits });
