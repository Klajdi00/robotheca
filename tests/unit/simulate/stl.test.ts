import { describe, expect, it } from "vitest";
import { isTextStl, meshForMujoco, textStlToBinary } from "@/lib/simulate/stl";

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
    expect(meshForMujoco("meshes/base.STL", bin)).toBe(bin);
    const obj = encode("v 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3\n");
    expect(meshForMujoco("meshes/base.obj", obj)).toBe(obj);
    expect(meshForMujoco("meshes/wheel.stl", encode(TEXT)).byteLength).toBe(
      184,
    );
  });

  it("keeps a text file without a whole triangle as it is", () => {
    const broken = encode(
      "solid x\n facet normal 0 0 1\n outer loop\n vertex 0 0 0\n",
    );
    expect(textStlToBinary(broken)).toBeNull();
    expect(meshForMujoco("a.stl", broken)).toBe(broken);
  });
});
