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

  // The owner, 2026-11-11: Thor's and ROSMO's firmware repositories.
  it("names Thor's and ROSMO's firmware repositories", () => {
    const thor = softwareElsewhere("https://github.com/angellm/thor");
    expect(repoName(thor!)).toBe("AngelLM/grbl");
    expect(licenseFileUrl(thor!)).toBe(
      "https://github.com/AngelLM/grbl/blob/1f6437a77e3abcb652d3f8ce718faf7e041ae6ff/COPYING",
    );
    const rosmo = softwareElsewhere("https://github.com/rosmo-robot/Rosmo_3D");
    expect(repoName(rosmo!)).toBe("rosmo-robot/rosmo-firmware");
    expect(licenseFileUrl(rosmo!)).toBe(
      "https://github.com/rosmo-robot/rosmo-firmware/blob/c460b0a013ec389b9da98feffd75d22b357534a7/LICENSE",
    );
  });

  // The owner, 2026-11-11: OpenArm's code repositories, Apache-2.0.
  it("names OpenArm's main repository for its software", () => {
    const openarm = softwareElsewhere(
      "https://github.com/enactic/openarm_hardware",
    );
    expect(repoName(openarm!)).toBe("enactic/openarm");
    expect(licenseFileUrl(openarm!)).toBe(
      "https://github.com/enactic/openarm/blob/e15e09e056098348d6f437389bbf48179caa82b6/LICENSE",
    );
  });

  it("is null for any other robot", () => {
    expect(
      softwareElsewhere("https://github.com/TheRobotStudio/SO-ARM100"),
    ).toBeNull();
  });
});
