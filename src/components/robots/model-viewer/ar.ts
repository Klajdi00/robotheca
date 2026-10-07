import {
  Box3,
  DirectionalLight,
  Group,
  HemisphereLight,
  type Material,
  type Mesh,
  MeshStandardMaterial,
  type Object3D,
  PerspectiveCamera,
  RingGeometry,
  MeshBasicMaterial,
  Mesh as ThreeMesh,
  Scene,
  Vector3,
  WebGLRenderer,
} from "three";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { download, ViewerError } from "./download";

// "View in your room" (Phase 8): the stored preview at real size, on a
// phone. iPhone: Quick Look opens a USDZ made here from the preview.
// Android: a WebXR session in Chrome places it on a surface the camera
// finds. No other service is involved; nothing leaves the phone.

const MAX_PREVIEW_BYTES = 64 * 1024 * 1024;

/** The preview at real size, standing on y = 0, centred; and its size (m). */
export async function loadArModel(
  previewUrl: string,
  metresPerUnit: number,
  signal: AbortSignal,
): Promise<{ model: Group; size: [number, number, number] }> {
  const bytes = await download(previewUrl, {
    signal,
    maxBytes: MAX_PREVIEW_BYTES,
    onBytes: () => {},
  });
  let root: Object3D;
  try {
    const gltf = await new GLTFLoader()
      .setMeshoptDecoder(MeshoptDecoder)
      .parseAsync(bytes.buffer, "");
    root = gltf.scene;
  } catch {
    throw new ViewerError("file", "The 3D preview could not be read");
  }
  // The viewer's look: one matt material per mesh, normals for shading.
  root.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    const old = mesh.material as Material & {
      color?: MeshStandardMaterial["color"];
    };
    mesh.material = new MeshStandardMaterial({
      color: old.color?.clone() ?? 0xc9d4e0,
      roughness: 0.7,
      metalness: 0,
    });
    old.dispose();
    if (!mesh.geometry.attributes.normal) mesh.geometry.computeVertexNormals();
  });
  const model = new Group();
  model.name = "robot";
  const scaled = new Group();
  scaled.scale.setScalar(metresPerUnit);
  scaled.add(root);
  model.add(scaled);
  model.updateMatrixWorld(true);
  const box = new Box3().setFromObject(model);
  const centre = box.getCenter(new Vector3());
  scaled.position.set(-centre.x, -box.min.y, -centre.z);
  model.updateMatrixWorld(true);
  const size = box.getSize(new Vector3());
  return { model, size: [size.x, size.y, size.z] };
}

export async function openQuickLook(model: Group, name: string) {
  const { USDZExporter } =
    await import("three/addons/exporters/USDZExporter.js");
  const scene = new Scene();
  scene.add(model);
  const usdz = await new USDZExporter().parseAsync(scene, {
    quickLookCompatible: true,
  });
  const url = URL.createObjectURL(
    new Blob([usdz], { type: "model/vnd.usdz+zip" }),
  );
  // Quick Look needs an image inside the link. Real size: no scaling.
  const a = document.createElement("a");
  a.rel = "ar";
  a.href = `${url}#allowsContentScaling=0`;
  a.download = `${name}.usdz`;
  a.appendChild(document.createElement("img"));
  a.dataset.arModel = "usdz";
  document.body.appendChild(a);
  a.click();
  // Quick Look reads the file after the click; give it time before freeing.
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 60_000);
}

/**
 * Android (Chrome): the camera view with the robot. A ring shows where the
 * camera finds a surface; a tap places the robot there (tap again to move
 * it). The session is started by the tap (ar-support.ts).
 */
export async function startWebXr(
  session: XRSession,
  model: Group,
  onPlaced: () => void,
  onEnd: () => void,
): Promise<() => void> {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    throw new ViewerError("webgl", "WebGL is not available");
  }
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.xr.enabled = true;
  renderer.xr.setReferenceSpaceType("local");

  await renderer.xr.setSession(session);

  const scene = new Scene();
  scene.add(new HemisphereLight(0xffffff, 0x445566, 2.4));
  const sun = new DirectionalLight(0xffffff, 1.6);
  sun.position.set(0.5, 1, 0.4);
  scene.add(sun);
  const camera = new PerspectiveCamera();
  const reticle = new ThreeMesh(
    new RingGeometry(0.06, 0.08, 32).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({ color: 0xffffff }),
  );
  reticle.matrixAutoUpdate = false;
  reticle.visible = false;
  scene.add(reticle);
  model.visible = false;
  scene.add(model);

  const viewer = await session.requestReferenceSpace("viewer");
  const hits = await session.requestHitTestSource!({ space: viewer });
  const onSelect = () => {
    if (!reticle.visible) return;
    model.position.setFromMatrixPosition(reticle.matrix);
    model.visible = true;
    onPlaced();
  };
  session.addEventListener("select", onSelect);

  renderer.setAnimationLoop((_time, frame) => {
    const space = renderer.xr.getReferenceSpace();
    const hit = frame && space ? frame.getHitTestResults(hits!)[0] : undefined;
    const pose = hit && space ? hit.getPose(space) : undefined;
    reticle.visible = Boolean(pose);
    if (pose) reticle.matrix.fromArray(pose.transform.matrix);
    renderer.render(scene, camera);
  });

  let ended = false;
  const cleanup = () => {
    if (ended) return;
    ended = true;
    renderer.setAnimationLoop(null);
    hits?.cancel();
    session.removeEventListener("select", onSelect);
    renderer.dispose();
    onEnd();
  };
  session.addEventListener("end", cleanup);
  return () => {
    void session.end().catch(() => cleanup());
  };
}
