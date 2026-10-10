import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ScopePage, scopeMetadata } from "@/components/catalogue/scope-page";
import { collectionByName } from "@/lib/robots/collections";

// A collection, e.g. /collections/under-200 (decision 4, 2026-10-11).

async function scopeOf(params: PageProps<"/collections/[name]">["params"]) {
  const collection = collectionByName((await params).name);
  if (!collection) notFound();
  return collection;
}

export async function generateMetadata({
  params,
  searchParams,
}: PageProps<"/collections/[name]">): Promise<Metadata> {
  return scopeMetadata(await scopeOf(params), await searchParams);
}

export default async function CollectionPage({
  params,
  searchParams,
}: PageProps<"/collections/[name]">) {
  return (
    <ScopePage
      scope={await scopeOf(params)}
      params={await searchParams}
      crumbs={[
        { href: "/explore", label: "Explore" },
        { href: "/collections", label: "Collections" },
      ]}
    />
  );
}
