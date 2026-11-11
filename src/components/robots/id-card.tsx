import { LogoMark } from "@/components/brand/logo";
import { NoPhoto, RobotImage } from "@/components/robots/robot-photo";
import type { IdCard } from "@/lib/robots/id-card";
import type { QrPath } from "@/lib/qr";

// The Robot ID card's front on a robot page (track C, brief 4): real text,
// in Robotheca's own look (docs/DESIGN.md: Archivo, a panel with hairline
// rows, the site's colours), not the mockup's. The photo only when its
// licence allows it (the page's rule), the logo in the corner and never
// on the photo, a fact we don't hold left out (src/lib/robots/id-card.ts).
// The QR code leads to the robot's page, with the address beside it as a
// link for anyone who cannot scan it.

export function RobotIdCard({
  card,
  qr,
  url,
  withheldMessage,
}: {
  card: IdCard;
  qr: QrPath;
  /** The page's full address (https://robotheca.org/robots/…). */
  url: string;
  /** No photo shown: why, as the page says it ("Photo on GitHub"). */
  withheldMessage?: string;
}) {
  const shown = url.replace(/^https?:\/\//, "");
  return (
    <section
      aria-labelledby="id-card-title"
      className="rounded-card border border-border-strong bg-panel"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5 sm:px-5">
        <h2
          id="id-card-title"
          className="flex flex-wrap items-baseline gap-x-2.5 text-[15px] font-extrabold"
        >
          Robot ID
          {card.rbt && (
            <span className="text-[15px] font-bold text-text-2 tabular-nums">
              {card.rbt}
            </span>
          )}
        </h2>
        <span className="flex items-center gap-1.5 text-[13px] font-bold text-text-2">
          <LogoMark size={20} />
          Robotheca
        </span>
      </div>

      <div className="grid gap-4 p-4 sm:grid-cols-[minmax(0,200px)_minmax(0,1fr)] sm:gap-5 sm:p-5">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[6px] bg-image-bg">
          {card.photo ? (
            <RobotImage
              src={card.photo.src}
              alt=""
              sizes="(max-width: 640px) 90vw, 200px"
              fit="contain"
              render={card.photo.render}
            />
          ) : (
            <NoPhoto className="absolute inset-0" message={withheldMessage} />
          )}
        </div>

        <div className="min-w-0">
          <p className="text-[22px] leading-tight font-extrabold tracking-[-0.01em] [overflow-wrap:anywhere]">
            {card.name}
          </p>
          <p className="mt-1 text-[14px] leading-normal text-text-2">
            {card.summary}
          </p>
          <dl className="mt-3 grid grid-cols-2 gap-x-5 border-t border-border sm:grid-cols-3">
            {card.facts.map((f) => (
              <div key={f.term} className="border-b border-border py-1.5">
                <dt className="text-[12px] text-muted">{f.term}</dt>
                <dd className="text-[15px] font-semibold">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="grid gap-x-5 gap-y-2 border-t border-border px-4 py-3 text-[14px] sm:grid-cols-2 sm:px-5">
        <p>
          <span className="text-muted">Licence: </span>
          {card.licence.stated ? (
            <span className="font-semibold">{card.licence.stated}</span>
          ) : card.licence.same ? (
            <span className="font-semibold">
              {card.licence.hardware}, hardware and software
            </span>
          ) : (
            <span className="font-semibold">
              {card.licence.hardware} (hardware), {card.licence.software}{" "}
              (software)
            </span>
          )}
          <span className="block">
            <span className="text-muted">Commercial use: </span>
            <span
              className={
                card.commercialUse === "Allowed"
                  ? "font-semibold text-success"
                  : "font-semibold text-warning"
              }
            >
              {card.commercialUse}
            </span>
          </span>
        </p>
        {card.score && (
          <div>
            <p>
              <span className="text-muted">Buildability: </span>
              <span className="font-semibold tabular-nums">
                {card.score.total}/100
              </span>
              <span className="font-semibold">, {card.score.label}</span>
            </p>
            {/* The site's bar: one part per counted measure. */}
            {card.score.segments.length > 0 && (
              <span
                aria-hidden="true"
                className="mt-1.5 flex h-[5px] gap-[3px]"
              >
                {card.score.segments.map((s, i) => (
                  <span
                    key={i}
                    className="relative block bg-border"
                    style={{ flex: `${s.max} 1 0` }}
                  >
                    <span
                      className="absolute inset-y-0 left-0 bg-accent"
                      style={{ width: `${(100 * s.points) / s.max}%` }}
                    />
                  </span>
                ))}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="flex items-end justify-between gap-4 border-t border-border px-4 py-3 sm:px-5">
        <div className="min-w-0 text-[13px] text-text-2">
          <p className="font-semibold text-text">{card.seal}</p>
          <p className="mt-1">
            <a
              href={card.path}
              className="inline-flex min-h-11 items-center [overflow-wrap:anywhere] text-link underline underline-offset-4 hover:text-link-hover"
            >
              {shown}
            </a>
          </p>
        </div>
        {/* The QR code: the same address as the link beside it. */}
        <svg
          viewBox={`-2 -2 ${qr.size + 4} ${qr.size + 4}`}
          width={88}
          height={88}
          role="img"
          aria-label={`QR code to ${shown}`}
          className="shrink-0 rounded-[4px] bg-white"
          shapeRendering="crispEdges"
        >
          <path d={qr.d} fill="#0B0B0C" />
        </svg>
      </div>
    </section>
  );
}
