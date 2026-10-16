import type { Metadata } from "next";
import {
  SoftwareCatalogue,
  softwareCatalogueMetadata,
} from "@/components/software/catalogue/software-catalogue";

// /ai-models: the catalogue's "AI models" tab (Phase 10, step 8; docs/
// AI_ASSISTANT.md §3.3). Each model's page is /software/[slug].

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  return softwareCatalogueMetadata("AI_MODEL", await searchParams);
}

export default async function AiModelsPage({ searchParams }: Props) {
  return <SoftwareCatalogue kind="AI_MODEL" params={await searchParams} />;
}
