# Seed robots

Real open-source robots that Robotheca starts with, one `*.robot.yaml` per
robot (see `docs/SEED_CANDIDATES.md` for how they were chosen and
`SKIPPED.md` for the candidates left out and why).

Rules for every seed file:

- The license of each repository was read from its LICENSE file(s) and README
  at the pinned commit. Hardware and software licenses are recorded separately.
  If the license is missing or unclear, the robot is skipped.
- `source.ref` is the full commit SHA the page is pinned to.
- Only facts the repository states are recorded (cost, times, specs). A
  comment above a value says where it comes from when that is not obvious.
- `files.images[0]`, when present, is an image of the robot from its own
  repository. A robot without one is allowed (the page shows a no-photo state).
- `estimated_cost` is copied from the repository with its currency, never
  converted.
- Every seed has a build guide: `build_steps` that open the creator's own
  instructions, a file at the pinned commit (`doc`) or the docs site or video
  the README points to (`url`). Hours only when the creator states them. A
  comment above the steps says where they come from.

Commands:

```bash
npm run seed -- --dry-run   # check every seed against GitHub, print the table, write nothing
npm run seed                # check, then load the robots that pass
```

`seed-options.json` holds per-seed options that are not part of robot.yaml:
`bomTables` picks which parts tables of the BOM file to read when the
automatic choice would be wrong (for example, two arms that share parts).
`commercialUse` (`{ value, note }`) is an editorial override stored in the
database only, for example when a README asks to contact the creator for
commercial use. `partLinks` (`{ links, evidence }`) links 3D meshes or links
to parts-list lines on behalf of Robotheca, not the creator: database only,
only where the repository makes the match certain (say how in `evidence`),
shown on the page as "Linked by Robotheca, not by the creator". The seed
refuses a link to a line or a mesh that does not exist. Each one is a
possible contribution back to the creator (`docs/CONTRIBUTIONS_BACK.md`).

3D models: while checking, the seed reads the URDF (or lists the printable
parts in `files.parts_3d`) at the pinned commit and records the original files
with their sizes. When loading, it converts them into a compressed glTF
preview stored in the database, only when commercial use is allowed (an
override counts) and the creator has not opted out
(`npm run preview:opt-out -- <slug>`). Otherwise the viewer downloads the
original files from GitHub. The creators' source files are never stored.
