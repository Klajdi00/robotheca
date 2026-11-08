import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  WhatsNewPage as Content,
  WHATS_NEW_METADATA,
} from "@/components/pages/whats-new";
import { READY_COPY } from "@/lib/ready-copies";

// A ready copy (src/lib/ready-copies.ts): made on its first visit, kept 5
// minutes, then made again in the background; never when the site is built
// (no database there). Only "/whats-new" leads here, by a rewrite in
// next.config.ts.

export const revalidate = 300;
export async function generateStaticParams() {
  return [];
}

type Props = PageProps<"/ready/[copy]/whats-new">;

async function check(params: Props["params"]) {
  if ((await params).copy !== READY_COPY) notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await check(params);
  return WHATS_NEW_METADATA;
}

export default async function ReadyWhatsNewPage({ params }: Props) {
  await check(params);
  return <Content copy />;
}
