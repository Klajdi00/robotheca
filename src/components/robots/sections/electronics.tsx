import Link from "next/link";
import { linkStyle, panel, sourceNote } from "@/components/robots/page-ui";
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

const list =
  "flex list-disc flex-col gap-1.5 pl-5 text-[15px] leading-relaxed text-text-2";

export function Electronics({ data }: { data: RobotPageData }) {
  if (!hasElectronics(data)) return null;
  const { about, cables, electronics, robot } = data;
  const notes =
    (about?.electronics.length ?? 0) + (about?.wiring.length ?? 0) > 0;
  return (
    <section
      id="electronics"
      aria-labelledby="electronics-title"
      className={`scroll-mt-4 ${panel}`}
    >
      <h2 id="electronics-title" className="mb-1 text-[19px] font-extrabold">
        Wiring and electronics
      </h2>
      {notes && (
        <p className={sourceNote}>
          Notes written by Robotheca from the project&apos;s documents.
        </p>
      )}
      <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
        {about && about.electronics.length > 0 && (
          <div>
            <h3 className="mb-1.5 text-[15px] font-bold">Main parts</h3>
            <ul className={list}>
              {about.electronics.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </div>
        )}
        {about && about.wiring.length > 0 && (
          <div>
            <h3 className="mb-1.5 text-[15px] font-bold">Connections</h3>
            <ul className={list}>
              {about.wiring.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
        )}
        {cables.length > 0 && (
          <div>
            <h3 className="mb-1.5 text-[15px] font-bold">
              Cables and connectors
            </h3>
            <p className="mb-1.5 text-[13px] text-muted">
              From the parts list.
            </p>
            <ul className={list}>
              {cables.map((c) => (
                <li key={c.position}>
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
            <h3 className="mb-1.5 text-[15px] font-bold">
              Schematics, boards and diagrams
            </h3>
            <ul className="flex flex-col">
              {electronics.map((f) => (
                <li key={f.path}>
                  <Link
                    href={filesHref(robot.slug, f.path)}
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
    </section>
  );
}
