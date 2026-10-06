# Third-party components with conditions

Most dependencies are MIT, ISC, BSD or Apache-2.0 (see `package-lock.json`).
These need more than a line in the lock file:

| Component | License | Where it runs | What we do |
|---|---|---|---|
| [occt-import-js](https://github.com/kovacsv/occt-import-js) 0.0.23 (OpenCascade compiled to WebAssembly) | LGPL-2.1 (OpenCascade: LGPL-2.1 with exception) | Worker child only (`src/lib/model/step.ts`), converting STEP files into our previews. Never sent to browsers. | Used unmodified from npm, loaded as a separate module; its license texts ship in `node_modules/occt-import-js/dist/`. Replaceable by any other version. |
| [KiCanvas](https://github.com/theacodes/kicanvas) (build from kicanvas.org, 2026-04-28; repository at `b031159`) | MIT (bundles Earcut ISC, Newstroke, fonts and icons under OFL/Apache: see its LICENSE.md) | Visitors' browsers, loaded only when someone opens a KiCad file in the project files (`src/components/robots/files/kicad-view.tsx`). | Vendored in `public/vendor/kicanvas/` with its `LICENSE.md`. **One change:** the line that added a Google Fonts stylesheet is removed, so visitors' addresses never go to Google (the viewer is used without its icon toolbar). Original SHA-256 `ca910f25…865ab7`, ours `9d10b756…0b79e2`. |
