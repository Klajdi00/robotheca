import { describe, expect, it } from "vitest";
import {
  lineModelNumber,
  listModelNumbers,
  partKey,
} from "@/lib/parts/model-number";

// Lines from published parts lists (2026-10-07), English and Chinese.
const label = (name: string) => lineModelNumber(name)?.label ?? null;

describe("lineModelNumber", () => {
  it.each([
    ["STS3215 Servo 7.4V, 1/345 gear (C001)", "STS3215"],
    ["12v ST3215 Feetech Servo", "ST3215"],
    ["Dynamixel XL330-M077-T", "XL330-M077-T"],
    ["ESP32-C3开发板", "ESP32-C3"],
    ["Seeed Studio XIAO ESP32C3 底盘控制板", "ESP32C3"],
    ["DRV8833 双路 H 桥电机驱动板（必备）", "DRV8833"],
    ["PCA9685 I2C PWM 扩展板（推荐）", "PCA9685"],
    ["MG995 舵机", "MG995"],
    ["MG90S/180度", "MG90S"],
    ["ESP32-S3-DualEye-Touch-LCD-1.28", "ESP32-S3-DualEye-Touch-LCD-1.28"],
    ["超核HI13 M0-USB 电子电气类-外购标准件（无标准号）", "HI13"],
    ["SS8050_C541705", "SS8050"],
    ["Noctua NF-A4x20 5V 40mm", "NF-A4x20"],
    ["xt30 connector female", "XT30"],
  ])("%s → %s", (line, expected) => {
    expect(label(line)).toBe(expected);
  });

  it.each([
    ["Raspberry Pi 5 (4GB)", "Raspberry Pi 5"],
    ["树莓派 4B（4GB 或 8GB）", "Raspberry Pi 4"],
    ["树莓派5（控制方案2️⃣）", "Raspberry Pi 5"],
    ["Arduino UNO（兼容板）", "Arduino Uno"],
    ["Arduino Mega 2560", "Arduino Mega 2560"],
  ])("board %s → %s", (line, expected) => {
    expect(label(line)).toBe(expected);
  });

  it.each([
    // Values with units, sizes, packs
    "5V Power Supply",
    "12v 5a Battery",
    "48V 15Ah锂电池 锂离子电池 140*140*115mm",
    "USB C-A or C-C 2pcs set",
    "Jumper Wires 3*40 pcs set (M-M, M-F, F-F)",
    "电池及充电器 2S2P 18650（田字）",
    // Screws, headers, passives, designators
    "Socket Head Screw M5-0.8 x 45 mm, 50 PK",
    "轴肩螺丝M8-d10-45-10",
    "圆头螺丝M2.5-12",
    "HDR-M-2.54_1x4",
    "XH2.54-4AW",
    "LED-0805_B",
    "10u",
    "0.1u",
    "0805 蓝LED，红LED LED1,LED2",
    "开关（两档） KEY1",
    "N20 金属减速电机",
    // Words with digits, standards, addresses
    "3-in-1 IEC Inlet Socket",
    "Unistrut 10', 12-gauge",
    "16 路 I2C 舵机驱动板（实测地址 0x2D）",
    "24 Volt Power, 2-Pin Molex Cable",
    // Things for a part, not the part
    "XL330 Frame and Idler Wheel 4pcs set",
    "WS2812B 数据电平转换器（推荐）",
    "SOARM101打印件",
    "XT30 to XT60 adapter cable plug",
    "树莓派电源（5V/3A Type-C）",
    "Raspberry Pi 5 power supply",
    // A family without a model
    "Raspberry Pi",
    "wire03-40cm",
  ])("generic: %s", (line) => {
    expect(label(line)).toBeNull();
  });
});

describe("listModelNumbers", () => {
  it("skips a project's own drawing numbers and reads the part after them", () => {
    const lines = [
      "ATOM-01-005 IMU 载板 IMU Carrier Board",
      "ATOM-01-008 电池底盖 Battery Bottom Cover",
      "ATOM-01-012 脚踝横滚连接件 Ankle Roll Connector",
      "ATOM-01-016 通用连接件 Universal Connector",
      "ATOM-01-033 超核HI13 M0-USB",
    ];
    expect(listModelNumbers(lines).map((m) => m?.label ?? null)).toEqual([
      null,
      null,
      null,
      null,
      "HI13",
    ]);
  });

  it("keeps a number shared by fewer than five lines", () => {
    const lines = ["GFM-04050-04 bearing", "GFM-06050-05 bearing"];
    expect(listModelNumbers(lines).map((m) => m?.label)).toEqual([
      "GFM-04050-04",
      "GFM-06050-05",
    ]);
  });
});

describe("partKey", () => {
  it("compares spellings without case, spaces, hyphens or dots", () => {
    expect(partKey("ESP32-C3")).toBe(partKey("esp32c3"));
    expect(partKey("Raspberry Pi 5")).toBe("RASPBERRYPI5");
    expect(partKey("ＳＴＳ３２１５")).toBe("STS3215");
  });
});
