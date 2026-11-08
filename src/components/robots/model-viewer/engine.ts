import {
  Box3,
  Color,
  DirectionalLight,
  GridHelper,
  HemisphereLight,
  Matrix3,
  type Material,
  type Mesh,
  MeshStandardMaterial,
  MOUSE,
  type Object3D,
  PerspectiveCamera,
  Quaternion,
  Raycaster,
  Scene,
  Sphere,
  TOUCH,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import type { ViewerModel } from "@/lib/model/viewer";
import { download, ViewerError } from "./download";
import { orbitKey } from "./orbit-keys";

// The 3D viewer: loaded only after the visitor asks for it. Shows the stored
// preview (option B) or the original files from GitHub (option A).

export type Tool = "rotate" | "pan" | "zoom";

export interface ViewerPart {
  /** URDF link name, or the file path of a printable part. */
  key: string;
  label: string;
  /** Repository paths of the part's mesh files. */
  meshes: string[];
}

/** A URDF joint the visitor can move, within the limits the URDF gives. */
export interface ViewerJoint {
  name: string;
  type: "revolute" | "continuous" | "prismatic";
  /** Radians (metres for prismatic joints); continuous joints: ±π. */
  lower: number;
  upper: number;
  /** The link it moves (a part key). */
  link: string;
}

export interface Viewer {
  setTool(tool: Tool): void;
  /** 0 = assembled, 1 = fully exploded. */
  setExplode(amount: number): void;
  /** Radians, or metres for a prismatic joint; kept within its limits. */
  setJoint(name: string, value: number): void;
  setHidden(key: string, hidden: boolean): void;
  select(key: string | null): void;
  reset(): void;
  dispose(): void;
}

export interface ViewerCallbacks {
  onProgress(loaded: number, total: number): void;
  onSelect(key: string | null): void;
}

const MAX_PREVIEW_BYTES = 64 * 1024 * 1024;
const DEFAULT_COLOR = new Color(0.79, 0.83, 0.88);
const HIGHLIGHT = new Color(0x4d94ff);
const NO_GLOW = new Color(0);
const EXPLODE_SPREAD = 0.9;

interface Part extends ViewerPart {
  node: Object3D;
  own: Mesh[];
}

const isMesh = (o: Object3D): o is Mesh => (o as Mesh).isMesh === true;

/** The link (or printable part) a scene object belongs to. */
function ownerKey(object: Object3D | null): string | null {
  for (let o = object; o; o = o.parent) {
    const { link, part } = o.userData as { link?: unknown; part?: unknown };
    if (typeof link === "string") return link;
    if (typeof part === "string") return part;
  }
  return null;
}

function ownerNode(object: Object3D): Object3D | null {
  for (let o: Object3D | null = object; o; o = o.parent) {
    const { link, part } = o.userData as { link?: unknown; part?: unknown };
    if (typeof link === "string" || typeof part === "string") return o;
  }
  return null;
}

export async function createViewer(
  host: HTMLElement,
  model: ViewerModel,
  callbacks: ViewerCallbacks,
  signal: AbortSignal,
): Promise<{
  viewer: Viewer;
  parts: ViewerPart[];
  joints: ViewerJoint[];
  failed: string[];
}> {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    throw new ViewerError("webgl", "WebGL is not available");
  }

  try {
    return await build(host, renderer, model, callbacks, signal);
  } catch (e) {
    renderer.dispose();
    renderer.forceContextLoss();
    throw e;
  }
}

