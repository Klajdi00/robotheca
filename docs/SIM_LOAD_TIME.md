# Try it in the browser: why LeKiwi and AM-ARM200 are slow (proposal)

Item 22.26.4, 2026-11-04. Proposal only; nothing built.

## Where the time goes (measured)

Live on robotheca.org, a fresh browser on this computer's connection, from
"Start the simulation" to the robot moving:

| Robot | Files from GitHub | Ready after |
|---|---|---|
| LeKiwi | 61.1 MB (46 files) | 18 s |
| AM-ARM200 | 47.1 MB (10 files) | 18 s |
| SO-101 (for comparison) | 16.1 MB | 7.5 s |

On this computer, with the files already downloaded: MuJoCo's own work
about 1.7 s for each, the simplification of the meshes over 200,000
triangles about 0.4 s a mesh (LeKiwi 3, AM-ARM200 2). **The time is the
download**, which grows with the connection: on a phone over 4G (about
20 Mbit/s) LeKiwi would need about 25 s for its files alone, more on a
slow line. The "about a minute" of 2026-11-04 was measured while the
full check ran beside it.

## Proposed fixes

1. **An honest progress message (half a day).** Before the click, the
   size is already said ("Downloads 61 MB from GitHub, once: your
   browser keeps them for next time"). During: the megabytes so far with
   a bar and the time left at the current speed; then "Simplifying 3
   detailed meshes" and "MuJoCo is preparing the model", so the page is
   never silent; above 30 MB, a line before the click: "a large robot:
   about half a minute on a fast connection".
2. **The simplification off the page's main thread, its result kept in
   the browser (1 day).** A Web Worker simplifies the meshes so the page
   never freezes on a phone, and the simplified meshes go into the
   browser's own store beside the downloaded files: a second visit skips
   both. A second visit already skips the download.
3. **Later, the big gain: smaller files to download (2–3 days).** The
   worker's check could keep a compressed copy of each robot's simulation
   meshes on Robotheca (as 3D previews are kept today), only when the
   licence allows modification and redistribution (LeKiwi: Apache-2.0).
   STL files shrink a lot when compressed; the browser would download a
   few MB instead of 61. It changes what Robotheca stores, so it waits
   for your decision.

**Recommended**: 1 and 2 together (about 1.5 days), then decide on 3.
