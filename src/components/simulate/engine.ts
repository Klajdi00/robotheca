import type { MainModule, MjModel } from "@mujoco/mujoco";
import {
  Box3,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CapsuleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  GridHelper,
  Group,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  Sphere,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import {
  type Control,
  jointForce,
  type ModelArrays,
  readControls,
} from "@/lib/simulate/control";
import { mjcfFiles } from "@/lib/simulate/mjcf";
import type { SimulationPlan } from "@/lib/simulate/plan";
import { assertNoDtd } from "@/lib/xml/no-dtd";
import {
  limiter,
  repoFetcher,
  ViewerError,
} from "../robots/model-viewer/download";
import { orbitKey } from "../robots/model-viewer/orbit-keys";

// "Try it in the browser": MuJoCo (Google DeepMind's WebAssembly build)
// runs the robot in the visitor's browser; three.js draws each geometry
// where MuJoCo puts it. Loaded only when the visitor starts it. The model
// is the creator's MuJoCo scene when it loads, else the URDF.

export interface Simulation {
  setTarget(index: number, value: number): void;
  setGravity(on: boolean): void;
  setContacts(on: boolean): void;
  setRunning(on: boolean): void;
  reset(): void;
  /** Light up what a joint moves (its body and those below); -1: none. */
  highlight(joint: number): void;
  dispose(): void;
}

export interface Loaded {
  simulation: Simulation;
  /** Which model runs, and why not the creator's scene when it was tried. */
  source: { kind: "mjcf" | "urdf"; path: string; fallback?: string };
  mode: "motors" | "joints";
  controls: Control[];
}

export interface SimulationCallbacks {
  onProgress(loaded: number, total: number): void;
  onStage(stage: "download" | "compile"): void;
}

const MAX_XML_BYTES = 2 * 1024 * 1024;
const MAX_CONTACTS = 200;
// mjtGeom values.
const PLANE = 0;
const SPHERE = 2;
const CAPSULE = 3;
const ELLIPSOID = 4;
const CYLINDER = 5;
const BOX = 6;
const MESH = 7;
const DEFAULT_COLOR = new Color(0.79, 0.83, 0.88);
const FLOOR_COLOR = new Color(0x132034);
/** What the slider in use moves: the site's accent, glowing a little. */
const HIGHLIGHT = new Color(0x1a6fe0);

class ModelError extends Error {}

/** MuJoCo's own words when it refuses a model. */
function mujocoMessage(e: unknown): string {
  const text = e instanceof Error ? e.message : String(e);
  return text.replace(/^MuJoCo Error:\s*/, "").slice(0, 300);
}

export async function createSimulation(
  host: HTMLElement,
  plan: SimulationPlan,
  callbacks: SimulationCallbacks,
  signal: AbortSignal,
): Promise<Loaded> {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    throw new ViewerError("webgl", "WebGL is not available");
  }
  try {
    const { default: loadMujoco } = await import("@mujoco/mujoco");
    const mujoco = await loadMujoco();
    if (signal.aborted) throw new DOMException("Aborted", "AbortError");
    return await build(host, renderer, mujoco, plan, callbacks, signal);
  } catch (e) {
    renderer.dispose();
    renderer.forceContextLoss();
    throw e;
  }
}