async function build(
  host: HTMLElement,
  renderer: WebGLRenderer,
  model: ViewerModel,
  callbacks: ViewerCallbacks,
  signal: AbortSignal,
) {
  // 1. Download and read the model.
  let loaded = 0;
  const total =
    model.mode === "preview" ? (model.previewBytes ?? 0) : model.originalBytes;
  const onBytes = (n: number) => {
    loaded += n;
    callbacks.onProgress(Math.min(loaded, total), total);
  };

  let root: Object3D;
  let failed: string[] = [];
  if (model.mode === "preview" && model.previewUrl) {
    const bytes = await download(model.previewUrl, {
      signal,
      maxBytes: MAX_PREVIEW_BYTES,
      onBytes,
    });
    try {
      const gltf = await new GLTFLoader()
        .setMeshoptDecoder(MeshoptDecoder)
        .parseAsync(bytes.buffer, "");
      root = gltf.scene;
    } catch {
      throw new ViewerError("file", "The 3D preview could not be read");
    }
  } else if (model.mode === "originals") {
    const { loadOriginals } = await import("./originals");
    ({ root, failed } = await loadOriginals(model, signal, onBytes));
  } else {
    throw new ViewerError("too-large", "The original files are too large");
  }
  if (signal.aborted) throw new DOMException("Aborted", "AbortError");

  // 2. One material per mesh (so one part can be highlighted), flat shaded:
  // the meshes carry no normals.
  const parts = new Map<string, Part>();
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (!isMesh(o)) return;
    const old = o.material as Material & { color?: Color; opacity?: number };
    const opacity = old.opacity ?? 1;
    const color = old.color?.clone() ?? DEFAULT_COLOR.clone();
    o.userData.color = color.clone();
    o.material = new MeshStandardMaterial({
      color,
      roughness: 0.7,
      metalness: 0,
      flatShading: true,
      transparent: opacity < 1,
      opacity,
    });
    old.dispose();

    const key = ownerKey(o);
    const node = ownerNode(o);
    if (!key || !node) return;
    let part = parts.get(key);
    // Printable parts are named by their file (three.js strips dots from
    // node names, so read the path).
    const file = node.userData.part as unknown;
    if (!part) {
      part = {
        key,
        label: typeof file === "string" ? file.split("/").pop()! : key,
        meshes: [],
        node,
        own: [],
      };
      parts.set(key, part);
    }
    part.own.push(o);
    const path = o.userData.mesh ?? file;
    if (typeof path === "string" && !part.meshes.includes(path)) {
      part.meshes.push(path);
    }
  });
  if (parts.size === 0) {
    throw new ViewerError("file", "The model has no parts");
  }

  // 3. Printable parts (no URDF) are laid out side by side on the ground.
  if (model.kind === "PARTS") layOut([...parts.values()]);
  root.updateMatrixWorld(true);

  // 4. Scene, camera, lights, controls.
  const scene = new Scene();
  scene.add(root);
  const box = new Box3().setFromObject(root);
  const sphere = box.getBoundingSphere(new Sphere());
  const radius = sphere.radius || 1;
  const camera = new PerspectiveCamera(40, 1, radius / 100, radius * 100);
  scene.add(camera);
  scene.add(new HemisphereLight(0xdfe8f5, 0x1a2638, 2.2));
  const headlight = new DirectionalLight(0xffffff, 2.2);
  headlight.position.set(0.4, 1, 0.6);
  camera.add(headlight);
  camera.add(headlight.target);
  headlight.target.position.set(0, 0, -1);

  const grid = new GridHelper(radius * 6, 24, 0x2a3b55, 0x1e2c42);
  const centre = box.getCenter(new Vector3());
  grid.position.set(centre.x, box.min.y, centre.z);
  scene.add(grid);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const canvas = renderer.domElement;
  canvas.style.display = "block";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.setAttribute("aria-hidden", "true");
  host.appendChild(canvas);

  const controls = new OrbitControls(camera, canvas);
  controls.minDistance = radius * 0.05;
  controls.maxDistance = radius * 20;

  // Fit the bounding sphere in the narrower of the two fields of view.
  const home = () => {
    const vertical = (camera.fov * Math.PI) / 180;
    const horizontal = 2 * Math.atan(Math.tan(vertical / 2) * camera.aspect);
    const dist = (radius / Math.sin(Math.min(vertical, horizontal) / 2)) * 0.9;
    camera.position
      .copy(sphere.center)
      .add(new Vector3(1, 0.65, 1.25).normalize().multiplyScalar(dist));
    controls.target.copy(sphere.center);
    controls.update();
  };

  let frame = 0;
  const render = () => {
    frame = 0;
    renderer.render(scene, camera);
  };
  const requestRender = () => {
    if (!frame) frame = requestAnimationFrame(render);
  };
  controls.addEventListener("change", requestRender);

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    requestRender();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  home();

  // 5. Exploded view: each link moves away from the model's centre, along
  // the line from the centre to its own meshes; children follow their parent.
  // A prismatic joint's shift is added to the position the explode sets.
  const shifts = new Map<Object3D, Vector3>();
  const explodeLinks =
    model.kind === "URDF"
      ? explodePlan([...parts.values()], sphere.center, shifts)
      : [];
  let explode = 0;
  let animation = 0;
  const applyExplode = (amount: number) => {
    explode = amount;
    for (const link of explodeLinks) link.apply(amount);
    requestRender();
  };

  // 5b. Joints, from the URDF's own types, axes and limits (nothing made
  // up: a joint without them is not offered).
  const joints =
    model.kind === "URDF"
      ? movableJoints(root, shifts, () => applyExplode(explode))
      : [];

  // 6. Selection, hiding.
  let selected: string | null = null;
  const highlight = (key: string | null, on: boolean) => {
    if (!key) return;
    for (const mesh of parts.get(key)?.own ?? []) {
      const material = mesh.material as MeshStandardMaterial;
      const base = mesh.userData.color as Color;
      material.color.copy(base);
      if (on) material.color.lerp(HIGHLIGHT, 0.7);
      material.emissive.copy(on ? HIGHLIGHT : NO_GLOW);
      material.emissiveIntensity = on ? 0.25 : 0;
    }
  };
  const select = (key: string | null, notify = true) => {
    const next = key && parts.has(key) ? key : null;
    highlight(selected, false);
    selected = next;
    highlight(selected, true);
    requestRender();
    if (notify) callbacks.onSelect(selected);
  };

  const raycaster = new Raycaster();
  const down = new Vector2();
  const visible = (o: Object3D) => {
    for (let p: Object3D | null = o; p; p = p.parent)
      if (!p.visible) return false;
    return true;
  };
  const onPointerDown = (e: PointerEvent) => down.set(e.clientX, e.clientY);
  const onPointerUp = (e: PointerEvent) => {
    if (
      e.button !== 0 ||
      down.distanceTo(new Vector2(e.clientX, e.clientY)) > 5
    )
      return;
    const rect = canvas.getBoundingClientRect();
    raycaster.setFromCamera(
      new Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1,
      ),
      camera,
    );
    const hit = raycaster
      .intersectObject(root, true)
      .find((h) => isMesh(h.object) && visible(h.object));
    select(hit ? ownerKey(hit.object) : null);
  };
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointerup", onPointerUp);

  // 7. Keyboard on the focusable view: arrows rotate, Shift + arrows pan,
  // + and − zoom, Escape clears the selection.
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") select(null);
    else orbitKey(e, camera, controls);
  };
  host.addEventListener("keydown", onKeyDown);

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  const viewer: Viewer = {
    setTool(tool) {
      controls.mouseButtons.LEFT =
        tool === "pan"
          ? MOUSE.PAN
          : tool === "zoom"
            ? MOUSE.DOLLY
            : MOUSE.ROTATE;
      controls.touches.ONE = tool === "pan" ? TOUCH.PAN : TOUCH.ROTATE;
    },
    setExplode(amount) {
      cancelAnimationFrame(animation);
      const from = explode;
      if (reduceMotion || from === amount) {
        applyExplode(amount);
        return;
      }
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / 300);
        applyExplode(from + (amount - from) * (1 - (1 - t) ** 3));
        if (t < 1) animation = requestAnimationFrame(tick);
      };
      animation = requestAnimationFrame(tick);
    },
    setJoint(name, value) {
      joints.find((j) => j.joint.name === name)?.set(value);
      requestRender();
    },
    setHidden(key, hidden) {
      for (const mesh of parts.get(key)?.own ?? []) mesh.visible = !hidden;
      if (hidden && selected === key) select(null);
      requestRender();
    },
    select(key) {
      select(key);
    },
    reset() {
      cancelAnimationFrame(animation);
      for (const j of joints) j.set(0);
      applyExplode(0);
      for (const part of parts.values())
        for (const mesh of part.own) mesh.visible = true;
      select(null, false);
      viewer.setTool("rotate");
      home();
    },
    dispose() {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(animation);
      observer.disconnect();
      controls.dispose();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointerup", onPointerUp);
      host.removeEventListener("keydown", onKeyDown);
      scene.traverse((o) => {
        if (isMesh(o)) {
          o.geometry.dispose();
          (o.material as Material).dispose();
        }
      });
      grid.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };

  return {
    viewer,
    parts: [...parts.values()].map(({ key, label, meshes }) => ({
      key,
      label,
      meshes,
    })),
    joints: joints.map((j) => j.joint),
    failed,
  };
}

