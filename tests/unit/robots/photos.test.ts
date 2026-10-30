import { describe, expect, it } from "vitest";
import {
  checkedBuildPhoto,
  hasBuildPhoto,
  isPhotoPath,
  isRender,
  notAPhoto,
  photoOf,
  photoWithheld,
} from "@/lib/robots/photos";

// A robot's photo (2026-10-11): shown, and re-encoded by Robotheca, only
// under the 3D preview rule (commercial use allowed, no opt-out); otherwise
// a neutral placeholder and a link to GitHub.

const robot = (
  commercialUse: "YES" | "NO" | "UNKNOWN",
  previewOptOut = false,
  images: string[] = ["media/arm.jpg"],
) => ({
  name: "Arm",
  files: { images },
  sourceRepo: "https://github.com/a/arm",
  sourceRef: "a".repeat(40),
  sourceOwner: "a",
  hardwareLicense: "MIT",
  commercialUse,
  previewOptOut,
});

describe("a robot's photo", () => {
  it("is shown when the license allows commercial use", () => {
    expect(photoOf(robot("YES"))?.src).toBe(
      `https://raw.githubusercontent.com/a/arm/${"a".repeat(40)}/media/arm.jpg`,
    );
    expect(photoWithheld(robot("YES"))).toBe(false);
  });

  it("stays on GitHub without a license, non-commercial, or opted out", () => {
    for (const r of [robot("UNKNOWN"), robot("NO"), robot("YES", true)]) {
      expect(photoOf(r)).toBeNull();
      expect(photoWithheld(r)).toBe(true);
    }
  });

  it("is not withheld when there is none", () => {
    expect(photoWithheld(robot("UNKNOWN", false, []))).toBe(false);
    expect(isPhotoPath("logo.svg")).toBe(false);
  });
});

// 2026-10-29: a stored picture that is a 3D render (FloatingFace has no
// real photo) is labelled as one wherever it is shown.
describe("a 3D render", () => {
  const floating = {
    ...robot("YES", false, ["pictures/full_fixed_render_2.png"]),
    name: "FloatingFace",
    sourceRepo: "https://github.com/mrk-fox/FloatingFace",
  };

  it("OOMWOO's photo is a render too (no real photo in its repository)", () => {
    expect(
      isRender(
        "https://github.com/makerspet/OOMWOO",
        "assets/vacuum_model_top.webp",
      ),
    ).toBe(true);
  });

  it("is marked as a render, and its description says so", () => {
    const photo = photoOf(floating)!;
    expect(photo.render).toBe(true);
    expect(photo.alt).toBe("FloatingFace, 3D render from its repository");
    expect(
      isRender(
        "https://github.com/MRK-fox/FloatingFace/",
        "pictures/full_fixed_render_2.png",
      ),
    ).toBe(true);
  });

  it("is no proof that someone built the robot; a shown photo is (2026-10-30)", () => {
    expect(hasBuildPhoto(floating)).toBe(false);
    expect(hasBuildPhoto(robot("YES"))).toBe(true);
    expect(hasBuildPhoto(robot("YES", false, []))).toBe(false);
    // Kept on GitHub by its license, and never looked at: no proof (RAPID
    // Hand's stored picture was a headset app's screenshot).
    expect(hasBuildPhoto(robot("NO"))).toBe(false);
    expect(hasBuildPhoto(robot("YES", true))).toBe(false);
  });

  it("a photo checked by eye counts, linked and not shown (2026-10-30)", () => {
    const sha = "b".repeat(40);
    // A README upload: Open Duck Mini v2 has no photo file of its own.
    const duck = {
      ...robot("YES", false, []),
      sourceRepo: "https://github.com/apirrone/Open_Duck_Mini",
      sourceRef: sha,
    };
    expect(hasBuildPhoto(duck)).toBe(true);
    expect(checkedBuildPhoto(duck)).toEqual({
      url: "https://github.com/user-attachments/assets/2a407765-70ad-48dd-8a5d-488f82503716",
      where: "readme",
    });
    // A file its license keeps on GitHub, linked at the pinned commit.
    const rapid = {
      ...robot("NO", false, ["RapidTeleop/assets/images/visionpro_main.png"]),
      sourceRepo: "https://github.com/SYSU-RoboticsLab/RAPID-Hand",
      sourceRef: sha,
    };
    expect(hasBuildPhoto(rapid)).toBe(true);
    expect(checkedBuildPhoto(rapid)).toEqual({
      url: `https://github.com/SYSU-RoboticsLab/RAPID-Hand/blob/${sha}/RapidTeleop/assets/images/leader_follower_1_00.png`,
      where: "repository",
    });
    expect(checkedBuildPhoto(robot("YES"))).toBeNull();
  });

  it("a real photo is not, even in the same repository", () => {
    expect(photoOf(robot("YES"))!.render).toBe(false);
    expect(
      photoOf({
        ...floating,
        files: { images: ["pictures/deltadrive_v1.png"] },
      })!.render,
    ).toBe(false);
  });
});

