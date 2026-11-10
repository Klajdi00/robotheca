import { External } from "@/components/robots/page-ui";
import type { MakerKit } from "@/lib/robots/maker-kits";

// The button to a maker's own kit (maker-kits.ts; the owner, 2026-11-10:
// "Order the kit from Menlo Research", no affiliate code, its clicks
// counted). The same look as "Order this board" (order-board.tsx). Shown
// only for a kit makerKit() returned, so only when the robot's licenses
// allow commercial use.

export function MakerKitOrder({ kit }: { kit: MakerKit }) {
  if (!kit.button) return null;
  return (
    <div className="mt-6 flex max-w-[820px] flex-col items-start gap-1.5">
      <External
        href={kit.url}
        className="inline-flex min-h-11 items-center gap-2 rounded-button border-2 border-text px-4 font-bold hover:bg-panel-2"
      >
        {kit.button}
        <span aria-hidden="true">↗</span>
      </External>
      <p className="text-[14px] text-muted">
        No referral or affiliate code: Robotheca earns nothing from this link.
      </p>
    </div>
  );
}
