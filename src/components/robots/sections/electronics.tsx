import Link from "next/link";
import { linkStyle } from "@/components/robots/page-ui";
import { RobotSection } from "@/components/robots/robot-section";
import type { RobotPageData } from "@/lib/data/robots";
import { filesHref } from "@/lib/robots/repo-files";
import { ELECTRONICS_KIND_NAMES } from "@/lib/robots/software";

// "Wiring and electronics" (Phase 7): the main parts and how they connect
// (Robotheca's notes), the cables of the parts list, and the schematics,
// boards and wiring diagrams in the repository.

export function hasElectronics(data: RobotPageData): boolean {
  return (
    (data.about?.electronics.length ?? 0) > 0 ||
    (data.about?.wiring.length ?? 0) > 0 ||
    data.cables.length > 0 ||
    data.electronics.length > 0
  );
}

const list = "flex flex-col border-t border-border";
const item = "border-b border-border py-2 text-[15px] leading-normal";

export function Electronics({
  data,
  letter,
}: {
  data: RobotPageData;
  letter?: string;
}) {
  if (!hasElectronics(data)) return null;
  const { about, cables, electronics, robot } = data;
  const notes =
    (about?.electronics.length ?? 0) + (about?.wiring.length ?? 0) > 0;
  return (
    <RobotSection
      id="electronics"
      letter={letter}
      title="Wiring and electronics"
      aside={
        notes
          ? "Notes written by Robotheca from the project's documents, not by its creator"
          : undefined
      }
    >
      <div className="mt-4 grid gap-x-12 gap-y-6 sm:grid-cols-2">
        {about && about.electronics.length > 0 && (
          <div>
            <h3 className="mb-1.5 text-[16px] font-bold">
              Main parts: Robotheca&apos;s summary
            </h3>
            <ul className={list}>
              {about.electronics.map((e) => (
                <li key={e} className={item}>
                  {e}
                </li>
              ))}
            </ul>
          </div>
        )}
        {about && about.wiring.length > 0 && (
          <div>
            <h3 className="mb-1.5 text-[16px] font-bold">
              Connections: Robotheca&apos;s summary
            </h3>
            <ul className={list}>
              {about.wiring.map((w) => (
                <li key={w} className={item}>
                  {w}
                </li>
              ))}
            </ul>
          </div>
        )}
        {cables.length > 0 && (
          <div>
            <h3 className="mb-1.5 text-[16px] font-bold">
              Cables and connectors
            </h3>
            <p className="mb-1.5 text-[13px] text-muted">
              From the parts list.
            </p>
            <ul className={list}>
              {cables.map((c) => (
                <li key={c.position} className={item}>
                  {c.name}
                  {c.quantity !== null && (
                    <span className="text-muted">
                      {" "}
                      × {c.quantity.toLocaleString("en")}
                      {c.unit ? ` ${c.unit}` : ""}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
        {electronics.length > 0 && (
          <div>
            <h3 className="mb-1.5 text-[16px] font-bold">
              Schematics, boards and diagrams
            </h3>
            <ul className={list}>
              {electronics.map((f) => (
                <li key={f.path} className="border-b border-border">
                  <Link
                    href={filesHref(robot.slug, f.path)}
                    rel="nofollow"
                    className={`flex min-h-11 flex-wrap items-center gap-x-2 ${linkStyle}`}
                  >
                    <span className="break-all">{f.path}</span>
                    <span className="text-[12px] text-muted">
                      {ELECTRONICS_KIND_NAMES[f.kind]}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </RobotSection>
  );
}
