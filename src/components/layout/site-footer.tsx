import Link from "next/link";
import { SocialLinks } from "@/components/layout/social-links";
import { START_HREF } from "@/lib/learn/kinds";
import { contactEmail, siteName } from "@/lib/site";
import { MentionedBy } from "./mentioned-by";

// The redesign's footer (docs/REDESIGN_PLAN.md, the owner's decisions of
// 2026-10-28): a 2px ink rule, what Robotheca is, "Built by Klajdi", and
// the links. Terms (DSA Art. 14), legal notice with the contact points
// (Art. 11, 12), privacy and contact stay. Robotheca's accounts, GitHub
// included (github.com/robotheca, public, checked 2026-10-28), are the
// icons. Pages with prices add the exchange rate's date above it.
const links = [
  { href: START_HREF, label: "Start here" },
  { href: "/score", label: "How we score" },
  { href: "/numbers", label: "In numbers" },
  { href: "/whats-new", label: "What's new" },
  { href: "/guides", label: "Guides" },
  { href: "/press", label: "Press" },
  { href: "/about", label: "About" },
  { href: "/terms", label: "Terms of use" },
  { href: "/legal", label: "Legal notice" },
  { href: "/privacy", label: "Privacy" },
];

// Beta feedback by email (public beta step 7, 2026-10-14): no form and no
// tracking, the subject only sorts the messages. English only until Phase 13.
const feedbackHref = `mailto:${contactEmail}?subject=${encodeURIComponent(
  "Robotheca beta feedback",
)}`;

const linkClass =
  "inline-flex min-h-11 items-center font-semibold text-muted hover:text-text";

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-bg text-[14px] leading-relaxed text-muted">
      <div className="mx-auto w-full max-w-page px-[clamp(20px,4vw,56px)]">
        <div className="mt-[clamp(56px,6vw,88px)] flex flex-wrap justify-between gap-x-14 gap-y-5 border-t-2 border-text pt-8 pb-12">
          <div className="max-w-[560px]">
            <p>
              <span className="font-bold text-text">{siteName}</span>, the
              open-source library for physical robots. Robot designs, code and
              files belong to their creators and stay under their own licenses.
              Robotheca doesn&apos;t sell robots.
            </p>
            <p className="mt-2 text-text">Built by Klajdi.</p>
            <SocialLinks className="mt-2" />
            {/* Where Robotheca was mentioned, to /press (item 4b). */}
            <MentionedBy className="mt-1" />
          </div>
          <nav aria-label="Footer">
            <ul className="flex max-w-[520px] flex-wrap gap-x-5">
              {links.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={linkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <a href={`mailto:${contactEmail}`} className={linkClass}>
                  Contact
                </a>
              </li>
              <li>
                <a href={feedbackHref} className={linkClass}>
                  Send feedback
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
