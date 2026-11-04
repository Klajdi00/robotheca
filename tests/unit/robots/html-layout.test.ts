import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { describe, expect, it } from "vitest";
import {
  CENTER_START,
  htmlLayoutToMarkdown,
  remarkCenter,
} from "@/components/robots/files/html-layout";
import { htmlImagesToMarkdown } from "@/components/robots/files/markdown";

// READMEs laid out with HTML (the owner, 2026-11-04, item 22.9 g): the
// creator's centring kept, and the pictures inside <p align="center">,
// which used to be dropped with the HTML around them, shown. HTML itself is
// still never rendered (skipHtml).

const render = (md: string) =>
  renderToStaticMarkup(
    createElement(
      ReactMarkdown,
      { remarkPlugins: [remarkGfm, remarkCenter], skipHtml: true },
      htmlLayoutToMarkdown(htmlImagesToMarkdown(md)),
    ),
  );

describe("htmlLayoutToMarkdown", () => {
  it("shows a centred picture that was dropped before, centred", () => {
    const one = render(
      `<p align="center"><img src="a.png" alt="A" width="300"></p>\n\nAfter.`,
    );
    // (React adds a preload link for the picture before it.)
    expect(one).toContain(
      `<div class="md-center"><p><img src="a.png" alt="A"/></p></div>\n<p>After.</p>`,
    );
    const lines = render(
      `<p align="center">\n    <img src="a.png" alt="A">\n</p>\n\nAfter.`,
    );
    // Indented by four spaces inside the HTML: still a picture, not code.
    expect(lines).toContain(
      `<div class="md-center"><p><img src="a.png" alt="A"/></p></div>`,
    );
  });

  it("keeps Giraffe's centred announcement centred, its links as links", () => {
    const html = render(
      `<section align="center">\n\n## Launch!\n\n**[Visit our Website](https://openbot.co.in)**\n\n</section>\n\n## Design`,
    );
    expect(html).toMatch(
      /^<div class="md-center"><h2>Launch!<\/h2><p><strong><a href="https:\/\/openbot\.co\.in">Visit our Website<\/a><\/strong><\/p><\/div>\n<h2>Design<\/h2>$/,
    );
  });

  it("turns a centred title and a linked badge into Markdown", () => {
    const html = render(
      `<h1 align="center">\n  My robot\n</h1>\n<div align="center">\n<a href="https://example.org/docs"><img src="logo.png" alt="Logo"></a>\n</div>`,
    );
    expect(html).toContain(`<h1>My robot</h1>`);
    expect(html).toContain(
      `<a href="https://example.org/docs"><img src="logo.png" alt="Logo"/></a>`,
    );
    expect(html.match(/md-center/g)).toHaveLength(2);
  });

  // SO-101's README, 2026-11-04: a centred title over two pictures written
  // as multi-line <img> tags, then a heading whose text sits in a <p>.
  it("reads SO-101's centred header as GitHub shows it", () => {
    const html = render(
      [
        `<div align="center">`,
        ``,
        `   <h1>Standard Open SO-100 & SO-101 Arms</h1>`,
        `   <div style="display: flex; justify-content: center;" >`,
        `   <img`,
        `      src="media/SO101_Follower.webp?raw=true"`,
        `      alt="SO-101 follower arm"`,
        `    />`,
        `</div>`,
        ``,
        `<h2>`,
        `    <p>Build Your Own SO-101 Robot!</p>`,
        `</h2>`,
        `</div>`,
        ``,
        `After.`,
      ].join("\n"),
    );
    expect(html).toContain(
      `<div class="md-center"><h1>Standard Open SO-100 &amp; SO-101 Arms</h1><p><img src="media/SO101_Follower.webp?raw=true" alt="SO-101 follower arm"/></p><h2>Build Your Own SO-101 Robot!</h2></div>`,
    );
    expect(html).not.toContain("<h2></h2>");
    expect(html).toMatch(/<\/div>\n<p>After\.<\/p>$/);
  });

  // Coconuts' README, 2026-11-04: <p align="center"> five times, never
  // closed. A paragraph ends at a blank line or the next <p>, as on GitHub.
  it("ends an unclosed centred paragraph at a blank line or the next one", () => {
    const html = render(
      [
        `<p align="center">`,
        `  <img src="a.png" alt="A">`,
        `<p align="center">`,
        `  <img src="b.png" alt="B">`,
        ``,
        `## Build it`,
        ``,
        `Print the parts.`,
      ].join("\n"),
    );
    expect(html.match(/md-center/g)).toHaveLength(2);
    expect(html).toMatch(
      /<\/div>\n<h2>Build it<\/h2>\n<p>Print the parts\.<\/p>$/,
    );
  });

  it("leaves code blocks and code spans as written", () => {
    const md = [
      'Use `<p align="center">` to centre.',
      "",
      "```html",
      '<p align="center"><img src="x.png"></p>',
      "```",
    ].join("\n");
    const out = htmlLayoutToMarkdown(md);
    expect(out).toBe(md);
    expect(render(md)).toContain(
      `<code class="language-html">&lt;p align=&quot;center&quot;&gt;&lt;img src=&quot;x.png&quot;&gt;&lt;/p&gt;\n</code>`,
    );
  });

  it("leaves no marker on the page, even where no box can be made", () => {
    const html = render(
      `- item\n\n  <div align="center">\n\n  text\n\n  </div>`,
    );
    expect(html).not.toContain(CENTER_START);
    expect(html).not.toContain("robotheca-center");
    expect(html).toContain("text");
  });

  it("never renders other HTML", () => {
    const html = render(
      `<div align="center">\n\n<script>alert(1)</script>\n\n<b onclick="x()">Bold</b>\n\n</div>`,
    );
    expect(html).not.toMatch(/<script|onclick|<b>/);
  });
});
