import { connection } from "next/server";
import {
  NumbersPage as Content,
  NUMBERS_METADATA,
} from "@/components/pages/numbers";

// Served from its ready copy (src/app/ready/[copy]/numbers,
// src/lib/ready-copies.ts); this address answers only if the copy's
// rewrite is ever removed, and is then made at each visit.

export const metadata = NUMBERS_METADATA;

export default async function NumbersPage() {
  await connection();
  return <Content />;
}
