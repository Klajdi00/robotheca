import type { Metadata } from "next";
import { PageHead } from "@/components/catalogue/catalogue";
import { Container } from "@/components/layout/section";
import type { CollectionCardData } from "@/components/catalogue/collection-cards";
import { CollectionsSearch } from "@/components/catalogue/collections-search";
import { getRobotSummaries, getRobotSummariesForCopy } from "@/lib/data/robots";
import {
  categoryScope,
  listedCollections,
  scopeQuery,
  type Scope,
} from "@/lib/robots/collections";
import { CATEGORIES } from "@/lib/robot-yaml";
import { matches } from "@/lib/robots/explore";
import { scopePhotos } from "@/lib/robots/home-rows";

export const COLLECTIONS_INDEX_METADATA: Metadata = {
  title: "Collections",
  description:
    "Robots grouped by type and by what matters for a build: ready to build, for beginners, under €200, 3D printable, commercial use and more.",
  alternates: { canonical: "/collections" },
};

export async function CollectionsPage({
  copy = false,
}: {
  /** A ready copy (src/lib/ready-copies.ts): never connection(). */
  copy?: boolean;
}) {
  const { robots } = await (copy
    ? getRobotSummariesForCopy()
    : getRobotSummaries());
  const count = (scope: Scope) =>
    robots.filter((r) => matches(r, scopeQuery(scope))).length;
  const types = CATEGORIES.map(categoryScope)
    .filter((s) => count(s) > 0)
    .sort((a, b) => count(b) - count(a));
  // Only collections with their minimum of robots (never a near-empty page).
  const collections = listedCollections(robots).map((l) => l.collection);
  // One photo per card, never one robot twice on the page (2A).
  const photos = scopePhotos(robots, [...collections, ...types]);
  const cards = (scopes: Scope[]): CollectionCardData[] =>
    scopes.map((scope) => {
      const robot = photos.get(scope.path);
      return {
        path: scope.path,
        title: scope.title,
        description: scope.description,
        count: count(scope),
        pictured: robot?.image
          ? {
              name: robot.name,
              src: robot.image.src,
              render: robot.image.render ?? false,
            }
          : null,
      };
    });

  return (
    <div className="flex-1 bg-bg-light text-text-dark">
      <PageHead
        title="Collections"
        intro={`${robots.length} open-source robots, grouped by type and by what matters for a build.`}
        crumbs={[{ href: "/explore", label: "Explore" }]}
      />
      <Container className="flex flex-col gap-8 py-8">
        {/* The search box narrows these cards in the browser (3C). */}
        <CollectionsSearch
          sections={[
            {
              id: "collections-title",
              title: "Collections",
              cards: cards(collections),
            },
            { id: "types-title", title: "Robot types", cards: cards(types) },
          ]}
        />
        <p className="text-[13px] leading-normal text-muted-dark">
          Photos from each robot&apos;s repository, shown under its license;
          credits on each robot&apos;s page.
        </p>
      </Container>
    </div>
  );
}
