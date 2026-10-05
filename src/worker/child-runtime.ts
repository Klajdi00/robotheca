import { codeOf, type ToChild, type ToParent } from "./protocol";

// The child side of the protocol: run one task, ask the parent for files.

let nextId = 1;
const pending = new Map<
  number,
  { resolve: (value: unknown) => void; reject: (error: Error) => void }
>();

const send = (message: ToParent) => process.send!(message);

/** An error from the parent, with its code. */
export class ParentError extends Error {
  constructor(
    message: string,
    readonly code?: string,
  ) {
    super(message);
    this.name = "ParentError";
  }
}

/** Ask the parent (which has the network) to do something for us. */
export function request<T>(method: string, args: unknown[]): Promise<T> {
  const id = nextId++;
  return new Promise<T>((resolve, reject) => {
    pending.set(id, { resolve: resolve as (value: unknown) => void, reject });
    send({ type: "request", id, method, args });
  });
}

export function serve(
  tasks: Record<string, (input: never) => Promise<unknown>>,
) {
  if (!process.send) {
    console.error("This script runs only as a worker child process.");
    process.exit(2);
  }
  // The parent stopped (or was killed): stop too.
  process.on("disconnect", () => process.exit(1));
  let started = false;
  process.on("message", async (raw) => {
    const message = raw as ToChild;
    if (message.type === "reply") {
      const waiting = pending.get(message.id);
      pending.delete(message.id);
      if (!waiting) return;
      if (message.ok) waiting.resolve(message.value);
      else waiting.reject(new ParentError(message.error, message.code));
      return;
    }
    // One task per child: a new process for every task.
    if (started) return;
    started = true;
    const run = tasks[message.task];
    try {
      if (!run) throw new Error(`Unknown task ${message.task}`);
      send({
        type: "done",
        ok: true,
        value: await run(message.input as never),
      });
    } catch (e) {
      send({
        type: "done",
        ok: false,
        error: (e as Error).message,
        code: codeOf(e),
      });
    }
  });
}
