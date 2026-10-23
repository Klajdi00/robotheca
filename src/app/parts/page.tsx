import type { Metadata } from "next";
import { AskPanel } from "@/components/assistant/ask-panel";
import { Container } from "@/components/layout/section";
import { PartsPlanner } from "@/components/parts/parts-planner";
import { assistantOpen } from "@/lib/assistant/flag";
import { getOwnedParts, getPartsIndex } from "@/lib/data/parts";
import { getUser, isAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: "What can I build with my parts?",
  description:
    "List the parts and tools you own. Robotheca shows the open-source robots you can build now, and the ones missing only a few parts.",
  alternates: { canonical: "/parts" },
};

export default async function PartsPage() {
  const [index, user] = await Promise.all([getPartsIndex(), getUser()]);
  const saved = user ? await getOwnedParts(user.id) : null;

  return (
    <div className="flex-1 bg-bg-light text-text-dark">
      <Container className="py-10">
        <h1 className="text-[34px] leading-tight font-extrabold sm:text-[42px]">
          What can I build with my parts?
        </h1>
        <p className="mt-2 max-w-[62ch] text-[17px] text-muted-dark">
          List the parts and tools you own. Robotheca compares them with the
          parts lists of {index.robots.length} robots whose lists name model
          numbers, and shows what you can build now and what misses only a few
          parts.
        </p>
        <PartsPlanner
          robots={index.robots}
          catalogue={index.catalogue}
          signedIn={user !== null}
          saved={saved}
        />
        {assistantOpen(isAdmin(user)) && (
          <div className="mt-10">
            <AskPanel robot={null} signedIn={user !== null} />
          </div>
        )}
        <p className="mt-10 max-w-[70ch] text-[14px] text-muted-dark">
          Parts are matched by model number only. Check each line&apos;s details
          (voltage, gear ratio, version) against your parts before you build.
          Lines without a model number, such as screws, cables and printed
          parts, are never matched: each robot says how many it has. Of{" "}
          {index.withPartsList} robots with a parts list,{" "}
          {index.withPartsList - index.robots.length} name no model numbers and
          can&apos;t be matched yet.
        </p>
      </Container>
    </div>
  );
}
