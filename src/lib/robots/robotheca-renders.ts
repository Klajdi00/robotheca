// 3D renders Robotheca made from a creator's own CAD files, shown where a
// photo goes when the robot has none it may show (the owner, 2026-11-08:
// "a clean render of the whole robot comes right after a real photo").
// Always labelled as a render, with its caption and a link to the CAD files
// at the pinned commit; only when the licence allows commercial use and
// derivatives (no NC, no ND). The image is Robotheca's own, in
// public/renders/. Matched by repository, never by slug (lessons.md).

export interface RobothecaRender {
  repo: string;
  src: string;
  alt: string;
  /** After "3D render": the owner's caption. */
  caption: string;
  /** The link to the files it was made from, as the caption names them. */
  linkText: string;
  /** The CAD files it was made from, at a pinned commit. */
  sourceUrl: string;
}

export const ROBOTHECA_RENDERS: RobothecaRender[] = [
  {
    // From STEP/glove/YUBI Glove Assy_ver2_R.STEP and STEP/gripper/YUBI
    // Gripper Assy_Dynamixel_ver2.STEP, drawn 2026-11-08; the owner chose it.
    repo: "https://github.com/Toyota/yubi-hw",
    src: "/renders/yubi.jpg",
    alt: "YUBI, a 3D render from Toyota's CAD files: the glove, left, and the gripper, right",
    caption: "by Robotheca from Toyota's CAD files (CERN-OHL-W-2.0)",
    linkText: "CAD files",
    sourceUrl:
      "https://github.com/Toyota/yubi-hw/tree/dd8bd13d2fd8e5003057243576f88be333d95fc5/STEP",
  },
  // From each robot's stored 3D preview (its URDF or STEP files at the
  // pinned commit), drawn 2026-11-08 and approved by the owner on the
  // contact sheet. Held back after a closer look: AlohaMini2 (its model is
  // AlohaMini1's), MiniLoong (a quadruped from its training code, not the
  // RL Boy humanoid), CocoNuts (a leg test bench, not the humanoid).
  {
    repo: "https://github.com/hilookas/Astra_Hardwares",
    src: "/renders/aharobot.jpg",
    alt: "AhaRobot, a 3D render from its 3D model",
    caption: "by Robotheca from the 3D model by hilookas (GPL-3.0-only)",
    linkText: "3D model files",
    sourceUrl:
      "https://github.com/hilookas/Astra_Hardwares/tree/27528e9831311ebd2a5b1e9a651940c1c18a08d3/astra_description",
  },
  {
    repo: "https://github.com/RobStride/EDULITE_A3",
    src: "/renders/el-a3.jpg",
    alt: "EL-A3, a 3D render from its 3D model",
    caption: "by Robotheca from the 3D model by RobStride (MIT)",
    linkText: "3D model files",
    sourceUrl:
      "https://github.com/RobStride/EDULITE_A3/tree/088b166cf08ec110c1d6c3af42f0a73468b847cb/el_a3_ros/EDULITE-A3",
  },
  {
    repo: "https://github.com/yltzdhbc/HCRT-DOG",
    src: "/renders/hcrt-dog.jpg",
    alt: "HCRT-DOG, a 3D render from its 3D model",
    caption: "by Robotheca from the 3D model by yltzdhbc (MIT)",
    linkText: "3D model files",
    sourceUrl:
      "https://github.com/yltzdhbc/HCRT-DOG/tree/eff71df675f0194487394d7dc0361b9bffd2e094/HARDWARE",
  },
  {
    repo: "https://github.com/Jelatine/mockway_robotics",
    src: "/renders/mockway-robot.jpg",
    alt: "Mockway Robot, a 3D render from its 3D model",
    caption: "by Robotheca from the 3D model by Jelatine (MIT)",
    linkText: "3D model files",
    sourceUrl:
      "https://github.com/Jelatine/mockway_robotics/tree/a0e2f59a93fd0ea6a48601445f4244a8f894cd4c/mockway_description",
  },
  {
    repo: "https://github.com/eai-yeslab/OpenEAI-Arm",
    src: "/renders/openeai-arm.jpg",
    alt: "OpenEAI-Arm, a 3D render from its 3D model",
    caption: "by Robotheca from the 3D model by eai-yeslab (BSD-3-Clause)",
    linkText: "3D model files",
    sourceUrl:
      "https://github.com/eai-yeslab/OpenEAI-Arm/tree/be3ea1ec1732f3856234d8544532d3ded9527c7a/software/ros2/src/openeai_arm_urdf_ros2",
  },
  {
    repo: "https://github.com/rexchen80/OpenFigure",
    src: "/renders/openfigure.jpg",
    alt: "OpenFigure, a 3D render from its 3D model",
    caption: "by Robotheca from the 3D model by rexchen80 (BSD-3-Clause)",
    linkText: "3D model files",
    sourceUrl:
      "https://github.com/rexchen80/OpenFigure/tree/0e8671ca74aefaee65a9e8cbacdb2523b28ef236/assets/Semi_Taks_T1",
  },
  {
    repo: "https://github.com/wEch1ng/Panther_RobotArm",
    src: "/renders/panther-robot-arm.jpg",
    alt: "Panther Robot Arm, a 3D render from its 3D model",
    caption: "by Robotheca from the 3D model by wEch1ng (MIT)",
    linkText: "3D model files",
    sourceUrl:
      "https://github.com/wEch1ng/Panther_RobotArm/tree/2d00b7e95149adb8a07cfdf7352e28a1a9ff596f/2.ROS1_workspace/ROS1-Noetic%2BUbuntu20.04/panther_ws/src/panther_description",
  },
  {
    repo: "https://github.com/Source-Robotics/PAR6-Collaborative-Robot-Arm",
    src: "/renders/par6-collaborative-robot-arm.jpg",
    alt: "PAR6 Collaborative Robot Arm, a 3D render from its 3D model",
    caption:
      "by Robotheca from the 3D model by Source-Robotics (CERN-OHL-S-2.0)",
    linkText: "3D model files",
    sourceUrl:
      "https://github.com/Source-Robotics/PAR6-Collaborative-Robot-Arm/tree/b67174a24782637d5eb7f35e240740c3c2420ddd/PAR6%20Description/URDF/par6_msg_gripper",
  },
  {
    repo: "https://github.com/wusi321/WheelLeg-FullStack-Challenge",
    src: "/renders/wheelleg-fullstack-challenge-robot.jpg",
    alt: "WheelLeg FullStack Challenge Robot, a 3D render from its 3D model",
    caption: "by Robotheca from the 3D model by wusi321 (MIT)",
    linkText: "3D model files",
    sourceUrl:
      "https://github.com/wusi321/WheelLeg-FullStack-Challenge/tree/b6b12b0c07fad01d2272d4312f62432a56385ad7/robot_description/8DOFROBOT2",
  },
];

export function robothecaRender(sourceRepo: string): RobothecaRender | null {
  const repo = sourceRepo.replace(/\/+$/, "").toLowerCase();
  return ROBOTHECA_RENDERS.find((r) => r.repo.toLowerCase() === repo) ?? null;
}

/** A licence that forbids derivatives (CC BY-ND, CC BY-NC-ND…). */
export const noDerivatives = (license: string) => /-ND\b/i.test(license);
