import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";

const tones = {
  dark: "bg-bg text-text",
  light: "bg-bg-light text-text-dark",
  band: "bg-band text-text-dark",
} as const;

type SectionProps = ComponentProps<"section"> & {
  tone?: keyof typeof tones;
};

/** Full-width band with the page container inside. */
export function Section({
  tone = "dark",
  className,
  children,
  ...props
}: SectionProps) {
  return (
    <section className={tones[tone]} {...props}>
      <Container className={className}>{children}</Container>
    </section>
  );
}

/** The page width: 1296px of content, 20px to 56px each side (the
 * redesign, the same as the header and footer). */
export function Container({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cx(
        "mx-auto w-full max-w-page px-[clamp(20px,4vw,56px)]",
        className,
      )}
      {...props}
    />
  );
}
