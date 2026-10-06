import {
  BufferAttribute,
  BufferGeometry,
  Group,
  LoadingManager,
  type Material,
  Mesh,
  MeshStandardMaterial,
  type Object3D,
} from "three";
import URDFLoader from "urdf-loader";
import type { ModelFile } from "@/lib/model/plan";
import { parseStl } from "@/lib/model/stl";
import { lfsMediaUrl, parseLfsPointer } from "@/lib/github/lfs";
import { ORIGINALS_VIEWER_LIMIT, type ViewerModel } from "@/lib/model/viewer";
import { rawUrl } from "@/lib/robots/links";
import { assertNoDtd } from "@/lib/xml/no-dtd";
import { download, limiter, ViewerError } from "./download";

// Option A: the creator's original files, downloaded from GitHub at the pinned
// commit (or from GitHub's LFS host for files kept in Git LFS). Only files
// listed in the model (checked at seed/import time) are downloaded; anything
// else the URDF names is ignored.

const MAX_URDF_BYTES = 2 * 1024 * 1024;
// urdf-loader resolves mesh names against these prefixes; they are not real
// URL schemes, so nothing the URDF names can reach the network by itself.
const REL = "robotheca-rel:";
const PKG = "robotheca-pkg:";

export async function loadOriginals(
  model: ViewerModel,
  signal: AbortSignal,
  onBytes: (n: number) => void,
): Promise<{ root: Object3D; failed: string[] }> {
  if (model.originalBytes > ORIGINALS_VIEWER_LIMIT) {
    throw new ViewerError("too-large", "The original files are too large");
  }
  const url = (path: string) => {
    const href = rawUrl(model.repo, path);
    if (!href) throw new ViewerError("download", "Not a GitHub repository");
    return href;
  };
  // Files kept in Git LFS: the file list only knew their pointers' sizes,
  // so their real sizes count against what is left of the limit.
  let lfsBudget = ORIGINALS_VIEWER_LIMIT - model.originalBytes;
  const fetchFile = async (
    path: string,
    options: Parameters<typeof download>[1],
  ) => {
    const bytes = await download(url(path), options);
    const pointer = parseLfsPointer(bytes);
    const media = pointer && lfsMediaUrl(url(path));
    if (!pointer || !media) return bytes;
    lfsBudget -= pointer.size;
    if (lfsBudget < 0) {
      throw new ViewerError("too-large", "The original files are too large");
    }
    return download(media, { ...options, maxBytes: pointer.size + 1024 });
  };
  const queue = limiter(6);
  const failed = new Set<string>();
  const geometries = new Map<string, Promise<BufferGeometry | null>>();

  const geometryFor = (file: ModelFile) => {
    if (!geometries.has(file.path)) {
      geometries.set(
        file.path,
        queue(() =>
          fetchFile(file.path, {
            signal,
            maxBytes: Math.ceil(file.size * 1.05) + 1024,
            onBytes,
            external: true,
          }),
        ).then(
          (bytes) => {
            const geometry = new BufferGeometry();
            geometry.setAttribute(
              "position",
              new BufferAttribute(parseStl(bytes), 3),
            );
            geometry.computeVertexNormals();
            return geometry;
          },
          (e: unknown) => {
            if (signal.aborted) throw e;
            failed.add(file.path);
            return null;
          },
        ),
      );
    }
    return geometries.get(file.path)!;
  };

  // URDF and CAD files are Z-up; the scene is Y-up.
  const top = new Group();
  top.rotation.x = -Math.PI / 2;

  if (model.kind === "PARTS" || !model.urdfPath) {
    const meshes = await Promise.all(
      model.files.map(async (file) => {
        const geometry = await geometryFor(file);
        if (!geometry) return null;
        const mesh = new Mesh(geometry, new MeshStandardMaterial());
        mesh.name = file.path.split("/").pop()!;
        mesh.userData = { part: file.path, mesh: file.path };
        return mesh;
      }),
    );
    for (const mesh of meshes) if (mesh) top.add(mesh);
    if (top.children.length === 0) {
      throw new ViewerError("download", "No file could be downloaded");
    }
    return { root: top, failed: [...failed] };
  }

  const urdfFile = model.files.find((f) => f.path === model.urdfPath);
  if (!urdfFile) throw new ViewerError("file", "The URDF is not listed");
  const text = new TextDecoder().decode(
    await fetchFile(urdfFile.path, {
      signal,
      maxBytes: MAX_URDF_BYTES,
      onBytes,
      external: true,
    }),
  );
  // The browser's XML parser expands entities: refuse any DTD (same rule as
  // the server, src/lib/xml/no-dtd.ts).
  try {
    assertNoDtd(text);
  } catch {
    throw new ViewerError("file", "The URDF declares a DTD or entities");
  }

  const byRef = new Map<string, ModelFile>();
  for (const file of model.files)
    if (file.ref) byRef.set(file.ref.trim(), file);

  // Textures and anything else urdf-loader would fetch on its own are blocked.
  const manager = new LoadingManager();
  manager.setURLModifier(() => "data:,");
  const loader = new URDFLoader(manager);
  loader.parseCollision = false;
  loader.workingPath = REL;
  loader.packages = (pkg: string) => PKG + pkg;
  const pending: Promise<void>[] = [];
  loader.loadMeshCb = (path, _manager, material: Material, done) => {
    const ref = path.startsWith(PKG)
      ? `package://${path.slice(PKG.length)}`
      : path.startsWith(REL)
        ? path.slice(REL.length)
        : null;
    const file = ref === null ? undefined : byRef.get(ref.trim());
    // Unknown references are the model's "missing" list, reported already.
    if (!file) return;
    pending.push(
      geometryFor(file).then((geometry) => {
        if (!geometry) return;
        const mesh = new Mesh(geometry, material);
        mesh.name = file.path.split("/").pop()!;
        mesh.userData = { mesh: file.path };
        done(mesh);
      }),
    );
  };

  let robot: Object3D;
  try {
    robot = loader.parse(text);
  } catch {
    throw new ViewerError("file", "The URDF could not be read");
  }
  await Promise.all(pending);
  if (signal.aborted) throw new DOMException("Aborted", "AbortError");
  robot.traverse((o) => {
    if ((o as { isURDFLink?: boolean }).isURDFLink) o.userData.link = o.name;
  });
  top.add(robot);
  let meshCount = 0;
  top.traverse((o) => {
    if ((o as Mesh).isMesh) meshCount++;
  });
  if (meshCount === 0) {
    throw new ViewerError("download", "No mesh could be downloaded");
  }
  return { root: top, failed: [...failed] };
}
