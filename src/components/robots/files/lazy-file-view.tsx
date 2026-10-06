"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { FileViewProps } from "./file-view";

// A file shown further down a page (the robot page's build guide): its code
// (Markdown, highlighting) and the file itself load only as the visitor
// scrolls toward it, so the top of the page stays fast.

const FileView = dynamic(
  () => import("./file-view").then((m) => m.FileView),
  {
    ssr: false,
    loading: () => (
      <p role="status" className="text-[15px] text-text-2">
        Loading…
      </p>
    ),
  },
);

export function LazyFileView(props: FileViewProps) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "800px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} className="min-h-24">
      {near ? (
        <FileView {...props} />
      ) : (
        <p className="text-[15px] text-text-2">
          The guide appears here as you scroll.
        </p>
      )}
    </div>
  );
}
