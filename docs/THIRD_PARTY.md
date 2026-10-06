# Third-party components with conditions

Most dependencies are MIT, ISC, BSD or Apache-2.0 (see `package-lock.json`).
These need more than a line in the lock file:

| Component | License | Where it runs | What we do |
|---|---|---|---|
| [occt-import-js](https://github.com/kovacsv/occt-import-js) 0.0.23 (OpenCascade compiled to WebAssembly) | LGPL-2.1 (OpenCascade: LGPL-2.1 with exception) | Worker child only (`src/lib/model/step.ts`), converting STEP files into our previews. Never sent to browsers. | Used unmodified from npm, loaded as a separate module; its license texts ship in `node_modules/occt-import-js/dist/`. Replaceable by any other version. |
