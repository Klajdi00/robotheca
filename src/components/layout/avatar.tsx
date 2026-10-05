"use client";

import Image from "next/image";
import { useState } from "react";

/**
 * The user's GitHub picture, or their initial when there is none or it
 * fails to load (an error before hydration counts too).
 */
export function Avatar({
  src,
  initial,
}: {
  src: string | null;
  initial: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span
        aria-hidden="true"
        data-avatar="initial"
        className="inline-flex size-8 items-center justify-center rounded-full bg-chip text-[14px]"
      >
        {initial}
      </span>
    );
  }
  return (
    <Image
      src={src}
      alt=""
      width={32}
      height={32}
      data-avatar="picture"
      className="size-8 rounded-full"
      onError={() => setFailed(true)}
      ref={(img) => {
        // The picture may have failed before React was ready to listen.
        if (img?.complete && img.naturalWidth === 0) setFailed(true);
      }}
    />
  );
}
