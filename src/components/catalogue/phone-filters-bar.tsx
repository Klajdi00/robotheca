// Phones: "Filters" stays in view at the top of the results while they
// scroll (the forum's feedback, the owner, 2026-11-04: on a phone you had to
// scroll back up to find it). It opens the same filters sheet (a popover,
// no script); wide screens show the filters column instead.

export function PhoneFiltersBar({
  panel,
  activeCount,
}: {
  /** The filters sheet's id. */
  panel: string;
  /** Filters in use, shown on the button. */
  activeCount: number;
}) {
  return (
    <div className="sticky top-0 z-20 mb-3 bg-bg-light py-2 lg:hidden">
      <button
        type="button"
        popoverTarget={panel}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-button border-2 border-text-dark bg-bg-light text-[15px] font-bold text-text-dark"
      >
        Filters
        {activeCount > 0 && (
          <span>
            ({activeCount}
            <span className="sr-only"> on</span>)
          </span>
        )}
      </button>
    </div>
  );
}
