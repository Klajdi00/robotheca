// TypeScript shape of robot.yaml v0.1. spec/robot.schema.json is the source of
// truth; tests/unit/robot-yaml/schema-sync.test.ts fails if the two drift.

export const CATEGORIES = [
  "arm",
  "rover",
  "humanoid",
  "quadruped",
  "hexapod",
  "drone",
  "self_driving_scale",
  "home",
  "other",
] as const;

export const DIFFICULTIES = ["beginner", "intermediate", "advanced"] as const;

/** Where a project stands (approved 2026-10-10). */
export const PROJECT_STATUSES = [
  "idea",
  "in_progress",
  "built",
  "tested",
] as const;

export const EXTERNAL_LINK_TYPES = [
  "bom",
  "docs",
  "video",
  "forum",
  "cad",
  "shop",
] as const;

export type ExternalLinkType = (typeof EXTERNAL_LINK_TYPES)[number];

export type RobotCategory = (typeof CATEGORIES)[number];
export type RobotDifficulty = (typeof DIFFICULTIES)[number];
export type ProjectStatusValue = (typeof PROJECT_STATUSES)[number];

export interface RobotYaml {
  format_version: "0.1";
  name: string;
  summary: string;
  category: RobotCategory;
  difficulty: RobotDifficulty;
  status?: ProjectStatusValue;
  /** documentation: the guide's text and pictures, when it differs. */
  license: { hardware: string; software: string; documentation?: string };
  source: { repository: string; ref?: string };
  /** As the creator states it; never converted. currency: ISO 4217. */
  estimated_cost?: { amount: number; currency: string };
  build_time_hours?: number;
  print_time_hours?: number;
  tools?: string[];
  files?: {
    urdf?: string;
    parts_3d?: string;
    cad?: string;
    electronics?: string;
    bom?: string;
    docs?: string;
    simulation?: string;
    images?: string[];
  };
  software?: { framework?: string; ros_version?: string };
  ai_models?: Array<{ name: string; url: string }>;
  specs?: Record<string, string | number | boolean>;
  /** doc: instructions in the repository; url: outside it (not both). */
  build_steps?: Array<{
    title: string;
    hours?: number;
    doc?: string;
    url?: string;
  }>;
  part_links?: Record<string, number>;
  tested?: { on_hardware?: boolean; date?: string };
  maintainers?: Array<{ name: string; github?: string }>;
  /** Resources kept outside the repository (parts spreadsheet, video…). */
  external_links?: Array<{
    type: ExternalLinkType;
    url: string;
    label?: string;
  }>;
  /** Parts the robot needs whose design is not open. */
  closed_parts?: Array<{ name: string; note: string }>;
}

/**
 * Stable error codes. The interface translates them (next-intl, Phase 13);
 * `message` is the English fallback and `params` holds the values to insert.
 */
export type RobotYamlErrorCode =
  // Reading the file
  | "too_large"
  | "empty"
  | "yaml_syntax"
  | "duplicate_key"
  | "too_many_aliases"
  | "too_deep"
  | "multiple_documents"
  | "unsupported_tag"
  | "not_a_mapping"
  // Checking the content against the schema
  | "missing_field"
  | "unknown_field"
  | "wrong_type"
  | "invalid_value"
  | "unsupported_version"
  | "empty_value"
  | "too_long"
  | "below_minimum"
  | "invalid_url"
  | "invalid_date"
  | "invalid_currency"
  | "conflicting_fields"
  // Safety rules for untrusted files
  | "unsafe_url"
  | "unsafe_path"
  | "unsafe_key"
  | "invalid";

export type ErrorParams = Record<string, string | number | string[]>;

export interface RobotYamlError {
  code: RobotYamlErrorCode;
  /** Field path such as `license.hardware` or `build_steps[2].title`; "" for the whole file. */
  path: string;
  /** English message, for logs, the CLI and as a fallback. */
  message: string;
  params: ErrorParams;
  /** 1-based line in the YAML source, when known. */
  line?: number;
}

export type RobotYamlResult =
  { ok: true; robot: RobotYaml } | { ok: false; errors: RobotYamlError[] };
