// The software framework a robot.yaml names, as the site writes it (robot
// pages, the featured robot's card).

const FRAMEWORKS: Record<string, string> = {
  lerobot: "LeRobot",
  ros2: "ROS 2",
  ros: "ROS",
  openframeworks: "openFrameworks",
  arduino: "Arduino",
};

/** "ros2" → "ROS 2"; an unknown name as written; null when there is none. */
export function frameworkName(
  framework: string | null | undefined,
): string | null {
  if (!framework) return null;
  return FRAMEWORKS[framework] ?? framework;
}
