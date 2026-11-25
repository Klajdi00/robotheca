import type { Metadata } from "next";
import Link from "next/link";
import {
  h2,
  LegalPage,
  link,
  list,
  strong,
} from "@/components/legal/legal-page";
import { PERSON_ORIGINS_LIVE } from "@/lib/robots/origin-person";
import { contactEmail } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "What Robotheca stores about you, why, for how long, and how to download or delete it.",
};

const mail = (
  <a href={`mailto:${contactEmail}`} className={link}>
    {contactEmail}
  </a>
);

// The privacy page (GDPR Art. 13): the app's version of site/privacy/,
// for the public beta (2026-10-11). Change the date with every change.
export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy" updated="19 November 2026">
      <p>
        Robotheca keeps as little about you as it can. You can browse every
        robot without an account. There are no ads, no tracking cookies and no
        analytics service: Robotheca keeps only daily totals (pages viewed,
        clicks to other sites) that say nothing about you. This page says what
        Robotheca stores, why, for how long, and what you can ask.
      </p>

      <h2 className={h2}>Who is responsible</h2>
      <p>
        Robotheca is run by Klajdi Haka (HAKA Klajdi, Entrepreneur individuel, a
        micro-entreprise in France), who is responsible for your information
        (the &ldquo;controller&rdquo; under the GDPR). For anything on this
        page, write to {mail}. See also the{" "}
        <Link href="/legal" className={link}>
          legal notice
        </Link>
        .
      </p>

      <h2 className={h2}>When you browse</h2>
      <p>
        When you browse, Robotheca sets no cookie and keeps no profile of you.
        Our server keeps technical logs, with IP addresses, to protect the site
        against attacks and to count visits. They are kept 7 days at most: a new
        log file starts every day at midnight (UTC), and the server deletes
        files older than 6 days automatically.
      </p>
      <p>
        Once a day, our server counts the previous day&apos;s visits from these
        logs: how many pages were viewed, by about how many people, which pages,
        which sites linked to us (by name only) and the kind of device (phone,
        tablet or computer). To tell visitors apart for that one count, it mixes
        each IP address and browser name with a random value made for that count
        and then thrown away, so nothing links one day to another. Only the
        day&apos;s totals are kept; they say nothing about you. This uses no
        cookie and no script. Automated visitors (search engines and other bots)
        are left out, and so are browsers that ask not to be tracked: to be left
        out, turn on Global Privacy Control or Do Not Track in your browser. A
        robot&apos;s creator sees how many times its page was viewed each week,
        on the robot&apos;s manage page: numbers only.
      </p>
      <p>
        Some of a robot&apos;s content is shown straight from the creator&apos;s
        repository on GitHub: some 3D models, the build guide and its pictures,
        the project files, and the photos of robots whose license keeps them on
        GitHub. Your browser downloads these from GitHub
        (raw.githubusercontent.com, and media.githubusercontent.com for large
        files), which then sees your IP address. Your browser keeps the files of
        the 3D view and of &ldquo;Try it in the browser&rdquo;, so they open
        faster next time; they stay on your device, and clearing this
        site&apos;s data in your browser removes them.
      </p>

      <h2 id="clicks" className={h2}>
        When you follow a link to another site
      </h2>
      <p>
        When you follow a link that leaves Robotheca (a shop, GitHub,
        Thingiverse and so on), a small script in the page tells our server
        which site you are going to, by its name only (such as github.com or
        reichelt.de), and the server adds one to that site&apos;s total for the
        day. Nothing else is sent or kept: not who you are, not the page you
        were on, no cookie. We count these to show shops and partners how many
        visitors Robotheca sends them. The request reaches our server like a
        page view, so its technical logs (above) see it for 7 days at most.
        Browsers that ask not to be tracked (Global Privacy Control or Do Not
        Track) send nothing.
      </p>
      <p id="affiliate">
        Some links to shops can be affiliate links (see{" "}
        <Link href="/how-robotheca-earns" className={link}>
          How Robotheca earns
        </Link>
        ). When you follow one, the shop may set its own cookie, on its own site
        and under its own privacy policy, to know that you came from Robotheca.
        Robotheca sets no cookie for it, and the shop does not tell Robotheca
        who you are or what you bought.
      </p>

      <h2 className={h2}>When you sign in</h2>
      <p>
        You sign in with GitHub, Google or a link sent to your email address;
        there are no passwords. We store:
      </p>
      <ul className={list}>
        <li>
          <strong className={strong}>Your profile:</strong> your name and email
          address (and whether the provider has verified it). With GitHub, also
          your GitHub ID, your login and the address of your profile picture. We
          do not store your Google picture.
        </li>
        <li>
          <strong className={strong}>How you sign in:</strong> which accounts
          are linked (GitHub, Google) and their account IDs, with the tokens
          they send at sign-in. Access tokens are stored encrypted, and
          Robotheca does not use them: it reads public repositories with its own
          key and never gets access to yours.
        </li>
        <li>
          <strong className={strong}>Your sessions:</strong> a session cookie
          keeps you signed in. For each session we keep its IP address and your
          browser&apos;s name, to protect your account and limit abuse.
        </li>
        <li>
          <strong className={strong}>Your imports:</strong> the repositories you
          import or suggest, the robot card you fill in, and their status. A
          robot you suggest says &ldquo;Suggested by&rdquo; you on its page.
        </li>
        <li>
          <strong className={strong}>Your robotheca.yaml requests:</strong> the
          public repositories you ask Robotheca to make a robotheca.yaml for,
          and the file it proposed. Only you can see them.
        </li>
        <li>
          <strong className={strong}>Your workshop:</strong> if you use My
          workshop or &ldquo;What can I build with my parts?&rdquo; while signed
          in, the parts you own (model numbers and quantities), the tools you
          have and, if you set one, your budget (an amount and its currency).
          &ldquo;What can I build?&rdquo; uses them to show first the robots you
          can build with your tools and within your budget. Only you see them.
          Signed out, your parts and tools stay in your browser and are never
          sent to us, and no budget is kept. Clearing your list or your budget
          deletes it.
        </li>
        <li>
          <strong className={strong}>Your favourites:</strong> the robots,
          software and AI models you mark with the heart, and when. Only you see
          them; tapping the heart again deletes it.
        </li>
        {/* "I'd build this" (track A, B13): the owner's yes to these words,
            2026-11-11. */}
        <li id="build-interest">
          <strong className={strong}>&ldquo;I&apos;d build this&rdquo;:</strong>{" "}
          the robots you mark with &ldquo;I&apos;d build this&rdquo;, and when.
          Robotheca shows how many people marked each robot, never who. Pressing
          the button again takes your mark back.
        </li>
      </ul>
      <p>
        The session cookie is the only cookie, and it is needed to sign in, so
        there is no cookie banner.
      </p>
      <p>
        If you sign in with Google, Robotheca asks Google only for your basic
        profile: your name, your email address and whether Google has verified
        it. Robotheca uses them only to create your account, sign you in and
        show your name on the robots you suggest. It never sells or shares them,
        and never uses them for advertising or to train AI models.
      </p>

      <h2 id="assistant" className={h2}>
        When you ask the build assistant
      </h2>
      <p>
        The build assistant is an AI that answers questions about a robot from
        its documents on Robotheca. You need to be signed in to ask. When you
        ask, we store your question, the answer, the parts of the documents it
        cites, the AI model that answered and the robot page you asked on,
        linked to your account. We use them to answer you, to count your
        questions against the daily limit, to check and correct wrong answers,
        and to stop abuse. A Robotheca administrator may read them for these
        purposes. They are deleted after 30 days. What each answer cost is
        recorded without your account.
      </p>
      <p>
        Please don&apos;t write personal or sensitive information in your
        questions.
      </p>

      <h2 id="reports" className={h2}>
        When you report content
      </h2>
      <p>
        Anyone can report a robot page with &ldquo;Report this robot&rdquo;. We
        store your report (what, where and why), your name and email address
        (optional only for reports of child sexual abuse material) and, if you
        are signed in, your account. The EU Digital Services Act requires us to
        handle reports and to tell you our decision: that is why we use them
        (GDPR Art. 6(1)(c), a legal obligation). Only the people who run
        Robotheca see them; we do not show your name or address to the creator,
        unless the law requires it. Your connection&apos;s IP address is counted
        in the server&apos;s memory to limit abuse, never stored.
      </p>
      <p>
        A person decides each report, and we keep the decision: what we did,
        why, and to whom we wrote. If we remove or limit a robot you added, we
        email you the reasons (the statement of reasons of the Digital Services
        Act) at the address of your account, and keep that address with the
        decision. Reports and decisions are deleted two years after the
        decision, whether or not you still have an account.
      </p>

      <h2 id="outdated" className={h2}>
        When you report outdated information
      </h2>
      <p>
        On each robot page, &ldquo;Report outdated info&rdquo; lets anyone tell
        us that a price, a part, a license, a photo, a file or the guide has
        changed. We store what you wrote, which part of the page it is about,
        the robot, your email address if you give one (only to answer you) and,
        if you are signed in, your account. A person reads each one; nothing on
        the page changes automatically. Only the people who run Robotheca see
        them. Your connection&apos;s IP address is counted in the server&apos;s
        memory to limit abuse, never stored.
      </p>

      {/* "Suggest a correction" (track A, B12): the owner's yes to these
          words, 2026-11-08. */}
      <h2 id="suggestions" className={h2}>
        When you suggest a correction
      </h2>
      <p>
        Signed in, you can suggest a new value for a detail of a robot page (its
        cost, tools, level or time). We store the detail, the value you suggest,
        the source you give, the robot and your account. A person reads each one
        and accepts or declines it. If it is accepted and you ticked
        &ldquo;Credit me by my name&rdquo;, the page shows your name on
        Robotheca beside the correction; otherwise it says &ldquo;a Robotheca
        member&rdquo;. Only the people who run Robotheca see the suggestions
        themselves.
      </p>

      <h2 className={h2}>When you write to us</h2>
      <p>
        If you write to {contactEmail}, we keep your message and your address to
        answer you, in a mailbox at OVHcloud (France). Conversations are deleted
        at most three years after the last message.
      </p>

      {/* The owner's words of 2026-11-08, for the lawyer's later review. */}
      <h2 id="press" className={h2}>
        Mentions on the Press page
      </h2>
      <p>
        Robotheca&apos;s{" "}
        <Link href="/press" className={link}>
          /press
        </Link>{" "}
        page lists public mentions of Robotheca: the outlet&apos;s or
        person&apos;s public name and a link, and a person&apos;s quote only
        with their consent. To have a mention removed, write to {contactEmail}.
      </p>

      {/* The owner's yes to these words, 2026-11-11: live with the first
          origins taken from people's profiles, never after them (one
          switch, src/lib/robots/origin-person.ts). For the lawyer's later
          review. */}
      {PERSON_ORIGINS_LIVE && (
        <>
          <h2 id="origin" className={h2}>
            A robot&apos;s country of origin
          </h2>
          <p>
            For a robot whose repository belongs to a person, we may show as its
            origin the country that person&apos;s public GitHub profile names.
            We store the country only, never the profile&apos;s own words. The
            creator can have it changed or removed.
          </p>
        </>
      )}

      <h2 className={h2}>Why we may use it</h2>
      <ul className={list}>
        <li>
          Your profile, sign-in accounts, imports, robotheca.yaml requests,
          parts list, favourites and &ldquo;I&apos;d build this&rdquo; marks: to
          provide the service you ask for (GDPR Art. 6(1)(b)).
        </li>
        <li>
          Server logs, session IP addresses and browser names: our legitimate
          interest in protecting the site and your account, and limiting abuse
          (Art. 6(1)(f)).
        </li>
        <li>
          Counting visits from the server logs: our legitimate interest in
          knowing how the site is used, to improve it (Art. 6(1)(f)).
        </li>
        <li>
          Your messages: our legitimate interest in answering you (Art.
          6(1)(f)).
        </li>
        <li>
          Reports of outdated information and suggested corrections: our
          legitimate interest in keeping robot pages accurate, and in answering
          you when you leave an address (Art. 6(1)(f)).
        </li>
        <li>
          Your questions to the build assistant and its answers: to answer you
          (Art. 6(1)(b)); keeping them 30 days to check answers and limit abuse:
          our legitimate interest (Art. 6(1)(f)).
        </li>
      </ul>

      <h2 className={h2}>How long we keep it</h2>
      <ul className={list}>
        <li>
          Your profile, sign-in accounts, imports, parts list and favourites:
          until you delete them or your account.
        </li>
        <li>
          Your &ldquo;I&apos;d build this&rdquo; marks: until you take them back
          or delete your account.
        </li>
        <li>
          Your robotheca.yaml requests: 7 days, or until you delete your
          account.
        </li>
        <li>
          A session ends when you sign out or about a week after your last
          visit, and its record is then deleted. Server logs: 7 days at most,
          deleted automatically. The daily visit totals and the daily totals of
          clicks to other sites contain no personal data; we keep them to
          compare over time.
        </li>
        <li>
          Questions to the build assistant and their answers: 30 days, deleted
          automatically.
        </li>
        <li>
          Reports of outdated information: one year after they are sent, deleted
          automatically.
        </li>
        <li>
          Suggested corrections: one year after you sent them, or until you
          delete your account. A credit on a page stays until you delete your
          account; it then reads &ldquo;a Robotheca member&rdquo;.
        </li>
        <li>
          Encrypted database backups are kept for 30 days, so deleted
          information is gone from them within 30 days.
        </li>
      </ul>

      <h2 className={h2}>Who else is involved</h2>
      <ul className={list}>
        <li>
          <strong className={strong}>Hetzner</strong> (Germany) hosts
          Robotheca&apos;s server and database.
        </li>
        <li>
          <strong className={strong}>Scaleway</strong> (France) stores the
          encrypted database backups, and runs the AI model that writes the
          build assistant&apos;s answers, in Paris. It receives your question
          and the parts of the robot&apos;s documents used to answer it, sent by
          our server: not your name, your email address or your IP address.
          Scaleway keeps no question or answer after answering, uses none to
          train AI models and shares none with the model&apos;s makers; only a
          request that harms its service may be kept, for up to two weeks, to
          fix the problem.
        </li>
        <li>
          <strong className={strong}>OVHcloud</strong> (France) hosts the{" "}
          {contactEmail} mailbox.
        </li>
        <li>
          <strong className={strong}>Brevo</strong> (France) sends the sign-in
          emails: it receives your email address and the link. Our emails carry
          no tracking (no open or click tracking).
        </li>
        <li>
          <strong className={strong}>GitHub and Google</strong>, when you sign
          in with them, under their own privacy policies; Robotheca also reads
          public repositories on GitHub, and your browser loads some files from
          GitHub (above).
        </li>
        <li>
          <strong className={strong}>Shops</strong>, when you follow a link to
          one, under their own privacy policies (above): Robotheca shares
          nothing about you with them.
        </li>
        <li>
          <strong className={strong}>Anthropic</strong> (USA): Robotheca uses
          Claude, Anthropic&apos;s AI model, to fill in the robot card from a
          repository&apos;s README when it has no robotheca.yaml, to write
          Robotheca&apos;s notes and to translate build guides into English.
          Claude receives the repository&apos;s public text, not information
          about you.
        </li>
      </ul>
      <p>
        GitHub and Google are US companies that adhere to the EU–U.S. Data
        Privacy Framework. We never sell your information or share it with
        anyone else.
      </p>

      <h2 id="your-rights" className={h2}>
        Your data, your choice
      </h2>
      <p>
        On{" "}
        <Link href="/account" className={link}>
          your account page
        </Link>{" "}
        you can:
      </p>
      <ul className={list}>
        <li>
          <strong className={strong}>Download my data:</strong> a JSON file with
          everything above (profile, sign-ins, sessions, imports, the robots you
          manage or suggested, your favourites, your workshop, your questions to
          the build assistant, your reports of outdated information, your
          suggested corrections, your &ldquo;I&apos;d build this&rdquo; marks).
          Sign-in tokens are left out.
        </li>
        <li>
          <strong className={strong}>Delete my account:</strong> your profile,
          sign-ins, sessions, imports, favourites, your workshop, questions to
          the build assistant, reports of outdated information and
          &ldquo;I&apos;d build this&rdquo; marks are deleted, and so are your
          suggested corrections, except accepted ones, whose credit then reads
          &ldquo;a Robotheca member&rdquo;. Robots you published stay on
          Robotheca, credited to the creator of their repository, and robots you
          suggested no longer show your name. For your safety, this needs a
          sign-in within the last day.
        </li>
      </ul>
      <p>
        The GDPR also lets you ask us to correct your information, limit how we
        use it or object to it. Write to {mail}; we answer within one month. You
        can complain to the CNIL, the French data protection authority (
        <a href="https://www.cnil.fr/" className={link}>
          cnil.fr
        </a>
        ), or to the authority of your own EU country.
      </p>
      <p>When this page changes, the date at the top changes too.</p>
    </LegalPage>
  );
}