async function compile(
  mujoco: MainModule,
  plan: SimulationPlan,
  callbacks: SimulationCallbacks,
  signal: AbortSignal,
): Promise<{ model: MjModel; source: Loaded["source"] }> {
  let loaded = 0;
  let total = plan.urdf.bytes;
  const onBytes = (n: number) => {
    loaded += n;
    callbacks.onProgress(Math.min(loaded, total), total);
  };
  const queue = limiter(6);
  const decode = (bytes: Uint8Array) => new TextDecoder().decode(bytes);

  // 1. The creator's MuJoCo scene, when there is one.
  let fallback: string | undefined;
  if (plan.mjcf) {
    const fetchFile = repoFetcher(plan.repo, 0, plan.limit);
    const vfs = new mujoco.MjVFS();
    try {
      const texts = new Map<string, string>();
      const found = await mjcfFiles(
        plan.mjcf.path,
        plan.mjcf.files,
        async (f) => {
          const text = decode(
            await fetchFile(f.path, {
              signal,
              maxBytes: MAX_XML_BYTES,
              onBytes,
            }),
          );
          try {
            assertNoDtd(text);
          } catch {
            throw new ModelError(`${f.path} declares a DTD or entities`);
          }
          texts.set(f.name, text);
          return text;
        },
      );
      if (!found.ok)
        throw new ModelError(
          `it needs ${found.missing}, which isn't in the repository`,
        );
      if (!/<mujoco\b/.test(texts.get(plan.mjcf.path) ?? "")) {
        throw new ModelError("it isn't a MuJoCo model");
      }
      const bytes = found.assets.reduce((n, f) => n + f.size, 0);
      if (bytes > plan.limit) throw new ModelError("its files are too large");
      total = loaded + bytes;
      for (const [name, text] of texts) {
        vfs.addBuffer(name, new TextEncoder().encode(text));
      }
      await Promise.all(
        found.assets.map((f) =>
          queue(async () => {
            const data = await fetchFile(f.path, {
              signal,
              maxBytes: Math.ceil(f.size * 1.05) + 1024,
              onBytes,
            });
            vfs.addBuffer(f.name, data);
          }),
        ),
      );
      callbacks.onStage("compile");
      try {
        const model = mujoco.MjModel.from_xml_path(plan.mjcf.path, vfs);
        return { model, source: { kind: "mjcf", path: plan.mjcf.path } };
      } catch (e) {
        throw new ModelError(`MuJoCo refused it: ${mujocoMessage(e)}`);
      }
    } catch (e) {
      if (signal.aborted) throw e;
      if (e instanceof ModelError) fallback = e.message;
      else if (e instanceof ViewerError) {
        fallback =
          e.code === "too-large"
            ? "its files are too large"
            : "one of its files couldn't be downloaded";
      } else throw e;
    } finally {
      vfs.delete();
    }
    callbacks.onStage("download");
    loaded = 0;
    total = plan.urdf.bytes;
  }

  // 2. The URDF and its meshes. MuJoCo looks meshes up by file name.
  const fetchFile = repoFetcher(plan.repo, plan.urdf.bytes, plan.limit);
  const vfs = new mujoco.MjVFS();
  try {
    const [urdf, ...meshes] = plan.urdf.files;
    let text = decode(
      await fetchFile(urdf.path, { signal, maxBytes: MAX_XML_BYTES, onBytes }),
    );
    try {
      assertNoDtd(text);
    } catch {
      throw new ViewerError("file", "The URDF declares a DTD or entities");
    }
    // Keep the visual meshes (MuJoCo drops them by default).
    if (!/<mujoco\b/.test(text)) {
      text = text.replace(
        /<robot\b[^>]*>/,
        (open) => `${open}<mujoco><compiler discardvisual="false"/></mujoco>`,
      );
    }
    vfs.addBuffer("robot.urdf", new TextEncoder().encode(text));
    await Promise.all(
      meshes.map((f) =>
        queue(async () => {
          const data = await fetchFile(f.path, {
            signal,
            maxBytes: Math.ceil(f.size * 1.05) + 1024,
            onBytes,
          });
          const name = (f.ref ?? f.path).split(/[\\/]/).pop()!;
          vfs.addBuffer(name, data);
        }),
      ),
    );
    callbacks.onStage("compile");
    try {
      const model = mujoco.MjModel.from_xml_path("robot.urdf", vfs);
      return { model, source: { kind: "urdf", path: urdf.path, fallback } };
    } catch (e) {
      throw new ViewerError(
        "file",
        `MuJoCo couldn't read the URDF: ${mujocoMessage(e)}`,
      );
    }
  } finally {
    vfs.delete();
  }
}

