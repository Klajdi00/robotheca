import { describe, expect, it } from "vitest";
import {
  aliasIndex,
  frameworkLine,
  declaredNames,
  isDependencyFile,
  matchLinks,
  normalizeName,
} from "@/lib/software/found-links";

// "Software that runs on this robot" (the owner, 2026-10-16): the names a
// robot's dependency files declare, matched exactly against the
// catalogue's aliases, each with the file and line.

const names = (path: string, text: string) =>
  declaredNames(path, text).map((d) => `${d.name}@${d.line}`);

describe("which files are read", () => {
  it("dependency files only, never node_modules", () => {
    expect(isDependencyFile("ros2_ws/src/arm_bringup/package.xml")).toBe(true);
    expect(isDependencyFile("software/requirements-dev.txt")).toBe(true);
    expect(isDependencyFile("firmware/platformio.ini")).toBe(true);
    expect(isDependencyFile("CMakeLists.txt")).toBe(true);
    expect(isDependencyFile("web/node_modules/x/package.xml")).toBe(false);
    // Build outputs and vendored code are other projects' files (UNI-WR2,
    // 2026-10-16).
    expect(
      isDependencyFile(
        "cartographer_ws/install_isolated/share/cartographer_ros/package.xml",
      ),
    ).toBe(false);
    expect(isDependencyFile("ws/build/foo/package.xml")).toBe(false);
    expect(
      isDependencyFile("firmware/third_party/lib/library.properties"),
    ).toBe(false);
    expect(isDependencyFile("catkin_ws/src/device/package.xml")).toBe(true);
    expect(isDependencyFile("README.md")).toBe(false);
    expect(isDependencyFile("docs/requirements.md")).toBe(false);
  });
});

describe("the names each file declares", () => {
  it("ROS package manifests", () => {
    const xml = `<package format="3">
  <name>arm_bringup</name>
  <buildtool_depend>ament_cmake</buildtool_depend>
  <depend>rclcpp</depend>
  <exec_depend>moveit_ros_planning</exec_depend>
  <test_depend>ament_lint_auto</test_depend>
</package>`;
    expect(names("package.xml", xml)).toEqual([
      "rclcpp@4",
      "moveit_ros_planning@5",
    ]);
  });

  it("Python requirements, with versions, extras and comments", () => {
    const txt = `# robot control
lerobot[feetech]>=0.3
numpy==1.26  # maths
-r base.txt
opencv-python
`;
    expect(names("requirements.txt", txt)).toEqual([
      "lerobot@2",
      "numpy@3",
      "opencv-python@5",
    ]);
  });

  it("pyproject.toml lists and Poetry tables", () => {
    const toml = `[project]
name = "my-robot"
dependencies = [
  "mujoco>=3.1",
  "gymnasium",
]

[tool.poetry.dependencies]
python = "^3.10"
pyserial = "^3.5"
`;
    expect(names("pyproject.toml", toml)).toEqual([
      "mujoco@4",
      "gymnasium@5",
      "pyserial@10",
    ]);
  });

  it("setup.py install_requires", () => {
    const py = `setup(
    name="robot",
    install_requires=["pybullet>=3", "numpy"],
)`;
    expect(names("setup.py", py)).toEqual(["pybullet@3", "numpy@3"]);
  });

  it("PlatformIO and Arduino library manifests", () => {
    const ini = `[env:esp32]
board = esp32dev
lib_deps =
    madhephaestus/ESP32Servo@^1.1
    adafruit/Adafruit PWM Servo Driver Library
    https://github.com/x/y.git
`;
    expect(names("platformio.ini", ini)).toEqual([
      "ESP32Servo@4",
      "Adafruit PWM Servo Driver Library@5",
    ]);
    expect(
      names(
        "library.properties",
        "name=Bot\ndepends=Servo, AccelStepper (>=1.6)",
      ),
    ).toEqual(["Servo@2", "AccelStepper@2"]);
  });

  it("CMake find_package and conda environments", () => {
    expect(
      names(
        "CMakeLists.txt",
        "find_package(rclcpp REQUIRED)\nfind_package( Eigen3 )",
      ),
    ).toEqual(["rclcpp@1", "Eigen3@2"]);
    const yml = `name: robot
dependencies:
  - python=3.10
  - pip
  - pinocchio
channels:
  - conda-forge
`;
    expect(names("environment.yml", yml)).toEqual(["python@3", "pinocchio@5"]);
  });
});

describe("matching the catalogue", () => {
  it("compares names as pip and ROS do", () => {
    expect(normalizeName("Moveit_Ros.Planning")).toBe("moveit-ros-planning");
  });

  it("each entry once, at the first place it is named", () => {
    const index = aliasIndex([
      { id: "lerobot", aliases: ["lerobot"] },
      { id: "moveit", aliases: ["moveit_ros_planning", "moveit_core"] },
      { id: "ros-2", aliases: ["rclcpp", "rclpy"] },
    ]);
    const links = matchLinks(
      [
        { path: "requirements.txt", text: "lerobot\nnumpy" },
        {
          path: "ws/package.xml",
          text: "<depend>rclcpp</depend>\n<depend>moveit_core</depend>\n<depend>rclpy</depend>",
        },
      ],
      index,
    );
    expect(links).toEqual([
      { softwareId: "lerobot", path: "requirements.txt", line: 1 },
      { softwareId: "ros-2", path: "ws/package.xml", line: 1 },
      { softwareId: "moveit", path: "ws/package.xml", line: 2 },
    ]);
  });
});

describe("the framework robot.yaml names (2026-10-21)", () => {
  it("is linked when the README names it too", () => {
    const readme = [
      "# SO-101",
      "The arm runs with [LeRobot](https://github.com/huggingface/lerobot).",
    ].join("\n");
    expect(frameworkLine("lerobot", readme)).toBe(2);
    expect(frameworkLine("micropython", "Programmed in MicroPython.")).toBe(1);
  });

  it("is not linked when the README never names it, or it is not one entry", () => {
    expect(frameworkLine("lerobot", "# An arm\nPython scripts.")).toBeNull();
    expect(frameworkLine("arduino", "Built with Arduino.")).toBeNull();
    expect(frameworkLine("ros2", "A ROS 2 robot.")).toBeNull();
  });
});