// 2026-10-14: sesame-robot showed a line drawing ("sesame-topdown.png"),
// others a logo, a schematic, a QR code or a library's documentation.
describe("pictures that are not a photo of the robot", () => {
  it.each([
    // Seen in published robots, 2026-10-14.
    "docs/images/sesame-topdown.png",
    "assets/logo.png",
    "doc/img/icon.png",
    "docs/images/banner.jpg",
    "hardware/images/schematic.png",
    "images/system-arch.png",
    "software/architechture.png",
    "misc/system_overview.png",
    "tools/rr_analysis.png",
    "06_assets/images/qq.jpg",
    "QQ群/QQ群.png",
    "pictures/微信捐赠.png",
    "support_file/img_file/pay.png",
    "image/PCB/PCB2D.png",
    "Image/2DPCB.png",
    "Doc/核心板资料/硬件资料/丝印.png",
    "接线图&原理图/原理图.png",
    "media/宣传物料/干杯一号三视图.png",
    "assets/images/构思.jpg",
    "images/角度参考/角度参考.jpg",
    "UnityArkit/Assets/Textures/sloth_all_1001_AlbedoTransparency.png",
    "Firmware/Otto-ESP32-fw/lib/lvgl/docs/misc/anim-timeline.png",
    "catkin_ws/src/third/pigpio-master/DOC/HTML/images/LDR-photo.jpg",
    "android/app/src/main/res/mipmap-xxhdpi/ic_launcher.png",
    "Bot/Hardware/WiringPower.png",
    "Doc/imgs/MiniPupperSize.jpg",
    "media/screen_video.png",
    "上位机/OmniBotHmi/robot.jpg",
    "image_draw.jpg",
  ])("%s", (path) => {
    expect(notAPhoto(path)).toBe(true);
  });

  it.each([
    "docs/build-guide/assets/sesame-done.png",
    "media/photos/top-view.jpg",
    "images/IMG_20250521_183855_compressed.jpg",
    "photos/WechatIMG12.jpeg",
    "3、无人机架构/无人机二代支架/效果图/QQ图片20180321143831.jpg",
    "3D渲染图&实物图/桌面机械臂展示实物图.jpg",
    "docs/build/robot.jpg",
    "images/turntable.jpg",
    "media/lekiwi_real.jpg",
    "README.assets/三维渲染图2.jpg",
  ])("%s is kept", (path) => {
    expect(notAPhoto(path)).toBe(false);
  });
});

describe("a photo Robotheca picked by itself", () => {
  const withPhoto = (
    addedVia: "SEED" | "OWNER" | "SUGGESTION" | undefined,
    path: string,
  ) => ({ ...robot("YES", false, [path]), addedVia });

  it("is shown as stored, even from a folder named like a diagram (chosen by hand, 2026-10-15)", () => {
    // wheel-legged: a photo of the assembled robot in a "wiring diagram" folder.
    const r = withPhoto("SUGGESTION", "打印件版/硬件接线图/实物图.jpg");
    expect(photoOf(r)?.src).toMatch(
      /%E5%AE%9E%E7%89%A9%E5%9B%BE\.jpg$|实物图\.jpg$/,
    );
    expect(photoWithheld({ ...r, commercialUse: "NO" })).toBe(true);
  });

  it("never overrides a creator's or a seed's choice", () => {
    for (const addedVia of ["OWNER", "SEED", undefined] as const) {
      expect(
        photoOf(withPhoto(addedVia, "docs/images/sesame-topdown.png"))?.src,
      ).toMatch(/sesame-topdown\.png$/);
    }
  });
});
