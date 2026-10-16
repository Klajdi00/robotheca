import type {
  SoftwareCategory,
  SoftwareDifficulty,
  SoftwareKind,
  SoftwarePlatform,
  SoftwareRole,
  SoftwareType,
} from "@/generated/prisma/client";

// The software catalogue's categories, types, roles and platforms, in the
// plan's order, with the words shown for them (docs/SOFTWARE_PLAN.md, "What
// is listed"). Typed by the schema's enums: a value added there must be
// named here.

export const CATEGORY_NAMES: Record<SoftwareCategory, string> = {
  MIDDLEWARE: "Middleware",
  NAVIGATION_MAPPING: "Navigation and mapping",
  PERCEPTION: "Perception",
  SIMULATORS: "Simulators",
  CARS: "Cars",
  ARMS_INDUSTRY: "Robot arms and industry",
  HUMANOIDS_LEARNING: "Humanoids and robot learning",
  DRONES_BOATS: "Drones and boats",
  MICROCONTROLLERS: "Microcontrollers and firmware tools",
};

export const TYPE_NAMES: Record<SoftwareType, string> = {
  FRAMEWORK: "Framework",
  LIBRARY: "Library",
  FIRMWARE: "Firmware",
  SIMULATOR: "Simulator",
  DRIVER_SDK: "Driver or SDK",
  AI_MODEL: "AI model",
  TOOL: "Tool",
};

export const ROLE_NAMES: Record<SoftwareRole, string> = {
  BUILDABLE_HARDWARE: "Runs on hardware you can build",
  REFERENCE_STACK: "Reference stack",
  MODULE: "Module",
};

/** The catalogue's two tabs (the owner, 2026-10-16). */
export const KIND_NAMES: Record<SoftwareKind, string> = {
  SOFTWARE: "Software",
  AI_MODEL: "AI model",
};

export const DIFFICULTY_NAMES: Record<SoftwareDifficulty, string> = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
  REFERENCE_STACK: "Reference stack: not buildable at home",
};

export const PLATFORM_NAMES: Record<SoftwarePlatform, string> = {
  GITHUB: "GitHub",
  GITEE: "Gitee",
  GITLAB: "GitLab",
  ATOMGIT: "AtomGit",
  OTHER: "Other",
};
