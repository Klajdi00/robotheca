import type { Metadata } from "next";
import {
  ExplorePage as Explore,
  exploreMetadata,
} from "@/components/catalogue/explore-page";

// Explore with filters, made at each visit; the plain /explore is a ready
// copy (src/app/ready/[copy]/explore, src/lib/ready-copies.ts).

export async function generateMetadata({
  searchParams,
}: PageProps<"/explore">): Promise<Metadata> {
  return exploreMetadata(await searchParams);
}

export default async function ExplorePage({
  searchParams,
}: PageProps<"/explore">) {
  return <Explore params={await searchParams} />;
}
