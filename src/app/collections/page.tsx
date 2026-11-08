import { connection } from "next/server";
import {
  CollectionsPage as Content,
  COLLECTIONS_INDEX_METADATA,
} from "@/components/pages/collections";

// Served from its ready copy (src/app/ready/[copy]/collections,
// src/lib/ready-copies.ts); this address answers only if the copy's
// rewrite is ever removed, and is then made at each visit.

export const metadata = COLLECTIONS_INDEX_METADATA;

export default async function CollectionsPage() {
  await connection();
  return <Content />;
}
