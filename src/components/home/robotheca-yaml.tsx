import Link from "next/link";
import { CHECK_PATH, GUIDE_PATH } from "@/lib/robot-yaml/moves";

// robotheca.yaml on the home page (the owner, 2026-11-08, for the 1.0
// announcement of Monday 9 November): a small "New" line above the
// headline, shown until 23 November (src/lib/home-news.ts), and a band for
// creators after the robot rows. Nothing in the header.

/** "New: robotheca.yaml 1.0…", above the headline. */
export function YamlNewsLine() {
  return (
    <p className="mb-3">
      <Link
        href={GUIDE_PATH}
        className="group inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold text-text-dark sm:text-[15px]"
      >
        <span className="flex-none rounded-chip border border-border-strong px-1.5 py-0.5 text-[12px] leading-none font-bold text-muted-dark">
          New
        </span>
        <span className="underline decoration-1 underline-offset-4 group-hover:text-link-hover">
          robotheca.yaml 1.0, the open standard for buildable robots
        </span>
      </Link>
    </p>
  );
}

/** "Made an open-source robot? Add one file.", after the robot rows. */
export function CreatorsBand() {
  return (
    <section
      aria-labelledby="home-creators"
      className="mt-[clamp(48px,5vw,72px)] flex flex-wrap items-end justify-between gap-x-12 gap-y-5 border-t-2 border-text-dark pt-5"
    >
      <div className="max-w-[640px] min-w-0 flex-[1_1_420px]">
        <h2
          id="home-creators"
          className="text-[clamp(22px,2vw,26px)] leading-[1.2] font-extrabold tracking-[-0.02em]"
        >
          Made an open-source robot? Add one file.
        </h2>
        <p className="mt-2 text-[16px] leading-normal text-pretty text-muted-dark">
          robotheca.yaml sits at the root of your repository and says what your
          robot needs: its parts, its cost, its licences and where its files
          are. Robotheca checks it automatically.
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link
          href={`${GUIDE_PATH}#make`}
          className="inline-flex h-11 items-center rounded-button bg-accent px-5 text-[15px] font-bold text-white hover:brightness-90"
        >
          Make my robotheca.yaml
        </Link>
        <Link
          href={CHECK_PATH}
          className="inline-flex h-11 items-center rounded-button border border-border-strong px-5 text-[15px] font-semibold text-text-dark hover:bg-panel-2"
        >
          Check a file
        </Link>
      </div>
    </section>
  );
}
