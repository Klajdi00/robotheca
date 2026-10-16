import { describe, expect, it } from "vitest";
import { type PublishFacts, publishBlockers } from "@/lib/software/publish";

// Phase 10, step 8: an entry is published (by an admin or the review agent)
// only when nothing waits for a person.

const ready = (fields: Partial<PublishFacts> = {}): PublishFacts => ({
  slug: "zenoh",
  status: "DRAFT",
  platform: "GITHUB",
  summary: "A pub/sub protocol for robots.",
  codeLicense: "EPL-2.0 OR Apache-2.0",
  commercialUse: "YES",
  difficulty: "INTERMEDIATE",
  licenseSources: { problem: null, conflict: null },
  review: null,
  checkedByHandAt: null,
  ...fields,
});

describe("what blocks publishing", () => {
  it("nothing, for a ready entry", () => {
    expect(publishBlockers(ready())).toEqual([]);
  });

  it.each([
    [{ summary: null }, "no description yet"],
    [{ difficulty: null }, "no difficulty chosen"],
    [{ codeLicense: null }, "code license not settled"],
    [{ commercialUse: null }, "commercial use not known"],
    [
      { licenseSources: { problem: null, conflict: ["MIT"] } },
      "the README names other licenses than the files",
    ],
    [
      { codeLicense: "NONE", commercialUse: "UNKNOWN" },
      "a person must review the license",
    ],
    [
      { licenseSources: { problem: "several_licenses", conflict: null } },
      "a person must review the license",
    ],
    [{ platform: "OTHER" }, "not on GitHub: a person checks it by hand"],
  ] as const)("%o: %s", (fields, reason) => {
    expect(publishBlockers(ready(fields as Partial<PublishFacts>))).toEqual([
      reason,
    ]);
  });

  it("an entry with a recommendation waits for the owner until reviewed", () => {
    const waiting = new Set(["zenoh"]);
    expect(publishBlockers(ready(), waiting)).toEqual([
      "waits for the owner's confirmation of its recommendation",
    ]);
    expect(
      publishBlockers(ready({ review: { at: "2026-10-16" } }), waiting),
    ).toEqual([]);
  });

  it("a person's review settles a license the check could not", () => {
    expect(
      publishBlockers(
        ready({
          codeLicense: "NONE",
          commercialUse: "YES",
          review: { perPackage: true },
        }),
      ),
    ).toEqual([]);
  });
});
