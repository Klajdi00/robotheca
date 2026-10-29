import Image from "next/image";
import { cx } from "@/lib/cx";
import type { VideoRef } from "@/lib/media/video-ref";
import { PhotoVideo } from "./photo-video";

export function NoPhotoIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="10" y="12" width="28" height="22" rx="6" />
      <circle cx="19" cy="23" r="2.5" />
      <circle cx="29" cy="23" r="2.5" />
      <path d="M24 12V7M17 34v6M31 34v6M6 21v6M42 21v6" />
    </svg>
  );
}

/** Shown instead of a photo when the repository has none. */
export function NoPhoto({
  tone = "light",
  message = "No photo yet",
  className,
}: {
  tone?: "light" | "dark";
  message?: string;
  className?: string;
}) {
  return (
    <div
      className={cx(
        "flex flex-col items-center justify-center gap-2 text-center",
        tone === "light"
          ? "bg-image-bg blueprint-light text-muted-dark"
          : "text-muted",
        className,
      )}
    >
      <NoPhotoIcon className="size-10" />
      <span className="px-4 text-[13px] leading-snug">{message}</span>
    </div>
  );
}

type RobotImageProps = {
  src: string;
  alt: string;
  sizes: string;
  fit?: "cover" | "contain";
  /** For the image that is the largest thing on screen (LCP). */
  eager?: boolean;
  /**
   * Loaded at once but not first (the home page's photos after the first):
   * only one image of a page asks for high priority.
   */
  lowPriority?: boolean;
  className?: string;
  /** An animated GIF's looping video (capacity fix 4): shown instead. */
  video?: VideoRef;
};

export function RobotImage({
  src,
  alt,
  sizes,
  fit = "cover",
  eager,
  lowPriority = false,
  className,
  video,
}: RobotImageProps) {
  if (video) {
    return (
      <PhotoVideo
        video={video}
        gif={src}
        alt={alt}
        eager={eager}
        className={cx(
          "absolute inset-0 size-full",
          fit === "cover" ? "object-cover" : "object-contain",
          className,
        )}
      />
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager && !lowPriority ? "high" : "auto"}
      className={cx(
        fit === "cover" ? "object-cover" : "object-contain",
        className,
      )}
    />
  );
}
