import type { MainModule, MjModel } from "@mujoco/mujoco";
import {
  limiter,
  repoFetcher,
  ViewerError,
} from "@/components/robots/model-viewer/download";
import { mjcfFiles } from "@/lib/simulate/mjcf";
import type { SimulationPlan } from "@/lib/simulate/plan";
import {
  type Adjustment,
  adjustmentFor,
  compileAdjusted,
} from "@/lib/simulate/adjust";
import { meshForMujoco } from "@/lib/simulate/stl";
import { rewriteMeshRefs, simulatorName } from "@/lib/simulate/urdf-meshes";
import { assertNoDtd } from "@/lib/xml/no-dtd";

// "Try it in the browser": a robot's model compiled by MuJoCo from its files
// at the pinned commit, the creator's MuJoCo scene first, else the URDF. The
// same code runs in the visitor's browser and in the worker's check of every
// robot (item 22.2, the owner, 2026-11-04), so the button shows only for
// robots that load.

/** Which model runs, and why not the creator's scene when it was tried. */
export interface ModelSource {
  kind: "mjcf" | "urdf";
  path: string;
  fallback?: string;
  /** The physics changes it needed to load (adjust.ts). */
  adjustments?: Adjustment[];
}

export interface CompileCallbacks {
  onProgress(loaded: number, total: number): void;
  onStage(stage: "download" | "compile"): void;
}

const MAX_XML_BYTES = 2 * 1024 * 1024;

class ModelError extends Error {}

/** MuJoCo's own words when it refuses a model. */
export function mujocoMessage(e: unknown): string {
  const text = e instanceof Error ? e.message : String(e);
  return text.replace(/^MuJoCo Error:\s*/, "").slice(0, 300);
}

export async function compileModel(
  mujoco: MainModule,
  plan: SimulationPlan,
  callbacks: CompileCallbacks,
  signal: AbortSignal,
  /** Where files come from: GitHub, or the worker child's parent. */
  fetcher: typeof repoFetcher = repoFetcher,
): Promise<{ model: MjModel; source: ModelSource }> {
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
    const fetchFile = fetcher(plan.repo, 0, plan.limit);
    const vfs = new mujoco.MjVFS();
    let sceneSimplified = false;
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
            const mesh = meshForMujoco(f.path, data);
            if (mesh.simplified) sceneSimplified = true;
            vfs.addBuffer(f.name, mesh.bytes);
          }),
        ),
      );
      callbacks.onStage("compile");
      try {
        const model = mujoco.MjModel.from_xml_path(plan.mjcf.path, vfs);
        return {
          model,
          source: {
            kind: "mjcf",
            path: plan.mjcf.path,
            // Set inside the downloads' callbacks, which TypeScript does
            // not follow: hence the ternary.
            ...((sceneSimplified as boolean)
              ? { adjustments: ["mesh_simplified" as const] }
              : {}),
          },
        };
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

  // 2. The URDF and its meshes, each stored under a name of its own that
  // the URDF is rewritten to use: "package://", folders and letter case in
  // the references no longer matter (urdf-meshes.ts).
  const fetchFile = fetcher(plan.repo, plan.urdf.bytes, plan.limit);
  const vfs = new mujoco.MjVFS();
  let simplified = false;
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
    const names = new Map<string, string>();
    meshes.forEach((f, i) => {
      if (f.ref && !names.has(f.ref))
        names.set(f.ref, simulatorName(i, f.path));
    });
    text = rewriteMeshRefs(text, names);
    if (!/<mujoco\b/.test(text)) {
      // Keep the visual meshes (MuJoCo drops them by default).
      text = text.replace(
        /<robot\b[^>]*>/,
        (open) => `${open}<mujoco><compiler discardvisual="false"/></mujoco>`,
      );
    } else {
      // The creator's own compiler settings stay, but a mesh folder would
      // send MuJoCo past the stored names.
      text = text.replace(/<compiler\b[^>]*>/g, (tag) =>
        tag.replace(/\s(?:meshdir|assetdir)\s*=\s*(?:"[^"]*"|'[^']*')/g, ""),
      );
    }
    vfs.addBuffer("robot.urdf", new TextEncoder().encode(text));
    await Promise.all(
      meshes.map((f, i) =>
        queue(async () => {
          const data = await fetchFile(f.path, {
            signal,
            maxBytes: Math.ceil(f.size * 1.05) + 1024,
            onBytes,
          });
          const name = names.get(f.ref ?? "") ?? simulatorName(i, f.path);
          // A text STL becomes binary, a mesh over MuJoCo's limit simpler,
          // in memory only.
          const mesh = meshForMujoco(f.path, data);
          if (mesh.simplified) simplified = true;
          vfs.addBuffer(name, mesh.bytes);
        }),
      ),
    );
    callbacks.onStage("compile");
    const before: Adjustment[] = simplified ? ["mesh_simplified"] : [];
    try {
      const model = mujoco.MjModel.from_xml_path("robot.urdf", vfs);
      return {
        model,
        source: {
          kind: "urdf",
          path: urdf.path,
          fallback,
          ...(before.length > 0 && { adjustments: before }),
        },
      };
    } catch (e) {
      // MuJoCo refused the creator's masses, inertias or meshes: once more
      // with the smallest physics change, listed on the robot's pages.
      const first = adjustmentFor(e instanceof Error ? e.message : String(e));
      let last = e;
      if (first) {
        try {
          const { model, adjustments } = compileAdjusted(
            mujoco,
            vfs,
            text,
            first,
          );
          return {
            model,
            source: {
              kind: "urdf",
              path: urdf.path,
              fallback,
              adjustments: [...before, ...adjustments],
            },
          };
        } catch (again) {
          last = again;
        }
      }
      throw new ViewerError(
        "file",
        `MuJoCo couldn't read the URDF: ${mujocoMessage(last)}`,
      );
    }
  } finally {
    vfs.delete();
  }
}
