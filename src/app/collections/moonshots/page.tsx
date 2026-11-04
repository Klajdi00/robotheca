import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/catalogue/catalogue";
import { MoonshotCards } from "@/components/home/moonshot-cards";
import { Container } from "@/components/layout/section";
import { EmptyState } from "@/components/ui/empty-state";
import { getRobotSummaries } from "@/lib/data/robots";
import {
  MOONSHOTS,
  MOONSHOTS_LINE,
  moonshots,
  moonshotsShown,
} from "@/lib/moonshots";
import { getPublishedSoftware } from "@/lib/software/public";

// /collections/moonshots: every Moonshot that shows (src/lib/moonshots.ts),
// robots and software together, in the list's order.

export const metadata: Metadata = {
  title: "Moonshots",
  description: `${MOONSHOTS_LINE} Open robots, software and AI models, each with its licences and files.`,
  alternates: { canonical: "/collections/moonshots" },
};

export default async function MoonshotsPage() {
  // Hidden until the owner says publish (src/lib/moonshots.ts).
  if (!moonshotsShown()) notFound();
  const [{ robots, rates }, software] = await Promise.all([
    getRobotSummaries(),
    getPublishedSoftware(),
  ]);
  const items = moonshots(MOONSHOTS, robots, software);
  return (
    <div className="flex-1 bg-bg-light text-text-dark">
      <PageHead
        title="Moonshots"
        intro={MOONSHOTS_LINE}
        crumbs={[
          { href: "/explore", label: "Explore" },
          { href: "/collections", label: "Collections" },
        ]}
      />
      <Container className="pb-12">
        {items.length > 0 ? (
          <MoonshotCards items={items} rateDate={rates?.date ?? null} />
        ) : (
          <EmptyState
            tone="light"
            message="The first Moonshots appear once they are published."
          />
        )}
      </Container>
    </div>
  );
}
