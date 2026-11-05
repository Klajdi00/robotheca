// Sensor tags (item 22.17, the owner's yes of 2026-11-05): lidar, RGB-D
// camera, stereo camera, IMU, force/torque, read from a robot's parts list
// and README by the names and patterns below (no AI). A tag is sure only
// when a part's name says it plainly; one found only in the README, or by a
// loose pattern, is "Please check" until a person confirms it on /admin.
// The same way, the board it runs on: NVIDIA Jetson (the owner,
// 2026-11-05, "Runs on NVIDIA Jetson"), a "compute" tag beside the sensors.

export const SENSOR_TAGS = [
  { value: "lidar", label: "Lidar", group: "sensor" },
  { value: "rgbd_camera", label: "RGB-D camera", group: "sensor" },
  { value: "stereo_camera", label: "Stereo camera", group: "sensor" },
  { value: "imu", label: "IMU", group: "sensor" },
  { value: "force_torque", label: "Force/torque", group: "sensor" },
  { value: "nvidia_jetson", label: "NVIDIA Jetson", group: "compute" },
] as const;

export type TagGroup = (typeof SENSOR_TAGS)[number]["group"];

/** The tags of one group, in their order. */
export function tagsOf(group: TagGroup) {
  return SENSOR_TAGS.filter((t) => t.group === group);
}

export type SensorTag = (typeof SENSOR_TAGS)[number]["value"];

interface Pattern {
  tag: SensorTag;
  re: RegExp;
  /** A name that can mean something else: never sure on its own. */
  loose?: true;
}

const PATTERNS: Pattern[] = [
  // Lidar: the word, the makers, the common models.
  {
    tag: "lidar",
    re: /\b(lidar|ladar|rplidar|ydlidar|slamtec|livox|ouster|velodyne|hokuyo)\b/i,
  },
  {
    tag: "lidar",
    re: /\b(ld06|ld19|ld20|stl-?19p|stl-?27l|mid-?360|unitree l[12])\b/i,
  },
  { tag: "lidar", re: /激光雷达/ },
  { tag: "lidar", re: /\blaser (range ?finder|scanner)\b/i, loose: true },
  // RGB-D cameras.
  {
    tag: "rgbd_camera",
    re: /\b(realsense|orbbec|kinect|oak-?d(-(lite|pro|w))?|rgb-?d|depth camera)\b/i,
  },
  { tag: "rgbd_camera", re: /深度相机|深度摄像头/ },
  {
    tag: "rgbd_camera",
    re: /\b(d405|d415|d435i?|d455|d457|l515|femto|astra)\b/i,
    loose: true,
  },
  // Stereo cameras.
  {
    tag: "stereo_camera",
    re: /\b(stereo ?cam(era)?s?|stereolabs|zed ?(2i?|mini|x)|binocular cam(era)?s?)\b/i,
  },
  { tag: "stereo_camera", re: /双目/ },
  // IMUs: the word, the common chips and boards.
  { tag: "imu", re: /\b(imu|inertial measurement( unit)?|ahrs)\b/i },
  {
    tag: "imu",
    re: /\b(bno0?55|bno0?8[056]|mpu-?(6050|6500|9250|9255)|icm-?(20948|42688|20602|45686|42670)|lsm6ds\w*|lsm9ds\w*|bmi(088|160|270|323)|wt901\w*|um7)\b/i,
  },
  {
    tag: "imu",
    re: /\b(6|9|six|nine)[- ]?(axis|dof) (imu|gyro\w*|accelerometers?|attitude( sensor)?)\b/i,
  },
  { tag: "imu", re: /惯性测量|陀螺仪/ },
  { tag: "imu", re: /\b(gyroscope|gyro sensor|accelerometer)\b/i, loose: true },
  // Force/torque sensors (multi-axis).
  {
    tag: "force_torque",
    re: /\b(force[/ -]torque|f\/t sensor|(6|six)[- ]?axis force|ft ?300|rokubi|sensone)\b/i,
  },
  { tag: "force_torque", re: /六维力|六轴力/ },
  // NVIDIA Jetson boards, however the creator writes them ("Jetson Nano",
  // "AGX Orin", "Orin NX").
  {
    tag: "nvidia_jetson",
    re: /\b(jetson|(agx|igx) (orin|xavier|thor)|orin (nano|nx)|xavier nx)\b/i,
  },
  // ATI's sensors by model, with the maker's name ("Mini40" alone is also
  // an aluminium profile).
  { tag: "force_torque", re: /\bati (nano|mini|gamma|delta|omega) ?\d+\b/i },
  {
    tag: "force_torque",
    re: /\b(load cells?|force sensors?|bota)\b/i,
    loose: true,
  },
];

