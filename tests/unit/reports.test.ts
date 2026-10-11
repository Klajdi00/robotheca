import { describe, expect, it } from "vitest";
import { rateLimiter } from "@/lib/rate-limit";
import { type ReportInput, validateReport } from "@/lib/reports/reasons";
import { adminEmail, receiptEmail } from "@/lib/reports/report";

// Reports (DSA Art. 16, public beta step 2): the elements of Art. 16(2).

const valid: ReportInput = {
  reason: "COPYRIGHT",
  explanation: "The STL files are copied from my own project without credit.",
  location: "hardware/arm.stl",
  name: "Ana",
  email: "ana@example.com",
  goodFaith: true,
};

describe("a report's fields", () => {
  it("accepts a complete report", () => {
    expect(validateReport(valid)).toEqual({});
  });

  it("asks for a reason, an explanation, a name, an email and good faith", () => {
    const errors = validateReport({
      reason: "",
      explanation: "too short",
      location: "",
      name: " ",
      email: "",
      goodFaith: false,
    });
    expect(Object.keys(errors).sort()).toEqual([
      "email",
      "explanation",
      "goodFaith",
      "name",
      "reason",
    ]);
    expect(validateReport({ ...valid, reason: "SPAM" }).reason).toBeDefined();
    expect(validateReport({ ...valid, email: "not-an-email" }).email).toBe(
      "Enter a valid email address.",
    );
    expect(
      validateReport({ ...valid, explanation: "x".repeat(5001) }).explanation,
    ).toBeDefined();
  });

  it("lets a report of child sexual abuse material be anonymous (Art. 16(2)(c))", () => {
    const anonymous = { ...valid, reason: "CHILD_ABUSE", name: "", email: "" };
    expect(validateReport(anonymous)).toEqual({});
    // An address, if given, must still be valid.
    expect(validateReport({ ...anonymous, email: "x@" }).email).toBeDefined();
    // Every other reason needs both.
    expect(validateReport({ ...anonymous, reason: "FRAUD" })).toMatchObject({
      name: "Enter your name.",
      email: "Enter your email address.",
    });
  });
});

describe("report emails", () => {
  it("the receipt names the robot and the reference, with nothing unescaped", () => {
    const email = receiptEmail(
      "ana@example.com",
      "r1",
      'Arm <script>alert("x")</script>',
      "https://robotheca.org/robots/arm",
    );
    expect(email.subject).toBe("We received your report (Robotheca)");
    expect(email.text).toContain("Reference: r1");
    expect(email.text).toContain("A person will read it");
    expect(email.html).not.toContain("<script>");
    expect(email.html).toContain("&lt;script&gt;");
    expect(email.tag).toBe("report");
  });

  it("the admins' notice goes to the contact address, anonymous when it is", () => {
    const email = adminEmail(
      "r2",
      "Arm",
      "https://robotheca.org/robots/arm",
      { ...valid, reason: "CHILD_ABUSE", name: "", email: "" },
      "https://robotheca.org",
    );
    expect(email.to).toBe("contact@robotheca.org");
    expect(email.text).toContain("anonymous");
    expect(email.text).toContain("https://robotheca.org/admin/reports");
  });
});

describe("the rate limit", () => {
  it("allows the limit in a window, then waits for the window to pass", () => {
    const limit = rateLimiter(2, 1000);
    expect(limit.allow("a", 0)).toBe(true);
    expect(limit.allow("a", 10)).toBe(true);
    expect(limit.allow("a", 20)).toBe(false);
    expect(limit.allow("b", 20)).toBe(true);
    expect(limit.allow("a", 1005)).toBe(true);
  });
});
