import { connection } from "next/server";
import {
  WhatsNewPage as Content,
  WHATS_NEW_METADATA,
} from "@/components/pages/whats-new";

// Served from its ready copy (src/app/ready/[copy]/whats-new,
// src/lib/ready-copies.ts); this address answers only if the copy's
// rewrite is ever removed, and is then made at each visit.

export const metadata = WHATS_NEW_METADATA;

export default async function WhatsNewPage() {
  await connection();
  return <Content />;
}
