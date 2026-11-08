import type { Analysis } from "@/lib/import/analyse";
import type { LicenseProblem } from "@/lib/import/licenses";
import { xacroNote } from "@/lib/import/xacro";
import { formatBytes } from "@/lib/model/viewer";
import {
  EXECUTABLES_WARNING,
  kindsSummary,
} from "@/components/robots/executables-note";

// Step 2: "Files we found" (mockups/import.html).

interface Item {
  title: string;
  detail: string;
  note?: string;
  status: "found" | "missing" | "choice";
}

function problemText(p: LicenseProblem): string {
  if (p.code === "no_license_file") return "No license file found.";
  if (p.code === "no_root_license")
    return "No license at the root: the license files found only cover their own folders.";
  if (p.code === "unrecognised")
    return `${p.path}: the license text is not one Robotheca recognises.`;
  return `Several ${p.role} licenses (${p.ids.join(", ")}): which one applies is not clear.`;
}

export function FilesFound({ analysis }: { analysis: Analysis }) {
  const { found, licenses } = analysis;
  // The URDF chosen on the card comes first (item 15); one that cannot be
  // shown says why.
  const chosenUrdf = analysis.chosen?.urdf
    ? analysis.urdfs.find((u) => u.path === analysis.chosen?.urdf)
    : undefined;
  const urdf = analysis.urdfs.find((u) => !u.error);
  const parts = found.partsFolders[0];
  const items: Item[] = [];

  if (analysis.robotYaml) {
    // robotheca.yaml, or its old name robot.yaml (classify.ts).
    const yamlName = found.robotYaml ?? "robotheca.yaml";
    items.push(
      analysis.robotYaml.ok
        ? {
            title: "robotheca.yaml",
            detail: yamlName,
            note: "The robot card is filled in from it, as the creator wrote it.",
            status: "found",
          }
        : {
            title: "robotheca.yaml",
            detail: `${yamlName} (not valid)`,
            note: analysis.robotYaml.errors.slice(0, 3).join(" · "),
            status: "missing",
          },
    );
  }
  if (chosenUrdf?.error) {
    items.push({
      title: "The URDF you chose",
      detail: chosenUrdf.path,
      note: `It cannot be shown in 3D: ${chosenUrdf.error}.`,
      status: "missing",
    });
  }
  items.push(
    urdf
      ? {
          title: "Robot description",
          detail: urdf.path,
          note:
            urdf.missing > 0
              ? `${urdf.meshes} meshes (${formatBytes(urdf.bytes)}); ${urdf.missing} named in it are not in the repository.`
              : `${urdf.meshes} meshes (${formatBytes(urdf.bytes)}). The robot can be shown in 3D.`,
          status: urdf.missing > 0 ? "choice" : "found",
        }
      : {
          title: "Robot description",
          detail: found.xacros.length
            ? `${found.xacros.length} .xacro file(s), not read yet`
            : "No URDF file found.",
          note: found.xacros.length
            ? xacroNote(found.xacros)
            : "A URDF lets visitors see the whole robot in 3D.",
          status: "missing",
        },
  );
  items.push(
    parts
      ? {
          title: "3D parts to print",
          detail: `${parts.path || "(root)"}/ (${parts.count} files)`,
          status: "found",
        }
      : {
          title: "3D parts to print",
          detail: "No STL, 3MF or OBJ files found.",
          status: "missing",
        },
  );
  if (found.cad.count) {
    items.push({
      title: "CAD source files",
      detail: `${found.cad.path || "(root)"}/ (${found.cad.count} files)`,
      status: "found",
    });
  }
  items.push(
    analysis.bom
      ? {
          title: "Parts list",
          detail: `${analysis.bom.path} (${analysis.bom.lines} lines)`,
          status: "found",
        }
      : {
          title: "Parts list",
          detail: "No parts list Robotheca can read.",
          note: analysis.bomTried.length
            ? `Tried: ${analysis.bomTried.map((t) => `${t.path} (${t.reason})`).join(", ")}.`
            : "A bom.csv with name, quantity and price per line raises the buildability score.",
          status: "missing",
        },
  );
  items.push(
    found.electronics.count
      ? {
          title: "Electronics",
          detail: `${found.electronics.path || "(root)"}/ (${found.electronics.count} files)`,
          status: "found",
        }
      : {
          title: "Electronics",
          detail: "No wiring diagram or circuit files found.",
          status: "missing",
        },
  );
  if (found.software.length) {
    items.push({
      title: "Software",
      detail: found.software.slice(0, 3).join(", "),
      status: "found",
    });
  }
  if (analysis.executables) {
    items.push({
      title: "Executable files",
      detail: analysis.executables.paths.slice(0, 3).join(", "),
      note: `${kindsSummary(analysis.executables)}. The robot page will say: "${EXECUTABLES_WARNING}"`,
      status: "choice",
    });
  }
  const licenseLines = [
    licenses.hardware
      ? `Hardware: ${licenses.hardware.expression} (${licenses.hardware.files.join(", ")})`
      : "Hardware: not found",
    licenses.software
      ? `Software: ${licenses.software.expression} (${licenses.software.files.join(", ")})`
      : "Software: not found",
  ];
  items.push({
    title: "Licenses",
    detail: licenseLines.join(" · "),
    note: licenses.problems.length
      ? licenses.problems.map(problemText).join(" ")
      : undefined,
    status:
      licenses.hardware && licenses.software && !licenses.problems.length
        ? "found"
        : "choice",
  });

  return (
    <ul className="overflow-hidden rounded-card border border-border bg-panel">
      {items.map((item) => (
        <li
          key={item.title}
          className={`flex gap-3.5 border-b border-border px-5 py-4 last:border-b-0 ${
            item.status === "found" ? "" : "bg-warning-bg"
          }`}
        >
          <span
            className={`flex-none pt-0.5 ${item.status === "found" ? "text-link" : "text-warning"}`}
          >
            {item.status === "found" ? (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                role="img"
                aria-label="Found"
              >
                <path d="M5 12l5 5 9-10" />
              </svg>
            ) : (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                role="img"
                aria-label={
                  item.status === "missing" ? "Missing" : "Needs your attention"
                }
              >
                <path d="M12 3l10 18H2z" />
                <path d="M12 10v5" />
                <path d="M12 18v.5" />
              </svg>
            )}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[16px] font-semibold">{item.title}</p>
            <p className="mt-0.5 font-mono text-[14px] break-words text-muted">
              {item.detail}
            </p>
            {item.note && (
              <p
                className={`mt-1 text-[14px] ${item.status === "found" ? "text-text-2" : "text-warning"}`}
              >
                {item.note}
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
