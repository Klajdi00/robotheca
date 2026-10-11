import Link from "next/link";
import { LogoMark } from "@/components/brand/logo";
import { contactEmail, mainNav, siteName } from "@/lib/site";

// Terms (DSA Art. 14), legal notice with the contact points (Art. 11, 12).
const legalLinks = [
  { href: "/terms", label: "Terms of use" },
  { href: "/legal", label: "Legal notice" },
  { href: "/privacy", label: "Privacy" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-bg text-text-2">
      <div className="mx-auto flex w-full max-w-page flex-wrap items-start justify-between gap-x-12 gap-y-6 px-4 py-10 sm:px-10">
        <div className="max-w-md">
          <p className="inline-flex items-center gap-2.5 text-lg font-extrabold text-text">
            <LogoMark size={26} />
            {siteName}
          </p>
          <p className="mt-2 text-[15px] leading-relaxed">
            The open-source library for physical robots.
          </p>
        </div>

        {mainNav.length > 0 && (
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-7">
              {mainNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-11 items-center text-[15px] hover:text-text"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <div className="flex w-full flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-border pt-6 text-[13px] text-muted">
          <p>
            Robot designs, code and files belong to their creators and stay
            under their own licenses.
          </p>
          <ul className="flex flex-wrap gap-x-5">
            {legalLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex min-h-11 items-center hover:text-text"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <a
                href={`mailto:${contactEmail}`}
                className="inline-flex min-h-11 items-center hover:text-text"
              >
                Contact
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
