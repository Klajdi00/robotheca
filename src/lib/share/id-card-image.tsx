import { readFile } from "node:fs/promises";
import path from "node:path";
import type { IdCard } from "@/lib/robots/id-card";
import type { QrPath } from "@/lib/qr";

// The Robot ID card's front as a share image, 1200×630 (track C, brief 4):
// the same facts as the page card (src/lib/robots/id-card.ts), in the
// site's colours (docs/DESIGN.md, light or dark) and Archivo (SIL Open Font
// License, the files and their licence in src/assets/fonts). Flex boxes
// only: the image renderer (Satori) has no grid.

export const ID_IMAGE_SIZE = { width: 1200, height: 630 };

export type IdImageTheme = "light" | "dark";

const PALETTES = {
  light: {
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
  },
  dark: {
    paper: "#111113",
    panel: "#18181B",
    plate: "#232326",
    border: "#2D2D31",
    strong: "#6B6B72",
    ink: "#F3F2EE",
    text2: "#D9D8D3",
    muted: "#A3A39D",
    link: "#6EA2F9",
    success: "#86E0AA",
    warning: "#F5B47A",
    accent: "#1F6FEB",
  },
} as const;

/** The logo ("Arm R", src/app/icon.svg) in the theme's ink, for the corner. */
function logo(ink: string, panel: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48" fill="none"><path d="M14 40V12h12a7.5 7.5 0 0 1 0 15H14M23 27l10.5 13" stroke="${ink}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="7" y="39" width="15" height="4.5" rx="2.25" fill="#1F6FEB"/><circle cx="14" cy="12" r="3.8" fill="${panel}" stroke="#1F6FEB" stroke-width="3"/><circle cx="23" cy="27" r="3.8" fill="${panel}" stroke="#1F6FEB" stroke-width="3"/><circle cx="34.5" cy="41" r="2.8" fill="#1F6FEB"/></svg>`,
  )}`;
}

