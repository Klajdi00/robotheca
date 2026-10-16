import type { Metadata } from "next";
import {
  SoftwareCatalogue,
  softwareCatalogueMetadata,
} from "@/components/software/catalogue/software-catalogue";

// /software: the catalogue's "Software" tab (Phase 10, step 8).

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  return softwareCatalogueMetadata("SOFTWARE", await searchParams);
}

export default async function SoftwarePage({ searchParams }: Props) {
  return <SoftwareCatalogue kind="SOFTWARE" params={await searchParams} />;
}
