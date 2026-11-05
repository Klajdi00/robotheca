import { describe, expect, it } from "vitest";
import {
  isTextStl,
  meshForMujoco,
  MUJOCO_MAX_FACES,
  simplifyStl,
  textStlToBinary,
} from "@/lib/simulate/stl";

// MuJoCo reads every STL as binary and refuses text STLs ("number of faces
// should be between 1 and 200000"): AM-ARM200, LeKiwi and RAPID Hand.

const encode = (s: string) => new TextEncoder().encode(s);

const TEXT = `solid wheel
  facet normal 0 0 1
    outer loop
      vertex 0 0 0
      vertex 1 0 0
      vertex 0 1.5e1 -2.5
    endloop
  endfacet
  facet normal 0 0 -1
    outer loop
      vertex 0 0 0
      vertex -1 0 0
      vertex 0 -1 .5
    endloop
  endfacet
endsolid wheel
`;

/** A binary STL with `faces` triangles; its header may say "solid". */
function binary(faces: number, header = "solid exported by a CAD tool") {
  const out = new Uint8Array(84 + faces * 50);
  out.set(encode(header).subarray(0, 80));
  new DataView(out.buffer).setUint32(80, faces, true);
  return out;
}

describe("text STL meshes", () => {
  it("tells a text STL from a binary one, even one whose header says solid", () => {
    expect(isTextStl(encode(TEXT))).toBe(true);
    expect(isTextStl(binary(2))).toBe(false);
    expect(isTextStl(encode("solid nothing here"))).toBe(false);
  });

  it("converts each triangle, its vertices in order", () => {
    const out = textStlToBinary(encode(TEXT))!;
    const view = new DataView(out.buffer);
    expect(out.byteLength).toBe(84 + 2 * 50);
    expect(view.getUint32(80, true)).toBe(2);
    const vertex = (face: number, k: number) =>
      [0, 1, 2].map((c) =>
        view.getFloat32(84 + face * 50 + 12 + k * 12 + c * 4, true),
      );
    expect(vertex(0, 1)).toEqual([1, 0, 0]);
    expect(vertex(0, 2)).toEqual([0, 15, -2.5]);
    expect(vertex(1, 2)).toEqual([0, -1, 0.5]);
  });

  it("leaves binary meshes and other formats as they are", () => {
    const bin = binary(3);
    expect(meshForMujoco("meshes/base.STL", bin).bytes).toBe(bin);
    const obj = encode("v 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3\n");
    expect(meshForMujoco("meshes/base.obj", obj).bytes).toBe(obj);
    expect(
      meshForMujoco("meshes/wheel.stl", encode(TEXT)).bytes.byteLength,
    ).toBe(184);
  });

  it("keeps a text file without a whole triangle as it is", () => {
    const broken = encode(
      "solid x\n facet normal 0 0 1\n outer loop\n vertex 0 0 0\n",
    );
    expect(textStlToBinary(broken)).toBeNull();
    expect(meshForMujoco("a.stl", broken).bytes).toBe(broken);
  });
});

/** A sphere as a binary STL, `rings` by `rings * 2` quads (two triangles each). */
function sphere(rings: number, radius = 0.05): Uint8Array {
  const at = (i: number, j: number) => {
    const theta = (Math.PI * i) / rings;
    const phi = (Math.PI * j) / rings;
    return [
      radius * Math.sin(theta) * Math.cos(phi),
      radius * Math.sin(theta) * Math.sin(phi),
      radius * Math.cos(theta),
    ];
  };
  const tris: number[] = [];
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < rings * 2; j++) {
      const a = at(i, j);
      const b = at(i + 1, j);
      const c = at(i + 1, j + 1);
      const d = at(i, j + 1);
      tris.push(...a, ...b, ...c, ...a, ...c, ...d);
    }
  }
  const faces = tris.length / 9;
  const out = new Uint8Array(84 + faces * 50);
  const view = new DataView(out.buffer);
  view.setUint32(80, faces, true);
  for (let f = 0; f < faces; f++) {
    for (let k = 0; k < 9; k++) {
      view.setFloat32(84 + f * 50 + 12 + k * 4, tris[f * 9 + k], true);
    }
  }
  return out;
}

const facesOf = (bytes: Uint8Array) =>
  new DataView(bytes.buffer, bytes.byteOffset).getUint32(80, true);

// The owner's yes, 2026-11-04: LeKiwi's omni wheel (314,244 triangles) and
// AM-ARM200's arm parts are over MuJoCo's 200,000.
describe("meshes over MuJoCo's limit", () => {
  it("simplifies only a mesh over the limit, keeping its outline", () => {
    const big = sphere(60); // 14,400 triangles
    expect(simplifyStl(big, 20_000)).toBeNull();
    const simpler = simplifyStl(big, 5_000)!;
    const faces = facesOf(simpler);
    expect(faces).toBeGreaterThan(1_000);
    expect(faces).toBeLessThanOrEqual(5_000);
    // Every corner stays on the sphere's surface, within a grid cell.
    const view = new DataView(simpler.buffer);
    let worst = 0;
    for (let v = 0; v < faces * 3; v++) {
      const at = 84 + Math.floor(v / 3) * 50 + 12 + (v % 3) * 12;
      const r = Math.hypot(
        view.getFloat32(at, true),
        view.getFloat32(at + 4, true),
        view.getFloat32(at + 8, true),
      );
      worst = Math.max(worst, Math.abs(r - 0.05));
    }
    expect(worst).toBeLessThan(0.005);
  });

  // Simplifying 217,800 triangles takes about 2 s alone, over 5 s beside
  // the other test files (the full check of 2026-11-05): its own time.
  it("says when it simplified, for the page's note", () => {
    const big = sphere(330); // 217,800 triangles, over the real limit
    expect(facesOf(big)).toBeGreaterThan(MUJOCO_MAX_FACES);
    const mesh = meshForMujoco("meshes/wheel.STL", big);
    expect(mesh.simplified).toBe(true);
    expect(facesOf(mesh.bytes)).toBeLessThanOrEqual(MUJOCO_MAX_FACES);
    expect(meshForMujoco("meshes/small.stl", sphere(20)).simplified).toBe(
      false,
    );
  }, 30_000);
});
