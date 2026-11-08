import Link from "next/link";
import { Container } from "@/components/layout/section";

// "Suggest a robot" (track B, BUILD_PLAN 2c; the owner, 2026-11-08: on the
// Import from GitHub page for someone who isn't the creator, and on
// Explore, not in the header). It opens the signed-in suggestion flow that
// exists: /import decides by the repository's owner whether it is the
// person's own robot or a suggestion an editor reviews first.

const link =
  "inline-flex min-h-11 items-center self-start rounded-button border-2 border-text px-4 text-[15px] font-bold text-text hover:bg-panel-2";

/** On /import: for someone who found a robot they did not make. */
export function SuggestOnImport({ signedIn }: { signedIn: boolean }) {
  return (
    <section
      aria-labelledby="suggest-title"
      className="flex max-w-[760px] flex-col gap-2 rounded-card border border-border p-5"
    >
      <h2 id="suggest-title" className="text-[19px] font-extrabold">
        Not your robot? Suggest it
      </h2>
      <p className="text-[15px] leading-relaxed text-text-2">
        Found an open-source robot someone else made? Paste its GitHub link in
        the box above. Robotheca sees it is not yours, reads its licences from
        its licence files only, and an editor reviews it before anything is
        published.
      </p>
      {signedIn ? (
        <a href="#repository" className={link}>
          Suggest a robot
        </a>
      ) : (
        <p className="text-[15px] text-text-2">
          Sign in above first, with GitHub or Google.
        </p>
      )}
    </section>
  );
}

/** On Explore, under the robots: for a robot that is missing. */
export function SuggestOnExplore() {
  return (
    <Container className="mt-8 pb-12">
      <section
        aria-labelledby="suggest-title"
        className="flex flex-col gap-2 border-t-2 border-text pt-5"
      >
        <h2 id="suggest-title" className="text-[19px] font-extrabold">
          Know an open-source robot that isn&apos;t here?
        </h2>
        <p className="max-w-[68ch] text-[15px] text-text-2">
          Send its GitHub link: an editor reviews every suggestion before it is
          published.
        </p>
        <Link href="/import" className={link}>
          Suggest a robot
        </Link>
      </section>
    </Container>
  );
}
