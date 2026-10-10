import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ScopePage, scopeMetadata } from "@/components/catalogue/scope-page";
import { categoryScope } from "@/lib/robots/collections";
import { categoryFromSlug } from "@/lib/robots/explore";

// A category page, e.g. /explore/robot-arms (decision 4, 2026-10-11).

async function scopeOf(params: PageProps<"/explore/[category]">["params"]) {
  const category = categoryFromSlug((await params).category);
  if (!category) notFound();
  return categoryScope(category);
}

export async function generateMetadata({
  params,
  searchParams,
}: PageProps<"/explore/[category]">): Promise<Metadata> {
  return scopeMetadata(await scopeOf(params), await searchParams);
}

export default async function CategoryPage({
  params,
  searchParams,
}: PageProps<"/explore/[category]">) {
  return (
    <ScopePage
      scope={await scopeOf(params)}
      params={await searchParams}
      crumbs={[{ href: "/explore", label: "Explore" }]}
    />
  );
}
