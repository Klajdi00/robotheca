import { Section } from "@/components/layout/section";
import { EmptyState } from "@/components/ui/empty-state";
import { isLive } from "@/lib/site";

// Phase 0 shell. The full home page (search, chips, featured robots,
// categories) is built in Phase 3 from mockups/home.html.
export default function HomePage() {
  return (
    <>
      <Section tone="dark" className="py-16 sm:py-24">
        <p className="text-sm font-bold tracking-[0.2em] text-link uppercase">
          Open source robotics for everyone
        </p>
        <h1 className="mt-5 max-w-[14ch] text-[clamp(44px,5.4vw,72px)] leading-[1.02] font-extrabold tracking-[-0.02em]">
          Discover. Build. Improve. Real robots.
        </h1>
        <p className="mt-6 max-w-[54ch] text-[19px] leading-relaxed text-text-2">
          The open-source library for physical robots. 3D models, parts lists,
          code and AI models, all in one place.
        </p>
      </Section>

      <Section tone="light" className="py-12">
        <h2 className="text-[26px] font-extrabold">Featured robots</h2>
        <div className="mt-5">
          <EmptyState
            tone="light"
            message="No robots are published yet. The first real, buildable robots are on their way."
            action={
              isLive("/import")
                ? { href: "/import", label: "Publish your robot from GitHub" }
                : undefined
            }
          />
        </div>
      </Section>
    </>
  );
}
