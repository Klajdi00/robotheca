"use client";

import { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { VideoRef } from "@/lib/media/video-ref";

const H264 = 'video/mp4; codecs="avc1.640028"';

/**
 * An animated GIF photo shown as its looping, muted video (the owner's
 * capacity fix 4, 2026-10-28: the same picture, a tenth of the weight).
 * Nothing loads until it comes near the screen, except the one at the top
 * (eager); it plays while on screen, like the GIF did, and pauses when
 * scrolled away. A browser that cannot play it shows the GIF itself.
 */
export function PhotoVideo({
  video,
  gif,
  alt,
  eager = false,
  className,
  width,
  height,
}: {
  video: VideoRef;
  /** The GIF's own address: the fallback. */
  gif: string;
  alt: string;
  eager?: boolean;
  className?: string;
  width?: number;
  height?: number;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(eager);
  const [gifOnly, setGifOnly] = useState(false);
  // The GIF through Robotheca's image server, as before (the visitor's
  // browser never asks GitHub); the server sends an animated GIF unchanged.
  const gifSrc = getImageProps({
    src: gif,
    alt,
    width: 640,
    height: 640,
  }).props.src;

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    // H.264 (High profile), as the worker encodes it: every current
    // browser plays it; one that cannot gets the GIF.
    if (!element.canPlayType(H264)) {
      setGifOnly(true);
      return;
    }
    // Browsers play a video by themselves only when it is muted; React
    // sets the property late, so set it before asking.
    element.muted = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          element.play().catch(() => {
            // Refused (data saver, low power): the poster stays.
          });
        } else {
          element.pause();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  if (gifOnly) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={gifSrc}
        alt={alt}
        width={width}
        height={height}
        loading={eager ? "eager" : "lazy"}
        className={className}
      />
    );
  }
  return (
    <video
      ref={ref}
      muted
      loop={video.loop}
      playsInline
      preload={eager ? "auto" : "none"}
      poster={near ? video.poster : undefined}
      width={width}
      height={height}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      data-photo-video=""
      className={className}
    >
      <source src={video.mp4} type="video/mp4" />
      {/* Only a browser without video shows this: the GIF as it was.
          Lazy, so a browser that plays the video never downloads it. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={gifSrc}
        alt={alt}
        loading="lazy"
        className={cx("size-full", className)}
      />
    </video>
  );
}
