import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  SoftwareCatalogue,
  softwareCatalogueMetadata,
} from "@/components/software/catalogue/software-catalogue";
import { READY_COPY } from "@/lib/ready-copies";

// A ready copy (src/lib/ready-copies.ts): made on its first visit, kept 5
// minutes, then made again in the background; never when the site is built
// (no database there). Only "/software" leads here, by a rewrite in
// next.config.ts.

export const revalidate = 300;
export async function generateStaticParams() {
  return [];
}

type Props = PageProps<"/ready/[copy]/software">;

async function check(params: Props["params"]) {
  if ((await params).copy !== READY_COPY) notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await check(params);
  return softwareCatalogueMetadata("SOFTWARE", {}, true);
}

export default async function ReadySoftwarePage({ params }: Props) {
  await check(params);
  return <SoftwareCatalogue kind="SOFTWARE" params={{}} copy />;
}
