import type { Metadata } from "next";
import Link from "next/link";
import {
  h2,
  LegalPage,
  link,
  list,
  strong,
} from "@/components/legal/legal-page";
import { contactEmail } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of use",
  description:
    "The rules for using Robotheca, what you may add, and how content is reviewed and removed.",
};

const mail = (
  <a href={`mailto:${contactEmail}`} className={link}>
    {contactEmail}
  </a>
);

// Terms of use (EU Digital Services Act, Art. 14: the rules, and how
// moderation works, including automated tools and human review). Written
// to match the code: owners publish after the automatic checks; Robotheca's
// own imports are published when every check passes, with the unsure ones
// and a sample of each batch reviewed by an admin (the owner's wording,
// approved 2026-10-15); visitors' suggestions are reviewed by an admin; no
// automated tool removes anything. No legal review before the beta (the
// owner's decision, 2026-10-14); it is reconsidered before any revenue.
export default function TermsPage() {
  return (
    <LegalPage title="Terms of use" updated="6 November 2026">
      <p>
        These terms apply when you use robotheca.org. By using the site or
        creating an account, you accept them. They are written to be read:
        nothing in them takes away rights the law gives you.
      </p>

      <h2 className={h2}>What Robotheca is</h2>
      <p>
        Robotheca is a free library of open-source physical robots, published by
        HAKA Klajdi, a micro-entreprise in France (see the{" "}
        <Link href="/legal" className={link}>
          legal notice
        </Link>{" "}
        and the{" "}
        <Link href="/privacy" className={link}>
          privacy page
        </Link>
        ). Each robot page describes a project whose files stay with its
        creator, in a repository on GitHub or on the project&apos;s own page
        (such as OSHWHub or MakerWorld): Robotheca links to them, at a fixed
        version for GitHub, shows a 3D preview and photos only when the license
        allows it, and adds its own notes (a summary, the parts, a buildability
        score and English translations of guides). Robotheca is in beta:
        features may change or stop, and mistakes happen. Tell us when you see
        one.
      </p>

      <h2 className={h2}>Your account</h2>
      <ul className={list}>
        <li>
          You sign in with GitHub, Google or a link sent to your email address.
          An account is for one person; keep access to your email and your
          GitHub or Google account safe, as they open your Robotheca account.
        </li>
        <li>
          You can delete your account at any time on your account page. How we
          handle your information is explained on the{" "}
          <Link href="/privacy" className={link}>
            privacy page
          </Link>
          .
        </li>
      </ul>

      <h2 className={h2}>What you may add</h2>
      <p>
        When you import or suggest a robot, or fill in its card, you add
        information to the library. Only add public projects you are allowed to
        add, and describe them truthfully. Never present someone else&apos;s
        project as your own. It is not allowed to add or link to:
      </p>
      <ul className={list}>
        <li>anything illegal;</li>
        <li>
          content that infringes someone else&apos;s rights (copyright,
          trademarks, privacy);
        </li>
        <li>malware, or files meant to harm a computer or a person;</li>
        <li>robots or parts designed to injure people (weapons);</li>
        <li>spam, misleading links, or impersonation of someone else.</li>
      </ul>
      <p>
        It is also not allowed to try to break or overload the site, get around
        its limits, or collect other people&apos;s information from it.
      </p>
      <p>
        You keep your rights over what you write. You allow Robotheca to store,
        show and adapt it (summarise it, translate it, score it) to run the
        library, free of charge and worldwide, for as long as it is on
        Robotheca. A creator&apos;s files stay under their own license:
        Robotheca never hosts copies of source files.
      </p>

      <h2 id="moderation" className={h2}>
        How content is checked, and removed
      </h2>
      <ul className={list}>
        <li>
          <strong className={strong}>Automatic checks.</strong> Every import is
          read by software: it finds the licenses in the repository&apos;s
          files, sorts the files, warns about programs that run on a computer,
          and measures how well the robot is documented. An AI model (Claude, by
          Anthropic) fills in the robot card from public text and writes
          Robotheca&apos;s notes and translations. These tools never remove or
          hide anything on their own.
        </li>
        <li>
          <strong className={strong}>Publishing.</strong> The creator of a
          repository, as shown by GitHub, can publish it once the checks pass.
          Robotheca also adds open robots and software it finds on public
          platforms: these are published automatically when every check passes
          (licenses read from the repository&apos;s files, a real robot with
          build files, no flagged programs), and an administrator reviews any
          that a check is unsure about, plus a random sample of every batch. A
          robot suggested by a visitor is reviewed by a person, an
          administrator, before it is published. A person reads every report.
        </li>
        <li>
          <strong className={strong}>Reports.</strong> Anyone can tell us about
          content they think is illegal or against these terms, with
          &ldquo;Report this robot&rdquo; on every robot page, or at {mail}. A
          person reads every report and decides.
        </li>
        <li>
          <strong className={strong}>What we may do.</strong> Correct a robot
          card or its labels; hide a photo, a file, a guide or a translation;
          unpublish a robot; decline a suggestion; and, after repeated or
          serious abuse, suspend an account. A person takes every one of these
          decisions.
        </li>
        <li>
          <strong className={strong}>Telling you why.</strong> When we remove or
          limit something because it is illegal or against these terms, we tell
          the person who added it what we did, why, and how to contest it, when
          we have their email address. We tell the person who reported it what
          we decided.
        </li>
        <li>
          <strong className={strong}>Contesting a decision.</strong> Reply to
          our email within six months and we look at the decision again, with
          anything new you send. You can also go to court.
        </li>
        <li>
          <strong className={strong}>Creators.</strong> If your project is on
          Robotheca and you want something changed or removed (the page, its
          guide, its 3D preview or photos), write to {mail}: we act promptly.
        </li>
      </ul>

      <h2 className={h2}>Building robots</h2>
      <p>
        Robots involve electricity, batteries, motors and moving parts. The
        projects on Robotheca are designed by their creators, not by Robotheca:
        Robotheca does not test them or review their code, and the buildability
        score measures their documentation, not their safety. Follow the
        creator&apos;s instructions and safety rules, and check a project&apos;s
        license before you use it. Prices and parts lists are estimates.
      </p>
      <p>
        The build assistant is an AI. Its answers can be wrong and are not
        professional or legal advice. Check the creator&apos;s guide before
        cutting, soldering, charging or plugging anything in.
      </p>

      <h2 id="affiliate" className={h2}>
        Shops and affiliate links
      </h2>
      <p>
        Robotheca sells nothing. The shops a parts list names are the
        creator&apos;s choice; you buy from them under their own terms, prices
        and availability, which can change. Some links to shops can be affiliate
        links: if you buy through one, the shop may pay Robotheca a small
        commission, at no extra cost to you. Robotheca says so beside every list
        and buy button with such a link, keeps creators&apos; own affiliate
        links as they wrote them, and a commission never changes what Robotheca
        shows or recommends (
        <Link href="/how-robotheca-earns" className={link}>
          How Robotheca earns
        </Link>
        ). When you follow a link to another site, Robotheca counts the visit to
        that site, with nothing about you (
        <Link href="/privacy#clicks" className={link}>
          Privacy
        </Link>
        ).
      </p>

      <h2 className={h2}>Our responsibility</h2>
      <p>
        Robotheca is free and provided as it is, in beta. We work to keep it
        accurate and available, but cannot promise that it always will be. We
        are not responsible for projects designed by others, or for what happens
        when you build or use them, except where the law makes us responsible.
        Nothing in these terms excludes or limits a liability that the law does
        not allow to be excluded or limited.
      </p>

      <h2 className={h2}>Changes to these terms</h2>
      <p>
        When these terms change, the date at the top changes. Before an
        important change takes effect, we tell account holders by email. If you
        do not agree with a change, you can delete your account.
      </p>

      <h2 className={h2}>Law and disputes</h2>
      <p>
        These terms are governed by French law. If you live in another country
        of the European Union, you keep the protection its law gives consumers.
        If you have a problem with Robotheca, write to {mail} first: most
        problems are solved that way.
      </p>
    </LegalPage>
  );
}
