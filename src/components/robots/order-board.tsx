import { External } from "@/components/robots/page-ui";
import { subHeading } from "@/components/robots/robot-section";
import {
  MAKER_NAMES,
  type OrderLink,
  type OrderMaker,
  projectName,
  shownOrderLinks,
} from "@/lib/robots/order-links";

// "Order this board" (public beta step 6, 2026-10-14): when the creator
// shares the board on PCBWay or Elecrow, a button opens that project page,
// where the maker pays the creator a share of the order. The link is the
// plain project address (no referral or affiliate code): Robotheca earns
// nothing from it, and the page says so. Nothing is shown when no project
// is linked. Shown whatever the license (the owner's decision, 2026-10-11):
// only the creator's own shared projects are linked.

/**
 * What each maker pays the project's author, as its published terms say
 * (docs/surveys/creator-rewards-2026-10-11.md §1.1, §2.1).
 */
const SHARE: Record<OrderMaker, string> = {
  pcbway:
    "Under PCBWay's terms, the project's author receives 10% of the PCB order and of the assembly fee once the order is completed.",
  elecrow:
    "Under Elecrow's terms, the project's author receives 10% of PCB, 3D-printing, acrylic and CNC orders, and 5% of assembled boards, once the order is completed.",
};

function whereFrom(link: OrderLink): string {
  if (link.source === "admin") {
    const date = link.checkedAt.slice(0, 10);
    return `Robotheca checked${date ? ` on ${date}` : ""} that the robot's creator shared it.`;
  }
  // robotheca.yaml, or its old name robot.yaml (src/lib/import/classify.ts).
  return /(^|\/)robot(heca)?\.yaml$/.test(link.foundIn ?? "")
    ? "Linked in the creator's robotheca.yaml."
    : "Linked in the creator's README.";
}

export function OrderBoard({
  orderLinks,
}: {
  /** Robot.orderLinks as stored. */
  orderLinks: unknown;
}) {
  const links = shownOrderLinks({ orderLinks });
  if (links.length === 0) return null;
  const several = links.length > 1;
  return (
    <section
      id="order"
      aria-labelledby="order-title"
      className="mt-8 max-w-[820px] scroll-mt-4"
    >
      <h3 id="order-title" className={subHeading}>
        Order the board
      </h3>
      <p className="mt-1 mb-3 text-[14px] text-muted">
        The creator shares {several ? "these projects" : "this project"} with a
        manufacturer, which makes the board from the creator&apos;s files.
      </p>
      <ul className="flex flex-col gap-4">
        {links.map((link) => (
          <li key={link.url} className="flex flex-col items-start gap-1.5">
            <External
              href={link.url}
              className="inline-flex min-h-11 items-center gap-2 rounded-button border-2 border-text px-4 font-bold hover:bg-panel-2"
            >
              Order this board on {MAKER_NAMES[link.maker]}
              <span aria-hidden="true">↗</span>
            </External>
            <p className="text-[14px]">
              {MAKER_NAMES[link.maker]} project: {projectName(link)}.{" "}
              {SHARE[link.maker]}
            </p>
            <p className="text-[12px] text-muted">{whereFrom(link)}</p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[14px] text-muted">
        No referral or affiliate code: Robotheca earns nothing from{" "}
        {several ? "these links" : "this link"}.
      </p>
    </section>
  );
}
