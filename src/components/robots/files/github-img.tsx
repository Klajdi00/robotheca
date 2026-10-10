"use client";

import { getImageProps } from "next/image";
import { useState } from "react";
import { resolveRepoUrl } from "@/lib/github/lfs";

// A picture from a repository at the pinned commit (guides, project files),
// re-encoded by Robotheca's image optimizer like the robot photos: the
// visitor's browser loads it from Robotheca, never SVG, sized for the
// screen. A picture kept in Git LFS answers a text pointer at its raw
// address, which the optimizer refuses: then, if the raw answer really is a
// pointer, the LFS address is used.

const REPOSITORY_FILE =
  /^https:\/\/(raw\.githubusercontent\.com|media\.githubusercontent\.com\/media)\//;

export function GitHubImg({
  src,
  alt,
  className,
  direct = false,
}: {
  /** raw.githubusercontent.com (or LFS) address at the pinned commit. */
  src: string;
  alt: string;
  className?: string;
  /**
   * Straight from GitHub, never through Robotheca's optimizer: the robot's
   * license does not let Robotheca copy its pictures (2026-10-11).
   */
  direct?: boolean;
}) {
  const [source, setSource] = useState(src);
  if (direct && REPOSITORY_FILE.test(source)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={source}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        className={className}
        style={{ maxWidth: "100%", height: "auto" }}
        onError={() => {
          if (source !== src) return;
          resolveRepoUrl(src, 0).then(
            (url) => url !== src && setSource(url),
            () => {},
          );
        }}
      />
    );
  }
  // Pictures attached in GitHub's editor are not repository files: shown
  // from GitHub as they are.
  if (!REPOSITORY_FILE.test(source)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={source}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        className={className}
      />
    );
  }
  const { props } = getImageProps({
    src: source,
    alt,
    // Upper bounds for the optimizer's sizes; the picture keeps its own
    // proportions (width and height are left to CSS).
    width: 1600,
    height: 1600,
    sizes: "(max-width: 900px) 100vw, 900px",
  });
  const { width: _w, height: _h, style: _s, ...rest } = props;
  return (
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    <img
      {...rest}
      loading="lazy"
      className={className}
      style={{ maxWidth: "100%", height: "auto" }}
      onError={() => {
        if (source !== src) return;
        // Only a real LFS pointer sends the picture to the LFS address.
        resolveRepoUrl(src, 0).then(
          (url) => url !== src && setSource(url),
          () => {},
        );
      }}
    />
  );
}
