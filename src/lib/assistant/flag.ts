// The build assistant's switch (docs/AI_ASSISTANT.md). Off on the live site
// until the owner has tested it and said yes (the owner, 2026-10-22).
// ASSISTANT_ENABLED unset, or any other value: off. "admins": admins only,
// for the owner's test. "1": everyone.

export type AssistantMode = "off" | "admins" | "on";

export function assistantMode(): AssistantMode {
  const value = process.env.ASSISTANT_ENABLED?.trim();
  if (value === "1") return "on";
  if (value === "admins") return "admins";
  return "off";
}

/** Whether this visitor gets the assistant; `admin` comes from isAdmin(). */
export function assistantOpen(admin: boolean): boolean {
  const mode = assistantMode();
  return mode === "on" || (mode === "admins" && admin);
}
