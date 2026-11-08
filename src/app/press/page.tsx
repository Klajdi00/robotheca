import { connection } from "next/server";
import { PressPage as Content, PRESS_METADATA } from "@/components/pages/press";

// Served from its ready copy (src/app/ready/[copy]/press,
// src/lib/ready-copies.ts); this address answers only if the copy's
// rewrite is ever removed, and is then made at each visit.

export const metadata = PRESS_METADATA;

export default async function PressPage() {
  await connection();
  return <Content />;
}
