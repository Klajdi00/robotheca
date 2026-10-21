import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, link, strong } from "@/components/legal/legal-page";

// /news/phonebot, "In the news" (the owner's go, 2026-10-21;
// docs/drafts/news-phonebot.md). Every fact is from the creators' paper
// (arXiv 2610.08737, abstract and affiliation) or their project page
// (phonebot.dev), both read on 2026-10-21. When PhoneBot's files are public
// and it is on Robotheca, change "Can I build it from Robotheca?".

export const metadata: Metadata = {
  title: "PhoneBot: a walking humanoid with a smartphone for a brain",
  description:
    "PhoneBot, a 48 cm humanoid that uses an Android phone as its eyes, balance sensor and computer, for about $400 without the phone: what it is, its license, and when you can build it.",
  alternates: { canonical: "/news/phonebot" },
};

export default function PhoneBotNewsPage() {
  return (
    <LegalPage
      title="PhoneBot: a walking humanoid with a smartphone for a brain"
      updated="21 October 2026"
    >
      <p className="font-mono text-[12px] tracking-[0.14em] text-muted uppercase">
        In the news
      </p>
      <p>
        Ruochen Hou, Quanyou Wang, Daniel Koh and Dennis W. Hong, of the
        Robotics and Mechanisms Laboratory (RoMeLa) at UCLA, published PhoneBot
        on 6 October 2026: a small two-legged humanoid that uses an Android
        phone, mounted in its torso, as its eyes, balance sensor and computer.
      </p>
      <p>
        <strong className={strong}>What it is.</strong> PhoneBot stands 48.3 cm
        tall and weighs 1.8 kg with the phone. Its legs move on 13 low-cost
        actuators; the phone&apos;s camera, motion sensor, wireless and
        processor do the rest. The creators show it following a person by sight,
        talking with people, filming, and serving as a moving video-call screen,
        running on off-the-shelf consumer phones.
      </p>
      <p>
        <strong className={strong}>What it costs.</strong> &ldquo;Approximately
        $400 excluding the phone&rdquo;, the creators say.
      </p>
      <p>
        <strong className={strong}>What you may do with it.</strong> The project
        page puts the CAD files, the parts list and the assembly guide under
        Creative Commons Attribution-NonCommercial 4.0 (CC BY-NC 4.0): you may
        build it, change it and share it, but not sell it. The paper calls the
        hardware and software designs &ldquo;fully open-source&rdquo;; the
        software&apos;s license is not published yet.
      </p>
      <p>
        <strong className={strong}>Can I build it from Robotheca?</strong> Not
        yet. As of 21 October 2026 the files are not in a public repository (the
        project page&apos;s &ldquo;Code&rdquo; link is not active). Robotheca
        lists a robot once its files are public and their licenses can be read
        from the files; we will add PhoneBot then.
      </p>
      <p>
        <strong className={strong}>Robots like it you can build today:</strong>{" "}
        see{" "}
        <Link href="/guides/cheapest-humanoids" className={link}>
          The cheapest open-source humanoids to build
        </Link>
        , for example{" "}
        <Link href="/robots/open-duck-mini-v2" className={link}>
          Open Duck Mini v2
        </Link>{" "}
        (about 42 cm, &ldquo;under $400&rdquo; says its creator) or{" "}
        <Link href="/robots/roboprime" className={link}>
          RoboPrime
        </Link>
        .
      </p>
      <p className="text-[14px] text-muted">
        Sources: the paper,{" "}
        <a
          href="https://arxiv.org/abs/2610.08737"
          className={link}
          rel="noopener noreferrer"
        >
          arXiv 2610.08737
        </a>{" "}
        (6 October 2026); the project page,{" "}
        <a
          href="https://phonebot.dev"
          className={link}
          rel="noopener noreferrer"
        >
          phonebot.dev
        </a>{" "}
        (read 21 October 2026).
      </p>
    </LegalPage>
  );
}
