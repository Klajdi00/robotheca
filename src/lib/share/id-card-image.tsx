import { readFile } from "node:fs/promises";
import path from "node:path";
import type { IdCard } from "@/lib/robots/id-card";
import type { QrPath } from "@/lib/qr";

// The Robot ID card's front as a share image, 1200×630 (track C, brief 4):
// the same facts as the page card (src/lib/robots/id-card.ts), on the
// site's light paper, in Archivo (SIL Open Font License, the files and
// their licence in src/assets/fonts). Flex boxes only: the image renderer
// (Satori) has no grid.

export const ID_IMAGE_SIZE = { width: 1200, height: 630 };

const C = {
  paper: "#FAF9F5",
  panel: "#FFFFFF",
  plate: "#EEEDE9",
  border: "#DAD8D1",
  strong: "#8F8C84",
  ink: "#0B0B0C",
  text2: "#2B2D31",
  muted: "#55585F",
  link: "#1A5CC8",
  success: "#1B6B38",
  warning: "#8A4510",
  accent: "#1F6FEB",
};

/** The logo ("Arm R", src/app/icon.svg), for the panel's corner. */
const LOGO = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48" fill="none"><path d="M14 40V12h12a7.5 7.5 0 0 1 0 15H14M23 27l10.5 13" stroke="#0B0B0C" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="7" y="39" width="15" height="4.5" rx="2.25" fill="#1F6FEB"/><circle cx="14" cy="12" r="3.8" fill="#FFFFFF" stroke="#1F6FEB" stroke-width="3"/><circle cx="23" cy="27" r="3.8" fill="#FFFFFF" stroke="#1F6FEB" stroke-width="3"/><circle cx="34.5" cy="41" r="2.8" fill="#1F6FEB"/></svg>',
)}`;

/** The site's neutral "no photo" drawing. */
const NO_PHOTO = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="#55585F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="10" y="12" width="28" height="22" rx="6"/><circle cx="19" cy="23" r="2.5"/><circle cx="29" cy="23" r="2.5"/><path d="M24 12V7M17 34v6M31 34v6M6 21v6M42 21v6"/></svg>',
)}`;

