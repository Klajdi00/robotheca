import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout/section";
import { contactEmail } from "@/lib/site";

// About Robotheca (brief 3, item 1): the owner's text, word for word (with
// their three changes of 2026-11-09), no word added or changed. Links only
// on the owner's own words, as approved: "robotheca.yaml", "ROS 2",
// "LeRobot", "clearly marked affiliate links", the outlets' names, and
// the email address (the owner, 2026-11-09).
// Plain and readable like /press, no photo; linked from the footer and
// from /press. The browser test (tests/e2e/about.spec.ts) checks the words.

export const metadata: Metadata = {
  title: "About",
  description:
    "So I built the place I was looking for: one page per robot, with everything you need to decide whether you can build it, and then to build it.",
  alternates: { canonical: "/about" },
};

const h2 = "border-t-2 border-text pt-3 text-[22px] font-extrabold";
const link =
  "text-link underline decoration-1 underline-offset-4 hover:text-link-hover";

export default function AboutPage() {
  return (
    <div className="flex-1 bg-bg-light text-text-dark">
      <Container className="pt-[clamp(20px,2.4vw,32px)] pb-14">
        {/* A readable line: the column, not the page container, is narrow. */}
        <div className="flex max-w-[68ch] flex-col gap-10 text-[17px] leading-relaxed">
          <div>
            <h1 className="text-[clamp(30px,3vw,40px)] leading-[1.1] font-extrabold tracking-[-0.025em]">
              About Robotheca
            </h1>
            <p className="mt-4">Hi, I&apos;m Klajdi, and I built Robotheca.</p>
            <p className="mt-3">
              AI and robotics have moved faster in the last few years than in
              the decades before. Robot arms that used to cost tens of thousands
              of euros now have open-source versions you can print at home for a
              few hundred, and AI models can teach them new tasks from a few
              dozen demonstrations. Building your own robot has never been more
              possible.
            </p>
            <p className="mt-3">
              But finding one you could actually build was still hard. The files
              were in one place, the parts list in another, the licence
              somewhere else, and the cost nowhere.
            </p>
            <p className="mt-3">
              So I built the place I was looking for: one page per robot, with
              everything you need to decide whether you can build it, and then
              to build it.
            </p>
          </div>

          <section aria-labelledby="about-checks">
            <h2 id="about-checks" className={h2}>
              What Robotheca checks
            </h2>
            <ul className="mt-3 flex list-disc flex-col gap-1.5 pl-6">
              <li>
                The licence, read from the creator&apos;s own files, never
                guessed.
              </li>
              <li>
                The cost, from the parts list or the creator&apos;s own total,
                in your currency.
              </li>
              <li>A buildability score that says what&apos;s missing.</li>
              <li>
                The creator&apos;s credit on every page, with links to the
                original files.
              </li>
              <li>
                Corrections from builders, checked by a person before they go
                live.
              </li>
            </ul>
          </section>

          <section aria-labelledby="about-software">
            <h2 id="about-software" className={h2}>
              Software and AI models
            </h2>
            <p className="mt-3">
              A robot is only as good as the software that moves it and the AI
              that teaches it. So Robotheca also lists the open-source software
              and AI models robots run on, such as{" "}
              <Link href="/software/ros-2" className={link}>
                ROS 2
              </Link>{" "}
              and{" "}
              <Link href="/software/lerobot" className={link}>
                LeRobot
              </Link>
              . Each page says what it does, which robots on Robotheca use it,
              its licence and whether commercial use is allowed, and how to
              start using it. From a robot&apos;s page, you see the software it
              needs; from a software page, the robots that use it.
            </p>
          </section>

          <section aria-labelledby="about-isnt">
            <h2 id="about-isnt" className={h2}>
              What Robotheca isn&apos;t
            </h2>
            <p className="mt-3">
              Robotheca doesn&apos;t sell robots, files or access, and it&apos;s
              free for everyone. It&apos;s an independent project. To pay for
              its servers, it will rely on{" "}
              <Link href="/how-robotheca-earns" className={link}>
                clearly marked affiliate links
              </Link>{" "}
              to parts shops and on sponsors. It never charges builders.
            </p>
          </section>

          <section aria-labelledby="about-everywhere">
            <h2 id="about-everywhere" className={h2}>
              From everywhere
            </h2>
            <p className="mt-3">
              Robots and software from Asia, the Americas and Europe sit side by
              side, judged by the same rules.
            </p>
          </section>

          <section aria-labelledby="about-yaml">
            <h2 id="about-yaml" className={h2}>
              <Link href="/robotheca-yaml" className={link}>
                robotheca.yaml
              </Link>
            </h2>
            <p className="mt-3">
              An open standard (CC BY 4.0), so any creator can describe their
              robot in one file, and any site can read it.
            </p>
          </section>

          <div className="border-t-2 border-text pt-4">
            <p>
              Robotheca has been mentioned in{" "}
              <Link href="/press" className={link}>
                ROS News
              </Link>
              ,{" "}
              <Link href="/press" className={link}>
                Weekly Robotics
              </Link>
              ,{" "}
              <Link href="/press" className={link}>
                RoboActu
              </Link>{" "}
              and{" "}
              <Link href="/press" className={link}>
                Robonews
              </Link>
              .
            </p>
            <p className="mt-3">
              Creators: if you want anything changed on your robot&apos;s page,
              or want it removed, write to me at{" "}
              {/* A link the owner asked for on 2026-11-09. */}
              <a href={`mailto:${contactEmail}`} className={link}>
                {contactEmail}
              </a>
              . I read every message.
            </p>
          </div>
        </div>
      </Container>
    </div>
  );
}
