import QRCode from "qrcode";

// A QR code as an SVG path, for the Robot ID card (brief 4): the squares
// only, drawn by the card in the site's own colours, so the same code
// serves the page (real SVG, beside a text link) and the share image. The
// qrcode library (MIT) encodes; medium error correction, which survives a
// printed card's small scratches.

export interface QrPath {
  /** Modules per side, the quiet zone not included. */
  size: number;
  /** One "M x y h1 v1 h-1 z" per dark module, in module units. */
  d: string;
}

export function qrPath(text: string): QrPath {
  const qr = QRCode.create(text, { errorCorrectionLevel: "M" });
  const { size, data } = qr.modules;
  const parts: string[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (data[y * size + x]) parts.push(`M${x} ${y}h1v1h-1z`);
    }
  }
  return { size, d: parts.join("") };
}
