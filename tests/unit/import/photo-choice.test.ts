import { describe, expect, it } from "vitest";
import {
  classifyTree,
  nameWords,
  photoPoints,
  rankPhotos,
} from "@/lib/import/classify";

// The robot's photo (2026-10-14): points from the name, the folders, the
// format and the place in the README; drawings, logos and diagrams are left
// out, so a robot without a photo gets none rather than a diagram.

const KB = 1024;

describe("choosing the robot's photo", () => {
  // sesame-robot at d106cbc: its README shows a line drawing first, then
  // two stickers, an angle guide and the finished robot.
  it("passes over the README's drawing for its photo of the robot", () => {
    const tree = new Map<string, number>([
      ["docs/images/sesame-topdown.png", 4246 * KB],
      ["software/sesame-studio/assets/sesame-sticker.png", 4165 * KB],
      ["docs/build-guide/assets/sesame-angle-guide.png", 2848 * KB],
      ["docs/build-guide/assets/sesame-done.png", 2119 * KB],
      ["docs/build-guide/assets/display-soldering.png", 1541 * KB],
      ["docs/wiring-guide/assets/proto-headers.png", 587 * KB],
    ]);
    const shown = [
      "docs/images/sesame-topdown.png",
      "software/sesame-studio/assets/sesame-sticker.png",
      "docs/build-guide/assets/sesame-angle-guide.png",
      "docs/build-guide/assets/sesame-done.png",
    ];
    const ranked = rankPhotos(tree, { shown, names: ["sesame-robot"] });
    expect(ranked[0]).toBe("docs/build-guide/assets/sesame-done.png");
    expect(ranked).not.toContain("docs/images/sesame-topdown.png");
    expect(ranked).not.toContain("docs/wiring-guide/assets/proto-headers.png");
  });

  it("prefers what the README shows, the first picture most", () => {
    const tree = new Map<string, number>([
      ["docs/a.png", 300 * KB],
      ["docs/b.png", 900 * KB],
      ["docs/c.png", 900 * KB],
    ]);
    expect(rankPhotos(tree)).toEqual([
      "docs/b.png",
      "docs/c.png",
      "docs/a.png",
    ]);
    expect(rankPhotos(tree, { shown: ["docs/a.png", "docs/c.png"] })).toEqual([
      "docs/a.png",
      "docs/c.png",
      "docs/b.png",
    ]);
  });

  it("prefers a camera's photo or a named photo to a bigger picture", () => {
    const tree = new Map<string, number>([
      ["images/overview_big.png", 3000 * KB],
      ["images/IMG_7617.JPG", 900 * KB],
      ["images/实物图.jpg", 200 * KB],
    ]);
    expect(rankPhotos(tree)).toEqual([
      "images/实物图.jpg",
      "images/IMG_7617.JPG",
      "images/overview_big.png",
    ]);
  });

  it("gives no photo rather than a diagram, a logo or a part", () => {
    const tree = new Map<string, number>([
      ["assets/logo.png", 820 * KB],
      ["hardware/images/schematic.png", 298 * KB],
      ["hardware/images/pcb.png", 171 * KB],
      ["tools/coxa_asymmetry.png", 91 * KB],
      ["平衡车代码/单机片参考代码/RDS3120.jpg", 307 * KB],
      ["RL/src/model/img/desert.png", 1692 * KB],
    ]);
    // stm32-quadruped-robot's README shows its schematic, then its board.
    const shown = ["hardware/images/schematic.png", "hardware/images/pcb.png"];
    expect(rankPhotos(tree, { shown })).toEqual([]);
  });

  it("leaves out other projects' pictures and textures", () => {
    const tree = new Map<string, number>([
      [
        "OmniBotTele/ESP32/components/Middlewares/LVGL/docs/misc/anim-timeline.png",
        86 * KB,
      ],
      [
        "UnityArkit/Assets/Prefabs/robot/biped_robot_ace_1001_ao.png",
        1439 * KB,
      ],
      ["src/simulation/maniskill/assets/floor.png", 2920 * KB],
      ["Home_Image/3.jpg", 579 * KB],
    ]);
    expect(rankPhotos(tree)).toEqual(["Home_Image/3.jpg"]);
  });

  it("does not count the robot's own name as a sign ('Real-Drone-400')", () => {
    const names = ["Real-Drone-400"];
    const tree = new Map<string, number>([
      ["misc/单机图片.jpg", 900 * KB],
      ["misc/REAL_DRONG_400_3D.jpg", 900 * KB],
    ]);
    const shown = ["misc/单机图片.jpg", "misc/REAL_DRONG_400_3D.jpg"];
    expect(rankPhotos(tree, { names, shown })[0]).toBe("misc/单机图片.jpg");
    // The name still says the picture is of this robot: one point.
    expect(photoPoints("misc/REAL_DRONG_400_3D.jpg", { names })).toBe(
      (photoPoints("misc/other_3D.jpg", { names }) ?? 0) + 1,
    );
  });

  it("does not hold a GIF the README shows against it", () => {
    const tree = new Map<string, number>([
      ["pics/Xarm.gif", 900 * KB],
      ["pics/so101provider.jpg", 900 * KB],
    ]);
    const shown = ["pics/Xarm.gif", "pics/so101provider.jpg"];
    expect(rankPhotos(tree, { shown })[0]).toBe("pics/Xarm.gif");
    expect(rankPhotos(tree)[0]).toBe("pics/so101provider.jpg");
  });

  it("skips URDF meshes' textures, and sizes that are not photos", () => {
    const tree = new Map<string, number>([
      ["urdf/meshes/base_color.png", 400 * KB],
      ["media/tiny.jpg", 2 * KB],
      ["media/huge.jpg", 6 * 1024 * KB],
      ["media/robot.jpg", 400 * KB],
    ]);
    expect(rankPhotos(tree, { meshFolders: ["urdf/meshes"] })).toEqual([
      "media/robot.jpg",
    ]);
    expect(classifyTree(tree, ["urdf/meshes"]).images).toEqual([
      "media/robot.jpg",
    ]);
  });

  it("keeps at most 8", () => {
    const tree = new Map<string, number>(
      Array.from({ length: 12 }, (_, i) => [`photos/p${i}.jpg`, 100 * KB]),
    );
    expect(rankPhotos(tree)).toHaveLength(8);
  });

  it("finds the useful words of a robot's name", () => {
    expect(nameWords(["sesame-robot", "Sesame Robot"])).toEqual(["sesame"]);
    expect(nameWords(["RoverLite32", "MiniLoong"])).toEqual([
      "rover",
      "lite",
      "loong",
    ]);
  });
});
