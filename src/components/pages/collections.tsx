import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/catalogue/catalogue";
import { Container } from "@/components/layout/section";
import { Icon } from "@/components/ui/icon";
import { getRobotSummaries, getRobotSummariesForCopy } from "@/lib/data/robots";
import {
  categoryScope,
  listedCollections,
  scopeQuery,
  type Scope,
} from "@/lib/robots/collections";
import { CATEGORIES } from "@/lib/robot-yaml";
import { matches } from "@/lib/robots/explore";

export const COLLECTIONS_INDEX_METADATA: Metadata = {
  title: "Collections",
  description:
    "Robots grouped by type and by what matters for a build: ready to build, for beginners, under €200, 3D printable, commercial use and more.",
  alternates: { canonical: "/collections" },
};

function ScopeCards({
  scopes,
  count,
  label,
}: {
  scopes: Scope[];
  count: (scope: Scope) => number;
  label: string;
}) {
  return (
    <ul
      aria-label={label}
      className="mt-4 grid gap-3 sm:grid-cols-[repeat(auto-fill,minmax(300px,1fr))]"
    >
      {scopes.map((scope) => (
        <li key={scope.path} className="flex">
          <Link
            href={scope.path}
            className="flex w-full flex-col gap-2 rounded-card border border-border-light bg-card-light p-4 hover:border-accent hover:glow-accent motion-safe:transition-[border-color,box-shadow]"
          >
            <span className="flex items-baseline justify-between gap-3">
              <span className="text-[17px] font-bold">{scope.title}</span>
              <span className="font-mono text-[13px] text-muted-dark">
                {count(scope)}
                <span className="sr-only"> robots</span>
              </span>
            </span>
            <span className="text-[14px] leading-snug text-muted-dark">
              {scope.description}
            </span>
            <span className="mt-auto inline-flex items-center gap-1.5 pt-1 text-[14px] font-semibold text-link-light">
              See the robots
              <Icon name="arrowRight" className="size-4" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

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

  return (
    <div className="flex-1 bg-bg-light text-text-dark">
      <PageHead
        title="Collections"
        intro={`${robots.length} open-source robots, grouped by type and by what matters for a build.`}
        crumbs={[{ href: "/explore", label: "Explore" }]}
      />
      <Container className="flex flex-col gap-10 py-8">
        <section aria-labelledby="collections-title">
          <h2 id="collections-title" className="text-[22px] font-extrabold">
            Collections
          </h2>
          <ScopeCards scopes={collections} count={count} label="Collections" />
        </section>
        <section aria-labelledby="types-title">
          <h2 id="types-title" className="text-[22px] font-extrabold">
            Robot types
          </h2>
          <ScopeCards scopes={types} count={count} label="Robot types" />
        </section>
      </Container>
    </div>
  );
}
