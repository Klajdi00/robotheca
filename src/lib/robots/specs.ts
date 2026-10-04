// Human labels for robot.yaml `specs` (free key/values).

const KNOWN: Record<string, string> = {
  dof: "Degrees of freedom",
  gripper: "Gripper",
  payload: "Payload",
  reach: "Reach",
  weight: "Weight",
  height: "Height",
  power: "Power",
  computer: "Computer",
  actuators: "Actuators",
  cable_length: "Cable length",
};

const UNITS: Record<string, string> = {
  kg: "kg",
  g: "g",
  mm: "mm",
  cm: "cm",
  m: "m",
  v: "V",
  w: "W",
  wh: "Wh",
  h: "h",
};

export interface SpecItem {
  label: string;
  value: string;
}

function label(key: string): string {
  const words = key.split("_");
  if (KNOWN[key]) return KNOWN[key];
  const base = words.join("_");
  if (KNOWN[base]) return KNOWN[base];
  // payload_1d → "Payload (1D)"
  const [first, ...rest] = words;
  const head = KNOWN[first] ?? first.charAt(0).toUpperCase() + first.slice(1);
  return rest.length ? `${head} (${rest.join(" ").toUpperCase()})` : head;
}

/** { payload_kg: 1.5, gripper: true } → [{ Payload, "1.5 kg" }, { Gripper, "Yes" }] */
export function formatSpecs(
  specs: Record<string, string | number | boolean> | null | undefined,
): SpecItem[] {
  if (!specs) return [];
  return Object.entries(specs).map(([key, raw]) => {
    const words = key.toLowerCase().split("_");
    const unit = words.length > 1 ? UNITS[words.at(-1)!] : undefined;
    const name = unit ? words.slice(0, -1).join("_") : words.join("_");
    const value =
      typeof raw === "boolean"
        ? raw
          ? "Yes"
          : "No"
        : unit && typeof raw === "number"
          ? `${raw.toLocaleString("en")} ${unit}`
          : String(raw);
    return { label: label(name), value };
  });
}