const MOVABLE = new Set(["revolute", "continuous", "prismatic"]);

/**
 * The model's movable joints, each with a setter. A stored preview keeps
 * each joint on its child link's node (extras: joint, jointType, axis,
 * lower, upper; converter 2); the original files keep urdf-loader's joint
 * objects. Revolute and prismatic joints need their limits; continuous
 * joints turn a full circle.
 */
function movableJoints(
  root: Object3D,
  shifts: Map<Object3D, Vector3>,
  reapplyExplode: () => void,
): Array<{ joint: ViewerJoint; set(value: number): void }> {
  const found: Array<{ joint: ViewerJoint; set(value: number): void }> = [];
  const range = (type: string, lower: unknown, upper: unknown) =>
    type === "continuous"
      ? { lower: -Math.PI, upper: Math.PI }
      : typeof lower === "number" &&
          typeof upper === "number" &&
          Number.isFinite(lower) &&
          Number.isFinite(upper) &&
          lower < upper
        ? { lower, upper }
        : null;
  const clamp = (v: number, r: { lower: number; upper: number }) =>
    Math.min(r.upper, Math.max(r.lower, v));

  root.traverse((o) => {
    // Original files: urdf-loader's joint, parent of the link it moves.
    const urdfJoint = o as Object3D & {
      isURDFJoint?: boolean;
      jointType?: string;
      limit?: { lower: number; upper: number };
      setJointValue?: (value: number) => boolean;
    };
    if (urdfJoint.isURDFJoint && urdfJoint.setJointValue) {
      const type = urdfJoint.jointType ?? "fixed";
      const r = MOVABLE.has(type)
        ? range(type, urdfJoint.limit?.lower, urdfJoint.limit?.upper)
        : null;
      const link = urdfJoint.children.find(
        (c) => typeof c.userData.link === "string",
      );
      if (!r || !link) return;
      found.push({
        joint: {
          name: o.name,
          type: type as ViewerJoint["type"],
          ...r,
          link: link.userData.link as string,
        },
        set: (v) => void urdfJoint.setJointValue!(clamp(v, r)),
      });
      return;
    }

    // Stored preview: the joint on its child link's node.
    const { joint, jointType, axis, lower, upper, link } = o.userData as {
      joint?: unknown;
      jointType?: unknown;
      axis?: unknown;
      lower?: unknown;
      upper?: unknown;
      link?: unknown;
    };
    if (
      typeof joint !== "string" ||
      typeof link !== "string" ||
      typeof jointType !== "string" ||
      !MOVABLE.has(jointType) ||
      !Array.isArray(axis) ||
      axis.length !== 3 ||
      !axis.every((n) => typeof n === "number" && Number.isFinite(n))
    )
      return;
    const r = range(jointType, lower, upper);
    if (!r) return;
    const along = new Vector3(...(axis as [number, number, number]));
    const restQuaternion = o.quaternion.clone();
    const restPosition = o.position.clone();
    const turn = new Quaternion();
    found.push({
      joint: {
        name: joint,
        type: jointType as ViewerJoint["type"],
        ...r,
        link,
      },
      set(v) {
        const value = clamp(v, r);
        if (jointType === "prismatic") {
          const shift = along
            .clone()
            .applyQuaternion(restQuaternion)
            .multiplyScalar(value);
          shifts.set(o, shift);
          o.position.copy(restPosition).add(shift);
          reapplyExplode();
        } else {
          o.quaternion
            .copy(restQuaternion)
            .multiply(turn.setFromAxisAngle(along, value));
        }
      },
    });
  });
  return found;
}

