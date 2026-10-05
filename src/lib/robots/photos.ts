// Which repository files may be shown as a robot's photo: raster images only.
// SVG is never one (it can carry scripts); next.config.ts also keeps the
// image optimizer from serving SVG, even under another extension
// (docs/SECURITY.md §1.4).

const PHOTO = /\.(jpe?g|png|webp|gif)$/i;

export function isPhotoPath(path: string): boolean {
  return PHOTO.test(path) && !/\.svgz?$/i.test(path);
}