function geometryOf(model: MjModel, g: number): BufferGeometry | null {
  const type = model.geom_type[g];
  const s = model.geom_size;
  switch (type) {
    case PLANE: {
      const geometry = new PlaneGeometry(
        2 * (s[3 * g] || 2),
        2 * (s[3 * g + 1] || 2),
      );
      return geometry;
    }
    case SPHERE:
      return new SphereGeometry(s[3 * g], 24, 16);
    case ELLIPSOID: {
      const geometry = new SphereGeometry(1, 24, 16);
      geometry.scale(s[3 * g], s[3 * g + 1], s[3 * g + 2]);
      return geometry;
    }
    case CAPSULE: {
      // MuJoCo's capsules and cylinders run along Z, three.js's along Y.
      const geometry = new CapsuleGeometry(s[3 * g], 2 * s[3 * g + 1], 8, 16);
      geometry.rotateX(Math.PI / 2);
      return geometry;
    }
    case CYLINDER: {
      const geometry = new CylinderGeometry(
        s[3 * g],
        s[3 * g],
        2 * s[3 * g + 1],
        24,
      );
      geometry.rotateX(Math.PI / 2);
      return geometry;
    }
    case BOX:
      return new BoxGeometry(2 * s[3 * g], 2 * s[3 * g + 1], 2 * s[3 * g + 2]);
    case MESH: {
      const mesh = model.geom_dataid[g];
      if (mesh < 0) return null;
      const v0 = model.mesh_vertadr[mesh];
      const nv = model.mesh_vertnum[mesh];
      const f0 = model.mesh_faceadr[mesh];
      const nf = model.mesh_facenum[mesh];
      const geometry = new BufferGeometry();
      geometry.setAttribute(
        "position",
        new BufferAttribute(
          Float32Array.from(model.mesh_vert.subarray(3 * v0, 3 * (v0 + nv))),
          3,
        ),
      );
      geometry.setIndex(
        new BufferAttribute(
          Uint32Array.from(model.mesh_face.subarray(3 * f0, 3 * (f0 + nf))),
          1,
        ),
      );
      geometry.computeVertexNormals();
      return geometry;
    }
    default:
      // Height fields and SDFs are not drawn.
      return null;
  }
}

