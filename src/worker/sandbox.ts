import { type ChildProcess, fork } from "node:child_process";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { codeOf, type ToChild, type ToParent } from "./protocol";

// Runs one task in a child process with time and memory limits
// (docs/SECURITY.md §1.3). The child gets no environment (no database URL,
// no secrets) and no shell; it asks the parent for any file it needs.

export interface Limits {
  /** Wall-clock time for the whole task. */
  timeoutMs: number;
  /** V8 heap limit (--max-old-space-size). */
  heapMb: number;
  /** Resident memory limit, enforced where the OS lets us read it (Linux). */
  rssMb: number;
}

/**
 * Per task (docs/SECURITY.md §1.3). Measured on the seven seed robots
 * (2026-10-05): the largest 3D conversion peaks at 242 MB resident memory
 * and the slowest takes 21 s, so these leave a margin of three or more.
 */
export const DEFAULT_LIMITS: Limits = {
  timeoutMs: 180_000,
  heapMb: 512,
  rssMb: 768,
};

export class SandboxError extends Error {
  constructor(
    readonly code: "timeout" | "memory" | "crashed" | "failed",
    message: string,
    /** For "failed": the task error's own code (GitHubError's…), if any. */
    readonly detail?: string,
  ) {
    super(message);
    this.name = "SandboxError";
  }
}

export const CHILD_SCRIPT = path.join(
  process.cwd(),
  "src",
  "worker",
  "child.ts",
);

/** Answers the child's requests (downloads); throws to refuse one. */
export type RequestHandler = (
  method: string,
  args: unknown[],
) => Promise<unknown>;

async function rssMb(pid: number): Promise<number | null> {
  if (process.platform !== "linux") return null;
  try {
    const status = await readFile(`/proc/${pid}/status`, "utf8");
    const kb = Number(status.match(/^VmRSS:\s+(\d+)\s+kB/m)?.[1]);
    return Number.isFinite(kb) ? kb / 1024 : null;
  } catch {
    return null;
  }
}

export function runInChild<T>(options: {
  task: string;
  input: unknown;
  limits?: Partial<Limits>;
  handle?: RequestHandler;
  /** The child entry point (tests use their own). */
  script?: string;
}): Promise<T> {
  const limits = { ...DEFAULT_LIMITS, ...options.limits };
  const script = options.script ?? CHILD_SCRIPT;
  const execArgv = [
    ...(/\.[cm]?ts$/.test(script) ? ["--import", "tsx"] : []),
    `--max-old-space-size=${limits.heapMb}`,
  ];
  // Nothing from our environment: Windows still needs SystemRoot to start.
  const env: NodeJS.ProcessEnv = {
    NODE_ENV: process.env.NODE_ENV ?? "production",
  };
  if (process.env.SystemRoot) env.SystemRoot = process.env.SystemRoot;

  return new Promise<T>((resolve, reject) => {
    let child: ChildProcess;
    try {
      child = fork(script, [], {
        execArgv,
        env,
        cwd: process.cwd(),
        serialization: "advanced",
        stdio: ["ignore", "ignore", "pipe", "ipc"],
      });
    } catch (e) {
      reject(
        new SandboxError(
          "crashed",
          `Could not start the worker: ${(e as Error).message}`,
        ),
      );
      return;
    }

    let settled = false;
    let stderr = "";
    const finish = (error: SandboxError | null, value?: T) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      clearInterval(watchdog);
      if (child.exitCode === null) child.kill("SIGKILL");
      if (error) reject(error);
      else resolve(value as T);
    };

    const timer = setTimeout(
      () =>
        finish(
          new SandboxError(
            "timeout",
            `took longer than ${limits.timeoutMs / 1000} s`,
          ),
        ),
      limits.timeoutMs,
    );
    const watchdog = setInterval(async () => {
      if (!child.pid) return;
      const used = await rssMb(child.pid);
      if (used !== null && used > limits.rssMb) {
        finish(
          new SandboxError(
            "memory",
            `used more than ${limits.rssMb} MB of memory`,
          ),
        );
      }
    }, 250);

    child.stderr?.on("data", (chunk: Buffer) => {
      if (stderr.length < 64_000) stderr += chunk.toString();
    });

    child.on("message", async (raw) => {
      const message = raw as ToParent;
      if (message.type === "done") {
        if (message.ok) finish(null, message.value as T);
        else finish(new SandboxError("failed", message.error, message.code));
        return;
      }
      if (message.type === "request") {
        let reply: ToChild;
        try {
          if (!options.handle) throw new Error("No requests allowed");
          reply = {
            type: "reply",
            id: message.id,
            ok: true,
            value: await options.handle(message.method, message.args),
          };
        } catch (e) {
          reply = {
            type: "reply",
            id: message.id,
            ok: false,
            error: (e as Error).message,
            code: codeOf(e),
          };
        }
        if (!settled && child.connected) child.send(reply);
      }
    });

    child.on("exit", (code, signal) => {
      if (settled) return;
      const outOfMemory = /heap limit|out of memory|allocation failed/i.test(
        stderr,
      );
      finish(
        outOfMemory
          ? new SandboxError(
              "memory",
              `ran out of memory (more than ${limits.heapMb} MB)`,
            )
          : new SandboxError(
              "crashed",
              `stopped unexpectedly (${signal ?? `exit ${code}`})`,
            ),
      );
    });

    child.on("error", (e) => finish(new SandboxError("crashed", e.message)));
    child.send({
      type: "task",
      task: options.task,
      input: options.input,
    } satisfies ToChild);
  });
}
