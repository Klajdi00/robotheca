import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  WhatsNewPage as Content,
  earlierWeeksMetadata,
} from "@/components/pages/whats-new";

// The earlier weeks of /whats-new, 4 by 4 (the owner, 2026-11-11): page 2
// onwards; page 1 is /whats-new itself. Made on its first visit like a
// ready copy (src/lib/ready-copies.ts: the *ForCopy loaders, never
// connection()), kept 5 minutes; never when the site is built.

export const revalidate = 300;
export async function generateStaticParams() {
  return [];
}

type Props = PageProps<"/whats-new/earlier/[page]">;

/** "2", "3"…: a whole number from 2, written plainly ("02" is not found). */
async function pageOf(params: Props["params"]): Promise<number> {
  const raw = (await params).page;
  if (!/^[1-9]\d{0,3}$/.test(raw) || Number(raw) < 2) notFound();
  return Number(raw);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return earlierWeeksMetadata(await pageOf(params));
}

export default async function EarlierWeeksPage({ params }: Props) {
  return <Content copy page={await pageOf(params)} />;
}