async function build(
  host: HTMLElement,
  renderer: WebGLRenderer,
  mujoco: MainModule,
  plan: SimulationPlan,
  callbacks: SimulationCallbacks,
  signal: AbortSignal,
): Promise<Loaded> {
  const { model, source } = await compile(mujoco, plan, callbacks, signal);
  const data = new mujoco.MjData(model);
  const option = model.opt;
  if (model.nkey > 0) mujoco.mj_resetDataKeyframe(model, data, 0);
  mujoco.mj_forward(model, data);

  const arrays = Object.assign(model, {
    jointName: (i: number) => model.jnt(i).name,
    actuatorName: (i: number) => model.actuator(i).name,
  }) as unknown as ModelArrays;
  const { mode, controls } = readControls(arrays);
  const targets = controls.map((c) =>
    mode === "motors" && model.nkey > 0
      ? Math.min(c.max, Math.max(c.min, model.key_ctrl[c.index] ?? c.value))
      : mode === "joints"
        ? Math.min(c.max, Math.max(c.min, data.qpos[c.qposadr!]))
        : c.value,
  );
  const initialTargets = [...targets];
  for (const [i, c] of controls.entries()) c.value = targets[i];

  // Which geometries are drawn: MuJoCo's default groups (0–2). A URDF
  // brings visual and collision meshes: only the visual ones are drawn.
  const groups = model.geom_group;
  const visualOnly = (g: number) =>
    model.geom_contype[g] === 0 && model.geom_conaffinity[g] === 0;
  let anyVisual = false;
  for (let g = 0; g < model.ngeom; g++)
    if (visualOnly(g) && groups[g] <= 2) anyVisual = true;
  const shown = (g: number) =>
    groups[g] <= 2 && (!anyVisual || source.kind !== "urdf" || visualOnly(g));

  // MuJoCo is Z-up; the scene is Y-up.
  const top = new Group();
  top.rotation.x = -Math.PI / 2;
  const meshes: Array<{ g: number; mesh: Mesh }> = [];
  for (let g = 0; g < model.ngeom; g++) {
    if (!shown(g)) continue;
    const geometry = geometryOf(model, g);
    if (!geometry) continue;
    const mat = model.geom_matid[g];
    const rgba =
      mat >= 0
        ? model.mat_rgba.subarray(4 * mat, 4 * mat + 4)
        : model.geom_rgba.subarray(4 * g, 4 * g + 4);
    if (rgba[3] === 0) continue;
    const plane = model.geom_type[g] === PLANE;
    const color = new Color(rgba[0], rgba[1], rgba[2]);
    // MuJoCo's default grey reads too dark on our background. Floors are
    // drawn dark with a grid: their textures (checkers) are not drawn.
    if (rgba[0] === 0.5 && rgba[1] === 0.5 && rgba[2] === 0.5)
      color.copy(DEFAULT_COLOR);
    if (plane) color.copy(FLOOR_COLOR);
    const mesh = new Mesh(
      geometry,
      new MeshStandardMaterial({
        color,
        roughness: plane ? 1 : 0.7,
        metalness: 0,
        transparent: rgba[3] < 1,
        opacity: rgba[3],
      }),
    );
    mesh.matrixAutoUpdate = false;
    top.add(mesh);
    meshes.push({ g, mesh });
  }
  if (meshes.length === 0) {
    model.delete();
    data.delete();
    throw new ViewerError("file", "The model has nothing to draw");
  }

  const contactMesh = new InstancedMesh(
    new SphereGeometry(1, 12, 8),
    new MeshStandardMaterial({ color: 0xff4d4d, emissive: 0x661111 }),
    MAX_CONTACTS,
  );
  contactMesh.count = 0;
  contactMesh.frustumCulled = false;
  top.add(contactMesh);

  const matrix = new Matrix4();
  const place = () => {
    const xpos = data.geom_xpos;
    const xmat = data.geom_xmat;
    for (const { g, mesh } of meshes) {
      const p = 3 * g;
      const r = 9 * g;
      matrix.set(
        xmat[r],
        xmat[r + 1],
        xmat[r + 2],
        xpos[p],
        xmat[r + 3],
        xmat[r + 4],
        xmat[r + 5],
        xpos[p + 1],
        xmat[r + 6],
        xmat[r + 7],
        xmat[r + 8],
        xpos[p + 2],
        0,
        0,
        0,
        1,
      );
      mesh.matrix.copy(matrix);
      mesh.matrixWorldNeedsUpdate = true;
    }
  };
  place();

  // Scene, camera, lights, controls. The camera frames the robot, not the
  // floor.
  const scene = new Scene();
  scene.add(top);
  top.updateMatrixWorld(true);
  const box = new Box3();
  for (const { g, mesh } of meshes) {
    if (model.geom_type[g] !== PLANE) box.expandByObject(mesh);
  }
  if (box.isEmpty()) box.setFromObject(top);
  const sphere = box.getBoundingSphere(new Sphere());
  const radius = sphere.radius || 1;
  const contactSize = radius / 60;
  const camera = new PerspectiveCamera(40, 1, radius / 100, radius * 100);
  scene.add(camera);
  scene.add(new HemisphereLight(0xdfe8f5, 0x1a2638, 2.2));
  const headlight = new DirectionalLight(0xffffff, 2.2);
  headlight.position.set(0.4, 1, 0.6);
  camera.add(headlight);
  camera.add(headlight.target);
  headlight.target.position.set(0, 0, -1);
  // A grid on the floor, or under the robot when the model has none.
  const floor = meshes.find(({ g }) => model.geom_type[g] === PLANE);
  const grid = new GridHelper(radius * 6, 24, 0x2a3b55, 0x1e2c42);
  if (floor) {
    const p = new Vector3().setFromMatrixPosition(floor.mesh.matrixWorld);
    grid.position.set(sphere.center.x, p.y + radius / 1000, sphere.center.z);
  } else grid.position.set(sphere.center.x, box.min.y, sphere.center.z);
  scene.add(grid);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const canvas = renderer.domElement;
  canvas.style.display = "block";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.setAttribute("aria-hidden", "true");
  host.appendChild(canvas);

  const orbit = new OrbitControls(camera, canvas);
  orbit.minDistance = radius * 0.05;
  orbit.maxDistance = radius * 20;
  const vertical = (camera.fov * Math.PI) / 180;
  const home = () => {
    const horizontal = 2 * Math.atan(Math.tan(vertical / 2) * camera.aspect);
    const dist = (radius / Math.sin(Math.min(vertical, horizontal) / 2)) * 0.9;
    camera.position
      .copy(sphere.center)
      .add(new Vector3(1, 0.65, 1.25).normalize().multiplyScalar(dist));
    orbit.target.copy(sphere.center);
    orbit.update();
  };
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  home();
  const onKeyDown = (e: KeyboardEvent) => orbitKey(e, camera, orbit);
  host.addEventListener("keydown", onKeyDown);

  // The loop: MuJoCo in real time (at most 1/30 s per frame), then draw.
  const gravity = Float64Array.from(option.gravity as ArrayLike<number>);
  let running = true;
  let showContacts = false;
  let last = performance.now();
  let frame = 0;
  const timestep = option.timestep as number;
  const step = () => {
    if (mode === "motors") {
      for (const [i, c] of controls.entries()) data.ctrl[c.index] = targets[i];
    } else {
      const force = data.qfrc_applied;
      for (const [i, c] of controls.entries()) {
        force[c.dofadr!] = jointForce(
          c,
          targets[i],
          data.qpos[c.qposadr!],
          data.qvel[c.dofadr!],
        );
      }
    }
    mujoco.mj_step(model, data);
  };
  const drawContacts = () => {
    if (!showContacts) {
      contactMesh.count = 0;
      return;
    }
    const contacts = data.contact;
    try {
      const n = Math.min(contacts.size(), MAX_CONTACTS);
      for (let i = 0; i < n; i++) {
        const contact = contacts.get(i)!;
        const pos = contact.pos as ArrayLike<number>;
        matrix
          .makeScale(contactSize, contactSize, contactSize)
          .setPosition(pos[0], pos[1], pos[2]);
        contactMesh.setMatrixAt(i, matrix);
        contact.delete();
      }
      contactMesh.count = n;
      contactMesh.instanceMatrix.needsUpdate = true;
    } finally {
      contacts.delete();
    }
  };
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    if (running) {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      const steps = Math.max(1, Math.round(dt / timestep));
      for (let i = 0; i < steps; i++) step();
      place();
    }
    last = now;
    drawContacts();
    renderer.render(scene, camera);
  };
  frame = requestAnimationFrame(tick);

  // The bodies each joint moves: its own and every body attached below it.
  const movedBy = (joint: number) => {
    const moved = new Set<number>();
    if (joint < 0 || joint >= model.njnt) return moved;
    const root = model.jnt_bodyid[joint] as number;
    for (let b = 0; b < model.nbody; b++) {
      for (let p = b; ; p = model.body_parentid[p] as number) {
        if (p === root) {
          moved.add(b);
          break;
        }
        if (p === 0) break;
      }
    }
    return moved;
  };
  let lit = -1;

  let disposed = false;
  const simulation: Simulation = {
    highlight(joint) {
      if (joint === lit) return;
      lit = joint;
      const moved = movedBy(joint);
      for (const { g, mesh } of meshes) {
        const material = mesh.material as MeshStandardMaterial;
        if (moved.has(model.geom_bodyid[g] as number)) {
          material.emissive.copy(HIGHLIGHT);
          material.emissiveIntensity = 0.55;
        } else {
          material.emissive.setRGB(0, 0, 0);
        }
      }
    },
    setTarget(index, value) {
      targets[index] = value;
    },
    setGravity(on) {
      const g = option.gravity as Float64Array;
      g.set(on ? gravity : [0, 0, 0]);
    },
    setContacts(on) {
      showContacts = on;
    },
    setRunning(on) {
      running = on;
      last = performance.now();
    },
    reset() {
      if (model.nkey > 0) mujoco.mj_resetDataKeyframe(model, data, 0);
      else mujoco.mj_resetData(model, data);
      mujoco.mj_forward(model, data);
      targets.splice(0, targets.length, ...initialTargets);
      place();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      host.removeEventListener("keydown", onKeyDown);
      orbit.dispose();
      for (const { mesh } of meshes) {
        mesh.geometry.dispose();
        (mesh.material as MeshStandardMaterial).dispose();
      }
      contactMesh.geometry.dispose();
      (contactMesh.material as MeshStandardMaterial).dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
      option.delete();
      data.delete();
      model.delete();
    },
  };
  return { simulation, source, mode, controls };
}