/** The site's neutral "no photo" drawing. */
function noPhoto(muted: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="${muted}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="10" y="12" width="28" height="22" rx="6"/><circle cx="19" cy="23" r="2.5"/><circle cx="29" cy="23" r="2.5"/><path d="M24 12V7M17 34v6M31 34v6M6 21v6M42 21v6"/></svg>`,
  )}`;
}

/** The QR code on white with its quiet zone, in both themes (scanners). */
function qrImage(qr: QrPath): string {
  const n = qr.size + 4;
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ${n} ${n}" shape-rendering="crispEdges"><rect x="-2" y="-2" width="${n}" height="${n}" fill="#FFFFFF"/><path d="${qr.d}" fill="#0B0B0C"/></svg>`,
  )}`;
}

/** The score bar's width in the image. */
const BAR_WIDTH = 250;

/**
 * Pixel widths for the score bar (the renderer shares flex space
 * unreliably): each part as wide as its points' share, 3 px between parts,
 * each fill as wide as the points earned. Tested.
 */
export function barWidths(
  segments: Array<{ max: number; points: number }>,
  width: number,
): Array<{ part: number; fill: number }> {
  const total = segments.reduce((sum, s) => sum + s.max, 0);
  const room = width - 3 * segments.length;
  if (total <= 0 || room <= 0) return [];
  return segments.map((s) => {
    const part = Math.floor((room * s.max) / total);
    return { part, fill: Math.round((part * s.points) / s.max) };
  });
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
  theme = "light",
}: {
  card: IdCard;
  qr: QrPath;
  /** The photo as a data URL (cardPhoto), only when its licence allows. */
  photo: string | null;
  /** "robotheca.org/robots/so-101". */
  shownUrl: string;
  theme?: IdImageTheme;
}) {
  const C = PALETTES[theme];
  const facts = card.facts.slice(0, 6);
  const rule = `1px solid ${C.border}`;
  return (
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        background: C.paper,
        padding: 26,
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
        {/* The head: Robot ID and its number, Robotheca in the corner. */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "12px 26px",
            borderBottom: rule,
            fontSize: 23,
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
            <img src={logo(C.ink, C.panel)} alt="" width={28} height={28} />
            <span style={{ marginLeft: 8 }}>Robotheca</span>
          </div>
        </div>

        <div style={{ display: "flex", flex: 1, padding: "22px 26px 20px" }}>
          {/* The photo, tall: the plate never carries the logo. */}
          <div
            style={{
              display: "flex",
              width: 400,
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
                style={{ maxWidth: 376, maxHeight: 316, objectFit: "contain" }}
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- ImageResponse needs <img>
              <img src={noPhoto(C.muted)} alt="" width={110} height={110} />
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
                fontSize: card.name.length > 24 ? 40 : 50,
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
                fontSize: 20,
                lineHeight: 1.35,
                color: C.text2,
                lineClamp: 2,
              }}
            >
              {card.summary}
            </div>

            {/* The facts held, on one ruled line. */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                marginTop: 14,
                borderTop: rule,
                borderBottom: rule,
                padding: "8px 0",
              }}
            >
              {facts.map((f) => (
                <div
                  key={f.term}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    marginRight: 34,
                  }}
                >
                  <span style={{ fontSize: 16, color: C.muted }}>{f.term}</span>
                  <span style={{ fontSize: 24, fontWeight: 700 }}>
                    {f.value}
                  </span>
                </div>
              ))}
            </div>

            {/* Buildability and licence, side by side. */}
            <div style={{ display: "flex", marginTop: "auto", paddingTop: 16 }}>
              {card.score && (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    width: 250,
                    marginRight: 28,
                  }}
                >
                  <span style={{ fontSize: 16, color: C.muted }}>
                    Buildability
                  </span>
                  <div style={{ display: "flex", alignItems: "baseline" }}>
                    <span style={{ fontSize: 40, fontWeight: 800 }}>
                      {card.score.total}
                    </span>
                    <span style={{ fontSize: 20, color: C.muted }}>/100</span>
                  </div>
                  {card.score.segments.length > 0 && (
                    <div style={{ display: "flex", marginTop: 4 }}>
                      {barWidths(card.score.segments, BAR_WIDTH).map((w, i) => (
                        <div
                          key={i}
                          style={{
                            display: "flex",
                            width: w.part,
                            height: 8,
                            marginRight: 3,
                            background: C.border,
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              width: w.fill,
                              height: 8,
                              background: C.accent,
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                  <span style={{ marginTop: 6, fontSize: 19, fontWeight: 700 }}>
                    {card.score.label}
                  </span>
                </div>
              )}
              <div
                style={{ display: "flex", flexDirection: "column", flex: 1 }}
              >
                <span style={{ fontSize: 16, color: C.muted }}>Licence</span>
                <span style={{ fontSize: 22, fontWeight: 700 }}>
                  {card.licence.stated ??
                    (card.licence.same
                      ? card.licence.hardware
                      : `${card.licence.hardware} (hardware)`)}
                </span>
                {/* Off GitHub, one licence: the seal says whose words. */}
                {!card.licence.stated && (
                  <span style={{ fontSize: 19, color: C.text2 }}>
                    {card.licence.same
                      ? "hardware and software"
                      : `${card.licence.software} (software)`}
                  </span>
                )}
                <div style={{ display: "flex", marginTop: 6, fontSize: 19 }}>
                  <span style={{ color: C.muted }}>Commercial use:&nbsp;</span>
                  <span
                    style={{
                      fontWeight: 700,
                      color:
                        card.commercialUse === "Allowed"
                          ? C.success
                          : C.warning,
                    }}
                  >
                    {card.commercialUse}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* The seal, the address and the QR code to it. */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "10px 26px",
            borderTop: rule,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 19, fontWeight: 700 }}>{card.seal}</span>
            <span style={{ marginTop: 2, fontSize: 19, color: C.link }}>
              {shownUrl}
            </span>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse needs <img> */}
          <img src={qrImage(qr)} alt="" width={92} height={92} />
        </div>
      </div>
    </div>
  );
}
