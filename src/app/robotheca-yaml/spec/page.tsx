import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Container } from "@/components/layout/section";
import { External, inlineLink } from "@/components/robots/page-ui";
import {
  CHECK_PATH,
  GUIDE_PATH,
  SCHEMA_PATHS,
  SPEC_PATH,
} from "@/lib/robot-yaml";

// /robotheca-yaml/spec: the robotheca.yaml 1.0 specification (the owner's
// approval of 2026-11-08), shown from spec/robotheca-yaml-v1.0.md itself so
// the page and the standard never differ. The text is ours (CC BY 4.0) and
// holds no HTML; raw HTML would not be rendered anyway (skipHtml).

export const metadata: Metadata = {
  title: "The robotheca.yaml specification, version 1.0",
  description:
    "The full text of robotheca.yaml 1.0, the open format that describes a robot in one file: every field, the rules, the changelog and the licence (CC BY 4.0).",
  alternates: { canonical: SPEC_PATH },
};

const SPEC_FILE = path.join(process.cwd(), "spec", "robotheca-yaml-v1.0.md");

/** The spec without its first heading: the page has its own. */
async function specText() {
  const text = await readFile(SPEC_FILE, "utf8");
  return text.replace(/^# [^\n]*\n/, "");
}

/** Headings one level below the page's h1, styled as in READMEs. */
function heading(level: 2 | 3 | 4) {
  return function Heading({ children }: { children?: ReactNode }) {
    const Tag = `h${level}` as const;
    return <Tag className={`md-h${level}`}>{children}</Tag>;
  };
}

export default async function RobothecaYamlSpecPage() {
  const text = await specText();
  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="py-10 sm:py-14">
        <div className="flex max-w-[860px] flex-col gap-8">
          <header className="flex flex-col gap-3">
            <h1 className="text-[clamp(32px,4vw,48px)] leading-[1.05] font-extrabold tracking-[-0.03em]">
              The robotheca.yaml specification
            </h1>
            <p className="text-[19px] leading-relaxed text-text-2">
              Version 1.0. The full text of the standard, for anyone who writes
              a robotheca.yaml file or a tool that reads one.
            </p>
            <ul className="flex list-disc flex-col gap-1 pl-6 text-[15px] leading-relaxed text-text-2">
              <li>
                Writing your first file?{" "}
                <Link href={GUIDE_PATH} className={inlineLink}>
                  The robotheca.yaml guide
                </Link>{" "}
                explains each field with an example.
              </li>
              <li>
                <Link href={CHECK_PATH} className={inlineLink}>
                  Check your file
                </Link>{" "}
                in your browser.
              </li>
              <li>
                The schemas (JSON Schema 2020-12, Apache-2.0):{" "}
                <a href={SCHEMA_PATHS["1.0"]} className={inlineLink}>
                  version 1.0
                </a>{" "}
                and{" "}
                <a href={SCHEMA_PATHS["0.1"]} className={inlineLink}>
                  version 0.1
                </a>
                .
              </li>
            </ul>
          </header>
          <div className="markdown">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              skipHtml
              components={{
                h1: heading(2),
                h2: heading(2),
                h3: heading(3),
                h4: heading(4),
                a({ href = "", children }) {
                  return /^https?:\/\//.test(href) ? (
                    <External href={href}>{children}</External>
                  ) : (
                    <a href={href}>{children}</a>
                  );
                },
                // Tables scroll sideways on a phone, in a box the keyboard
                // can scroll (as README tables do).
                table({ children }) {
                  return (
                    <div
                      className="md-table"
                      role="group"
                      aria-label="Table, scrolls sideways"
                      tabIndex={0}
                    >
                      <table>{children}</table>
                    </div>
                  );
                },
              }}
            >
              {text}
            </ReactMarkdown>
          </div>
        </div>
      </Container>
    </div>
  );
}