/** The QR code as an image, on white, with its quiet zone. */
function qrImage(qr: QrPath): string {
  const n = qr.size + 4;
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ${n} ${n}" shape-rendering="crispEdges"><rect x="-2" y="-2" width="${n}" height="${n}" fill="#FFFFFF"/><path d="${qr.d}" fill="#0B0B0C"/></svg>`,
  )}`;
}

let fonts: Promise<
  Array<{ name: string; data: Buffer; weight: 400 | 700 | 800 }>
> | null = null;

/** Archivo 400, 700 and 800, read once per server. */
export function idImageFonts() {
  fonts ??= Promise.all(
    ([400, 700, 800] as const).map(async (weight) => ({
      name: "Archivo",
      weight,
      data: await readFile(
        path.join(process.cwd(), "src/assets/fonts", `archivo-${weight}.ttf`),
      ),
    })),
  );
  return fonts;
}

export function IdCardImage({
  card,
  qr,
  photo,
  shownUrl,
}: {
  card: IdCard;
  qr: QrPath;
  /** The photo as a data URL (cardPhoto), only when its licence allows. */
  photo: string | null;
  /** "robotheca.org/robots/so-101". */
  shownUrl: string;
}) {
  const facts = card.facts.slice(0, 6);
  return (
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        background: C.paper,
        padding: 28,
        fontFamily: "Archivo",
        color: C.ink,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          background: C.panel,
          border: `2px solid ${C.strong}`,
          borderRadius: 14,
        }}
      >
        {/* The card's head: Robot ID, the number, Robotheca in the corner. */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "14px 28px",
            borderBottom: `1px solid ${C.border}`,
            fontSize: 24,
          }}
        >
          <div style={{ display: "flex", alignItems: "baseline" }}>
            <span style={{ fontWeight: 800 }}>Robot ID</span>
            {card.rbt && (
              <span style={{ marginLeft: 14, fontWeight: 700, color: C.text2 }}>
                {card.rbt}
              </span>
            )}
          </div>
          <div
            style={{ display: "flex", alignItems: "center", fontWeight: 700 }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse needs <img> */}
            <img src={LOGO} alt="" width={30} height={30} />
            <span style={{ marginLeft: 8 }}>Robotheca</span>
          </div>
        </div>

        <div style={{ display: "flex", flex: 1, padding: "22px 28px 0" }}>
          <div
            style={{
              display: "flex",
              width: 360,
              height: 270,
              flexShrink: 0,
              alignItems: "center",
              justifyContent: "center",
              background: C.plate,
              borderRadius: 8,
              position: "relative",
            }}
          >
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element -- ImageResponse needs <img>
              <img
                src={photo}
                alt=""
                style={{ maxWidth: 344, maxHeight: 254, objectFit: "contain" }}
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- ImageResponse needs <img>
              <img src={NO_PHOTO} alt="" width={110} height={110} />
            )}
            {photo && card.photo?.render && (
              <div
                style={{
                  position: "absolute",
                  left: 12,
                  bottom: 12,
                  display: "flex",
                  padding: "2px 8px",
                  background: "rgba(11, 11, 12, 0.8)",
                  color: "#FFFFFF",
                  fontSize: 18,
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
              marginLeft: 28,
              minWidth: 0,
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: card.name.length > 26 ? 40 : 50,
                fontWeight: 800,
                lineHeight: 1.05,
                letterSpacing: -1,
              }}
            >
              {card.name}
            </div>
            <div
              style={{
                display: "block",
                marginTop: 8,
                fontSize: 21,
                lineHeight: 1.35,
                color: C.text2,
                lineClamp: 2,
              }}
            >
              {card.summary}
            </div>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                marginTop: 14,
                borderTop: `1px solid ${C.border}`,
              }}
            >
              {facts.map((f) => (
                <div
                  key={f.term}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    width: "33%",
                    padding: "8px 0",
                    borderBottom: `1px solid ${C.border}`,
                  }}
                >
                  <span style={{ fontSize: 17, color: C.muted }}>{f.term}</span>
                  <span style={{ fontSize: 25, fontWeight: 700 }}>
                    {f.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Licence, score, seal and the QR code. */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            padding: "14px 28px 18px",
            borderTop: `1px solid ${C.border}`,
            marginTop: 18,
          }}
        >
          <div
            style={{ display: "flex", flexDirection: "column", fontSize: 20 }}
          >
            <div style={{ display: "flex" }}>
              <span style={{ color: C.muted }}>Licence:&nbsp;</span>
              <span style={{ fontWeight: 700 }}>
                {card.licence.same
                  ? `${card.licence.hardware}, hardware and software`
                  : `${card.licence.hardware} (hardware), ${card.licence.software} (software)`}
              </span>
            </div>
            <div style={{ display: "flex", marginTop: 4 }}>
              <span style={{ color: C.muted }}>Commercial use:&nbsp;</span>
              <span
                style={{
                  fontWeight: 700,
                  color:
                    card.commercialUse === "Allowed" ? C.success : C.warning,
                }}
              >
                {card.commercialUse}
              </span>
              {card.score && (
                <>
                  <span style={{ color: C.muted }}>
                    &nbsp;&nbsp;·&nbsp;&nbsp;Buildability:&nbsp;
                  </span>
                  <span style={{ fontWeight: 700 }}>
                    {card.score.total}/100, {card.score.label}
                  </span>
                </>
              )}
            </div>
            {card.seal && (
              <div
                style={{
                  display: "flex",
                  marginTop: 10,
                  fontSize: 18,
                  fontWeight: 700,
                }}
              >
                {card.seal}
              </div>
            )}
            <div
              style={{
                display: "flex",
                marginTop: 4,
                fontSize: 18,
                color: C.link,
              }}
            >
              {shownUrl}
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse needs <img> */}
          <img src={qrImage(qr)} alt="" width={112} height={112} />
        </div>
      </div>
    </div>
  );
}
