import path from "node:path";
import { describe, expect, it } from "vitest";
import { runInChild, SandboxError } from "@/worker/sandbox";

// The sandbox (docs/SECURITY.md §1.3): a child process per task, with no
// environment, a time limit and a memory limit.

const script = path.join(
  import.meta.dirname,
  "../../fixtures/worker/test-child.ts",
);
const run = <T>(
  task: string,
  options: Partial<Parameters<typeof runInChild>[0]> = {},
) => runInChild<T>({ task, input: null, script, ...options });

const failure = (promise: Promise<unknown>) =>
  promise.then(
    () => {
      throw new Error("expected the task to fail");
    },
    (e: unknown) => e as SandboxError,
  );

describe("runInChild", { timeout: 30_000 }, () => {
  it("returns the task's result, with typed arrays intact", async () => {
    const input = { text: "hello", bytes: new Uint8Array([1, 2, 3]) };
    const result = await run<typeof input>("echo", { input });
    expect(result.text).toBe("hello");
    expect(result.bytes).toBeInstanceOf(Uint8Array);
    expect([...result.bytes]).toEqual([1, 2, 3]);
  });

  it("gives the child no environment: no database URL, no secrets", async () => {
    process.env.ROBOTHECA_SANDBOX_SECRET = "must-not-leak";
    try {
      const keys = await run<string[]>("env");
      expect(keys).not.toContain("ROBOTHECA_SANDBOX_SECRET");
      expect(keys).not.toContain("DATABASE_URL");
      expect(keys).not.toContain("BETTER_AUTH_SECRET");
      expect(keys).not.toContain("LLM_API_KEY");
      expect(keys).not.toContain("GITHUB_TOKEN");
    } finally {
      delete process.env.ROBOTHECA_SANDBOX_SECRET;
    }
  });

  it("answers the child's requests through the parent's handler only", async () => {
    const handle = async (method: string, args: unknown[]) => {
      if (method !== "double") throw new Error(`Refused: ${method}`);
      return (args[0] as number) * 2;
    };
    expect(await run<number>("ask", { input: { value: 21 }, handle })).toBe(42);
    const refused = await failure(run("askRefused", { handle }));
    expect(refused.code).toBe("failed");
    expect(refused.message).toContain("Refused: forbidden");
    // No handler: every request is refused.
    expect((await failure(run("ask", { input: { value: 1 } }))).code).toBe(
      "failed",
    );
  });

  it("passes the task error's code to the parent", async () => {
    const e = await failure(run("fail"));
    expect(e).toBeInstanceOf(SandboxError);
    expect(e.code).toBe("failed");
    expect(e.detail).toBe("not_found");
    expect(e.message).toBe("no such repository");
  });

  it("stops a task that takes too long", async () => {
    const started = Date.now();
    const e = await failure(run("sleep", { limits: { timeoutMs: 1500 } }));
    expect(e.code).toBe("timeout");
    expect(Date.now() - started).toBeLessThan(10_000);
  });

  it("stops a task that fills its heap", async () => {
    const e = await failure(
      run("heap", { limits: { heapMb: 64, timeoutMs: 20_000 } }),
    );
    expect(e.code).toBe("memory");
  });

  // Memory outside the heap (buffers) is watched through /proc on Linux,
  // where Robotheca runs in production.
  it.runIf(process.platform === "linux")(
    "stops a task that uses too much memory outside the heap",
    async () => {
      const e = await failure(
        run("buffers", { limits: { rssMb: 256, timeoutMs: 20_000 } }),
      );
      expect(e.code).toBe("memory");
    },
  );

  it("reports a child that exits by itself", async () => {
    const e = await failure(run("crash"));
    expect(e.code).toBe("crashed");
    expect(e.message).toContain("exit 3");
  });

  it("refuses an unknown task", async () => {
    const e = await failure(run("format-disk"));
    expect(e.code).toBe("failed");
    expect(e.message).toContain("Unknown task");
  });
});
