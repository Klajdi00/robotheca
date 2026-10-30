import { ImageResponse } from "next/og";
import { getRobotPage } from "@/lib/data/robots";
import { labelFacts, scoreLabel } from "@/lib/score/buildability";
import { readSearchMeta } from "@/lib/seo/line";
import { robotFallbackKind } from "@/lib/seo/meta";
import { cardPhoto, shareCard } from "@/lib/share/card";

// A robot page's share card (docs/RELIABILITY_PLAN.md, step A3): 1200×630,
// the site's black theme; the photo only when its license allows it (the
// page's own rule), the facts in the words of the page's search result.

// Made on the first request and kept a day (the owner's capacity fix 3,
// 2026-10-28: about 0.9 s each, the photo downloaded every time before).
export const revalidate = 86400;

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "The robot's name, what it is, its buildability and cost";

/** The logo ("Arm R", src/app/icon.svg) on its black tile. */
const LOGO = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="10" fill="#0B0B0C"/><path d="M14 40V12h12a7.5 7.5 0 0 1 0 15H14M23 27l10.5 13" stroke="#F5F5F6" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="7" y="39" width="15" height="4.5" rx="2.25" fill="#1F6FEB"/><circle cx="14" cy="12" r="3.8" fill="#0B0B0C" stroke="#1F6FEB" stroke-width="3"/><circle cx="23" cy="27" r="3.8" fill="#0B0B0C" stroke="#1F6FEB" stroke-width="3"/><circle cx="34.5" cy="41" r="2.8" fill="#1F6FEB"/></svg>',
)}`;

/** The site's neutral "no photo" drawing (NoPhotoIcon in robot-photo.tsx). */
const NO_PHOTO = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="#A1A1AA" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="10" y="12" width="28" height="22" rx="6"/><circle cx="19" cy="23" r="2.5"/><circle cx="29" cy="23" r="2.5"/><path d="M24 12V7M17 34v6M31 34v6M6 21v6M42 21v6"/></svg>',
)}`;

const C = {
  bg: "#0B0B0C",
  stage: "#1D1D22",
  border: "#2A2A2F",
  text: "#F5F5F6",
  text2: "#D4D4D8",
  muted: "#A1A1AA",
  accent: "#1F6FEB",
};

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getRobotPage(slug);
  if (!data) {
    return new ImageResponse(
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          background: C.bg,
          color: C.text,
          fontSize: 64,
          fontWeight: 700,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        Robotheca
      </div>,
      size,
    );
  }
  const { robot } = data;
  const search = readSearchMeta(robot.searchMeta, robot.summary);
  const card = shareCard({
    name: robot.name,
    kind: search?.kind ?? robotFallbackKind(robot.category),
    line: search?.line ?? robot.summary,
    score: data.buildability
      ? {
          total: data.buildability.total,
          label: scoreLabel(data.buildability.total, {
            ...labelFacts(robot),
            noCost: data.cost === null,
            noBuildPhoto: data.noBuildPhoto,
          }),
        }
      : null,
    cost: data.cost,
    hardwareLicense: robot.hardwareLicense,
    softwareLicense: robot.softwareLicense,
  });
  const photo = await cardPhoto(data.photo?.src ?? null);

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        background: C.bg,
        color: C.text,
      }}
    >
      <div
        style={{
          display: "flex",
          width: 480,
          height: "100%",
          alignItems: "center",
          justifyContent: "center",
          background: `radial-gradient(circle at 50% 45%, ${C.stage}, ${C.bg})`,
          borderRight: `1px solid ${C.border}`,
          position: "relative",
        }}
      >
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- ImageResponse needs <img>
          <img
            src={photo}
            alt=""
            style={{ maxWidth: 440, maxHeight: 560, objectFit: "contain" }}
          />
        ) : (
          // No photo Robotheca may show: the page's neutral placeholder, never
          // our logo where the robot would be (CLAUDE.md).
          // eslint-disable-next-line @next/next/no-img-element -- ImageResponse needs <img>
          <img src={NO_PHOTO} alt="" width={140} height={140} />
        )}
        {photo && data.photo?.render && (
          // A 3D render, never passed off as a photo (the owner, 2026-10-29).
          <div
            style={{
              position: "absolute",
              left: 24,
              bottom: 24,
              display: "flex",
              padding: "4px 10px",
              background: "rgba(11, 11, 12, 0.8)",
              color: "#ffffff",
              fontSize: 22,
              fontWeight: 700,
            }}
          >
            3D render
          </div>
        )}
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          padding: "56px 56px 48px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            fontSize: 26,
            fontWeight: 700,
            color: C.text2,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse needs <img> */}
          <img src={LOGO} alt="" width={30} height={30} />
          <span style={{ marginLeft: 8 }}>Robotheca</span>
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 36,
            fontSize: card.name.length > 28 ? 50 : 64,
            fontWeight: 800,
            lineHeight: 1.05,
          }}
        >
          {card.name}
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 14,
            fontSize: 28,
            color: C.muted,
          }}
        >
          {card.kind}
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 18,
            fontSize: 26,
            lineHeight: 1.35,
            color: C.text2,
          }}
        >
          {card.line}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            marginTop: "auto",
            fontSize: 24,
            color: C.text2,
          }}
        >
          {card.score && (
            <div style={{ display: "flex" }}>
              <div
                style={{
                  display: "flex",
                  padding: "6px 14px",
                  borderRadius: 8,
                  background: card.score.colors[0],
                  color: card.score.colors[1],
                  fontWeight: 700,
                }}
              >
                {card.score.text}
              </div>
            </div>
          )}
          {card.cost && (
            <div style={{ display: "flex", marginTop: 14 }}>{card.cost}</div>
          )}
          <div style={{ display: "flex", marginTop: 10, color: C.muted }}>
            {card.license}
          </div>
        </div>
      </div>
    </div>,
    size,
  );
}
