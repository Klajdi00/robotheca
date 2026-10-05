// A worker child for the sandbox tests: tasks that misbehave on purpose.

import { request, serve } from "../../../src/worker/child-runtime";

const keep: unknown[] = [];

serve({
  async echo(input: unknown) {
    return input;
  },
  async env() {
    return Object.keys(process.env);
  },
  async ask(input: { value: number }) {
    return request<number>("double", [input.value]);
  },
  async askRefused() {
    return request("forbidden", []);
  },
  async fail() {
    throw Object.assign(new Error("no such repository"), {
      code: "not_found",
    });
  },
  async sleep() {
    await new Promise(() => {});
  },
  async crash() {
    process.exit(3);
  },
  /** Fills the V8 heap. */
  async heap() {
    for (;;) keep.push(new Array(1_000_000).fill(Math.random()));
  },
  /** Fills memory outside the heap (what the RSS watchdog is for). */
  async buffers() {
    for (;;) {
      keep.push(Buffer.alloc(32 * 1024 * 1024, 1));
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
  },
});