/** A force-sensing resistor is a pressure pad, not a force/torque sensor. */
const FSR = /\b(fsr|force[- ]sensi(tive|ng) resistors?)\b/i;
/** A single-point distance sensor sold as "LiDAR" (TF-Luna, TFmini, VL53). */
const SINGLE_POINT = /\b(tf-?luna|tf-?mini\w*|tf-?02|vl53\w*|tof)\b/i;
/**
 * An accessory of the sensor, or a part the creator says is spare or
 * unused ("RealSense camera cable", "MPU-6050 … UNUSED"): at most "Please
 * check" (the live dry run, 2026-11-05).
 */
const ACCESSORY =
  /\b(cables?|brackets?|mounts?|holders?|adapters?|cases?|housings?|fans?|heat ?sinks?|unused|not used|optional|spare)\b/i;

export interface SensorFinding {
  tag: SensorTag;
  /** Where it was read. */
  foundIn: "parts list" | "README";
  /** The part's name, or the README's line, as written (shortened). */
  evidence: string;
  /** False: "Please check" until a person confirms it. */
  sure: boolean;
}

const short = (s: string) => {
  const t = s.replace(/\s+/g, " ").trim();
  return t.length > 140 ? `${t.slice(0, 139)}…` : t;
};

/** The tags one line of text names, each with whether its pattern is loose. */
export function sensorsIn(
  line: string,
): Array<{ tag: SensorTag; loose: boolean }> {
  const found = new Map<SensorTag, boolean>();
  for (const p of PATTERNS) {
    if (!p.re.test(line)) continue;
    if (p.tag === "force_torque" && FSR.test(line)) continue;
    const loose =
      !!p.loose ||
      ACCESSORY.test(line) ||
      (p.tag === "lidar" && SINGLE_POINT.test(line));
    // A sure pattern wins over a loose one for the same tag.
    found.set(p.tag, (found.get(p.tag) ?? true) && loose);
  }
  return [...found].map(([tag, loose]) => ({ tag, loose }));
}

/**
 * The robot's sensor tags: from the parts list's names first (sure unless
 * loose), then its README (always "Please check"); one finding per tag, the
 * surest kept.
 */
export function readSensors(input: {
  partNames: string[];
  readme?: string | null;
}): SensorFinding[] {
  const best = new Map<SensorTag, SensorFinding>();
  const keep = (f: SensorFinding) => {
    const before = best.get(f.tag);
    if (!before || (!before.sure && f.sure)) best.set(f.tag, f);
  };
  for (const name of input.partNames) {
    for (const { tag, loose } of sensorsIn(name)) {
      keep({ tag, foundIn: "parts list", evidence: short(name), sure: !loose });
    }
  }
  for (const line of (input.readme ?? "").split("\n")) {
    if (!line.trim()) continue;
    for (const { tag } of sensorsIn(line)) {
      if (!best.has(tag)) {
        keep({ tag, foundIn: "README", evidence: short(line), sure: false });
      }
    }
  }
  return SENSOR_TAGS.map((t) => best.get(t.value)).filter(
    (f): f is SensorFinding => !!f,
  );
}

/** A finding as stored on the robot (Robot.sensors). */
export interface StoredSensor extends SensorFinding {
  /**
   * How likely, for the admins' list (most likely first): 4 sure, 3 a
   * part's loose name, 2 a model named in the README, 1 a word in it.
   */
  rank: number;
  /** An admin's answer on /admin/sensors. */
  decision?: "confirmed" | "rejected";
  by?: string;
  at?: string;
}

export function sensorLabel(tag: string): string {
  return SENSOR_TAGS.find((t) => t.value === tag)?.label ?? tag;
}

export function checkRank(f: SensorFinding): number {
  if (f.sure) return 4;
  if (f.foundIn === "parts list") return 3;
  return sensorsIn(f.evidence).some((s) => s.tag === f.tag && !s.loose) ? 2 : 1;
}

/** The new findings, each keeping its tag's earlier answer. */
export function mergeSensors(
  found: SensorFinding[],
  before: StoredSensor[] | null,
): StoredSensor[] {
  return found.map((f) => {
    const old = before?.find((b) => b.tag === f.tag && b.decision);
    return {
      ...f,
      rank: checkRank(f),
      ...(old && { decision: old.decision, by: old.by, at: old.at }),
    };
  });
}

/**
 * The tags the site shows: sure ones an admin did not reject, and those an
 * admin confirmed (the owner, 2026-11-05: "each shows on the site only
 * after I confirm it").
 */
export function shownSensorTags(stored: StoredSensor[]): SensorTag[] {
  return SENSOR_TAGS.map((t) => t.value).filter((tag) =>
    stored.some(
      (s) =>
        s.tag === tag &&
        (s.decision === "confirmed" || (s.sure && s.decision !== "rejected")),
    ),
  );
}
