"use client";

import { useState } from "react";
import { resolveRepoUrl } from "@/lib/github/lfs";

// A picture from a repository at the pinned commit. A picture kept in Git
// LFS answers a text pointer at its raw address, which fails to display:
// then, if the answer really is a pointer, the LFS address is used.

export function GitHubImg({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [current, setCurrent] = useState(src);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={current}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      className={className}
      onError={() => {
        if (current !== src) return;
        // Only a real LFS pointer sends the picture to the LFS address.
        resolveRepoUrl(src, 0).then(
          (url) => url !== src && setCurrent(url),
          () => {},
        );
      }}
    />
  );
}
