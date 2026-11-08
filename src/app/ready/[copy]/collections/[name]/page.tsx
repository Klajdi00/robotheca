import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ScopePage, scopeMetadata } from "@/components/catalogue/scope-page";
import { collectionByName } from "@/lib/robots/collections";
import { READY_COPY } from "@/lib/ready-copies";

// A ready copy (src/lib/ready-copies.ts): made on its first visit, kept 5
// minutes, then made again in the background; never when the site is built
// (no database there). Only "/collections/<name>" leads here, by a rewrite in
// next.config.ts.

export const revalidate = 300;
export async function generateStaticParams() {
  return [];
}

type Props = PageProps<"/ready/[copy]/collections/[name]">;

async function check(params: Props["params"]) {
  if ((await params).copy !== READY_COPY) notFound();
}

async function scopeOf(params: Props["params"]) {
  await check(params);
  const collection = collectionByName((await params).name);
  if (!collection) notFound();
  return collection;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return scopeMetadata(await scopeOf(params), {}, true);
}

export default async function ReadyCollectionPage({ params }: Props) {
  return (
    <ScopePage
      scope={await scopeOf(params)}
      params={{}}
      crumbs={[{ href: "/explore", label: "Explore" }]}
      copy
    />
  );
}
