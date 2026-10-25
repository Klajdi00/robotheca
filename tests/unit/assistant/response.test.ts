import { describe, expect, it } from "vitest";
import type { AnswerView, Citation } from "@/lib/assistant/ask";
import { assistantResponse, sourceLink } from "@/lib/assistant/response";

// What the browser gets for one question: links to where each cited piece
// can be read, Robotheca's fixed texts, and the model for admins only.

const citation = (extra: Partial<Citation>): Citation => ({
  id: "D1",
  robotSlug: "lekiwi",
  robotName: "LeKiwi",
  kind: "facts",
  heading: "About LeKiwi",
  path: null,
  commitSha: "a".repeat(40),
  translated: false,
  ...extra,
});

describe("sourceLink", () => {
  it("opens a guide piece in the robot's files, at its heading", () => {
    expect(
      sourceLink(
        citation({
          kind: "guide",
          path: "docs/装配.md",
          heading: "Wiring",
          translated: true,
        }),
        true,
      ),
    ).toEqual({
      href: "/robots/lekiwi/files/docs/%E8%A3%85%E9%85%8D.md",
      label: "docs/装配.md · Wiring (Robotheca's translation)",
    });
  });

  it("sends facts, steps and parts to the robot page", () => {
    expect(sourceLink(citation({}), true)).toEqual({
      href: "/robots/lekiwi",
      label: "Robotheca's facts",
    });
    expect(
      sourceLink(citation({ heading: "Build steps of LeKiwi" }), true).href,
    ).toBe("/robots/lekiwi#guide");
    expect(
      sourceLink(citation({ kind: "parts", heading: null }), true),
    ).toEqual({ href: "/robots/lekiwi#bom", label: "Parts list" });
  });

  it('names the robot on "What can I build?"', () => {
    expect(sourceLink(citation({ kind: "parts" }), false).label).toBe(
      "LeKiwi · Parts list",
    );
  });
});

describe("assistantResponse", () => {
  const answered: {
    status: "answered";
    repository: string | null;
  } & AnswerView = {
    status: "answered",
    repository: "https://github.com/SIGRobotics-UIUC/LeKiwi",
    answer: "Through the converter.",
    kind: "answer",
    followUps: ["What do the parts cost?"],
    notInDocuments: false,
    citations: [citation({}), citation({ id: "D2" })],
    legalNotice: null,
    warnings: ["battery"],
    model: "mistral-small-3.2-24b-instruct-2506",
    fallback: [{ model: "qwen3.6-35b-a3b", reason: "timeout: …" }],
    answerHash: "h",
    createdAt: new Date("2026-11-03T10:00:00Z"),
  };

  it("shows the model and the fallback to admins only", () => {
    const admin = assistantResponse(answered, { robotPage: true, admin: true });
    const visitor = assistantResponse(answered, {
      robotPage: true,
      admin: false,
    });
    expect(admin).toMatchObject({
      model: "mistral-small-3.2-24b-instruct-2506",
      fallback: [{ model: "qwen3.6-35b-a3b" }],
    });
    expect(visitor).not.toHaveProperty("model");
    expect(visitor).not.toHaveProperty("fallback");
  });

  it("gives warnings as Robotheca's texts and each source once", () => {
    const response = assistantResponse(answered, {
      robotPage: true,
      admin: false,
    });
    expect(response).toMatchObject({
      warnings: [expect.stringMatching(/^Lithium batteries can catch fire/)],
      sources: [{ href: "/robots/lekiwi", label: "Robotheca's facts" }],
      generatedAt: "2026-11-03T10:00:00.000Z",
    });
  });

  it("gives the creator's repository only with a part answer", () => {
    expect(
      assistantResponse(answered, { robotPage: true, admin: false }),
    ).toMatchObject({ repository: null });
    expect(
      assistantResponse(
        { ...answered, notInDocuments: true },
        { robotPage: true, admin: false },
      ),
    ).toMatchObject({
      repository: "https://github.com/SIGRobotics-UIUC/LeKiwi",
    });
  });

  it("links a recommended robot to its page, by its name", () => {
    expect(
      sourceLink(
        {
          id: "D1",
          robotSlug: "sesame-robot",
          robotName: "Sesame Robot",
          kind: "catalogue",
          heading: "Sesame Robot",
          path: null,
          commitSha: "x",
          translated: false,
        },
        false,
      ),
    ).toEqual({ href: "/robots/sesame-robot", label: "Sesame Robot" });
  });

  it("sends resting dates as text", () => {
    expect(
      assistantResponse(
        { status: "budget", resetsAt: new Date("2026-12-01T00:00:00Z") },
        { robotPage: true, admin: false },
      ),
    ).toEqual({ status: "budget", resetsAt: "2026-12-01T00:00:00.000Z" });
  });
});
