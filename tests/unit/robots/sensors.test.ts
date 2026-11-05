import { describe, expect, it } from "vitest";
import {
  checkRank,
  mergeSensors,
  readSensors,
  sensorsIn,
  shownSensorTags,
} from "@/lib/robots/sensors";

// Sensor tags (item 22.17): read by names and patterns from the parts list
// and README; sure only from a part's plain name.

const tags = (line: string) => sensorsIn(line).map((s) => s.tag);

describe("sensor names in a line", () => {
  it("finds the five kinds by their common names", () => {
    expect(tags("Slamtec RPLIDAR C1")).toEqual(["lidar"]);
    expect(tags("LD19 laser radar")).toEqual(["lidar"]);
    expect(tags("Intel RealSense D405")).toEqual(["rgbd_camera"]);
    expect(tags("Luxonis OAK-D Lite")).toEqual(["rgbd_camera"]);
    expect(tags("ZED Mini")).toEqual(["stereo_camera"]);
    expect(tags("Stereo camera module")).toEqual(["stereo_camera"]);
    expect(tags("Adafruit BNO085 9-DOF")).toEqual(["imu"]);
    expect(tags("MPU-6050 6-axis gyro")).toEqual(["imu"]);
    expect(tags("6-axis force/torque sensor")).toEqual(["force_torque"]);
    expect(tags("Robotiq FT 300-S")).toEqual(["force_torque"]);
    expect(tags("ATI Mini40 F/T")).toEqual(["force_torque"]);
  });

  it("finds an NVIDIA Jetson board however it is written", () => {
    expect(sensorsIn("NVIDIA Jetson Orin Nano Super Developer Kit")).toEqual([
      { tag: "nvidia_jetson", loose: false },
    ]);
    expect(tags("Jetson Nano")).toEqual(["nvidia_jetson"]);
    expect(tags("NVIDIA AGX Orin 64GB")).toEqual(["nvidia_jetson"]);
    expect(tags("Orin NX 16GB module")).toEqual(["nvidia_jetson"]);
    // Its fan or case says it is there, not sure on its own.
    expect(sensorsIn("Jetson nano fan")).toEqual([
      { tag: "nvidia_jetson", loose: true },
    ]);
    expect(tags("Raspberry Pi 5")).toEqual([]);
  });

  it("reads Chinese part names", () => {
    expect(tags("思岚 激光雷达 C1")).toEqual(["lidar"]);
    expect(tags("奥比中光 深度相机")).toEqual(["rgbd_camera"]);
    expect(tags("双目摄像头")).toEqual(["stereo_camera"]);
    expect(tags("六维力传感器")).toEqual(["force_torque"]);
  });

  it("keeps a name that can mean something else loose", () => {
    expect(sensorsIn("Load cell 5 kg")).toEqual([
      { tag: "force_torque", loose: true },
    ]);
    expect(sensorsIn("D435 bracket")).toEqual([
      { tag: "rgbd_camera", loose: true },
    ]);
    expect(sensorsIn("TF-Luna LiDAR range sensor")).toEqual([
      { tag: "lidar", loose: true },
    ]);
    // Seen in the live dry run (2026-11-05): an accessory, an unused part,
    // a time-of-flight "LiDAR".
    expect(sensorsIn("RealSense camera cable")).toEqual([
      { tag: "rgbd_camera", loose: true },
    ]);
    expect(sensorsIn("MPU-6050 (Gyroscope + Accelerometer UNUSED)")).toEqual([
      { tag: "imu", loose: true },
    ]);
    expect(sensorsIn("LiDAR ToF (front-facing)")).toEqual([
      { tag: "lidar", loose: true },
    ]);
    // A sure name wins over a loose one in the same line.
    expect(sensorsIn("Intel RealSense D435i")).toEqual([
      { tag: "rgbd_camera", loose: false },
    ]);
  });

  it("finds nothing in ordinary parts and pressure pads", () => {
    expect(tags("M3x8 socket head screw")).toEqual([]);
    expect(tags("FSR 402 force sensing resistor")).toEqual([]);
    expect(tags("Raspberry Pi Camera Module 3")).toEqual([]);
    expect(tags("Feetech STS3215 servo")).toEqual([]);
    expect(tags("Mini40 aluminium profile")).toEqual([]);
  });
});

describe("a robot's sensor tags", () => {
  it("are sure from the parts list, Please check from the README", () => {
    const found = readSensors({
      partNames: ["RPLIDAR C1", "M3 screw", "Load cell 1 kg"],
      readme: "# Arm\n\nIt has an IMU (BNO055) on the base.\n\nNo lidar here.",
    });
    expect(found).toEqual([
      {
        tag: "lidar",
        foundIn: "parts list",
        evidence: "RPLIDAR C1",
        sure: true,
      },
      {
        tag: "imu",
        foundIn: "README",
        evidence: "It has an IMU (BNO055) on the base.",
        sure: false,
      },
      {
        tag: "force_torque",
        foundIn: "parts list",
        evidence: "Load cell 1 kg",
        sure: false,
      },
    ]);
  });

  it("keeps the parts list's sure finding over the README's", () => {
    const [imu] = readSensors({
      partNames: ["Gyroscope board", "BNO085 IMU"],
      readme: "An IMU keeps it upright.",
    });
    expect(imu).toMatchObject({ foundIn: "parts list", sure: true });
    expect(imu.evidence).toBe("BNO085 IMU");
  });
});

describe("stored sensor tags", () => {
  const lidar = {
    tag: "lidar" as const,
    foundIn: "parts list" as const,
    evidence: "RPLIDAR C1",
    sure: true,
  };
  const imu = {
    tag: "imu" as const,
    foundIn: "README" as const,
    evidence: "It balances with a BNO055.",
    sure: false,
  };

  it("rank the ones to check, most likely first", () => {
    expect(checkRank(lidar)).toBe(4);
    expect(
      checkRank({ ...lidar, evidence: "Load cell", tag: "imu", sure: false }),
    ).toBe(3);
    expect(checkRank(imu)).toBe(2);
    expect(checkRank({ ...imu, evidence: "It has an accelerometer." })).toBe(1);
  });

  it("show sure ones and confirmed ones, never rejected ones", () => {
    const stored = mergeSensors([lidar, imu], null);
    expect(shownSensorTags(stored)).toEqual(["lidar"]);
    const confirmed = stored.map((s) =>
      s.tag === "imu" ? { ...s, decision: "confirmed" as const } : s,
    );
    expect(shownSensorTags(confirmed)).toEqual(["lidar", "imu"]);
    const rejected = stored.map((s) =>
      s.tag === "lidar" ? { ...s, decision: "rejected" as const } : s,
    );
    expect(shownSensorTags(rejected)).toEqual([]);
  });

  it("keep an admin's answer when read again", () => {
    const before = mergeSensors([imu], null).map((s) => ({
      ...s,
      decision: "rejected" as const,
      by: "admin",
    }));
    const again = mergeSensors(
      [{ ...imu, evidence: "Now with a BNO085." }],
      before,
    );
    expect(again[0]).toMatchObject({
      evidence: "Now with a BNO085.",
      decision: "rejected",
      by: "admin",
    });
  });
});
