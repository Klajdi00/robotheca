// A repository described in xacro only (the forum, 2026-11-05: a creator's
// robot had urdf/*.urdf.xacro and no .urdf). Robotheca never expands xacro
// (its expressions are Python, and repository code is never run): the
// import says which file to generate and the command that makes it.

/** The xacro that describes the whole robot: "*.urdf.xacro" first. */
export function mainXacro(xacros: string[]): string {
  return (
    xacros.find((p) => /\.urdf\.xacro$/i.test(p)) ??
    [...xacros].sort((a, b) => a.length - b.length)[0]
  );
}

/** The note shown under "Robot description" when only xacro is found. */
export function xacroNote(xacros: string[]): string {
  const main = mainXacro(xacros);
  const urdf = main
    .replace(/^.*\//, "")
    .replace(/\.urdf\.xacro$|\.xacro$/i, "");
  return `Robotheca reads URDF, not xacro (xacro can run code). Add the generated file to the repository, then import again: xacro ${main} > ${urdf}.urdf`;
}
