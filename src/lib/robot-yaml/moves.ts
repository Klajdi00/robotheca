// The file's name became robotheca.yaml (the owner, 2026-11-06;
// docs/ROBOTHECA_YAML_PLAN.md part a). The old addresses keep working as
// permanent redirects (next.config.ts), so links already shared still lead
// somewhere.

/** The guide's address. */
export const GUIDE_PATH = "/robotheca-yaml";
/** The checker's address. */
export const CHECK_PATH = "/robotheca-yaml/check";

/** The file names the import and the checker accept, the new one first. */
export const FILE_NAMES = ["robotheca.yaml", "robot.yaml"] as const;

export function robothecaYamlRedirects() {
  return [
    { source: "/robot-yaml", destination: GUIDE_PATH, permanent: true },
    {
      source: "/robots/:slug/robot.yaml",
      destination: "/robots/:slug/robotheca.yaml",
      permanent: true,
    },
  ];
}
