import { describe, expect, it } from "vitest";
import {
  licenseFileUrl,
  repoName,
  softwareElsewhere,
} from "@/lib/robots/software-elsewhere";

// Software in another repository, under its own licence file (the owner,
// 2026-11-08: YUBI's software is airoa-org/yubi-sw, Apache-2.0).

describe("softwareElsewhere", () => {
  it("names YUBI's software repository, matched by repository", () => {
    const yubi = softwareElsewhere("https://github.com/toyota/yubi-hw/");
    expect(yubi).not.toBeNull();
    expect(repoName(yubi!)).toBe("airoa-org/yubi-sw");
    expect(licenseFileUrl(yubi!)).toBe(
      "https://github.com/airoa-org/yubi-sw/blob/1eccb041efc4d8966b03e4ccf4b402aa79d78be4/LICENSE",
    );
  });

  it("is null for any other robot", () => {
    expect(
      softwareElsewhere("https://github.com/TheRobotStudio/SO-ARM100"),
    ).toBeNull();
  });
});
