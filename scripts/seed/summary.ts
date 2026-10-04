import { classifyRobotLicenses, type CommercialUse } from "../../src/lib/licenses";
import type { RobotCheck } from "../../src/lib/ingest/check";
import { previewRefusal } from "../../src/lib/ingest/model";

// The table printed before seeding (npm run seed -- --dry-run).

/** One row of the table shown before seeding. */
export function summaryRow(check: RobotCheck) {
  const robot = check.robot;
  const licenses = robot ? classifyRobotLicenses(robot.license) : undefined;
  const bom =
    check.bom.status === "read"
      ? `yes: ${check.bom.lines.length} parts (tables ${check.bom.tables.join(", ")} of ${check.bom.partsTables})`
      : check.bom.status === "none"
        ? "no file"
        : `no: ${check.bom.reason}`;
  return {
    robot: robot?.name ?? check.file,
    repository: robot?.source.repository.replace("https://github.com/", "") ?? "",
    commit: (robot?.source.ref ?? "").slice(0, 7),
    hardware: licenses?.hardware.expression ?? robot?.license.hardware ?? "",
    software: licenses?.software.expression ?? robot?.license.software ?? "",
    commercialUse: check.override
      ? `${check.override.value} (override: ${check.override.note})`
      : (licenses?.commercialUse ?? ""),
    closedParts: (robot?.closed_parts ?? []).map((p) => p.name).join(", ") || "none",
    partLinks: partLinksSummary(check),
    urdf: check.hasUrdf ? "yes" : "no",
    bom,
    image: check.image ? `yes (${check.image.sizeKb} KB)` : "no",
    model: modelSummary(check, licenses?.commercialUse),
    status: check.ok ? "ready" : `NOT LOADABLE: ${check.problems.join("; ")}`,
  };
}

function partLinksSummary(check: RobotCheck): string {
  const creator = Object.keys(check.robot?.part_links ?? {}).length;
  const robotheca = Object.keys(check.partLinks?.links ?? {}).length;
  if (!creator && !robotheca) return "none";
  return [
    creator && `${creator} from robot.yaml`,
    robotheca && `${robotheca} added by Robotheca`,
  ]
    .filter(Boolean)
    .join(", ");
}

function modelSummary(check: RobotCheck, licenseUse?: CommercialUse): string {
  const model = check.model;
  if (!model) return "none";
  if ("error" in model) return `none: ${model.error}`;
  const { plan } = model;
  const size = `${(plan.originalBytes / 1e6).toFixed(1)} MB`;
  const what = plan.kind === "URDF" ? `URDF, ${plan.files.length - 1} meshes` : `${plan.files.length} parts`;
  const missing = plan.missing.length ? `, ${plan.missing.length} missing` : "";
  const use = check.override?.value ?? licenseUse ?? "UNKNOWN";
  // Opt-outs live in the database: the real run checks them.
  const refusal = previewRefusal(use, false);
  return `${what} (${size}${missing}); ${refusal ? "original files" : "preview"}`;
}
