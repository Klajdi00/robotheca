"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import {
  type StartProposalError,
  startProposal,
} from "@/lib/robot-yaml/proposals";
import { getUser } from "@/lib/session";

// "Make my robotheca.yaml" (the guide's box). Checks the signed-in person
// again: an action can be called directly, not only from the form.

export interface MakeState {
  error?: StartProposalError | "signed_out";
  input?: string;
}

export async function makeRobothecaYamlAction(
  _prev: MakeState,
  form: FormData,
): Promise<MakeState> {
  const input = String(form.get("repository") ?? "").slice(0, 300);
  const user = await getUser();
  if (!user) return { error: "signed_out", input };
  const result = await startProposal(db, user.id, input);
  if (!result.ok) return { error: result.error, input };
  redirect(`/robotheca-yaml/make/${result.id}`);
}
