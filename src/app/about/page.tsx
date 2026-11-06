import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/catalogue/catalogue";
import { Container } from "@/components/layout/section";
import { External } from "@/components/robots/page-ui";

// About Robotheca (the owner, 2026-11-04): what it is, who runs it, and
// where it was mentioned, names in plain text, no logos. Each mention's
// link and date were read on its own page on 2026-11-04 (robots.txt first).

export const metadata: Metadata = {
  title: "About",
  description:
    "Robotheca is the open-source library for physical robots: where it comes from, who runs it, and where it was mentioned.",
  alternates: { canonical: "/about" },
};

/** Where Robotheca was mentioned, newest first. */
const MENTIONS = [
  {
    name: "Weekly Robotics",
    title: "Weekly Robotics #383",
    url: "https://www.weeklyrobotics.com/weekly-robotics-383",
    date: "2 November 2026",
  },
  {
    name: "RoboActu",
    title: "Robotheca réunit 475 robots open source réellement constructibles",
    url: "https://www.roboactu.fr/robotheca-475-robots-open-source-constructibles/",
    date: "26 October 2026",
    language: "French",
  },
];

const h2 = "border-t-2 border-text pt-3 text-[22px] font-extrabold";
const link =
  "text-link underline decoration-1 underline-offset-4 hover:text-link-hover";

export default function AboutPage() {
  return (
    <div className="flex-1 bg-bg-light text-text-dark">
      <PageHead
        title="About Robotheca"
        intro="The open-source library for physical robots: if a robot is on Robotheca, you can actually rebuild it."
      />
      <Container className="flex max-w-[760px] flex-col gap-10 pb-14 text-[17px] leading-relaxed">
        <section aria-labelledby="about-what">
          <h2 id="about-what" className={h2}>
            What it is
          </h2>
          <p className="mt-3">
            Each robot page gathers what you need before a build: the
            creator&apos;s files at a pinned version, the parts with their
            prices, both licences read from the licence files, a 3D view and a
            build guide, with a score that says how complete the files are.
            Robot designs, code and files belong to their creators and stay
            under their own licences. Robotheca doesn&apos;t sell robots.
          </p>
          <p className="mt-3">
            <Link href="/start" className={link}>
              Start here
            </Link>
            ,{" "}
            <Link href="/score" className={link}>
              how we score
            </Link>{" "}
            and{" "}
            <Link href="/numbers" className={link}>
              the library in numbers
            </Link>
            .
          </p>
        </section>

        <section aria-labelledby="about-who">
          <h2 id="about-who" className={h2}>
            Who runs it
          </h2>
          <p className="mt-3">
            Robotheca is built by Klajdi and published by Klajdi Haka&apos;s
            micro-entreprise, HAKA Klajdi (
            <Link href="/legal" className={link}>
              legal notice
            </Link>
            ). It can earn small commissions from affiliate links to shops;
            creators&apos; own links come first (
            <Link href="/how-robotheca-earns" className={link}>
              How Robotheca earns
            </Link>
            ).
          </p>
        </section>

        <section aria-labelledby="about-mentioned">
          <h2 id="about-mentioned" className={h2}>
            Mentioned in
          </h2>
          <ul className="mt-3 flex flex-col">
            {MENTIONS.map((m) => (
              <li key={m.url} className="border-b border-border py-3">
                <span className="font-bold">{m.name}</span>,{" "}
                <External href={m.url} className={link}>
                  {m.title}
                </External>
                <span className="text-muted">
                  {" "}
                  · {m.date}
                  {m.language && ` · in ${m.language}`}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </Container>
    </div>
  );
}
