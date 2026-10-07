// MuJoCo's loader (Emscripten) imports Node's "module" only when it runs in
// Node. Browser bundles get this stand-in instead (next.config.ts); it is
// never called there.

export function createRequire(): never {
  throw new Error("Node's require is not available in the browser");
}