/** Place printable parts side by side on the ground, in rows, in file order. */
function layOut(parts: Part[]) {
  const boxes = parts.map((p) => {
    p.node.updateWorldMatrix(true, true);
    return new Box3().setFromObject(p.node);
  });
  const sizes = boxes.map((b) => b.getSize(new Vector3()));
  const gap =
    (sizes.reduce((sum, s) => sum + Math.max(s.x, s.z), 0) / sizes.length) *
      0.3 || 1;
  const area = sizes.reduce((sum, s) => sum + (s.x + gap) * (s.z + gap), 0);
  const rowWidth = Math.max(Math.sqrt(area) * 1.3, ...sizes.map((s) => s.x));
  let x = 0;
  let z = 0;
  let rowDepth = 0;
  parts.forEach((part, i) => {
    const size = sizes[i];
    if (x > 0 && x + size.x > rowWidth) {
      x = 0;
      z += rowDepth + gap;
      rowDepth = 0;
    }
    const target = new Vector3(x + size.x / 2, size.y / 2, z + size.z / 2);
    x += size.x + gap;
    rowDepth = Math.max(rowDepth, size.z);

    const node = part.node;
    const centre = boxes[i].getCenter(new Vector3());
    const world = node.getWorldPosition(new Vector3()).add(target.sub(centre));
    node.position.copy(node.parent ? node.parent.worldToLocal(world) : world);
    node.updateWorldMatrix(false, true);
  });
}

