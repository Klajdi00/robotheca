// What "View in your room" can use on this device, without loading any 3D
// code: Quick Look (iPhone, iPad) or WebXR AR (Chrome on Android).

export type ArSupport = "quicklook" | "webxr" | "none";

/** iPhone and iPad: Safari opens a USDZ link marked rel="ar" in Quick Look. */
export function quickLookSupported(): boolean {
  const a = document.createElement("a");
  return Boolean(a.relList?.supports?.("ar"));
}

function xrSystem(): XRSystem | undefined {
  return (navigator as Navigator & { xr?: XRSystem }).xr;
}

export async function arSupport(): Promise<ArSupport> {
  if (quickLookSupported()) return "quicklook";
  const xr = xrSystem();
  if (!xr) return "none";
  try {
    return (await xr.isSessionSupported("immersive-ar")) ? "webxr" : "none";
  } catch {
    return "none";
  }
}

/**
 * Starts the AR session. Called straight from the tap: browsers only allow
 * it while the tap is fresh, so the 3D code loads after.
 */
export function requestArSession(overlay: HTMLElement): Promise<XRSession> {
  const xr = xrSystem();
  if (!xr) return Promise.reject(new Error("WebXR is not available"));
  return xr.requestSession("immersive-ar", {
    requiredFeatures: ["hit-test"],
    optionalFeatures: ["dom-overlay"],
    domOverlay: { root: overlay },
  } as XRSessionInit);
}
