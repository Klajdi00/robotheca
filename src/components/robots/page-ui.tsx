// Small pieces shared by the robot page's sections.

export function External({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <a
      href={href}
      rel="noopener noreferrer"
      target="_blank"
      className={className}
    >
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export const panel = "rounded-panel border border-border bg-panel p-5";
export const linkStyle =
  "text-link underline-offset-4 hover:text-link-hover hover:underline";
/** Links inside a sentence are underlined, not told apart by colour alone. */
export const inlineLink =
  "text-link underline decoration-1 underline-offset-4 hover:text-link-hover";
/** Robotheca's own notes about a robot, under a section's title. */
export const sourceNote = "mb-3 text-[13px] text-muted";
