import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout/section";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "What Robotheca stores about you, why, and how to download or delete it.",
};

const h2 = "text-[22px] font-extrabold text-text";
const link = "text-link underline underline-offset-4 hover:text-link-hover";

export default function PrivacyPage() {
  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="py-10 sm:py-14">
        <article className="flex max-w-[70ch] flex-col gap-5 text-[16px] leading-relaxed text-text-2">
          <h1 className="text-[clamp(32px,3.4vw,42px)] leading-tight font-extrabold text-text">
            Privacy
          </h1>
          <p>
            Robotheca keeps as little about you as it can. You can browse every
            robot without an account. There are no ads, no analytics and no
            tracking cookies.
          </p>
          <p className="rounded-card bg-panel px-5 py-3 text-[15px]">
            Robotheca is not open to the public yet. Before it is, this page
            will name who runs it, where it is hosted (in the European Union)
            and how to contact us.
          </p>

          <h2 className={h2}>When you browse</h2>
          <p>
            We store nothing about you. A robot&apos;s files (some 3D models,
            its guide, pictures and the project files) are shown from the
            creator&apos;s repository on GitHub: your browser downloads them
            from GitHub (raw.githubusercontent.com, and
            media.githubusercontent.com for large files), which then sees your
            IP address.
          </p>

          <h2 className={h2}>When you sign in</h2>
          <p>
            You sign in with GitHub, Google or a link sent to your email
            address; there are no passwords. We store:
          </p>
          <ul className="flex list-disc flex-col gap-2 pl-6">
            <li>
              <strong className="text-text">Your profile:</strong> your name and
              email address (and whether the provider has verified it). With
              GitHub, also your GitHub ID, your login and the address of your
              profile picture. We do not store your Google picture.
            </li>
            <li>
              <strong className="text-text">How you sign in:</strong> which
              accounts are linked (GitHub, Google) and their account IDs, with
              the tokens they send at sign-in. Access tokens are stored
              encrypted, and Robotheca does not use them: it reads public
              repositories with its own key and never gets access to yours.
            </li>
            <li>
              <strong className="text-text">Your sessions:</strong> a session
              cookie keeps you signed in. For each session we keep its IP
              address and your browser&apos;s name, to protect your account and
              limit abuse. A session ends when you sign out or about a week
              after your last visit, and its record is then deleted.
            </li>
            <li>
              <strong className="text-text">Your imports:</strong> the
              repositories you import or suggest, the robot card you fill in,
              and their status. A robot you suggest says &ldquo;Suggested by
              &rdquo; you on its page.
            </li>
            <li>
              <strong className="text-text">Your parts:</strong> if you use
              &ldquo;What can I build with my parts?&rdquo; while signed in, the
              parts (model numbers and quantities) and tools you list. Signed
              out, that list stays in your browser and is never sent to us.
              Clearing the list deletes it.
            </li>
          </ul>

          <h2 className={h2}>Who else is involved</h2>
          <ul className="flex list-disc flex-col gap-2 pl-6">
            <li>
              <strong className="text-text">GitHub and Google</strong>, when you
              sign in with them. Robotheca also reads public repositories on
              GitHub.
            </li>
            <li>
              <strong className="text-text">Brevo</strong> (France) sends the
              sign-in emails: it receives your email address and the link. Our
              emails carry no tracking (no open or click tracking).
            </li>
            <li>
              <strong className="text-text">Anthropic</strong> (USA): Robotheca
              uses Claude, Anthropic&apos;s AI model, to fill in the robot card
              from a repository&apos;s README when it has no robot.yaml, and to
              translate build guides into English. Claude receives the
              repository&apos;s public text, not information about you.
            </li>
          </ul>
          <p>We never sell or share your information with anyone else.</p>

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
          <ul className="flex list-disc flex-col gap-2 pl-6">
            <li>
              <strong className="text-text">Download my data:</strong> a JSON
              file with everything above (profile, sign-ins, sessions, imports,
              the robots you manage or suggested). Sign-in tokens are left out.
            </li>
            <li>
              <strong className="text-text">Delete my account:</strong> your
              profile, sign-ins, sessions and imports are deleted. Robots you
              published stay on Robotheca, credited to the creator of their
              repository, and robots you suggested no longer show your name. For
              your safety, this needs a sign-in within the last day.
            </li>
          </ul>
          <p>
            You also have the other rights the GDPR gives you, such as asking us
            to correct your information or objecting to how we use it.
          </p>
        </article>
      </Container>
    </div>
  );
}
