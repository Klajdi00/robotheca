// Usage: npm run robots:photo-videos [-- --report]
// Animated GIF photos as looping videos (the owner's capacity fix 4,
// 2026-10-28): makes every missing one now, one after the other, instead
// of waiting for the worker's hourly 20 (src/lib/media/photo-video.ts).
// Reads the GIFs from GitHub; writes PhotoVideo rows only. On the server:
// `docker compose exec worker npm run robots:photo-videos`.
// --report only lists what is stored, with the weights.

import "dotenv/config";
import {
  photoVideoCandidates,
  runPhotoVideoJob,
} from "../src/lib/media/photo-video";

const kb = (n: number | null) =>
  n === null ? "-" : `${Math.round(n / 1024)} KB`;

async function main() {
  const { prisma } = await import("../src/lib/prisma-client");
  if (!process.argv.includes("--report")) {
    const srcs = await photoVideoCandidates(prisma, 10_000);
    console.log(`${srcs.length} GIF photo(s) without a video yet.`);
    for (const src of srcs) {
      try {
        console.log(`${await runPhotoVideoJob(prisma, { src })}  ${src}`);
      } catch (e) {
        console.log(`failed (tried again by the worker): ${String(e)}  ${src}`);
      }
    }
  }
  const rows = await prisma.photoVideo.findMany({
    select: {
      src: true,
      outcome: true,
      reason: true,
      gifBytes: true,
      mp4Bytes: true,
    },
    orderBy: { createdAt: "asc" },
  });
  let gif = 0;
  let mp4 = 0;
  console.log("\nStored:");
  for (const r of rows) {
    console.log(
      `${r.outcome.padEnd(5)} GIF ${kb(r.gifBytes).padStart(8)}  video ${kb(r.mp4Bytes).padStart(8)}  ${r.reason ?? ""}  ${r.src}`,
    );
    if (r.outcome === "VIDEO") {
      gif += r.gifBytes;
      mp4 += r.mp4Bytes ?? 0;
    }
  }
  console.log(
    `${rows.filter((r) => r.outcome === "VIDEO").length} video(s): ${kb(gif)} of GIFs shown as ${kb(mp4)}.`,
  );
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