/** For each link: how to move it for an explode amount (0 to 1). */
function explodePlan(
  parts: Part[],
  centre: Vector3,
  shifts: ReadonlyMap<Object3D, Vector3>,
) {
  const byNode = new Map(parts.map((p) => [p.node, p]));
  const direction = new Map<Object3D, Vector3>();
  const plan: Array<{ apply(distance: number): void }> = [];

  // Parents before children.
  const depth = (o: Object3D) => {
    let n = 0;
    for (let p = o.parent; p; p = p.parent) n++;
    return n;
  };
  const ordered = parts.slice().sort((a, b) => depth(a.node) - depth(b.node));
  for (const part of ordered) {
    let parentPart: Part | undefined;
    for (let o = part.node.parent; o; o = o.parent) {
      parentPart = byNode.get(o);
      if (parentPart) break;
    }
    const own = new Box3();
    for (const mesh of part.own) own.expandByObject(mesh);
    const parentDir = parentPart
      ? (direction.get(parentPart.node) ?? new Vector3())
      : new Vector3();
    const dir = own.isEmpty()
      ? parentDir.clone()
      : own.getCenter(new Vector3()).sub(centre).multiplyScalar(EXPLODE_SPREAD);
    direction.set(part.node, dir);

    const node = part.node;
    if (!node.parent) continue;
    const rest = node.position.clone();
    const toLocal = new Matrix3()
      .setFromMatrix4(node.parent.matrixWorld)
      .invert();
    const relative = dir.clone().sub(parentDir);
    plan.push({
      apply(amount: number) {
        node.position
          .copy(rest)
          .add(relative.clone().multiplyScalar(amount).applyMatrix3(toLocal));
        const shift = shifts.get(node);
        if (shift) node.position.add(shift);
      },
    });
  }
  return plan;
}
