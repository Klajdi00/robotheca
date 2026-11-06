import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  htmlImagesToMarkdown,
  RepoMarkdown,
  videoOnGitHub,
} from "@/components/robots/files/markdown";

// README videos (the owner, 2026-11-06): a video cannot play on
// Robotheca's pages (raw HTML is never rendered), so it becomes a "Watch
// this video on GitHub" link in its place, never an empty box.

const context = {
  path: "README.md",
  rawBase: "https://raw.githubusercontent.com/huggingface/lerobot/d490e47",
  filesBase: "https://github.com/huggingface/lerobot/blob/d490e47",
  filesOnGitHub: true,
};
const render = (text: string) =>
  renderToStaticMarkup(createElement(RepoMarkdown, { text, context }));

describe("README videos", () => {
  it("turns a <video> and its <source> into a marked image", () => {
    expect(
      htmlImagesToMarkdown(
        '<video width="640" controls>\n  <source src="media/demo.mp4" type="video/mp4">\n</video>',
      ).trim(),
    ).toBe("![robotheca-video](media/demo.mp4)");
    expect(
      htmlImagesToMarkdown('<video src="https://example.com/a.webm"></video>'),
    ).toContain("![robotheca-video](https://example.com/a.webm)");
  });

  it("drops a <video> without a source", () => {
    expect(htmlImagesToMarkdown("<video controls></video>")).toBe("");
  });

  it("links a repository video to its page on GitHub", () => {
    expect(videoOnGitHub("./media/demo.mp4", context)).toBe(
      "https://github.com/huggingface/lerobot/blob/d490e47/media/demo.mp4",
    );
    expect(
      videoOnGitHub(
        "https://raw.githubusercontent.com/o/r/abc/clip.mov",
        context,
      ),
    ).toBe("https://github.com/o/r/blob/abc/clip.mov");
    expect(videoOnGitHub("javascript:alert(1)", context)).toBeNull();
  });

  it("shows a link in the video's place, never a player", () => {
    const html = render(
      'Before\n\n<video src="media/demo.mp4" controls></video>\n\nAfter',
    );
    expect(html).not.toContain("<video");
    expect(html).toContain(
      'href="https://github.com/huggingface/lerobot/blob/d490e47/media/demo.mp4"',
    );
    expect(html).toContain("Watch this video on GitHub");
  });

  it("names the site of a video kept elsewhere", () => {
    expect(render("![clip](https://videos.example.org/run.mp4)")).toContain(
      "Watch this video on videos.example.org",
    );
  });

  it("turns a bare video attached in GitHub's editor into the link", () => {
    const url =
      "https://github.com/user-attachments/assets/0b9b1c3e-1111-2222-3333-444455556666";
    const html = render(`Demo:\n\n${url}\n`);
    expect(html).toContain(`href="${url}"`);
    expect(html).toContain("Watch this video on GitHub");
  });
});
