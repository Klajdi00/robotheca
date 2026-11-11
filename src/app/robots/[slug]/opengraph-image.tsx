import { ImageResponse } from "next/og";
import { getIdCard } from "@/lib/data/id-card";
import { qrPath } from "@/lib/qr";
import { cardPhoto } from "@/lib/share/card";
import {
  ID_IMAGE_SIZE,
  IdCardImage,
  idImageFonts,
} from "@/lib/share/id-card-image";

// A robot page's share image: the Robot ID card's front (track C, brief 4;
// before it, docs/RELIABILITY_PLAN.md step A3's share card), 1200×630,
// the same facts as the card on the page (src/lib/data/id-card.ts); the
// photo only when its licence allows it (the page's own rule).

// Made on the first request and kept a day (the owner's capacity fix 3,
// 2026-10-28: the photo downloaded once, not at every share).
export const revalidate = 86400;

export const size = ID_IMAGE_SIZE;
export const contentType = "image/png";
export const alt =
  "The robot's ID card: its name, facts, licences, buildability and a QR code to its page";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [loaded, fonts] = await Promise.all([getIdCard(slug), idImageFonts()]);
  if (!loaded) {
    return new ImageResponse(
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          background: "#FAF9F5",
          color: "#0B0B0C",
          fontFamily: "Archivo",
          fontSize: 64,
          fontWeight: 800,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        Robotheca
      </div>,
      { ...size, fonts },
    );
  }
  const photo = await cardPhoto(loaded.photoSrc);
  return new ImageResponse(
    <IdCardImage
      card={loaded.card}
      qr={qrPath(loaded.url)}
      photo={photo}
      shownUrl={loaded.url.replace(/^https?:\/\//, "")}
    />,
    { ...size, fonts },
  );
}
